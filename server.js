'use strict';

/**
 * Serveur du portfolio.
 * - JavaScript (Node.js 22.13+), aucune dépendance à installer.
 * - Base de données SQLite via le module intégré "node:sqlite".
 * - Sert les pages du dossier public/ et une petite API JSON.
 *   Lecture : publique. Écriture : protégée par le mot de passe administrateur.
 */

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '127.0.0.1';
const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'db', 'portfolio.db');
const PUBLIC_DIR = path.join(__dirname, 'public');
const MAX_BODY_BYTES = 64 * 1024;
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const MAX_UPLOAD_BODY_BYTES = Math.ceil(MAX_IMAGE_BYTES * 1.4) + 1024; // le base64 alourdit d'environ 33 %

/* ------------------------------------------------------------------ */
/* Mot de passe administrateur                                         */
/* ------------------------------------------------------------------ */

// Mode local (LOCAL_ADMIN=1) : pas de mot de passe, mais seulement si le serveur n'écoute que cet ordinateur.
const LOOPBACK_HOSTS = ['127.0.0.1', 'localhost', '[::1]', '::1'];
const OPEN_ADMIN = process.env.LOCAL_ADMIN === '1' && LOOPBACK_HOSTS.includes(HOST);

let adminPassword = process.env.ADMIN_PASSWORD || '';
let passwordWasGenerated = false;
if (!adminPassword && !OPEN_ADMIN) {
  adminPassword = crypto.randomBytes(9).toString('base64url');
  passwordWasGenerated = true;
}

/* ------------------------------------------------------------------ */
/* Base de données                                                     */
/* ------------------------------------------------------------------ */

fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA foreign_keys = ON;');
db.exec(fs.readFileSync(path.join(__dirname, 'db', 'schema.sql'), 'utf8'));

// Mise à jour d'une base créée avec une ancienne version : ajout des colonnes manquantes.
function ensureColumn(table, column, definition) {
  const exists = db.prepare(`PRAGMA table_info(${table})`).all().some((c) => c.name === column);
  if (!exists) db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
}
ensureColumn('profil', 'recherche', 'TEXT');
ensureColumn('profil', 'langues', 'TEXT');
ensureColumn('profil', 'centres_interet', 'TEXT');
ensureColumn('projets', 'image_id', 'INTEGER REFERENCES images (id) ON DELETE SET NULL');
ensureColumn('projets', 'image_alt', 'TEXT');
ensureColumn('veilles', 'categorie', 'TEXT');
ensureColumn('veilles', 'a_retenir', 'TEXT');
ensureColumn('veilles', 'limite', 'TEXT');
ensureColumn('veilles', 'date_precision', "TEXT CHECK (date_precision IS NULL OR date_precision IN ('mois', 'annee'))");

// Données de départ (CV, puis veilles) : chaque fichier n'est exécuté qu'une seule fois.
// SEED=0 pour démarrer avec une base vide.
for (const [key, file] of [['seed_cv_v1', 'seed.sql'], ['seed_veilles_v1', 'seed_veilles.sql']]) {
  if (db.prepare('SELECT 1 FROM meta WHERE cle = ?').get(key)) continue;
  if (process.env.SEED === '0') db.prepare('INSERT INTO meta (cle, valeur) VALUES (?, ?)').run(key, '1');
  else db.exec(fs.readFileSync(path.join(__dirname, 'db', file), 'utf8'));
}

// Supprime les images qui ne sont plus utilisées par aucun projet (après une heure de délai).
function cleanImages() {
  db.exec(
    "DELETE FROM images WHERE created_at < datetime('now', '-1 hour') " +
      'AND id NOT IN (SELECT image_id FROM projets WHERE image_id IS NOT NULL)',
  );
}
cleanImages();

/* ------------------------------------------------------------------ */
/* Description des rubriques                                           */
/* Source unique : sert à valider côté serveur ET à construire les      */
/* formulaires de l'espace d'administration.                           */
/* ------------------------------------------------------------------ */

const { SCHEMA } = require('./schema');

/* ------------------------------------------------------------------ */
/* Validation                                                          */
/* ------------------------------------------------------------------ */

function isValidDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const [y, m, d] = match.slice(1).map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

function isValidUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

/** Nettoie et valide le corps de la requête. Renvoie { values, errors }. */
function validate(def, body) {
  const values = {};
  const errors = {};
  const source = body && typeof body === 'object' ? body : {};

  for (const [name, field] of Object.entries(def.fields)) {
    const raw = source[name];
    const value = typeof raw === 'string' ? raw.trim() : raw == null ? '' : String(raw).trim();

    if (!value) {
      if (field.required) errors[name] = 'Ce champ est obligatoire.';
      values[name] = null;
      continue;
    }

    if (field.max && value.length > field.max) {
      errors[name] = `Ce champ ne peut pas dépasser ${field.max} caractères.`;
    } else if (field.type === 'select' && !field.options.some((option) => option.value === value)) {
      errors[name] = 'Choisissez une valeur dans la liste.';
    } else if (field.type === 'date' && !isValidDate(value)) {
      errors[name] = 'Saisissez une date valide.';
    } else if (field.type === 'url' && !isValidUrl(value)) {
      errors[name] = 'Saisissez une adresse complète, qui commence par https://';
    } else if (field.type === 'email' && !isValidEmail(value)) {
      errors[name] = 'Saisissez une adresse e-mail valide, par exemple nom@exemple.fr';
    } else if (field.type === 'number' && !/^\d{1,3}$/.test(value)) {
      errors[name] = 'Saisissez un nombre entier entre 0 et 999.';
    } else if (field.type === 'image' && !/^\d{1,12}$/.test(value)) {
      errors[name] = 'Image invalide. Ajoutez-la à nouveau.';
    }

    values[name] = !errors[name] && (field.type === 'number' || field.type === 'image') ? Number(value) : value;
  }

  if (values.date_debut && values.date_fin && !errors.date_fin && !errors.date_debut) {
    if (values.date_fin < values.date_debut) {
      errors.date_fin = 'La date de fin doit être égale ou postérieure à la date de début.';
    }
  }

  if (def.imageField) {
    const imageId = values[def.imageField];
    if (imageId == null) {
      values[def.imageAltField] = null; // pas d'image : pas de description orpheline
    } else if (!errors[def.imageField]) {
      if (!db.prepare('SELECT 1 FROM images WHERE id = ?').get(imageId)) {
        errors[def.imageField] = 'Cette image n’existe plus. Ajoutez-la à nouveau.';
      } else if (!values[def.imageAltField] && !errors[def.imageAltField]) {
        errors[def.imageAltField] = 'Décrivez l’image pour les personnes qui ne peuvent pas la voir.';
      }
    }
  }

  return { values, errors };
}

/** Reconnaît le vrai format d'une image d'après ses premiers octets (jamais d'après son nom). */
function detectImageType(buffer) {
  if (buffer.length < 12) return null;
  if (buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'image/jpeg';
  if (buffer.subarray(0, 4).toString('latin1') === 'RIFF' && buffer.subarray(8, 12).toString('latin1') === 'WEBP') {
    return 'image/webp';
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* Authentification et limitation des essais                           */
/* ------------------------------------------------------------------ */

const failedAttempts = new Map();
const MAX_FAILURES = 10;
const LOCK_MS = 15 * 60 * 1000;

function isLockedOut(ip) {
  const entry = failedAttempts.get(ip);
  if (!entry) return false;
  if (Date.now() > entry.until) {
    failedAttempts.delete(ip);
    return false;
  }
  return entry.count >= MAX_FAILURES;
}

function recordFailure(ip) {
  const now = Date.now();
  const entry = failedAttempts.get(ip);
  if (!entry || now > entry.until) failedAttempts.set(ip, { count: 1, until: now + LOCK_MS });
  else entry.count += 1;
}

function passwordMatches(given) {
  const a = crypto.createHash('sha256').update(given).digest();
  const b = crypto.createHash('sha256').update(adminPassword).digest();
  return crypto.timingSafeEqual(a, b);
}

/** Renvoie true si la requête est autorisée, sinon répond et renvoie false. */
function requireAdmin(req, res) {
  if (OPEN_ADMIN) {
    // Sans mot de passe : seule une page ouverte sur cet ordinateur peut écrire (pas un autre site du navigateur).
    const hostOf = (value) => String(value || '').replace(/:\d+$/, '');
    let originHost = null;
    try {
      originHost = req.headers.origin ? new URL(req.headers.origin).hostname : null;
    } catch {
      originHost = 'invalide';
    }
    if (LOOPBACK_HOSTS.includes(hostOf(req.headers.host)) && (originHost === null || LOOPBACK_HOSTS.includes(originHost))) {
      return true;
    }
    sendJson(res, 403, { error: 'Accès refusé.' });
    return false;
  }
  const ip = req.socket.remoteAddress || 'inconnu';
  if (isLockedOut(ip)) {
    sendJson(res, 429, { error: 'Trop de tentatives. Réessayez dans quelques minutes.' });
    return false;
  }
  const header = req.headers.authorization || '';
  const given = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!given || !passwordMatches(given)) {
    recordFailure(ip);
    sendJson(res, 401, { error: 'Mot de passe incorrect.' });
    return false;
  }
  return true;
}

/* ------------------------------------------------------------------ */
/* Aides HTTP                                                          */
/* ------------------------------------------------------------------ */

function setSecurityHeaders(res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; img-src 'self' data: blob:; style-src 'self'; script-src 'self'; " +
      "base-uri 'none'; form-action 'self'; frame-ancestors 'none'; object-src 'none'",
  );
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}

function readJson(req, limit = MAX_BODY_BYTES) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > limit) {
        reject({ status: 413, message: 'Requête trop volumineuse.' });
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'));
      } catch {
        reject({ status: 400, message: 'Le contenu envoyé n’est pas du JSON valide.' });
      }
    });
    req.on('error', () => reject({ status: 400, message: 'Requête illisible.' }));
  });
}

/* ------------------------------------------------------------------ */
/* Images                                                              */
/* ------------------------------------------------------------------ */

async function handleImages(req, res, rawId) {
  if (req.method === 'POST' && rawId === undefined) {
    if (!requireAdmin(req, res)) return;
    const body = await readJson(req, MAX_UPLOAD_BODY_BYTES);
    const encoded = body && typeof body.data === 'string' ? body.data : '';
    if (!encoded || !/^[A-Za-z0-9+/]+={0,2}$/.test(encoded)) {
      return sendJson(res, 422, { error: 'Le fichier envoyé est illisible.' });
    }
    const buffer = Buffer.from(encoded, 'base64');
    if (buffer.length > MAX_IMAGE_BYTES) {
      return sendJson(res, 413, { error: 'L’image dépasse 4 Mo. Choisissez une image plus légère.' });
    }
    const mime = detectImageType(buffer);
    if (!mime) return sendJson(res, 422, { error: 'Format non pris en charge. Utilisez une image PNG, JPEG ou WebP.' });
    const result = db.prepare('INSERT INTO images (mime, data) VALUES (?, ?)').run(mime, buffer);
    return sendJson(res, 201, { id: Number(result.lastInsertRowid) });
  }

  if (req.method === 'GET' && rawId !== undefined && /^\d+$/.test(rawId)) {
    const row = db.prepare('SELECT mime, data FROM images WHERE id = ?').get(Number(rawId));
    if (!row) return sendJson(res, 404, { error: 'Image introuvable.' });
    const data = Buffer.from(row.data);
    res.writeHead(200, {
      'Content-Type': row.mime,
      'Content-Length': data.length,
      'Cache-Control': 'public, max-age=31536000, immutable', // une image n'est jamais modifiée, seulement remplacée
    });
    return res.end(data);
  }

  return sendJson(res, 404, { error: 'Ressource introuvable.' });
}

/* ------------------------------------------------------------------ */
/* API                                                                 */
/* ------------------------------------------------------------------ */

async function handleApi(req, res, url) {
  const parts = url.pathname.split('/').filter(Boolean); // ['api', 'projets', '3']
  const resource = parts[1];
  const rawId = parts[2];

  if (parts.length > 3 || !resource) return sendJson(res, 404, { error: 'Ressource introuvable.' });

  if (resource === 'schema' && !rawId && req.method === 'GET') return sendJson(res, 200, SCHEMA);
  if (resource === 'session' && !rawId && req.method === 'GET') return sendJson(res, 200, { open: OPEN_ADMIN });

  if (resource === 'login' && !rawId && req.method === 'POST') {
    if (!requireAdmin(req, res)) return;
    res.writeHead(204, { 'Cache-Control': 'no-store' });
    return res.end();
  }

  if (resource === 'images') return handleImages(req, res, rawId);

  if (!Object.hasOwn(SCHEMA, resource)) return sendJson(res, 404, { error: 'Ressource introuvable.' });
  const def = SCHEMA[resource];
  const columns = Object.keys(def.fields);

  /* ----- Profil : une seule ligne ----- */
  if (def.single) {
    if (rawId) return sendJson(res, 404, { error: 'Ressource introuvable.' });
    if (req.method === 'GET') {
      return sendJson(res, 200, db.prepare(`SELECT * FROM ${resource} WHERE id = 1`).get());
    }
    if (req.method === 'PUT') {
      if (!requireAdmin(req, res)) return;
      const { values, errors } = validate(def, await readJson(req));
      if (Object.keys(errors).length) return sendJson(res, 422, { error: 'Certains champs sont invalides.', errors });
      const assignments = columns.map((c) => `${c} = ?`).join(', ');
      db.prepare(`UPDATE ${resource} SET ${assignments}, updated_at = datetime('now') WHERE id = 1`).run(
        ...columns.map((c) => values[c]),
      );
      return sendJson(res, 200, db.prepare(`SELECT * FROM ${resource} WHERE id = 1`).get());
    }
    return sendJson(res, 405, { error: 'Méthode non autorisée.' });
  }

  /* ----- Collections : veilles, projets, stages, formations, compétences ----- */
  let id = null;
  if (rawId !== undefined) {
    if (!/^\d+$/.test(rawId)) return sendJson(res, 404, { error: 'Élément introuvable.' });
    id = Number(rawId);
  }

  if (req.method === 'GET') {
    if (id !== null) {
      const row = db.prepare(`SELECT * FROM ${resource} WHERE id = ?`).get(id);
      return row ? sendJson(res, 200, row) : sendJson(res, 404, { error: 'Élément introuvable.' });
    }
    const limit = Math.min(Math.max(parseInt(url.searchParams.get('limit'), 10) || 0, 0), 200);
    const sql = `SELECT * FROM ${resource} ORDER BY ${def.order}${limit ? ' LIMIT ?' : ''}`;
    const rows = limit ? db.prepare(sql).all(limit) : db.prepare(sql).all();
    return sendJson(res, 200, rows);
  }

  if (req.method === 'POST' && id === null) {
    if (!requireAdmin(req, res)) return;
    const { values, errors } = validate(def, await readJson(req));
    if (Object.keys(errors).length) return sendJson(res, 422, { error: 'Certains champs sont invalides.', errors });
    const marks = columns.map(() => '?').join(', ');
    const result = db
      .prepare(`INSERT INTO ${resource} (${columns.join(', ')}) VALUES (${marks})`)
      .run(...columns.map((c) => values[c]));
    if (def.imageField) cleanImages();
    const row = db.prepare(`SELECT * FROM ${resource} WHERE id = ?`).get(Number(result.lastInsertRowid));
    return sendJson(res, 201, row);
  }

  if (req.method === 'PUT' && id !== null) {
    if (!requireAdmin(req, res)) return;
    if (!db.prepare(`SELECT 1 FROM ${resource} WHERE id = ?`).get(id)) {
      return sendJson(res, 404, { error: 'Élément introuvable.' });
    }
    const { values, errors } = validate(def, await readJson(req));
    if (Object.keys(errors).length) return sendJson(res, 422, { error: 'Certains champs sont invalides.', errors });
    const assignments = columns.map((c) => `${c} = ?`).join(', ');
    db.prepare(`UPDATE ${resource} SET ${assignments}, updated_at = datetime('now') WHERE id = ?`).run(
      ...columns.map((c) => values[c]),
      id,
    );
    if (def.imageField) cleanImages();
    return sendJson(res, 200, db.prepare(`SELECT * FROM ${resource} WHERE id = ?`).get(id));
  }

  if (req.method === 'DELETE' && id !== null) {
    if (!requireAdmin(req, res)) return;
    const result = db.prepare(`DELETE FROM ${resource} WHERE id = ?`).run(id);
    if (!result.changes) return sendJson(res, 404, { error: 'Élément introuvable.' });
    if (def.imageField) cleanImages();
    res.writeHead(204, { 'Cache-Control': 'no-store' });
    return res.end();
  }

  return sendJson(res, 405, { error: 'Méthode non autorisée.' });
}

/* ------------------------------------------------------------------ */
/* Fichiers statiques                                                  */
/* ------------------------------------------------------------------ */

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
};

const NOT_FOUND_PAGE = `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Page introuvable – Portfolio</title><script src="/js/theme.js"></script><link rel="stylesheet" href="/css/style.css"></head>
<body><main id="contenu" tabindex="-1"><div class="wrap"><h1>Page introuvable</h1>
<p>Cette page n’existe pas ou a été déplacée.</p><p><a href="/index.html">Retourner à l’accueil</a></p></div></main></body></html>`;

function serveStatic(req, res, url) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' });
    return res.end();
  }

  let pathname;
  try {
    pathname = decodeURIComponent(url.pathname);
  } catch {
    res.writeHead(400);
    return res.end();
  }
  if (pathname.includes('\0')) {
    res.writeHead(400);
    return res.end();
  }
  if (pathname.endsWith('/')) pathname += 'index.html';

  const file = path.join(PUBLIC_DIR, path.normalize(pathname));
  if (!file.startsWith(PUBLIC_DIR + path.sep)) {
    res.writeHead(403);
    return res.end();
  }

  fs.stat(file, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(req.method === 'HEAD' ? undefined : NOT_FOUND_PAGE);
    }
    const isFont = path.extname(file).toLowerCase().startsWith('.woff');
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream',
      'Content-Length': stats.size,
      'Cache-Control': isFont ? 'public, max-age=604800' : 'no-cache',
    });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(file).pipe(res);
  });
}

/* ------------------------------------------------------------------ */
/* Démarrage                                                           */
/* ------------------------------------------------------------------ */

const server = http.createServer(async (req, res) => {
  setSecurityHeaders(res);
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname === '/api' || url.pathname.startsWith('/api/')) return await handleApi(req, res, url);
    return serveStatic(req, res, url);
  } catch (error) {
    if (error && error.status) return sendJson(res, error.status, { error: error.message });
    if (/UNIQUE constraint failed/.test(String(error && error.message))) {
      return sendJson(res, 409, { error: 'Cet élément existe déjà.' });
    }
    console.error(error);
    return sendJson(res, 500, { error: 'Erreur interne du serveur.' });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Portfolio disponible sur http://${HOST}:${PORT}`);
  console.log(`Espace d’administration : http://${HOST}:${PORT}/admin.html`);
  if (OPEN_ADMIN) console.log('Mode local : l’administration est ouverte sans mot de passe, uniquement depuis cet ordinateur.');
  if (process.env.LOCAL_ADMIN === '1' && !OPEN_ADMIN) {
    console.log('LOCAL_ADMIN ignoré : il n’est accepté que lorsque HOST vaut 127.0.0.1. Un mot de passe reste nécessaire.');
  }
  if (passwordWasGenerated) {
    console.log(`Mot de passe administrateur (valable jusqu’à l’arrêt du serveur) : ${adminPassword}`);
    console.log('Pour fixer votre propre mot de passe : ADMIN_PASSWORD="votre-mot-de-passe" npm start');
  }
});

function shutdown() {
  server.close(() => {
    db.close();
    process.exit(0);
  });
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

'use strict';

/**
 * Génère le site statique dans le dossier "docs" (ou un autre dossier passé en argument).
 *
 * Ce dossier n'a besoin ni de Node.js ni d'une base de données :
 *   - il s'ouvre par un double-clic sur docs/index.html (PC du jury, clé USB) ;
 *   - il se publie tel quel sur GitHub Pages (Settings > Pages > dossier /docs).
 *
 * Les contenus sont écrits dans docs/data.js, les captures d'écran dans docs/images/.
 * Le dossier est recréé à chaque export : ne le modifiez pas à la main.
 */

const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { SCHEMA } = require('./schema');

const ROOT = __dirname;
const PUBLIC_DIR = path.join(ROOT, 'public');
const DB_PATH = process.env.DB_PATH || path.join(ROOT, 'db', 'portfolio.db');
const OUT_DIR = path.resolve(ROOT, process.argv[2] || 'docs');

// Pages et fichiers réservés à l'administration : absents du site exporté.
const ADMIN_FILES = new Set([path.join(PUBLIC_DIR, 'admin.html'), path.join(PUBLIC_DIR, 'js', 'admin.js')]);
const IMAGE_EXTENSIONS = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' };

function fail(message) {
  console.error(`\nErreur : ${message}\n`);
  process.exit(1);
}

// Garde-fou : on ne supprime que le dossier de sortie, jamais le code ni la base.
const protectedDirs = [PUBLIC_DIR, path.join(ROOT, 'db')];
if (
  !OUT_DIR.startsWith(ROOT + path.sep) || // doit être un sous-dossier du portfolio (donc jamais le portfolio lui-même)
  protectedDirs.some((dir) => OUT_DIR === dir || OUT_DIR.startsWith(dir + path.sep))
) {
  fail(`le dossier de sortie « ${OUT_DIR} » n’est pas autorisé. Utilisez un sous-dossier du portfolio, par exemple « docs ».`);
}
if (!fs.existsSync(DB_PATH)) {
  fail('la base de données est introuvable. Lancez d’abord Demarrer.bat une fois, puis recommencez.');
}

/* ---------- Lecture de la base ---------- */

const db = new DatabaseSync(DB_PATH);
const data = {};
try {
  for (const [name, def] of Object.entries(SCHEMA)) {
    const rows = def.single
      ? db.prepare(`SELECT * FROM ${name} WHERE id = 1`).get()
      : db.prepare(`SELECT * FROM ${name} ORDER BY ${def.order}`).all();
    const clean = (row) => {
      const copy = { ...row };
      delete copy.created_at;
      delete copy.updated_at;
      return copy;
    };
    data[name] = def.single ? clean(rows) : rows.map(clean);
  }
} catch (error) {
  fail(`la base n’est pas à jour (${error.message}). Lancez Demarrer.bat une fois, puis recommencez.`);
}

/* ---------- Dossier de sortie ---------- */

fs.rmSync(OUT_DIR, { recursive: true, force: true });
fs.cpSync(PUBLIC_DIR, OUT_DIR, { recursive: true, filter: (source) => !ADMIN_FILES.has(source) });

// Captures d'écran : un fichier par image utilisée, référencé par un chemin relatif.
const imageStmt = db.prepare('SELECT mime, data FROM images WHERE id = ?');
let imageCount = 0;
for (const projet of data.projets) {
  if (!projet.image_id) continue;
  const image = imageStmt.get(projet.image_id);
  if (!image) continue;
  fs.mkdirSync(path.join(OUT_DIR, 'images'), { recursive: true });
  const fileName = `${projet.image_id}.${IMAGE_EXTENSIONS[image.mime]}`;
  fs.writeFileSync(path.join(OUT_DIR, 'images', fileName), Buffer.from(image.data));
  projet.image_url = `images/${fileName}`;
  imageCount += 1;
}
db.close();

// Les données sont dans un fichier .js (et non .json) : il se charge aussi par un double-clic sur la page.
fs.writeFileSync(
  path.join(OUT_DIR, 'data.js'),
  `// Fichier généré par export.js : ne pas modifier à la main.\nwindow.PORTFOLIO_DATA = ${JSON.stringify(data, null, 1)};\n`,
);
fs.writeFileSync(path.join(OUT_DIR, '.nojekyll'), '');

// Pages : branchent data.js et retirent le lien vers l'administration.
let pageCount = 0;
for (const file of fs.readdirSync(OUT_DIR).filter((name) => name.endsWith('.html'))) {
  const filePath = path.join(OUT_DIR, file);
  const html = fs
    .readFileSync(filePath, 'utf8')
    .replace(/\s*<p><a href="admin\.html">[^<]*<\/a><\/p>/g, '')
    .replace('<script src="js/app.js" defer></script>', '<script src="data.js"></script>\n  <script src="js/app.js" defer></script>');
  fs.writeFileSync(filePath, html);
  pageCount += 1;
}

const total = (name) => (Array.isArray(data[name]) ? data[name].length : 0);
console.log('\nSite statique généré dans : ' + OUT_DIR);
console.log(
  `  ${pageCount} pages, ${total('veilles')} veilles, ${total('sujets')} sujets, ${total('projets')} projets, ` +
    `${total('stages')} stages, ${total('formations')} formations, ${imageCount} image(s)`,
);
console.log('\nPour le voir : double-cliquez sur docs\\index.html');
console.log('Pour le publier : voir la section « Mettre en ligne sur GitHub » du README.\n');

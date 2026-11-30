-- Schéma de la base de données du portfolio (SQLite).
-- Ce fichier est exécuté à chaque démarrage du serveur : tout est écrit avec
-- "IF NOT EXISTS", il ne détruit donc jamais vos données.
-- (Les colonnes ajoutées après coup à une ancienne base sont gérées par server.js.)

PRAGMA foreign_keys = ON;

-- Petite table technique : mémorise que les données de départ ont déjà été insérées.
CREATE TABLE IF NOT EXISTS meta (
  cle    TEXT PRIMARY KEY,
  valeur TEXT NOT NULL
);

-- Images (captures d'écran des projets), stockées dans la base :
-- une seule sauvegarde suffit pour tout récupérer.
CREATE TABLE IF NOT EXISTS images (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  mime       TEXT NOT NULL CHECK (mime IN ('image/png', 'image/jpeg', 'image/webp')),
  data       BLOB NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Votre présentation (une seule ligne, id = 1).
CREATE TABLE IF NOT EXISTS profil (
  id              INTEGER PRIMARY KEY CHECK (id = 1),
  nom             TEXT NOT NULL DEFAULT 'Votre Nom',
  titre           TEXT,
  recherche       TEXT,   -- phrase d'accroche : "Recherche un stage de ..."
  presentation    TEXT,
  email           TEXT,
  github          TEXT,
  linkedin        TEXT,
  langues         TEXT,   -- liste séparée par des virgules
  centres_interet TEXT,   -- liste séparée par des virgules
  updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

INSERT OR IGNORE INTO profil (id, nom, titre, presentation)
VALUES (
  1,
  'Votre Nom',
  'Votre titre ou votre formation',
  'Présentez-vous en quelques phrases : votre parcours, ce qui vous motive et ce que vous cherchez.

Séparez les paragraphes par une ligne vide.'
);

-- Veille technologique : les articles et sujets que vous suivez.
CREATE TABLE IF NOT EXISTS veilles (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  titre            TEXT NOT NULL,
  theme            TEXT,          -- sujet de veille (même nom que dans la table sujets)
  categorie        TEXT,          -- thème ou risque propre à cette actualité
  source           TEXT,
  url              TEXT,
  resume           TEXT NOT NULL,
  a_retenir        TEXT,
  limite           TEXT,          -- précision ou limite de l'information
  date_publication TEXT NOT NULL
    CHECK (date_publication GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
  date_precision   TEXT           -- NULL = jour exact ; 'mois' ou 'annee' si le jour est inconnu
    CHECK (date_precision IS NULL OR date_precision IN ('mois', 'annee')),
  created_at       TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at       TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_veilles_date ON veilles (date_publication DESC);

-- Sujets de veille : problématique, synthèse et méthode.
CREATE TABLE IF NOT EXISTS sujets (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  nom           TEXT NOT NULL UNIQUE,
  problematique TEXT,
  periode       TEXT,
  synthese      TEXT,
  methode       TEXT,
  created_at    TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Projets réalisés.
CREATE TABLE IF NOT EXISTS projets (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  titre        TEXT NOT NULL,
  description  TEXT NOT NULL,
  technologies TEXT,            -- liste séparée par des virgules : "HTML, CSS, SQL"
  image_id     INTEGER REFERENCES images (id) ON DELETE SET NULL,
  image_alt    TEXT,            -- description de l'image, obligatoire si une image est présente
  lien_demo    TEXT,
  lien_code    TEXT,
  date_debut   TEXT NOT NULL
    CHECK (date_debut GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
  date_fin     TEXT
    CHECK (date_fin IS NULL OR date_fin >= date_debut),
  created_at   TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at   TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_projets_date ON projets (date_debut DESC);

-- Stages effectués.
CREATE TABLE IF NOT EXISTS stages (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  entreprise  TEXT NOT NULL,
  poste       TEXT NOT NULL,
  lieu        TEXT,
  date_debut  TEXT NOT NULL
    CHECK (date_debut GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
  date_fin    TEXT
    CHECK (date_fin IS NULL OR date_fin >= date_debut),
  description TEXT NOT NULL,
  competences TEXT,             -- liste séparée par des virgules
  created_at  TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_stages_date ON stages (date_debut DESC);

-- Formations et diplômes (passés, en cours ou à venir).
CREATE TABLE IF NOT EXISTS formations (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  intitule      TEXT NOT NULL,
  etablissement TEXT,
  periode       TEXT NOT NULL,  -- texte libre, par exemple "2026 - 2027"
  statut        TEXT,           -- par exemple "En cours" ou "À venir"
  created_at    TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Compétences, regroupées par catégorie.
CREATE TABLE IF NOT EXISTS competences (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  categorie  TEXT NOT NULL,
  elements   TEXT NOT NULL,     -- liste séparée par des virgules
  ordre      INTEGER,           -- plus petit = affiché en premier
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

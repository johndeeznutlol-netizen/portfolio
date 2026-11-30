-- Données de départ issues du CV de Willy Chen.
-- Exécuté une seule fois (voir server.js). Ensuite, tout se modifie depuis admin.html.
-- Les apostrophes typographiques (’) évitent d'avoir à échapper les guillemets en SQL.

-- Retire les exemples de la première version (seulement ceux qui n'ont pas été modifiés).
DELETE FROM stages  WHERE entreprise LIKE 'Exemple :%';
DELETE FROM projets WHERE titre      LIKE 'Exemple :%';

-- Profil (uniquement s'il n'a pas déjà été rempli à la main).
UPDATE profil SET
  nom             = 'Willy Chen',
  titre           = 'Étudiant en BTS SIO, option SLAM',
  recherche       = 'Recherche un stage de développeur fullstack',
  presentation    = 'Étudiant en BTS SIO option SLAM au lycée Louise Michel de Bobigny, je recherche un stage de développeur fullstack.

J’ai déjà travaillé sur l’accessibilité numérique de l’université d’Évry Paris-Saclay (RGAA, DSFR) et sur la maintenance de contenu d’un site e-commerce. À partir de 2027, je poursuivrai mes études avec un Bachelor à Ynov Campus Paris-Nanterre.',
  email           = 'chenwillyfr@gmail.com',
  langues         = 'Anglais : B2, Français : B1, Chinois : B1',
  centres_interet = 'IA, Design, Musique, Photographie, Sports de raquette, Jeux vidéo',
  updated_at      = datetime('now')
WHERE id = 1 AND nom = 'Votre Nom';

INSERT INTO formations (intitule, etablissement, periode, statut) VALUES
  ('BTS SIO, option SLAM', 'Lycée Louise Michel, Bobigny', '2026 - 2027', 'En cours'),
  ('Bachelor', 'Ynov Campus Paris-Nanterre', '2027 - 2028', 'À venir'),
  ('Bac STI2D', 'Lycée Le Corbusier, Aubervilliers', '2023 - 2024', NULL);

INSERT INTO competences (categorie, elements, ordre) VALUES
  ('Langages de programmation', 'HTML, CSS, SQL, TypeScript, Java, Python, PHP, C#', 1),
  ('Développement d’application', 'Next.js, Node.js, React', 2),
  ('Cybersécurité et pentest', 'Kali, John the Ripper', 3),
  ('Administration et réseau', 'Installation de serveur web, VirtualBox, Docker', 4),
  ('Outils de développement', 'Visual Studio Code, IntelliJ IDEA, Android Studio', 5),
  ('Gestion de projet', 'Git, GitHub, GitLab, Taiga.io, Gantt', 6);

INSERT INTO stages (entreprise, poste, lieu, date_debut, date_fin, description, competences) VALUES
  ('Université Evry Paris-Saclay',
   'Assistance en accessibilité numérique',
   'Évry-Courcouronnes',
   '2026-01-01', '2026-02-28',
   'Rigueur et respect des normes (RGAA) :

- Identifier les erreurs d’accessibilité numérique.
- Proposer des corrections.
- Classer toutes les informations dans un tableau Excel.

Respect des chartes graphiques (DSFR) :

- Deux formulaires de procès-verbal (perte et remise de badge) réalisés avec le DSFR, pour produire des interfaces officielles pour l’université.',
   'RGAA, DSFR, Accessibilité numérique, Excel'),
  ('A Et E',
   'Assistance sur site e-commerce',
   'Aubervilliers',
   '2025-05-01', '2025-06-30',
   'Maintenance de contenu :

- Mettre à jour les fiches produits (titre, description, prix, photos).
- Vérifier que les produits sont correctement affichés.
- Aider à corriger les erreurs de stock ou de disponibilité.

Capacité d’analyse et résolution de problèmes :

- Identifier les bugs et les remonter à l’équipe de développement.
- Tester les nouvelles fonctionnalités ou mises à jour du site.
- Surveiller les performances du site (pages lentes, liens cassés).',
   'Maintenance de contenu, Tests, Résolution de problèmes');

INSERT INTO projets (titre, description, technologies, date_debut, date_fin) VALUES
  ('Formulaires de procès-verbal (DSFR)',
   'Deux formulaires de procès-verbal, pour la perte et la remise de badge, réalisés avec le système de design de l’État (DSFR) afin de produire des interfaces officielles pour l’université d’Évry Paris-Saclay.

Projet réalisé pendant mon stage en accessibilité numérique.',
   'DSFR, RGAA',
   '2026-01-01', '2026-02-28');

INSERT INTO meta (cle, valeur) VALUES ('seed_cv_v1', '1');

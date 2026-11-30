# Portfolio

Portfolio avec veilles, projets, stages, parcours et compétences. Les contenus sont dans une base de données SQL et se modifient depuis un espace d’administration, sans toucher au code.

**Langages :** HTML, CSS, JavaScript (navigateur et Node.js), SQL (SQLite).
**Dépendances :** aucune. Node.js 22.13 ou plus récent n’est nécessaire que sur **votre** ordinateur, pour modifier les contenus.

## Les trois usages, en bref

| Je veux… | Je fais… | Il faut Node.js ? |
| --- | --- | --- |
| **Présenter devant le jury** | Ouvrir `docs/index.html` (double-clic) | Non |
| **Mettre en ligne sur GitHub** | Envoyer le dossier `docs` et activer GitHub Pages | Non |
| **Modifier mes contenus** | Double-cliquer sur `Demarrer.bat`, puis `Exporter.bat` | Oui, sur mon PC |

## Présenter devant le jury (PC sans outil de code)

Le dossier **`docs`** est un site complet qui n’a besoin ni de serveur, ni de base de données, ni de Node.js.

1. Copiez le dossier `docs` sur une clé USB (ou envoyez-le par e-mail en `.zip`).
2. Sur le PC du jury, double-cliquez sur `docs/index.html` : le portfolio s’ouvre dans le navigateur.
3. Vous pouvez aussi simplement ouvrir l’adresse GitHub Pages (voir plus bas) si le PC est connecté à Internet.

Conseil : testez une fois sur un autre ordinateur avant le jour J, et gardez les deux solutions sous la main (clé USB et adresse en ligne).

## Modifier mes contenus (sur mon PC)

1. Double-cliquez sur **`Demarrer.bat`** : le portfolio s’ouvre dans le navigateur. Aucun mot de passe : l’administration n’est accessible que depuis cet ordinateur.
2. Ajoutez `/admin.html` à l’adresse pour modifier vos contenus (lien « Espace d’administration » en bas de chaque page).
3. Choisissez une rubrique : Veilles, Sujets de veille, Projets, Stages, Formations, Compétences ou Profil. Utilisez le formulaire pour ajouter, ou les boutons « Modifier » et « Supprimer » de la liste.
4. Quand vous avez fini, fermez la fenêtre noire de `Demarrer.bat`, puis double-cliquez sur **`Exporter.bat`** : le dossier `docs` est mis à jour avec vos nouveaux contenus.

Autres façons de lancer : `npm.cmd start` (avec `ADMIN_PASSWORD="..."` pour exiger un mot de passe), ou `node server.js`.

**Veilles :** chaque actualité se rattache à un *sujet* par son nom (champ « Sujet de veille »). La problématique, la synthèse et la méthode d’un sujet se saisissent dans la rubrique « Sujets de veille ». Si vous ne connaissez que le mois ou l’année d’une actualité, choisissez-le dans « Précision de la date » : le site n’affichera pas de jour.

**Capture d’écran d’un projet :** dans la rubrique Projets, choisissez une image PNG, JPEG ou WebP (4 Mo maximum) et décrivez-la dans le champ qui suit. La description est obligatoire : elle est lue par les lecteurs d’écran.

**Descriptions :** séparez les paragraphes par une ligne vide. Pour une liste, commencez chaque ligne par `- ` et laissez une ligne vide avant et après. Une ligne qui se termine par `:` s’affiche en gras comme un petit titre.

## Mettre en ligne sur GitHub

GitHub Pages publie gratuitement le dossier `docs`.

1. Créez un compte sur <https://github.com>, puis un nouveau dépôt **public** (bouton « New repository »), par exemple `portfolio`.
2. Sur la page du dépôt, cliquez sur « uploading an existing file » et glissez-y le contenu du dossier du portfolio (dont le dossier `docs`). Validez avec « Commit changes ».
3. Allez dans **Settings → Pages**. Sous « Build and deployment », choisissez **Deploy from a branch**, la branche **main** et le dossier **/docs**, puis « Save ».
4. Au bout d’une à deux minutes, le site est disponible à l’adresse `https://VOTRE-PSEUDO.github.io/portfolio/`.

Après chaque modification : `Exporter.bat`, puis renvoyez le dossier `docs` sur le dépôt (même méthode « Upload files », en remplaçant les fichiers).

Le site publié n’a **aucune page d’administration** : les modifications se font toujours sur votre PC. Votre adresse postale et votre numéro de téléphone ne sont volontairement pas affichés (un site public est visible par tout le monde) ; seule l’adresse e-mail est publiée. Vous pouvez la retirer, ou ajouter GitHub et LinkedIn, dans la rubrique Profil.

## Mettre à jour depuis une ancienne version

Copiez votre ancien fichier `db/portfolio.db` dans le dossier `db/` de la nouvelle version. Au démarrage, la base est mise à jour toute seule : vos contenus sont conservés, les nouvelles tables et colonnes sont ajoutées, les exemples non modifiés des versions précédentes sont remplacés par les données du CV et des fichiers de veille.

## Organisation des fichiers

| Fichier | Rôle |
| --- | --- |
| `Demarrer.bat` | Lance le portfolio en local et l’ouvre dans le navigateur. |
| `Exporter.bat` | Génère le dossier `docs` (site sans serveur). |
| `docs/` | Site statique prêt pour le jury et GitHub Pages. Généré : ne pas modifier à la main. |
| `db/schema.sql` | Création des tables (SQL). Sûr à relancer : ne supprime rien. |
| `db/seed.sql`, `db/seed_veilles.sql` | Données de départ (CV, veilles), insérées une seule fois. |
| `db/portfolio.db` | Votre base de données, créée au premier démarrage. Contient aussi les images. |
| `schema.js` | Description des rubriques, partagée par le serveur, l’administration et l’export. |
| `server.js` | Serveur et API (JavaScript, Node.js). |
| `export.js` | Génération du site statique. |
| `public/*.html` | Pages du site. |
| `public/css/style.css` | Styles, thèmes sombre et clair. |
| `public/js/app.js` | Affichage des contenus (depuis l’API ou depuis `docs/data.js`). |
| `public/js/admin.js` | Formulaires de l’espace d’administration. |
| `public/js/theme.js` | Bouton « Mode clair ». |
| `public/fonts/` | Police Poppins (licence SIL OFL, voir `LICENSE.txt`). |

Pour ajouter un champ : ajoutez la colonne dans `db/schema.sql` (et un `ensureColumn` dans `server.js` pour les bases existantes), puis le champ dans `schema.js`, et enfin son affichage dans `public/js/app.js`.

## Sauvegarde

Copiez le fichier `db/portfolio.db`. C’est le seul fichier qui contient vos données, images comprises. Il peut aussi être envoyé sur GitHub avec le reste du dossier : il ne contient aucun mot de passe.

## Mot de passe et sécurité

- `Demarrer.bat` active le mode local (`LOCAL_ADMIN=1`) : pas de mot de passe, mais le serveur n’écoute que votre ordinateur (`127.0.0.1`) et refuse toute écriture venant d’un autre site ouvert dans le navigateur. Ce mode est ignoré si `HOST` n’est pas `127.0.0.1`.
- Pour héberger vous-même le serveur (ce n’est pas nécessaire avec GitHub Pages), définissez `HOST=0.0.0.0` et un `ADMIN_PASSWORD` solide, et servez le site en HTTPS.

## Accessibilité numérique

Le site vise le niveau AA des WCAG 2.2 (base du RGAA) :

- Langue de la page déclarée, titre unique par page, un seul `h1`, hiérarchie de titres respectée.
- Lien d’évitement « Aller au contenu principal », repères (`header`, `nav`, `main`, `footer`), page courante signalée avec `aria-current`.
- Navigation complète au clavier, focus toujours visible (3 px), cibles d’au moins 44 px.
- Contrastes calculés : au moins 7:1 pour le texte et 4,1:1 pour les bordures de champs, dans les deux thèmes. Thème sombre par défaut, bouton « Mode clair » dans l’en-tête, choix mémorisé.
- Tailles en `rem` : le texte s’agrandit avec les réglages du navigateur, mise en page fluide jusqu’à 320 px sans défilement horizontal.
- Mouvement réduit respecté, mode couleurs forcées et contraste renforcé pris en charge.
- Les captures d’écran ont toutes une description (obligatoire à l’enregistrement). Les éléments décoratifs sont masqués aux lecteurs d’écran.
- Blocs repliables natifs (`details`) avec une flèche visible, utilisables au clavier et au lecteur d’écran.
- Liens externes annoncés « s’ouvre dans un nouvel onglet » pour les lecteurs d’écran.
- Formulaires : chaque champ a une étiquette, les champs obligatoires sont indiqués par écrit, les erreurs sont décrites en texte, listées dans un résumé qui reçoit le focus et reliées aux champs.
- Messages de statut annoncés par des zones `role="status"`.

Un contrôle automatique ne remplace pas un vrai test. Avant de présenter le site, vérifiez au moins : navigation uniquement au clavier, zoom à 200 %, lecteur d’écran (NVDA ou VoiceOver), et un passage avec l’extension axe DevTools ou Lighthouse.

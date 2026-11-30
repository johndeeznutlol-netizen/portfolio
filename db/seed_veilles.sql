-- Veilles importées depuis les deux classeurs Excel (réalité augmentée, sécurité du code généré par l'IA).
-- Exécuté une seule fois (voir server.js). Ensuite, tout se modifie depuis admin.html
-- (rubriques « Sujets de veille » et « Veilles »).
-- Les mémos de vérification des classeurs ne sont pas publiés.

-- Retire les veilles d'exemple de la première version (seulement celles qui n'ont pas été modifiées).
DELETE FROM veilles WHERE titre LIKE 'Exemple :%';

INSERT INTO sujets (nom, problematique, periode, synthese, methode) VALUES
  ('Réalité augmentée', 'Comment les lunettes et applications de réalité augmentée évoluent-elles pour intégrer des informations numériques dans notre environnement réel ?', 'Année scolaire 2024-2025 : juin 2024 à septembre 2025, avec quelques actualités publiées pendant cette période pour suivre les annonces et tendances.', 'Définition :

La réalité augmentée ajoute des éléments numériques (texte, images, objets 3D, indications) à la perception du monde réel, via un smartphone, une tablette ou des lunettes. Contrairement à la VR, elle ne remplace pas entièrement l''environnement réel.

Tendances :

- Les lunettes AR deviennent plus autonomes et cherchent à se rapprocher de lunettes classiques, avec des interactions par gestes, voix et suivi de l''environnement.
- Les fabricants développent des puces et systèmes dédiés pour stabiliser les éléments virtuels et gérer l''affichage spatial.
- La combinaison AR + IA permet des fonctions comme la traduction, la reconnaissance d''objets, la navigation et l''assistance contextuelle.
- Les études de marché de 2025 signalent un regain d''intérêt pour les lunettes AR, même si les catégories de produits et les méthodes de mesure diffèrent.

Conclusion :

En 2024-2025, la réalité augmentée progresse surtout autour des lunettes connectées, de l''affichage spatial et de l''association avec l''IA. Les principaux défis restent le poids, l''autonomie, le prix, le confort, la qualité d''affichage et la disponibilité d''applications réellement utiles.

Périmètre :

Certaines annonces utilisent les termes XR, spatial computing ou réalité mixte. Elles ne sont pas automatiquement de la RA pure. La ligne visionOS 2 est indiquée comme actualité connexe ; les casques VR et les actualités uniquement VR ne sont pas retenus.', 'Sources principales :

Snap Newsroom, Meta, XREAL, Rokid, Counterpoint Research, Apple Newsroom.

Mots-clés en français :

réalité augmentée ; lunettes de réalité augmentée ; affichage tête haute ; superposition 3D ; applications AR ; réalité augmentée et intelligence artificielle.

Mots-clés en anglais :

augmented reality glasses; optical see-through AR; spatial display; AR smart glasses; AR wearables; AR + AI.

Outils de veille :

Google Alerts pour les alertes par mots-clés ; Feedly ou Inoreader pour suivre les flux RSS des fabricants et médias spécialisés.

Limite de la sélection :

Il s''agit d''une sélection d''actualités représentatives, pas d''un inventaire exhaustif. Les annonces commerciales décrivent les fonctionnalités annoncées par les fabricants ; les chiffres de marché proviennent d''estimations de cabinets d''études.'),
  ('Sécurité du code généré par l’IA', 'Le code généré par l''intelligence artificielle représente-t-il un risque pour la sécurité des applications informatiques ?', 'Janvier 2025 – 29 novembre 2026', 'Principaux risques identifiés :

- Code vulnérable : Le code peut fonctionner tout en contenant des failles (ex. injection SQL, XSS, contrôles insuffisants).
- Dépendances malveillantes ou inventées : Une IA peut suggérer un package inexistant ou peu fiable, qu''un attaquant pourrait exploiter.
- Fuite de secrets : Des clés API, jetons ou mots de passe peuvent être exposés dans le code ou les journaux.
- Permissions excessives : Un agent IA disposant de trop de droits peut accéder à des fichiers, outils ou données sensibles.
- Confiance excessive : Accepter le code sans le comprendre ni le tester augmente le risque de mettre une faille en production.

Bonnes pratiques à retenir :

- Relire et comprendre tout code généré avant de l''intégrer.
- Vérifier la provenance et la réputation des dépendances proposées.
- Ne jamais placer de secrets dans le code source ; utiliser des variables d''environnement ou un gestionnaire de secrets.
- Utiliser des requêtes préparées, valider les entrées et appliquer des contrôles d''accès.
- Exécuter des tests, une analyse statique (SAST) et, si nécessaire, des tests dynamiques (DAST).
- Limiter les permissions des agents IA et contrôler leurs actions.

Conclusion provisoire :

L''IA accélère le développement, mais ne garantit pas la sécurité du code. Elle doit être considérée comme une aide : le développeur reste responsable de la revue, des tests et de la validation avant mise en production.', 'Périmètre :

Développement logiciel, code généré par IA, assistants de programmation, agents IA, dépendances et sécurité applicative.

Sources consultées ou à suivre :

OWASP, ENISA, Snyk, Veracode, USENIX, ACM, Springer, IEEE Xplore, Cloud Security Alliance.

Mots-clés en français :

code généré par IA ; sécurité du code ; vulnérabilités ; injection SQL ; XSS ; dépendance malveillante ; assistant de programmation.

Mots-clés en anglais :

AI-generated code security; insecure code generation; AI coding assistant vulnerabilities; package hallucination; AI agent security.

Outils de veille :

Google Alerts pour recevoir des alertes par mots-clés ; Feedly et Inoreader pour centraliser des flux RSS et classer les articles.');

INSERT INTO veilles (titre, theme, categorie, source, url, resume, a_retenir, limite, date_publication, date_precision) VALUES
  ('visionOS 2 : nouvelles fonctions spatiales et gestes', 'Réalité augmentée', 'Logiciel / interaction spatiale', 'Apple Newsroom', 'https://www.apple.com/newsroom/2024/06/visionos-2-brings-new-spatial-computing-experiences-to-apple-vision-pro/', 'Apple présente visionOS 2 : nouvelles interactions par gestes, photos spatiales créées à partir de photos classiques et outils pour les développeurs. C''est surtout une actualité de calcul spatial/mixte, avec des usages proches de la RA ; elle est moins directement centrée sur des lunettes AR.', 'La RA ne concerne pas seulement les lunettes : les interfaces spatiales et la compréhension de l''environnement sont aussi des axes d''évolution.', 'À garder comme actualité connexe : le produit Vision Pro est un casque de réalité mixte, pas des lunettes AR légères.', '2024-06-10', NULL),
  ('Lancement de la 5e génération de Spectacles et de Snap OS', 'Réalité augmentée', 'Lunettes AR / interaction naturelle', 'Snap Newsroom', 'https://newsroom.snap.com/sps-2024-spectacles-snapos?enableDeviceSpecificMedia=ndmk7&lang=fr-FR', 'Snap présente des lunettes autonomes et transparentes de réalité augmentée. Elles affichent des éléments numériques dans l''environnement réel, utilisent les Lenses et se pilotent notamment avec les mains et la voix. Elles sont proposées dans le cadre d''un programme destiné aux développeurs.', 'Les lunettes AR nécessitent un système d''exploitation et des outils de création d''expériences adaptés.', 'Source officielle de Snap ; annonce du 17 septembre 2024.', '2024-09-17', NULL),
  ('Orion : prototype de véritables lunettes de réalité augmentée', 'Réalité augmentée', 'Lunettes AR / miniaturisation / affichage', 'Meta', 'https://www.meta.com/blog/orion-ar-glasses-augmented-reality/', 'Meta dévoile Orion, un prototype de lunettes AR qui superpose des éléments 2D et 3D au monde réel. Le projet utilise des lentilles et des projecteurs miniaturisés, et explore les interactions par gestes et bracelet.', 'Le défi de la RA est de réunir champ de vision, qualité d''affichage, autonomie et format proche de lunettes classiques.', 'Prototype de recherche et développement, pas un produit grand public commercialisé.', '2024-09-25', NULL),
  ('Présentation des lunettes XREAL One avec puce spatiale X1', 'Réalité augmentée', 'Lunettes AR / puce dédiée / affichage spatial', 'XREAL', 'https://www.prnewswire.com/news-releases/introducing-xreal-one-series-worlds-first-cinematic-ar-glasses-with-x1-independent-spatial-computing-chip-for-complete-spatial-screen-control-302322181.html', 'XREAL annonce la série One, des lunettes AR intégrant la puce X1. Elles peuvent stabiliser et positionner un écran virtuel dans l''espace et se connecter à différents appareils via USB-C. La gamme met l''accent sur l''affichage spatial et le confort visuel.', 'L''intégration de calcul directement dans les lunettes peut réduire la dépendance à un appareil externe et améliorer l''expérience.', 'Annonce officielle du 4 décembre 2024 ; disponibilité et fonctionnalités peuvent varier selon le modèle.', '2024-12-04', NULL),
  ('Le marché des lunettes AR pourrait rebondir en 2025', 'Réalité augmentée', 'Marché / adoption / AR + IA', 'Counterpoint Research', 'https://counterpointresearch.com/en/insights/global-xr-arvr-headsets-market-2024', 'Counterpoint indique que le marché des lunettes connectées AR a connu des difficultés en 2024, mais anticipe une croissance en 2025-2026 portée par l''arrivée de nouveaux acteurs et la convergence entre AR et IA.', 'La RA devient un marché suivi par les fabricants, avec des usages qui associent affichage contextuel et assistants intelligents.', 'Les chiffres de croissance sont des prévisions de cabinet d''étude, pas des résultats garantis.', '2025-03-18', NULL),
  ('Rokid présente ses solutions AR au CES 2025', 'Réalité augmentée', 'Lunettes AR / usages quotidiens', 'Rokid', 'https://global.rokid.com/blogs/news/ces-2025-highlights-how-rokid-nbsp-ai-and-ar-nbsp-innovation-redefine-smart-glasses', 'Rokid revient sur ses solutions présentées au CES 2025, notamment AR Spatial avec les lunettes Max 2 et la station Station 2. Le produit vise un grand écran virtuel et des usages de divertissement et de productivité.', 'Les usages de la RA se développent aussi pour le travail et le divertissement, pas uniquement pour les jeux.', 'Article récapitulatif publié le 18 juin 2025 sur la présentation CES 2025.', '2025-06-18', NULL),
  ('Rokid dévoile ses lunettes AI & AR', 'Réalité augmentée', 'Lunettes AR + IA / assistance contextuelle', 'Rokid / PR Newswire', 'https://www.prnewswire.com/news-releases/rokid-officially-launches-rokid-glasses-the-worlds-lightest-full-function-ai--ar-smart-glasses-302539782.html', 'Rokid présente des lunettes de 49 g combinant affichage AR, caméra et fonctions d''IA : traduction en temps réel, reconnaissance d''objets, navigation, transcription et notifications.', 'La RA peut afficher des informations utiles dans le champ de vision, tandis que l''IA interprète l''environnement ou les demandes de l''utilisateur.', 'Annonce de lancement du 27 août 2025 ; les fonctions dépendent des services et marchés disponibles.', '2025-08-27', NULL),
  ('Les livraisons de lunettes AR progressent au premier semestre 2025', 'Réalité augmentée', 'Marché / adoption / fabricants', 'Counterpoint Research', 'https://counterpointresearch.com/en/insights/global-vr-headset-market-in-h1-2025', 'Counterpoint rapporte une hausse de 50 % des livraisons mondiales de lunettes intelligentes AR au premier semestre 2025, notamment grâce à de nouveaux produits de XREAL et RayNeo. Le rapport distingue ce segment des casques VR, dont les livraisons reculent.', 'Cette donnée permet de suivre l''adoption commerciale des lunettes AR et de la distinguer de la VR.', 'Chiffre issu d''une estimation de marché Counterpoint ; ne pas confondre lunettes AR et lunettes connectées sans affichage.', '2025-09-25', NULL),
  ('We Have a Package for You!', 'Sécurité du code généré par l’IA', 'Dépendances malveillantes / hallucinations', 'USENIX Security 2025', 'https://www.usenix.org/conference/usenixsecurity25/presentation/spracklen', 'Une étude montre que les modèles d''IA peuvent inventer des noms de bibliothèques (packages) inexistantes. Un attaquant peut ensuite publier un package portant ce nom afin de piéger les développeurs.', 'Vérifier l''existence, l''éditeur et la réputation de chaque dépendance suggérée par une IA.', NULL, '2025-08-01', 'mois'),
  ('Security Vulnerabilities in AI-Generated JavaScript', 'Sécurité du code généré par l’IA', 'Code vulnérable', 'IEEE Xplore', 'https://ieeexplore.ieee.org/document/11130176/', 'Étude portant sur six modèles et 600 extraits JavaScript. Les auteurs signalent de nombreuses faiblesses de sécurité dans les codes générés.', 'Ne pas considérer un code qui fonctionne comme un code sûr ; effectuer une revue et des tests de sécurité.', NULL, '2025-08-26', NULL),
  ('Nx Malicious Package Security Incident', 'Sécurité du code généré par l’IA', 'Chaîne d''approvisionnement / secrets exposés', 'Snyk', 'https://snyk.io/blog/weaponizing-ai-coding-agents-for-malware-in-the-nx-malicious-package/', 'Un incident autour de packages Nx/NPM a impliqué le détournement d''un jeton et l''utilisation d''outils d''IA par un logiciel malveillant pour rechercher des données sensibles.', 'Protéger les jetons, limiter les permissions des workflows et contrôler les scripts et dépendances.', NULL, '2025-08-27', NULL),
  ('Security Weaknesses of Copilot-Generated Code', 'Sécurité du code généré par l’IA', 'Code vulnérable', 'ACM Digital Library', 'https://doi.org/10.1145/3716848', 'Étude portant sur des extraits de code attribués à Copilot et rapportant des faiblesses de sécurité dans plusieurs langages.', 'Faire relire le code généré et utiliser des outils d''analyse statique et de tests.', NULL, '2025-10-06', NULL),
  ('Security Vulnerabilities in AI-Generated Code', 'Sécurité du code généré par l’IA', 'Code vulnérable / qualité variable selon le langage', 'Springer', 'https://doi.org/10.1007/978-981-95-3537-8_9', 'Analyse de fichiers provenant de dépôts GitHub ; l''étude recense des occurrences de faiblesses de sécurité réparties dans plusieurs catégories.', 'Adapter les contrôles au langage et au contexte du projet.', NULL, '2025-10-20', NULL),
  ('GenAI Code Security Report – October 2025', 'Sécurité du code généré par l’IA', 'Code vulnérable', 'Veracode', 'https://www.veracode.com/wp-content/uploads/October-2025-GenAI-Code-Security-Report-Update.pdf', 'Rapport évaluant la sécurité du code produit par des modèles d''IA dans plusieurs langages. Il met en évidence la fréquence de vulnérabilités dans les résultats générés.', 'Tester le code généré avec des outils SAST/DAST et ne pas supprimer la revue humaine.', NULL, '2025-10-01', 'mois'),
  ('OWASP Top 10:2025 – Next Steps / risques liés au code généré', 'Sécurité du code généré par l’IA', 'Confiance excessive / validation insuffisante', 'OWASP', 'https://top10.owasp.org/2025/en/X01_2025-Next_Steps/', 'OWASP attire l''attention sur les risques liés à la confiance excessive dans le code produit par des outils d''IA et à l''absence de vérification.', 'Comprendre le code avant de l''intégrer et appliquer les pratiques de développement sécurisé.', NULL, '2025-01-01', 'annee'),
  ('Secure coding with AI: from detection to repair', 'Sécurité du code généré par l’IA', 'Détection et correction automatisées', 'Springer', 'https://link.springer.com/article/10.1007/s10664-026-10812-8', 'Étude sur la détection et la correction de vulnérabilités par différents modèles d''IA. Elle suggère des progrès, mais souligne la nécessité de contrôler les corrections.', 'L''IA peut aider à corriger, mais il faut tester et vérifier les correctifs avant leur mise en production.', NULL, '2026-03-13', NULL),
  ('Vibe Coding Security Debt', 'Sécurité du code généré par l’IA', 'Dette de sécurité / contrôles d''accès / secrets', 'Cloud Security Alliance', 'https://labs.cloudsecurityalliance.org/research/csa-research-note-ai-codegen-vulnerability-debt-20260406-csa/', 'Note de recherche alertant sur la dette de sécurité liée au développement rapide avec l''IA : contrôles d''accès manquants, secrets dans le code et autres défauts.', 'Inclure des revues de sécurité et des contrôles d''accès dans le cycle de développement.', NULL, '2026-04-06', NULL),
  ('GenAI Exploit Round-up Report Q1 2026', 'Sécurité du code généré par l’IA', 'Agents IA / permissions / injections de prompts', 'OWASP GenAI Security Project', 'https://genai.owasp.org/2026/04/14/owasp-genai-exploit-round-up-report-q1-2026/', 'Compilation d''incidents impliquant des systèmes et agents d''IA, avec des risques liés aux permissions excessives, aux injections de prompts et aux outils externes.', 'Limiter les permissions des agents et contrôler les actions qu''ils peuvent effectuer.', NULL, '2026-04-14', NULL),
  ('Securing LLM code generation', 'Sécurité du code généré par l’IA', 'Prévention des vulnérabilités', 'ScienceDirect', 'https://www.sciencedirect.com/science/article/pii/S0167642326000110', 'Recherche portant sur les méthodes de génération de code par LLM et sur l''utilisation de consignes pour réduire les vulnérabilités produites.', 'Des consignes de sécurité peuvent aider, mais ne remplacent pas les tests et la revue du code.', NULL, '2026-06-01', 'mois'),
  ('Shift-Left Security for AI-Generated Code', 'Sécurité du code généré par l’IA', 'Sécurité intégrée au développement', 'Journal of Cyber Security', 'https://www.techscience.com/JCS/v8n1/68477', 'Publication présentant une approche de sécurité intégrée tôt dans le développement, notamment avec des contrôles automatisés et des tests.', 'Déclencher les contrôles de sécurité dès les premières étapes et à chaque modification.', NULL, '2026-08-21', NULL),
  ('Technical Advisory – AI-assisted Software Development (draft)', 'Sécurité du code généré par l’IA', 'Gouvernance / permissions / dépendances', 'ENISA', 'https://www.enisa.europa.eu/sites/default/files/2026-09/ENISA%20Technical%20Advisory-AI-assisted-software-development-draft.pdf', 'Document de travail sur les risques du développement assisté par IA. Il recommande notamment de vérifier le code, limiter les permissions des agents et contrôler les dépendances.', 'Mettre en place des règles d''utilisation de l''IA et des contrôles techniques adaptés.', NULL, '2026-09-01', 'mois');

INSERT INTO meta (cle, valeur) VALUES ('seed_veilles_v1', '1');

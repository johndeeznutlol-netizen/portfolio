'use strict';

/**
 * Description des rubriques du portfolio.
 * Source unique : sert à valider les données côté serveur, à construire les formulaires de
 * l'administration et à générer le site statique (export.js).
 */

const LIST_HINT = 'Séparés par des virgules.';
const TEXT_HINT =
  'Séparez les paragraphes par une ligne vide. Pour une liste, commencez chaque ligne par « - » et laissez une ligne vide avant et après.';

const SCHEMA = {
  veilles: {
    label: 'Veilles',
    order: 'date_publication DESC, id DESC',
    titleFields: ['titre'],
    listField: 'date_publication',
    messages: {
      add: 'Ajouter une veille',
      saved: 'Veille enregistrée.',
      deleted: 'Veille supprimée.',
      empty: 'Aucune veille pour le moment.',
    },
    fields: {
      titre: { label: 'Titre', type: 'text', required: true, max: 200 },
      theme: { label: 'Sujet de veille', type: 'text', max: 80, hint: 'Écrivez exactement le nom du sujet (rubrique « Sujets de veille »). Il sert à regrouper et à filtrer les actualités.' },
      categorie: { label: 'Thème ou risque', type: 'text', max: 150, hint: 'Exemple : Lunettes AR, Code vulnérable.' },
      source: { label: 'Source', type: 'text', max: 120, hint: 'Nom du site ou du média.' },
      url: { label: 'Lien vers l’article', type: 'url', max: 500, hint: 'Adresse complète, qui commence par https://' },
      resume: { label: 'Résumé', type: 'textarea', required: true, max: 2000, hint: 'Ce que vous en retenez, avec vos propres mots.' },
      a_retenir: { label: 'À retenir', type: 'textarea', max: 1000, hint: 'Ce que cette actualité change ou apporte, en une ou deux phrases.' },
      limite: { label: 'Précision ou limite', type: 'textarea', max: 600, hint: 'Un point de vigilance sur la source ou l’information. Laissez vide si inutile.' },
      date_publication: { label: 'Date', type: 'date', required: true },
      date_precision: {
        label: 'Précision de la date',
        type: 'select',
        options: [
          { value: '', label: 'Jour exact' },
          { value: 'mois', label: 'Seulement le mois' },
          { value: 'annee', label: 'Seulement l’année' },
        ],
        hint: 'Si vous ne connaissez que le mois ou l’année, choisissez-le ici : le site n’affichera pas de jour. Saisissez alors le premier jour du mois ou de l’année dans le champ Date.',
      },
    },
  },
  sujets: {
    label: 'Sujets de veille',
    order: 'id',
    titleFields: ['nom'],
    listField: 'periode',
    messages: {
      add: 'Ajouter un sujet de veille',
      saved: 'Sujet enregistré.',
      deleted: 'Sujet supprimé.',
      empty: 'Aucun sujet de veille pour le moment.',
    },
    fields: {
      nom: { label: 'Nom du sujet', type: 'text', required: true, max: 80, hint: 'Les actualités se rattachent au sujet par ce nom exact.' },
      problematique: { label: 'Problématique', type: 'textarea', max: 1000 },
      periode: { label: 'Période étudiée', type: 'textarea', max: 300 },
      synthese: { label: 'Synthèse', type: 'textarea', max: 5000, hint: TEXT_HINT },
      methode: { label: 'Sources et méthode', type: 'textarea', max: 3000, hint: TEXT_HINT },
    },
  },
  projets: {
    label: 'Projets',
    order: 'date_debut DESC, id DESC',
    titleFields: ['titre'],
    listField: 'date_debut',
    imageField: 'image_id',
    imageAltField: 'image_alt',
    messages: {
      add: 'Ajouter un projet',
      saved: 'Projet enregistré.',
      deleted: 'Projet supprimé.',
      empty: 'Aucun projet pour le moment.',
    },
    fields: {
      titre: { label: 'Titre', type: 'text', required: true, max: 200 },
      description: { label: 'Description', type: 'textarea', required: true, max: 3000, hint: TEXT_HINT },
      technologies: { label: 'Technologies', type: 'text', max: 300, hint: 'Séparées par des virgules. Exemple : HTML, CSS, JavaScript, SQL.' },
      image_id: {
        label: 'Capture d’écran',
        type: 'image',
        hint: 'Image PNG, JPEG ou WebP de 4 Mo maximum. Une capture de la page d’accueil du projet convient très bien.',
      },
      image_alt: {
        label: 'Description de la capture d’écran',
        type: 'text',
        max: 250,
        hint: 'Obligatoire si vous ajoutez une image. Décrivez ce qu’on y voit pour les personnes qui ne peuvent pas la voir. Exemple : Page d’accueil du site avec le menu en haut et trois cartes de produits.',
      },
      lien_demo: { label: 'Lien vers la démonstration', type: 'url', max: 500, hint: 'Adresse complète, qui commence par https://' },
      lien_code: { label: 'Lien vers le code', type: 'url', max: 500, hint: 'Adresse complète, qui commence par https://' },
      date_debut: { label: 'Date de début', type: 'date', required: true },
      date_fin: { label: 'Date de fin', type: 'date', hint: 'Laissez vide si le projet est en cours.' },
    },
  },
  stages: {
    label: 'Stages',
    order: 'date_debut DESC, id DESC',
    titleFields: ['entreprise', 'poste'],
    listField: 'date_debut',
    messages: {
      add: 'Ajouter un stage',
      saved: 'Stage enregistré.',
      deleted: 'Stage supprimé.',
      empty: 'Aucun stage pour le moment.',
    },
    fields: {
      entreprise: { label: 'Entreprise', type: 'text', required: true, max: 150 },
      poste: { label: 'Poste ou intitulé du stage', type: 'text', required: true, max: 150 },
      lieu: { label: 'Lieu', type: 'text', max: 100 },
      date_debut: { label: 'Date de début', type: 'date', required: true, hint: 'Seuls le mois et l’année sont affichés. Choisissez le premier jour du mois si vous ne connaissez pas la date exacte.' },
      date_fin: { label: 'Date de fin', type: 'date', hint: 'Laissez vide si le stage est en cours.' },
      description: { label: 'Description et missions', type: 'textarea', required: true, max: 3000, hint: TEXT_HINT },
      competences: { label: 'Compétences travaillées', type: 'text', max: 300, hint: LIST_HINT },
    },
  },
  formations: {
    label: 'Formations',
    order: 'periode DESC, id DESC',
    titleFields: ['intitule', 'etablissement'],
    listField: 'periode',
    messages: {
      add: 'Ajouter une formation',
      saved: 'Formation enregistrée.',
      deleted: 'Formation supprimée.',
      empty: 'Aucune formation pour le moment.',
    },
    fields: {
      intitule: { label: 'Intitulé', type: 'text', required: true, max: 150, hint: 'Exemple : BTS SIO, option SLAM.' },
      etablissement: { label: 'Établissement', type: 'text', max: 150 },
      periode: { label: 'Période', type: 'text', required: true, max: 40, hint: 'Exemple : 2026 - 2027. Les formations sont classées de la plus récente à la plus ancienne.' },
      statut: { label: 'Statut', type: 'text', max: 40, hint: 'Exemple : En cours, À venir. Laissez vide si inutile.' },
    },
  },
  competences: {
    label: 'Compétences',
    order: 'COALESCE(ordre, 9999), id',
    titleFields: ['categorie'],
    listField: 'elements',
    messages: {
      add: 'Ajouter une catégorie de compétences',
      saved: 'Compétences enregistrées.',
      deleted: 'Catégorie supprimée.',
      empty: 'Aucune compétence pour le moment.',
    },
    fields: {
      categorie: { label: 'Catégorie', type: 'text', required: true, max: 80, hint: 'Exemple : Langages de programmation.' },
      elements: { label: 'Compétences de cette catégorie', type: 'text', required: true, max: 400, hint: LIST_HINT },
      ordre: { label: 'Ordre d’affichage', type: 'number', hint: 'Un petit nombre s’affiche en premier. Laissez vide pour placer la catégorie à la fin.' },
    },
  },
  profil: {
    label: 'Profil',
    single: true,
    messages: { saved: 'Profil enregistré.' },
    fields: {
      nom: { label: 'Nom affiché', type: 'text', required: true, max: 100, autocomplete: 'name' },
      titre: { label: 'Titre ou formation', type: 'text', max: 150 },
      recherche: { label: 'Phrase d’accroche', type: 'text', max: 150, hint: 'Affichée en haut de l’accueil. Exemple : Recherche un stage de développeur fullstack. Laissez vide pour la masquer.' },
      presentation: { label: 'Présentation', type: 'textarea', max: 3000, hint: 'Séparez les paragraphes par une ligne vide.' },
      email: { label: 'Adresse e-mail', type: 'email', max: 200, autocomplete: 'email' },
      github: { label: 'Profil GitHub', type: 'url', max: 300, hint: 'Adresse complète, qui commence par https://' },
      linkedin: { label: 'Profil LinkedIn', type: 'url', max: 300, hint: 'Adresse complète, qui commence par https://' },
      langues: { label: 'Langues', type: 'text', max: 300, hint: 'Séparées par des virgules. Exemple : Anglais : B2, Chinois : B1.' },
      centres_interet: { label: 'Centres d’intérêt', type: 'text', max: 300, hint: LIST_HINT },
    },
  },
};

module.exports = { SCHEMA };

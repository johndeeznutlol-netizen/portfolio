/*
  Affichage public : charge le profil, les veilles, projets, stages, formations et compétences
  depuis l'API, puis construit le HTML avec textContent (jamais innerHTML) pour éviter toute injection.
*/
(() => {
  'use strict';

  // Site statique (GitHub Pages, ouverture par double-clic) : les données viennent de data.js.
  // Sinon, elles viennent de l'API du serveur local.
  const STATIC = window.PORTFOLIO_DATA || null;

  const MONTH = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' });
  const DAY = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

  const toDate = (iso) => {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d);
  };

  const isHttpUrl = (value) => /^https?:\/\//i.test(value || '');

  /** Crée un élément. Les enfants de type texte sont insérés comme du texte. */
  function h(tag, props = {}, ...children) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(props)) {
      if (value == null || value === false) continue;
      if (key === 'class') node.className = value;
      else node.setAttribute(key, value === true ? '' : value);
    }
    for (const child of children.flat()) {
      if (child != null && child !== false) node.append(child);
    }
    return node;
  }

  const time = (iso, formatter) => h('time', { datetime: iso }, formatter.format(toDate(iso)));

  function externalLink(href, label) {
    return h(
      'a',
      { href, target: '_blank', rel: 'noopener noreferrer' },
      label,
      h('span', { class: 'sr-only' }, ' (s’ouvre dans un nouvel onglet)'),
    );
  }

  function tagList(csv, label) {
    const tags = (csv || '').split(',').map((t) => t.trim()).filter(Boolean);
    if (!tags.length) return null;
    return h('ul', { class: 'tags', 'aria-label': label }, tags.map((t) => h('li', {}, t)));
  }

  /**
   * Texte saisi dans l'administration :
   * paragraphes séparés par une ligne vide, listes avec des lignes qui commencent par « - ».
   */
  function richText(text) {
    return String(text || '')
      .split(/\n\s*\n/)
      .map((block) => block.trim())
      .filter(Boolean)
      .map((block) => {
        const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
        if (lines.every((l) => /^[-•]\s+/.test(l))) {
          return h('ul', {}, lines.map((l) => h('li', {}, l.replace(/^[-•]\s+/, ''))));
        }
        const paragraph = lines.join(' ');
        return h('p', { class: /\s?:$/.test(paragraph) ? 'lead-in' : null }, paragraph);
      });
  }

  const rich = (text) => h('div', { class: 'rich' }, richText(text));

  function period(start, end, cls = 'when') {
    if (!end) return h('p', { class: cls }, 'Depuis ', time(start, MONTH), ' (en cours)');
    return h('p', { class: cls }, 'De ', time(start, MONTH), ' à ', time(end, MONTH));
  }

  /** Date d'une veille : n'affiche pas de jour quand seul le mois ou l'année est connu. */
  function veilleDate(item) {
    const iso = item.date_publication;
    if (item.date_precision === 'mois') return h('time', { datetime: iso.slice(0, 7) }, MONTH.format(toDate(iso)));
    if (item.date_precision === 'annee') return h('time', { datetime: iso.slice(0, 4) }, iso.slice(0, 4));
    return time(iso, DAY);
  }

  /** Bloc repliable natif (clavier et lecteurs d'écran gérés par le navigateur). */
  function disclosure(label, text) {
    return text ? h('details', { class: 'disclosure' }, h('summary', {}, label), rich(text)) : null;
  }

  /* ---------- Rendu d'un élément selon la rubrique ---------- */

  const RENDERERS = {
    veilles(item, level) {
      const id = `veille-${item.id}`;
      return h(
        'article',
        { class: 'row', 'aria-labelledby': id },
        h(
          'div',
          { class: 'row-aside' },
          h('p', { class: 'meta' }, veilleDate(item)),
          item.theme ? h('ul', { class: 'tags', 'aria-label': 'Sujet' }, h('li', {}, item.theme)) : null,
        ),
        h(
          'div',
          { class: 'row-main' },
          h(`h${level}`, { class: 'item-title', id }, item.titre),
          item.categorie ? h('ul', { class: 'tags', 'aria-label': 'Thème ou risque' }, h('li', {}, item.categorie)) : null,
          rich(item.resume),
          item.a_retenir
            ? h('div', { class: 'callout' }, h('p', { class: 'callout-title' }, 'À retenir'), h('p', {}, item.a_retenir))
            : null,
          item.limite ? h('p', { class: 'meta' }, `Précision ou limite : ${item.limite}`) : null,
          item.source ? h('p', { class: 'meta' }, `Source : ${item.source}`) : null,
          isHttpUrl(item.url) ? h('div', { class: 'links' }, externalLink(item.url, 'Lire l’article d’origine')) : null,
        ),
      );
    },

    sujets(item, level) {
      const id = `sujet-${item.id}`;
      return h(
        'section',
        { class: 'topic', 'aria-labelledby': id },
        h(`h${level}`, { class: 'item-title', id }, item.nom),
        item.problematique
          ? h('div', { class: 'rich' }, h('p', { class: 'lead-in' }, 'Problématique :'), h('p', {}, item.problematique))
          : null,
        item.periode ? h('p', { class: 'meta' }, `Période : ${item.periode}`) : null,
        disclosure('Synthèse', item.synthese),
        disclosure('Sources et méthode', item.methode),
      );
    },

    projets(item, level) {
      const id = `projet-${item.id}`;
      const links = [];
      if (isHttpUrl(item.lien_demo)) links.push(externalLink(item.lien_demo, 'Voir la démonstration'));
      if (isHttpUrl(item.lien_code)) links.push(externalLink(item.lien_code, 'Voir le code source'));
      const frame = item.image_id
        ? h(
            'div',
            { class: 'frame' },
            h('div', { class: 'frame-bar', 'aria-hidden': 'true' }, h('span'), h('span'), h('span')),
            h('img', { src: item.image_url || `/api/images/${item.image_id}`, alt: item.image_alt || '', loading: 'lazy' }),
          )
        : null;
      return h(
        'article',
        { class: 'card', 'aria-labelledby': id },
        frame,
        h(
          'div',
          { class: 'card-body' },
          period(item.date_debut, item.date_fin, 'meta'),
          h(`h${level}`, { class: 'item-title', id }, item.titre),
          rich(item.description),
          tagList(item.technologies, 'Technologies utilisées'),
          links.length ? h('div', { class: 'links' }, links) : null,
        ),
      );
    },

    stages(item, level) {
      const id = `stage-${item.id}`;
      return h(
        'article',
        { class: 'entry', 'aria-labelledby': id },
        period(item.date_debut, item.date_fin),
        h(`h${level}`, { class: 'item-title', id }, item.entreprise),
        h('p', { class: 'where' }, item.lieu ? `${item.poste}, ${item.lieu}` : item.poste),
        rich(item.description),
        tagList(item.competences, 'Compétences travaillées'),
      );
    },

    formations(item, level) {
      const id = `formation-${item.id}`;
      return h(
        'article',
        { class: 'entry', 'aria-labelledby': id },
        h('p', { class: 'when' }, item.periode, item.statut ? h('span', { class: 'badge' }, item.statut) : null),
        h(`h${level}`, { class: 'item-title', id }, item.intitule),
        item.etablissement ? h('p', { class: 'where' }, item.etablissement) : null,
      );
    },

    competences(item, level) {
      const id = `competence-${item.id}`;
      return h(
        'section',
        { class: 'skill-group', 'aria-labelledby': id },
        h(`h${level}`, { id }, item.categorie),
        tagList(item.elements, null),
      );
    },
  };

  /** Forme de la liste pour chaque rubrique. */
  const LAYOUT = {
    veilles: { tag: 'ul', cls: 'rows' },
    sujets: { tag: 'ul', cls: 'topics' },
    projets: { tag: 'ul', cls: 'cards' },
    stages: { tag: 'ol', cls: 'timeline' },
    formations: { tag: 'ol', cls: 'timeline' },
    competences: { tag: 'ul', cls: 'skills' },
  };

  const NOUNS = {
    veilles: { none: 'Aucune veille pour le moment.', count: (n) => `${n} veille${n > 1 ? 's' : ''} affichée${n > 1 ? 's' : ''}.` },
    sujets: { none: 'Aucun sujet de veille pour le moment.' },
    projets: { none: 'Aucun projet pour le moment.' },
    stages: { none: 'Aucun stage pour le moment.' },
    formations: { none: 'Aucune formation pour le moment.' },
    competences: { none: 'Aucune compétence pour le moment.' },
  };

  async function getJson(url) {
    if (STATIC) {
      const parsed = new URL(url, 'http://local');
      const data = STATIC[parsed.pathname.split('/')[2]];
      if (data === undefined) throw new Error('Rubrique inconnue');
      const limit = Number(parsed.searchParams.get('limit')) || 0;
      return Array.isArray(data) && limit ? data.slice(0, limit) : data;
    }
    const response = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  }

  function announce(message) {
    const region = document.getElementById('statut');
    if (region) region.textContent = message;
  }

  /* ---------- Collections ---------- */

  function renderList(box, name, items, level) {
    box.replaceChildren();
    if (!items.length) {
      box.append(h('p', { class: 'empty' }, NOUNS[name].none));
      return;
    }
    const layout = LAYOUT[name];
    box.append(h(layout.tag, { class: layout.cls }, items.map((item) => h('li', {}, RENDERERS[name](item, level)))));
  }

  async function loadCollection(box) {
    const name = box.dataset.collection;
    if (!RENDERERS[name]) return;
    const level = Number(box.dataset.level) || 2;
    const limit = Number(box.dataset.limit) || 0;
    try {
      const items = await getJson(`/api/${name}${limit ? `?limit=${limit}` : ''}`);
      renderList(box, name, items, level);
      box.setAttribute('aria-busy', 'false');
      setupThemeFilter(box, name, items, level);
    } catch {
      box.setAttribute('aria-busy', 'false');
      box.replaceChildren(
        h(
          'p',
          { class: 'notice', role: 'alert' },
          'Les données n’ont pas pu être chargées. Vérifiez que le serveur est démarré, puis rechargez la page.',
        ),
      );
    }
  }

  /** Filtre par thème, uniquement sur la page des veilles. */
  function setupThemeFilter(box, name, items, level) {
    const select = document.getElementById('filtre-theme');
    if (!select || name !== 'veilles') return;
    const themes = [...new Set(items.map((i) => i.theme).filter(Boolean))].sort((a, b) =>
      a.localeCompare(b, 'fr'),
    );
    if (themes.length < 2) return;

    select.replaceChildren(
      h('option', { value: '' }, 'Tous les thèmes'),
      ...themes.map((t) => h('option', { value: t }, t)),
    );
    select.closest('.filter').hidden = false;
    select.addEventListener('change', () => {
      const shown = select.value ? items.filter((i) => i.theme === select.value) : items;
      renderList(box, name, shown, level);
      announce(shown.length ? NOUNS[name].count(shown.length) : NOUNS[name].none);
    });
  }

  /* ---------- Profil ---------- */

  async function loadProfil() {
    const targets = document.querySelectorAll('[data-profil]');
    const tagTargets = document.querySelectorAll('[data-profil-tags]');
    const contacts = document.querySelector('[data-profil-contacts]');
    if (!targets.length && !tagTargets.length && !contacts) return;
    try {
      const profil = await getJson('/api/profil');

      for (const node of targets) {
        const field = node.dataset.profil;
        const value = profil[field];
        if (!value) {
          if (field !== 'nom') node.hidden = true;
          continue;
        }
        node.hidden = false;
        if (field === 'presentation') node.replaceChildren(...richText(value));
        else node.textContent = value;
      }

      for (const list of tagTargets) {
        const tags = tagList(profil[list.dataset.profilTags], null);
        const section = list.closest('section');
        if (tags) {
          list.replaceChildren(...tags.children);
          if (section) section.hidden = false;
        }
      }

      if (contacts) {
        const entries = [];
        if (profil.email) entries.push(h('li', {}, h('a', { href: `mailto:${profil.email}` }, profil.email)));
        if (isHttpUrl(profil.github)) entries.push(h('li', {}, externalLink(profil.github, 'GitHub')));
        if (isHttpUrl(profil.linkedin)) entries.push(h('li', {}, externalLink(profil.linkedin, 'LinkedIn')));
        contacts.replaceChildren(...entries);
        contacts.hidden = entries.length === 0;
      }

      if (profil.nom) document.title = document.title.replace(/– Portfolio$/, `– ${profil.nom}`);
    } catch {
      /* Le texte par défaut du HTML reste affiché. */
    }
  }

  for (const box of document.querySelectorAll('[data-collection]')) loadCollection(box);
  loadProfil();
})();

/*
  Espace d'administration : ajouter, modifier et supprimer les veilles, projets, stages,
  formations, compétences et le profil. Les formulaires sont générés à partir de /api/schema.
*/
(() => {
  'use strict';

  const STORE_KEY = 'portfolio-admin-pw';
  const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
  const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
  const DAY = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  const MONTH = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' });
  const $ = (selector) => document.querySelector(selector);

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

  let openMode = false; // true quand le serveur tourne en mode local, sans mot de passe
  let password = '';
  try {
    password = sessionStorage.getItem(STORE_KEY) || '';
  } catch {
    /* stockage indisponible : on continuera sans */
  }

  let schema = null;
  let current = null; // nom de la rubrique affichée
  let items = [];
  let editing = null; // élément en cours de modification
  let image = { id: null, file: null, previewUrl: null }; // état du champ image du formulaire

  /* ---------- API ---------- */

  async function api(method, path, body) {
    const headers = { Accept: 'application/json' };
    if (password) headers.Authorization = `Bearer ${password}`;
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    const response = await fetch(path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    let data = null;
    if (response.status !== 204) {
      try {
        data = await response.json();
      } catch {
        /* réponse sans contenu JSON */
      }
    }
    if (!response.ok) {
      const error = new Error((data && data.error) || `Erreur ${response.status}`);
      error.status = response.status;
      error.data = data;
      throw error;
    }
    return data;
  }

  function readAsBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result).split(',')[1] || '');
      reader.onerror = () => reject(new Error('Lecture du fichier impossible.'));
      reader.readAsDataURL(file);
    });
  }

  /* ---------- Messages ---------- */

  function setStatus(message) {
    $('#admin-status').textContent = message;
  }

  function clearErrors() {
    $('#form-errors').replaceChildren();
    for (const node of document.querySelectorAll('#fields .error')) node.textContent = '';
    for (const node of document.querySelectorAll('#fields [aria-invalid]')) node.removeAttribute('aria-invalid');
  }

  function showFieldErrors(errors) {
    const def = schema[current];
    const entries = Object.entries(errors).filter(([name]) => def.fields[name]);
    if (!entries.length) return;

    for (const [name, message] of entries) {
      const control = $(`#f-${name}`);
      control.setAttribute('aria-invalid', 'true');
      $(`#e-${name}`).textContent = `Erreur : ${message}`;
    }

    const count = entries.length;
    const summary = $('#form-errors');
    summary.replaceChildren(
      h('h3', {}, `Le formulaire contient ${count} erreur${count > 1 ? 's' : ''}`),
      h(
        'ul',
        {},
        entries.map(([name, message]) => {
          const link = h('a', { href: `#f-${name}` }, `${def.fields[name].label} : ${message}`);
          link.addEventListener('click', (event) => {
            event.preventDefault();
            $(`#f-${name}`).focus();
          });
          return h('li', {}, link);
        }),
      ),
    );
    summary.focus();
  }

  /* ---------- Connexion ---------- */

  function showLogin(message, { focus = true } = {}) {
    password = '';
    try {
      sessionStorage.removeItem(STORE_KEY);
    } catch {
      /* ignoré */
    }
    $('#panel').hidden = true;
    $('#logout').hidden = true;
    $('#login').hidden = false;
    $('#login-error').textContent = message || '';
    if (message) $('#password').setAttribute('aria-invalid', 'true');
    else $('#password').removeAttribute('aria-invalid');
    if (focus) (message ? $('#password') : $('#login-title')).focus();
  }

  async function showPanel() {
    schema = await api('GET', '/api/schema');
    $('#login').hidden = true;
    $('#panel').hidden = false;
    $('#logout').hidden = openMode;

    $('#tabs').replaceChildren(
      ...Object.entries(schema).map(([name, def]) => {
        const button = h('button', { class: 'btn btn-secondary', type: 'button', 'aria-pressed': 'false', 'data-name': name }, def.label);
        button.addEventListener('click', () => selectCollection(name));
        return h('li', {}, button);
      }),
    );
    await selectCollection(Object.keys(schema)[0]);
  }

  $('#login-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const typed = $('#password').value;
    if (!typed) {
      showLogin('Saisissez le mot de passe.');
      return;
    }
    password = typed;
    try {
      await api('POST', '/api/login');
      try {
        sessionStorage.setItem(STORE_KEY, password);
      } catch {
        /* ignoré */
      }
      $('#password').value = '';
      $('#login-error').textContent = '';
      $('#password').removeAttribute('aria-invalid');
      await showPanel();
      $('#section-title').focus();
    } catch (error) {
      showLogin(error.status === 429 ? error.message : 'Mot de passe incorrect.');
    }
  });

  $('#logout').addEventListener('click', () => {
    setStatus('');
    showLogin('');
  });

  /* ---------- Rubriques ---------- */

  const titleOf = (def, row) => def.titleFields.map((f) => row[f]).filter(Boolean).join(', ');

  async function selectCollection(name) {
    current = name;
    editing = null;
    const def = schema[name];
    for (const button of document.querySelectorAll('#tabs button')) {
      button.setAttribute('aria-pressed', String(button.dataset.name === name));
    }
    setStatus('');
    $('#section-title').textContent = def.label;
    $('#list-section').hidden = Boolean(def.single);
    if (def.single) {
      renderForm(await api('GET', `/api/${name}`));
    } else {
      renderForm(); // le formulaire s'affiche tout de suite : rien de ce qui est tapé ensuite n'est effacé
      await refreshList();
    }
  }

  async function refreshList() {
    items = await api('GET', `/api/${current}`);
    renderTable();
  }

  function formatCell(field, value, item) {
    if (value == null || value === '') return '';
    if (field.type === 'date') {
      const [y, m, d] = value.split('-').map(Number);
      const date = new Date(y, m - 1, d);
      if (item.date_precision === 'mois') return MONTH.format(date);
      if (item.date_precision === 'annee') return String(y);
      return DAY.format(date);
    }
    return value;
  }

  function renderTable() {
    const def = schema[current];
    const area = $('#list-area');
    if (!items.length) {
      area.replaceChildren(h('p', { class: 'empty' }, `${def.messages.empty} Utilisez le formulaire ci-dessous pour en ajouter.`));
      return;
    }
    const listField = def.fields[def.listField];
    const rows = items.map((item) => {
      const title = titleOf(def, item);
      const edit = h('button', { class: 'btn btn-secondary', type: 'button', 'aria-label': `Modifier : ${title}` }, 'Modifier');
      const remove = h('button', { class: 'btn btn-danger', type: 'button', 'aria-label': `Supprimer : ${title}` }, 'Supprimer');
      edit.addEventListener('click', () => startEdit(item));
      remove.addEventListener('click', () => removeItem(item));
      return h(
        'tr',
        {},
        h('th', { scope: 'row' }, title),
        h('td', {}, formatCell(listField, item[def.listField], item)),
        h('td', {}, h('div', { class: 'actions' }, edit, remove)),
      );
    });
    area.replaceChildren(
      h(
        'div',
        { class: 'table-wrap', role: 'region', 'aria-label': `Liste : ${def.label}`, tabindex: '0' },
        h(
          'table',
          {},
          h('caption', {}, `${def.label} (${items.length})`),
          h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Titre'), h('th', { scope: 'col' }, listField.label), h('th', { scope: 'col' }, 'Actions'))),
          h('tbody', {}, rows),
        ),
      ),
    );
  }

  /* ---------- Champ image ---------- */

  function releasePreview() {
    if (image.previewUrl) URL.revokeObjectURL(image.previewUrl);
    image.previewUrl = null;
  }

  function renderImagePreview() {
    const box = $('#image-preview');
    const remove = $('#image-remove');
    if (!box) return;
    const src = image.previewUrl || (image.id ? `/api/images/${image.id}` : null);
    remove.hidden = !src;
    box.hidden = !src;
    box.replaceChildren(
      ...(src ? [h('img', { src, alt: 'Aperçu de la capture d’écran choisie' })] : []),
    );
  }

  function buildImageField(name, field, describedBy) {
    const input = h('input', {
      id: `f-${name}`,
      name,
      type: 'file',
      accept: IMAGE_TYPES.join(','),
      'aria-describedby': describedBy,
    });
    const remove = h('button', { class: 'btn btn-secondary', type: 'button', id: 'image-remove', hidden: true }, 'Retirer l’image');

    input.addEventListener('change', () => {
      const file = input.files && input.files[0];
      $(`#e-${name}`).textContent = '';
      input.removeAttribute('aria-invalid');
      if (!file) return;
      let problem = '';
      if (!IMAGE_TYPES.includes(file.type)) problem = 'Format non pris en charge. Utilisez une image PNG, JPEG ou WebP.';
      else if (file.size > MAX_IMAGE_BYTES) problem = 'L’image dépasse 4 Mo. Choisissez une image plus légère.';
      if (problem) {
        input.value = '';
        input.setAttribute('aria-invalid', 'true');
        $(`#e-${name}`).textContent = `Erreur : ${problem}`;
        return;
      }
      releasePreview();
      image.file = file;
      image.previewUrl = URL.createObjectURL(file);
      renderImagePreview();
    });

    remove.addEventListener('click', () => {
      releasePreview();
      image = { id: null, file: null, previewUrl: null };
      input.value = '';
      renderImagePreview();
      setStatus('Image retirée. Enregistrez pour confirmer.');
      input.focus();
    });

    return h('div', { class: 'image-field' }, input, h('div', { class: 'image-preview', id: 'image-preview', hidden: true }), remove);
  }

  /* ---------- Formulaire ---------- */

  function renderForm(values = {}) {
    const def = schema[current];
    const isEdit = Boolean(editing);
    $('#form-title').textContent = def.single
      ? 'Modifier mon profil'
      : isEdit
        ? `Modifier : ${titleOf(def, editing)}`
        : def.messages.add;
    $('#cancel-btn').hidden = !isEdit;
    $('#save-btn').textContent = 'Enregistrer';
    clearErrors();

    releasePreview();
    image = { id: def.imageField ? values[def.imageField] || null : null, file: null, previewUrl: null };

    const fields = Object.entries(def.fields).map(([name, field]) => {
      const id = `f-${name}`;
      const describedBy = [field.hint ? `h-${name}` : null, `e-${name}`].filter(Boolean).join(' ');
      let control;

      if (field.type === 'image') {
        control = buildImageField(name, field, describedBy);
      } else {
        const common = { id, name, 'aria-describedby': describedBy, autocomplete: field.autocomplete };
        if (field.type === 'textarea') {
          control = h('textarea', { ...common, rows: '7', maxlength: String(field.max) });
        } else if (field.type === 'select') {
          control = h('select', common, field.options.map((option) => h('option', { value: option.value }, option.label)));
        } else if (field.type === 'number') {
          control = h('input', { ...common, type: 'number', min: '0', max: '999', inputmode: 'numeric' });
        } else {
          control = h('input', { ...common, type: field.type, maxlength: field.max ? String(field.max) : null });
        }
        control.value = values[name] ?? '';
        if (field.required) control.required = true;
      }

      return h(
        'div',
        { class: 'field' },
        h('label', { for: id }, field.label, field.required ? ' (obligatoire)' : ''),
        field.hint ? h('p', { class: 'hint', id: `h-${name}` }, field.hint) : null,
        control,
        h('p', { class: 'error', id: `e-${name}` }),
      );
    });
    $('#fields').replaceChildren(...fields);
    renderImagePreview();
  }

  function startEdit(item) {
    editing = item;
    renderForm(item);
    setStatus('');
    $('#form-title').focus();
    $('#form-title').scrollIntoView({ block: 'start' });
  }

  $('#cancel-btn').addEventListener('click', () => {
    editing = null;
    renderForm();
    setStatus('');
    $('#section-title').focus();
  });

  $('#item-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const def = schema[current];
    clearErrors();
    setStatus('');

    const body = {};
    for (const [name, field] of Object.entries(def.fields)) {
      if (field.type !== 'image') body[name] = $(`#f-${name}`).value;
    }

    try {
      if (def.imageField) {
        if (image.file) {
          const uploaded = await api('POST', '/api/images', { data: await readAsBase64(image.file) });
          image.id = uploaded.id; // conservé si l'enregistrement échoue : pas besoin de renvoyer l'image
          image.file = null;
        }
        body[def.imageField] = image.id == null ? '' : String(image.id);
      }

      if (def.single) {
        const saved = await api('PUT', `/api/${current}`, body);
        renderForm(saved);
      } else {
        if (editing) await api('PUT', `/api/${current}/${editing.id}`, body);
        else await api('POST', `/api/${current}`, body);
        editing = null;
        await refreshList();
        renderForm();
      }
      setStatus(def.messages.saved);
      $('#admin-status').scrollIntoView({ block: 'nearest' });
    } catch (error) {
      if (error.status === 401) showLogin('Votre session a expiré. Reconnectez-vous.');
      else if (error.status === 422 && error.data && error.data.errors) showFieldErrors(error.data.errors);
      else if (error.status === 422 || error.status === 413) {
        const field = def.imageField;
        if (field && $(`#e-${field}`)) showFieldErrors({ [field]: error.message });
        else setStatus(`L’enregistrement a échoué : ${error.message}`);
      } else setStatus(`L’enregistrement a échoué : ${error.message}`);
    }
  });

  async function removeItem(item) {
    const def = schema[current];
    const title = titleOf(def, item);
    if (!window.confirm(`Supprimer « ${title} » ? Cette action est définitive.`)) return;
    try {
      await api('DELETE', `/api/${current}/${item.id}`);
      if (editing && editing.id === item.id) {
        editing = null;
        renderForm();
      }
      await refreshList();
      setStatus(def.messages.deleted);
      $('#section-title').focus();
    } catch (error) {
      if (error.status === 401) showLogin('Votre session a expiré. Reconnectez-vous.');
      else setStatus(`La suppression a échoué : ${error.message}`);
    }
  }

  /* ---------- Démarrage ---------- */

  async function start() {
    try {
      openMode = Boolean((await api('GET', '/api/session')).open);
    } catch {
      openMode = false;
    }
    if (!openMode && !password) {
      showLogin('', { focus: false });
      return;
    }
    try {
      await api('POST', '/api/login');
      await showPanel();
    } catch {
      showLogin('', { focus: false });
    }
  }

  start();
})();

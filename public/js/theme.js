/*
  Thème clair / sombre.
  Chargé en tout début de page pour éviter un flash de la mauvaise couleur.
  Le thème sombre est le thème par défaut ; le choix de la personne est mémorisé dans son navigateur.
*/
(() => {
  'use strict';

  const KEY = 'portfolio-theme';
  const root = document.documentElement;

  let saved = null;
  try {
    saved = localStorage.getItem(KEY);
  } catch {
    /* stockage indisponible : le thème sombre reste actif */
  }
  if (saved === 'light') root.dataset.theme = 'light';

  document.addEventListener('DOMContentLoaded', () => {
    const button = document.getElementById('theme-toggle');
    if (!button) return;

    const sync = () => button.setAttribute('aria-pressed', String(root.dataset.theme === 'light'));
    button.hidden = false;
    sync();

    button.addEventListener('click', () => {
      const light = root.dataset.theme !== 'light';
      if (light) root.dataset.theme = 'light';
      else delete root.dataset.theme;
      try {
        localStorage.setItem(KEY, light ? 'light' : 'dark');
      } catch {
        /* ignoré */
      }
      sync();
    });
  });
})();

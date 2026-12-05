/* Menu mobile autonome : fonctionne sans Supabase ni modules ES. */
(function () {
  'use strict';
  function ready() {
    var trigger = document.querySelector('[data-menu]');
    var nav = document.querySelector('[data-nav]');
    if (!trigger || !nav) return;
    var desktop = window.matchMedia('(min-width: 981px)');
    function close() {
      nav.classList.remove('open');
      trigger.setAttribute('aria-expanded', 'false');
      trigger.setAttribute('aria-label', 'Ouvrir le menu');
      trigger.textContent = '☰ Menu';
    }
    function toggle() {
      var opening = !nav.classList.contains('open');
      nav.classList.toggle('open', opening);
      trigger.setAttribute('aria-expanded', String(opening));
      trigger.setAttribute('aria-label', opening ? 'Fermer le menu' : 'Ouvrir le menu');
      trigger.textContent = opening ? '✕ Fermer' : '☰ Menu';
    }
    trigger.addEventListener('click', function (event) { event.stopPropagation(); toggle(); });
    nav.addEventListener('click', function (event) { if (event.target.closest('a')) close(); });
    document.addEventListener('click', function (event) {
      if (nav.classList.contains('open') && !nav.contains(event.target) && !trigger.contains(event.target)) close();
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('open')) { close(); trigger.focus(); }
    });
    if (desktop.addEventListener) desktop.addEventListener('change', function (event) { if (event.matches) close(); });
    else if (desktop.addListener) desktop.addListener(function (event) { if (event.matches) close(); });
    close();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready);
  else ready();
})();

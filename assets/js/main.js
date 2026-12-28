/* ==========================================================================
   sonan2music · JavaScript de la plantilla visual (Fase 1 · sin backend)
   --------------------------------------------------------------------------
   Funciones incluidas (solo presentación, nada de lógica de negocio):
     1. Tema claro / oscuro (guardado en localStorage)
     2. Idioma ES / EN (atributos data-en y data-en-* en el HTML)
     3. Menú móvil
     4. Filtros visuales del catálogo de artistas
     5. Galería con lightbox (página de artista)
     6. Reproductor y vídeo de demostración (sin audio real)
     7. Agenda: cambio lista / calendario y detalle del día
     8. Formularios de demostración (no envían datos)
     9. Año automático en el pie

   MIGRACIÓN: cada bloque está aislado en su función. Al pasar al CMS,
   el idioma y los filtros se sustituirán por datos reales del servidor.
   ========================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var STORAGE_THEME = 's2m-theme';
  var STORAGE_LANG = 's2m-lang';
  var langHooks = []; // funciones que se re-ejecutan al cambiar de idioma

  function storageGet(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function storageSet(key, value) { try { localStorage.setItem(key, value); } catch (e) { /* modo privado */ } }

  /* ------------------------------------------------------------------
     1. TEMA CLARO / OSCURO
     El tema inicial se aplica en un script pequeño del <head> para evitar
     parpadeos. Aquí solo gestionamos el botón y el guardado.
     ------------------------------------------------------------------ */
  function applyTheme(theme) {
    var value = theme === 'light' ? 'light' : 'dark';
    root.setAttribute('data-theme', value);
    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(value === 'dark'));
    });
  }

  document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      applyTheme(next);
      storageSet(STORAGE_THEME, next);
    });
  });
  applyTheme(root.getAttribute('data-theme') || 'dark');

  /* ------------------------------------------------------------------
     2. IDIOMA ES / EN
     Cada texto traducible lleva data-en="English text".
     Los atributos llevan data-en-aria-label, data-en-placeholder,
     data-en-title o data-en-alt. El español se toma del HTML original.
     ------------------------------------------------------------------ */
  function currentLang() {
    return root.getAttribute('lang') === 'en' ? 'en' : 'es';
  }

  function applyLang(lang) {
    var isEn = lang === 'en';
    root.setAttribute('lang', isEn ? 'en' : 'es');

    // Textos visibles
    document.querySelectorAll('[data-en]').forEach(function (el) {
      if (!el.hasAttribute('data-es')) el.setAttribute('data-es', el.textContent);
      el.textContent = isEn ? el.getAttribute('data-en') : el.getAttribute('data-es');
    });

    // Atributos traducibles
    [['aria-label', 'data-en-aria-label'], ['placeholder', 'data-en-placeholder'],
     ['title', 'data-en-title'], ['alt', 'data-en-alt']].forEach(function (pair) {
      var attr = pair[0], enAttr = pair[1], esAttr = 'data-es-' + attr;
      document.querySelectorAll('[' + enAttr + ']').forEach(function (el) {
        if (!el.hasAttribute(esAttr)) el.setAttribute(esAttr, el.getAttribute(attr) || '');
        el.setAttribute(attr, isEn ? el.getAttribute(enAttr) : el.getAttribute(esAttr));
      });
    });

    // Botón de idioma: muestra el idioma al que se puede cambiar
    document.querySelectorAll('[data-lang-toggle]').forEach(function (btn) {
      btn.textContent = isEn ? 'ES' : 'EN';
      btn.setAttribute('aria-label', isEn ? 'Cambiar a español' : 'Switch to English');
      btn.setAttribute('lang', isEn ? 'es' : 'en');
    });

    langHooks.forEach(function (fn) { fn(lang); });
  }

  document.querySelectorAll('[data-lang-toggle]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var next = currentLang() === 'es' ? 'en' : 'es';
      storageSet(STORAGE_LANG, next);
      applyLang(next);
    });
  });

  /* ------------------------------------------------------------------
     3. MENÚ MÓVIL
     ------------------------------------------------------------------ */
  var navToggle = document.querySelector('[data-nav-toggle]');
  var primaryNav = document.getElementById('primary-nav');
  if (navToggle && primaryNav) {
    var setNav = function (open) {
      document.body.classList.toggle('nav-open', open);
      navToggle.setAttribute('aria-expanded', String(open));
      // La etiqueta del botón cambia según el estado del menú y el idioma.
      var isEn = currentLang() === 'en';
      navToggle.setAttribute('aria-label', isEn
        ? (open ? 'Close menu' : 'Open menu')
        : (open ? 'Cerrar menú' : 'Abrir menú'));
    };
    navToggle.addEventListener('click', function () {
      setNav(!document.body.classList.contains('nav-open'));
    });
    primaryNav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setNav(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && document.body.classList.contains('nav-open')) {
        setNav(false);
        navToggle.focus();
      }
    });
    // Si la ventana pasa a tamaño de escritorio con el menú abierto, se cierra
    // para no dejar la página sin scroll.
    var desktopQuery = window.matchMedia('(min-width: 1001px)');
    var onBreakpoint = function (e) { if (e.matches) setNav(false); };
    if (desktopQuery.addEventListener) desktopQuery.addEventListener('change', onBreakpoint);
    else if (desktopQuery.addListener) desktopQuery.addListener(onBreakpoint);
    // Al cambiar de idioma se refresca la etiqueta del botón.
    langHooks.push(function () { setNav(document.body.classList.contains('nav-open')); });
  }

  /* ------------------------------------------------------------------
     4. FILTROS DEL CATÁLOGO (visual)
     Los botones llevan data-filter-group="genero|region" y data-filter="valor".
     Las tarjetas llevan data-artist-card, data-genero y data-region.
     ------------------------------------------------------------------ */
  var filterBar = document.querySelector('[data-filters]');
  if (filterBar) {
    var state = { genero: 'all', region: 'all' };
    var cards = Array.prototype.slice.call(document.querySelectorAll('[data-artist-card]'));
    var countEl = document.querySelector('[data-filter-count]');
    var emptyEl = document.querySelector('[data-filter-empty]');

    var updateCatalog = function () {
      var visible = 0;
      cards.forEach(function (card) {
        var okGenero = state.genero === 'all' || card.getAttribute('data-genero') === state.genero;
        var okRegion = state.region === 'all' || card.getAttribute('data-region') === state.region;
        var show = okGenero && okRegion;
        card.hidden = !show;
        if (show) visible++;
      });
      if (countEl) {
        countEl.textContent = currentLang() === 'en'
          ? 'Showing ' + visible + ' of ' + cards.length + ' example artists'
          : 'Mostrando ' + visible + ' de ' + cards.length + ' artistas de ejemplo';
      }
      if (emptyEl) emptyEl.hidden = visible !== 0;
    };

    filterBar.querySelectorAll('[data-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var group = btn.getAttribute('data-filter-group');
        state[group] = btn.getAttribute('data-filter');
        filterBar.querySelectorAll('[data-filter-group="' + group + '"] [data-filter]').forEach(function (b) {
          b.setAttribute('aria-pressed', String(b === btn));
        });
        updateCatalog();
      });
    });

    langHooks.push(updateCatalog);
    updateCatalog();
  }

  /* ------------------------------------------------------------------
     5. GALERÍA CON LIGHTBOX (página de artista)
     ------------------------------------------------------------------ */
  var lightbox = document.getElementById('lightbox');
  if (lightbox && typeof lightbox.showModal === 'function') {
    var lbImg = lightbox.querySelector('[data-lightbox-img]');
    var lbCap = lightbox.querySelector('[data-lightbox-cap]');
    var lbClose = lightbox.querySelector('[data-lightbox-close]');

    document.querySelectorAll('[data-gallery-full]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var img = btn.querySelector('img');
        lbImg.src = btn.getAttribute('data-gallery-full');
        lbImg.alt = img ? img.alt : '';
        lbCap.textContent = img ? img.alt : '';
        lightbox.showModal();
      });
    });
    if (lbClose) lbClose.addEventListener('click', function () { lightbox.close(); });
    lightbox.addEventListener('click', function (e) { if (e.target === lightbox) lightbox.close(); });
  }

  /* ------------------------------------------------------------------
     6. REPRODUCTOR DE DEMOSTRACIÓN (solo visual, sin audio real)
     ------------------------------------------------------------------ */
  // Rellenar las barras de la onda de audio (alturas fijas, aspecto realista)
  document.querySelectorAll('[data-wave]').forEach(function (wave) {
    var heights = [35, 60, 45, 80, 55, 95, 70, 40, 65, 90, 50, 75, 30, 85, 60, 45,
                   70, 100, 55, 80, 40, 65, 90, 50, 75, 60, 35, 95, 70, 45, 85, 55, 65, 40, 75, 50];
    heights.forEach(function (h) {
      var bar = document.createElement('i');
      bar.style.height = h + '%';
      wave.appendChild(bar);
    });
  });

  document.querySelectorAll('[data-player-toggle]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var player = btn.closest('.player');
      if (!player) return;
      var playing = player.classList.toggle('is-playing');
      btn.setAttribute('aria-pressed', String(playing));
    });
  });

  /* ------------------------------------------------------------------
     7. AGENDA: VISTA LISTA / CALENDARIO Y DETALLE DEL DÍA
     ------------------------------------------------------------------ */
  var viewSwitch = document.querySelector('[data-agenda-switch]');
  if (viewSwitch) {
    var panels = {
      list: document.querySelector('[data-agenda-panel="list"]'),
      calendar: document.querySelector('[data-agenda-panel="calendar"]')
    };
    var setView = function (view) {
      Object.keys(panels).forEach(function (key) {
        if (panels[key]) panels[key].hidden = key !== view;
      });
      viewSwitch.querySelectorAll('[data-view]').forEach(function (b) {
        b.setAttribute('aria-pressed', String(b.getAttribute('data-view') === view));
      });
    };
    viewSwitch.querySelectorAll('[data-view]').forEach(function (btn) {
      btn.addEventListener('click', function () { setView(btn.getAttribute('data-view')); });
    });
    setView('list');
  }

  var agendaDetail = document.querySelector('[data-agenda-detail]');
  if (agendaDetail) {
    var activeDay = null;
    var dayButtons = Array.prototype.slice.call(document.querySelectorAll('[data-day]'));

    var renderDetail = function () {
      if (!activeDay) return;
      var es = currentLang() === 'es';
      var d = activeDay;
      agendaDetail.innerHTML = '';
      var strong = document.createElement('strong');
      strong.textContent = d.getAttribute(es ? 'data-title-es' : 'data-title-en');
      var span = document.createElement('span');
      span.textContent = d.getAttribute(es ? 'data-meta-es' : 'data-meta-en');
      var link = document.createElement('a');
      link.href = 'contratacion.html';
      link.textContent = es ? 'Consultar disponibilidad para este evento →' : 'Ask about availability for this event →';
      agendaDetail.appendChild(strong);
      agendaDetail.appendChild(span);
      agendaDetail.appendChild(document.createElement('br'));
      agendaDetail.appendChild(link);
      agendaDetail.hidden = false;
    };

    dayButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        dayButtons.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
        activeDay = btn;
        renderDetail();
      });
    });
    langHooks.push(renderDetail);
  }

  /* ------------------------------------------------------------------
     8. FORMULARIOS DE DEMOSTRACIÓN (no envían datos)
     ------------------------------------------------------------------ */
  document.querySelectorAll('[data-demo-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var status = form.querySelector('[data-form-status]');
      if (!status) return;
      var isEn = currentLang() === 'en';
      status.querySelector('[data-form-status-text]').textContent = isEn
        ? 'Demo form: no data was sent. In the final site this request goes to the agency inbox and to the client panel.'
        : 'Formulario de demostración: no se ha enviado ningún dato. En el sitio final esta solicitud llega al correo de la agencia y al panel de administración.';
      status.hidden = false;
      status.focus();
    });
  });

  /* ------------------------------------------------------------------
     9. AÑO EN EL PIE
     ------------------------------------------------------------------ */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  /* ------------------------------------------------------------------
     Arranque: aplicar idioma guardado (o español)
     ------------------------------------------------------------------ */
  applyLang(storageGet(STORAGE_LANG) === 'en' ? 'en' : 'es');
})();

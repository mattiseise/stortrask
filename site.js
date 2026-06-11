// Storträsk — sivuston yhteinen JS: kielivalikko, lupamodaali ja (väliaikainen) teemavaihdin
(function () {
  'use strict';

  var LANG_META = {
    fi: ['fi', 'Suomi'], en: ['gb', 'English'], sv: ['se', 'Svenska'], et: ['ee', 'Eesti'],
    ru: ['ru', 'Русский'], uk: ['ua', 'Українська'], ar: ['sa', 'العربية']
  };
  // Kalakortti-kauppa kieliversioittain: fi → suomi, sv → ruotsi, muut → englanti
  var KK_FI = 'https://www.kalakortti.com/luvan_tilaus/shopdisplayproducts.asp?id=256';
  var KK_EN = 'https://www.kalakortti.com/m_order_en/shopdisplayproducts.asp?id=256&cat=Stortr%E4sk+%2D+Helsinki';
  var KK_SV = 'https://www.kalakortti.com/m_order_s/shopdisplayproducts.asp?id=256&cat=Stortr%E4sk+%2D+Helsingfors/';

  function kalakorttiUrl(lang) {
    if (lang === 'sv') return KK_SV;
    if (lang === 'fi') return KK_FI;
    return KK_EN;
  }

  /* ---------- Kielivalikko ---------- */
  var btn = document.getElementById('lang-btn');
  var list = document.getElementById('lang-list');
  var btnFlag = document.getElementById('lang-btn-flag');
  var btnLabel = document.getElementById('lang-btn-label');
  var currentLang = 'fi';

  function setLang(lang) {
    if (!window.STORTRASK_I18N[lang]) lang = 'fi';
    currentLang = lang;
    window.stortraskApplyLang(lang);
    var dict = window.STORTRASK_I18N[lang];
    var meta = LANG_META[lang];
    btnFlag.src = 'flags/' + meta[0] + '.svg';
    btnLabel.textContent = meta[1];
    list.querySelectorAll('li').forEach(function (li) {
      li.setAttribute('aria-selected', li.getAttribute('data-lang') === lang ? 'true' : 'false');
    });
    // aria-labelit (data-i18n-aria="avain")
    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      var v = dict[el.getAttribute('data-i18n-aria')];
      if (v) el.setAttribute('aria-label', v);
    });
    // Alasivun otsikko
    if (document.body.getAttribute('data-page') === 'saannot' && dict.rules_page_title) {
      document.title = dict.rules_page_title;
    }
    // Karttamerkkien tekstit seuraavat kieltä
    if (window.stortraskUpdateMapLang) window.stortraskUpdateMapLang(dict);
    // Modaalin maksulinkki seuraa kieltä
    var mc = document.getElementById('m-continue');
    if (mc) mc.setAttribute('href', kalakorttiUrl(lang));
    try { localStorage.setItem('stortrask-lang', lang); } catch (e) {}
  }

  btn.addEventListener('click', function (e) {
    e.stopPropagation();
    var open = list.hasAttribute('hidden');
    if (open) { list.removeAttribute('hidden'); } else { list.setAttribute('hidden', ''); }
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  list.querySelectorAll('li').forEach(function (li) {
    li.addEventListener('click', function () {
      setLang(li.getAttribute('data-lang'));
      list.setAttribute('hidden', '');
      btn.setAttribute('aria-expanded', 'false');
    });
  });
  document.addEventListener('click', function () {
    list.setAttribute('hidden', '');
    btn.setAttribute('aria-expanded', 'false');
  });

  /* ---------- Lupamodaali ---------- */
  var modal = document.getElementById('permit-modal');
  if (modal) {
    var PRICES = { adult: '16 €', youth: '10 €', rod: '5 €' };
    var totalEl = document.getElementById('m-total');
    var dialog = modal.querySelector('.modal');
    var lastFocus = null;

    function openModal() {
      lastFocus = document.activeElement;
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('modal-open');
      dialog.setAttribute('tabindex', '-1');
      dialog.focus();
    }
    function closeModal() {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('modal-open');
      if (lastFocus) lastFocus.focus();
    }

    // Kaikki "Osta lupa" -napit avaavat modaalin (paitsi modaalin oma jatkolinkki).
    // Ilman JS:ää linkit vievät suoraan Kalakorttiin.
    document.querySelectorAll('a[href*="kalakortti.com/luvan_tilaus"]:not(#m-continue), a[href*="kalakortti.com/m_order"]:not(#m-continue)').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        openModal();
      });
    });
    modal.querySelectorAll('[data-close]').forEach(function (el) {
      el.addEventListener('click', closeModal);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
    });
    modal.querySelectorAll('input[name="permit"]').forEach(function (input) {
      input.addEventListener('change', function () {
        totalEl.textContent = PRICES[input.value] || PRICES.adult;
      });
    });
  }

  /* ---------- Reittikartta (Leaflet + MML-taustakartta) ---------- */
  var mapEl = document.getElementById('trail-map');
  if (mapEl && window.L && window.STORTRASK_ROUTES) {
    var mainFeat = null, loopFeat = null;
    window.STORTRASK_ROUTES.features.forEach(function (f) {
      if (f.properties.kind === 'main') mainFeat = f;
      if (f.properties.kind === 'loop') loopFeat = f;
    });

    var trailMap = L.map(mapEl, {
      scrollWheelZoom: false,            // sivun vieritys ei tartu karttaan
      dragging: !L.Browser.mobile,       // mobiilissa vieritys sormella ohi kartan
      tap: false,
      attributionControl: true
    });
    trailMap.attributionControl.setPrefix(false);

    // Taustakartta: OpenStreetMap (ei vaadi API-avainta). Halutessasi MML:n
    // taustakartan: hae ilmainen avain avoin-karttakuva.maanmittauslaitos.fi
    // ja vaihda URL — ks. README "Kartta".
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: 'Reitti © <a href="https://www.luontoon.fi/fi/reitit/stortrask-vaativa-esteeton-reitti-vantaa-191974" target="_blank" rel="noopener">Metsähallitus</a> · Kartta © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
    }).addTo(trailMap);

    // Lammen kiertävät pitkospuut (ohut katkoviiva)
    var loopLayer = L.geoJSON(loopFeat, {
      style: { color: '#8a5a2b', weight: 2.5, opacity: 0.75, dashArray: '5 6' }
    }).addTo(trailMap);
    // Esteetön päreitti (valkoinen reunus + ruskea viiva, kuten luontoon.fi)
    L.geoJSON(mainFeat, { style: { color: '#ffffff', weight: 8, opacity: 0.9 } }).addTo(trailMap);
    var mainLayer = L.geoJSON(mainFeat, { style: { color: '#8a5a2b', weight: 4.5, opacity: 1 } }).addTo(trailMap);

    // Merkit: P-paikka reitin alussa, taukopaikka lammen rannassa
    function squareIcon(bg, label) {
      return L.divIcon({
        className: 'map-pin',
        html: '<span style="background:' + bg + '">' + label + '</span>',
        iconSize: [26, 26], iconAnchor: [13, 13]
      });
    }
    var parkingMarker = L.marker([60.280864, 25.156229], { icon: squareIcon('#1f62c8', 'P') }).addTo(trailMap);
    var restMarker = L.marker([60.272411, 25.15926], { icon: squareIcon('#8a5a2b', '⌂') }).addTo(trailMap);

    // Rajaus päreittiin pienellä marginaalilla — sama näkymä kuin luontoon.fi:ssä
    trailMap.fitBounds(mainLayer.getBounds(), { padding: [28, 28] });

    window.stortraskUpdateMapLang = function (dict) {
      parkingMarker.unbindTooltip().bindTooltip(dict.map_parking || 'Pysäköinti', { direction: 'right', offset: [14, 0] });
      restMarker.unbindTooltip().bindTooltip(dict.map_rest || 'Taukopaikka', { direction: 'right', offset: [14, 0] });
    };
  }

  /* ---------- Kielen alustus ---------- */
  var lang = 'fi';
  try { lang = localStorage.getItem('stortrask-lang') || 'fi'; } catch (e) {}
  setLang(lang);
})();

/* ---------- VÄLIAIKAINEN teemavaihdin — poista tämä lohko tuotannosta (ks. README) ---------- */
(function () {
  'use strict';
  var THEMES = {
    usva:       { label: 'Usva',       swatch: '#4a7fa5', themeColor: '#16384f' },
    sammal:     { label: 'Sammal',     swatch: '#7a9b76', themeColor: '#21382f' },
    iltahamara: { label: 'Iltahämärä', swatch: '#1a2420', themeColor: '#131b17' }
  };
  var btn = document.getElementById('theme-btn');
  var list = document.getElementById('theme-list');
  if (!btn || !list) return;
  var btnSwatch = document.getElementById('theme-btn-swatch');
  var btnLabel = document.getElementById('theme-btn-label');
  var metaColor = document.getElementById('meta-theme-color');

  function setTheme(name) {
    if (!THEMES[name]) name = 'usva';
    if (name === 'usva') {
      document.documentElement.removeAttribute('data-theme');
    } else {
      document.documentElement.setAttribute('data-theme', name);
    }
    btnSwatch.style.setProperty('--sw', THEMES[name].swatch);
    btnLabel.textContent = THEMES[name].label;
    if (metaColor) metaColor.setAttribute('content', THEMES[name].themeColor);
    list.querySelectorAll('li').forEach(function (li) {
      li.setAttribute('aria-selected', li.getAttribute('data-theme-name') === name ? 'true' : 'false');
    });
    try { localStorage.setItem('stortrask-theme', name); } catch (e) {}
  }

  btn.addEventListener('click', function (e) {
    e.stopPropagation();
    var open = list.hasAttribute('hidden');
    if (open) { list.removeAttribute('hidden'); } else { list.setAttribute('hidden', ''); }
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  list.querySelectorAll('li').forEach(function (li) {
    li.addEventListener('click', function () {
      setTheme(li.getAttribute('data-theme-name'));
      list.setAttribute('hidden', '');
      btn.setAttribute('aria-expanded', 'false');
    });
  });
  document.addEventListener('click', function () {
    list.setAttribute('hidden', '');
    btn.setAttribute('aria-expanded', 'false');
  });

  var theme = 'usva';
  try { theme = localStorage.getItem('stortrask-theme') || 'usva'; } catch (e) {}
  setTheme(theme);
})();

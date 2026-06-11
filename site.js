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

  /* ---------- Mobiilivalikko (drawer) ---------- */
  var burger = document.getElementById('burger');
  var drawer = document.getElementById('drawer');
  if (burger && drawer) {
    var toggleMenu = function (on) {
      var open = document.body.classList.toggle('menu-open', on);
      drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    burger.addEventListener('click', function (e) {
      e.stopPropagation();
      toggleMenu(!document.body.classList.contains('menu-open'));
    });
    drawer.addEventListener('click', function (e) {
      if (e.target.classList.contains('drawer-scrim') || e.target.closest('a')) toggleMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') toggleMenu(false);
    });
  }

  /* ---------- Mobiilin kiinteä osta-palkki ---------- */
  var mobileCta = document.getElementById('mobile-cta');
  if (mobileCta) {
    var ctaScroll = function () {
      var past = window.scrollY > window.innerHeight * 0.7;
      var nearEnd = window.scrollY + window.innerHeight > document.body.scrollHeight - 300;
      mobileCta.classList.toggle('show', past && !nearEnd);
    };
    window.addEventListener('scroll', ctaScroll, { passive: true });
    ctaScroll();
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

    // Merkit: P-paikka, tulipaikat (pohjois- ja eteläranta) ja käymälät.
    // Koordinaatit: Metsähallituksen palvelupistedata (luontoon.fi).
    function squareIcon(bg, label, fontSize) {
      return L.divIcon({
        className: 'map-pin',
        html: '<span style="background:' + bg + ';font-size:' + (fontSize || 14) + 'px">' + label + '</span>',
        iconSize: [26, 26], iconAnchor: [13, 13]
      });
    }
    var FLAME = '<svg viewBox="0 0 24 24" width="15" height="15" fill="#fff" aria-hidden="true"><path d="M12 2c1.2 3.6-2.8 5.2-2.8 8.6a2.8 2.8 0 0 0 5.6 0c0-1.5-.8-2.4-.8-2.4s3.6 1.8 3.6 5.4a5.6 5.6 0 0 1-11.2 0C6.4 8.8 10.8 6.8 12 2z"/></svg>';
    var parkingMarker = L.marker([60.280864, 25.156229], { icon: squareIcon('#1f62c8', 'P') }).addTo(trailMap);
    var fireN = L.marker([60.272326, 25.159169], { icon: squareIcon('#bf5b21', FLAME) }).addTo(trailMap);
    var fireS = L.marker([60.270325, 25.158171], { icon: squareIcon('#bf5b21', FLAME) }).addTo(trailMap);
    var wcMarker = L.marker([60.272513, 25.159219], { icon: squareIcon('#3d6f99', 'WC', 10) }).addTo(trailMap);

    // Rajaus: päreitti + etelärannan tulipaikka — sama näkymä kuin luontoon.fi:ssä
    var bounds = L.latLngBounds(mainLayer.getBounds()).extend([60.270325, 25.158171]);
    trailMap.fitBounds(bounds, { padding: [26, 26] });

    window.stortraskUpdateMapLang = function (dict) {
      var opts = { direction: 'right', offset: [14, 0] };
      parkingMarker.unbindTooltip().bindTooltip(dict.map_parking || 'Pysäköinti', opts);
      fireN.unbindTooltip().bindTooltip(dict.map_fire_n || 'Tulipaikka ja keittokatos', opts);
      fireS.unbindTooltip().bindTooltip(dict.map_fire_s || 'Tulipaikka', opts);
      wcMarker.unbindTooltip().bindTooltip(dict.map_wc || 'Käymälät', opts);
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

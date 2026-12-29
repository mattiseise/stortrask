// Etelärannan tulipaikka (Metsähallitus). Rajaus on suuntaa antava,
// kunnes kieltotaulujen paikat on mitattu maastossa.
(function () {
  const camp = [60.270325, 25.158171];
  const shore = [
    [60.27042, 25.15780], [60.27049, 25.15819], [60.27045, 25.15853],
    [60.27020, 25.15855], [60.27019, 25.15786]
  ];
  const container = document.getElementById('zone-map');
  let map, marker, zone;
  if (container && window.L) {
    map = L.map(container, {
      scrollWheelZoom: false, dragging: !L.Browser.mobile,
      zoomSnap: 0.25, minZoom: 14, maxZoom: 19
    });
    map.attributionControl.setPrefix(false);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(map);
    zone = L.polygon(shore, {color:'#be1723', weight:3, dashArray:'6 4',
      fillColor:'#f42a32', fillOpacity:0.36}).addTo(map);
    marker = L.marker(camp, {icon:L.divIcon({
      className:'fire-pin', iconSize:[26,26],
      html:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 5-4 6-3 10 2-1 3-3 3-5 5 4 7 6 7 9a7 7 0 1 1-14 0c0-6 6-9 7-14Z"/></svg>'
    })}).addTo(map);
    // Show the pond as well as the restricted stretch of shoreline.
    function fit() {
      map.fitBounds([[60.26994,25.1561],[60.27252,25.1611]], {padding:[18,20]});
    }
    fit();
    map.on('resize', fit);
    zone.on('click', () => map.fitBounds(zone.getBounds(), {padding:[36,36]}));
  }

  const filterBar = document.querySelector('.event-filter');
  if (filterBar) filterBar.hidden = false;
  const filters = document.querySelectorAll('.event-filter button');
  const more = document.querySelector('#show-events');
  const previewSize = 6;
  let filter = 'all', expanded = false, labels;
  function refresh() {
    let count = 0;
    for (const row of document.querySelectorAll('#timeline li')) {
      const match = filter === 'all' || filter === row.dataset.kind;
      if (match) count++;
      row.hidden = !match || (!expanded && count > previewSize);
    }
    more.hidden = count <= previewSize;
    more.setAttribute('aria-expanded', String(expanded));
    more.textContent = expanded ? labels.less : labels.more;
    filters.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.filter === filter)));
  }
  filters.forEach(btn => btn.addEventListener('click', () => {
    filter = btn.dataset.filter;
    expanded = false;
    refresh();
  }));
  if (more) more.onclick = () => { expanded = !expanded; refresh(); };

  // Each stocking entry links directly to the photograph even without JavaScript.
  const viewer = document.getElementById('stock-view');
  const timeline = document.getElementById('timeline');
  const shots = Array.from(document.querySelectorAll('#timeline .stock-photo'));
  let dateFormat;
  let connectShot = () => {};
  const gallery = document.getElementById('open-stock');
  if (viewer && viewer.showModal && shots.length) {
    const photo = viewer.querySelector('.stock-full');
    const date = viewer.querySelector('time');
    const counter = viewer.querySelector('small');
    let index = 0;
    function display(target) {
      index = (target + shots.length) % shots.length;
      const link = shots[index];
      const time = link.querySelector('time');
      photo.src = link.href;
      date.dateTime = time.dateTime;
      date.textContent = time.textContent;
      counter.textContent = (index + 1) + ' / ' + shots.length;
    }
    function connect(link) {
      link.setAttribute('aria-haspopup', 'dialog');
      link.setAttribute('aria-controls', viewer.id);
      link.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button) return;
        event.preventDefault();
        display(link === gallery ? 0 : shots.indexOf(link));
        viewer.showModal();
      });
    }
    shots.forEach(connect);
    if (gallery) connect(gallery);
    connectShot = connect;
    viewer.querySelector('.stock-close').onclick = () => viewer.close();
    viewer.querySelector('.stock-prev').onclick = () => display(index - 1);
    viewer.querySelector('.stock-next').onclick = () => display(index + 1);
    viewer.addEventListener('click', event => {
      if (event.target === viewer) viewer.close();
    });
    function move(right) {
      const rtl = document.documentElement.dir === 'rtl';
      display(index + (right !== rtl ? 1 : -1));
    }
    viewer.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        move(event.key === 'ArrowRight');
      }
    });
    let start;
    photo.addEventListener('touchstart', event => {
      start = event.touches.length === 1 ? event.touches[0] : null;
    }, {passive:true});
    photo.addEventListener('touchend', event => {
      if (!start) return;
      const dx = event.changedTouches[0].clientX - start.clientX;
      const dy = event.changedTouches[0].clientY - start.clientY;
      start = null;
      if (Math.abs(dx) > 48 && Math.abs(dx) > 1.5 * Math.abs(dy)) move(dx < 0);
    }, {passive:true});
  }

  function localizeTimeline() {
    document.querySelectorAll('#timeline time').forEach(t => {
      t.textContent = dateFormat.format(new Date(t.dateTime));
    });
    shots.forEach(link => {
      link.querySelector('strong').textContent = labels.stock_title;
      link.setAttribute('aria-label', [link.querySelector('time').textContent, labels.stock_title, labels.stock_open].join(' – '));
    });
    if (more) refresh();
  }

  // Both designs read the same additional dates. The original rows stay usable offline.
  async function loadStock() {
    const url = 'https://stortrask.netlify.app/.netlify/functions/istutukset';
    const response = await fetch(url,{credentials:'omit'});
    if (!response.ok) return;
    const dates = await response.json();
    if (!Array.isArray(dates) || !dates.length) return;
    if (viewer.open) await new Promise(resolve=>viewer.addEventListener('close',resolve,{once:true}));
    const known = new Set(shots.map(link=>link.querySelector('time').dateTime));
    for (const date of dates) {
      if (typeof date !== 'string' || !/^20\d\d-\d\d-\d\d$/.test(date) || isNaN(Date.parse(date)) || known.has(date)) continue;
      const link = shots[0].cloneNode(true);
      link.querySelector('time').dateTime = date;
      link.href = url+'?date='+date;
      link.querySelector('img').src = link.href;
      const row = document.createElement('li');
      row.dataset.kind='stock';
      row.append(link);
      const next = Array.from(timeline.children).find(li=>li.querySelector('time').dateTime < date);
      timeline.insertBefore(row,next||null);
      known.add(date);
      connectShot(link);
    }
    shots.splice(0,shots.length,...timeline.querySelectorAll('.stock-photo'));
    if (labels) localizeTimeline();
  }
  if (timeline && shots.length && window.fetch) loadStock().catch(() => {
    // A temporary outage must not remove the static timeline or interrupt the maps.
  });

  window.updatePond = function (dict, lang) {
    labels = dict;
    dateFormat = new Intl.DateTimeFormat(lang, {day:'numeric', month:'long', year:'numeric', timeZone:'UTC'});
    localizeTimeline();
    if (!map) return;
    marker.getElement().setAttribute('aria-label', dict.fire);
    marker.unbindTooltip().bindTooltip(dict.fire, {direction:'top', offset:[0,-12]});
    zone.unbindTooltip().bindTooltip(dict.ban, {direction:'top'});
    for (const name of ['in','out']) {
      const btn = container.querySelector('.leaflet-control-zoom-' + name);
      btn.title = dict['zoom_' + name];
      btn.setAttribute('aria-label', btn.title);
    }
  };
})();

// Kalakortti.com opens the full list. Its checkout does not preselect a row.
(function () {
  const hint = document.getElementById('shop-row');
  if (!hint) return;
  const rows = {
    fi: {adult:'12 tunnin lupa', youth:'12 tunnin lupa ALLE 18V', rod:'12 tunnin lisävapa vain jäälle'},
    sv: {adult:'12 timmars tillstånd', youth:'12 timmars tillstånd UNDER 18 år', rod:'12 timmar extra spö endast på is'},
    en: {adult:'12 hour permit', youth:'12 hour permit UNDER 18 years', rod:'12 hour extra rod'}
  };
  function showRow() {
    const lang = document.documentElement.lang;
    const selection = document.querySelector('input[name="permit"]:checked');
    hint.textContent = (rows[lang] || rows.en)[selection.value];
    hint.lang = rows[lang] ? lang : 'en';
  }
  document.querySelectorAll('input[name="permit"]').forEach(radio => radio.addEventListener('change', showRow));
  window.showPermitRow = showRow;
})();

// Metsähallituksen vaativa esteetön reitti Tasakalliontieltä Storträskille.
(function () {
  'use strict';
  const el = document.getElementById('trail-map');
  if (!el || !window.L || !window.STORTRASK_TRAIL) return;
  const map = L.map(el, {
    scrollWheelZoom:false, dragging:!L.Browser.mobile, zoomSnap:0.25, minZoom:13, maxZoom:19
  });
  map.attributionControl.setPrefix(false);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom:19,
    attribution:'© <a href="https://www.luontoon.fi/fi/reitit/stortrask-vaativa-esteeton-reitti-vantaa-191974">Metsähallitus</a> · © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
  }).addTo(map);
  const trail = window.STORTRASK_TRAIL;
  L.geoJSON(trail, {interactive:false, style:{color:'#fff', weight:9, opacity:0.95}}).addTo(map);
  const line = L.geoJSON(trail, {interactive:false, style:{color:'#9d3e12', weight:5}}).addTo(map);
  const paths = trail.geometry.coordinates;
  function point(coords, parking) {
    return L.marker(L.GeoJSON.coordsToLatLng(coords), {
      icon:L.divIcon({className:parking ? 'route-point parking' : 'route-point',
        html:parking ? 'P' : '●', iconSize:[24,24]})
    }).addTo(map);
  }
  const carPark = point(paths[0][0], true);
  const pond = point(paths.at(-1).at(-1), false);
  // Include enough of the pond to identify the destination at a glance.
  const bounds = line.getBounds().extend([60.2703,25.1582]);
  function fit() {
    map.fitBounds(bounds, {padding:[28,32], animate:false});
  }
  fit();
  map.on('resize', fit);
  document.getElementById('fit-route').onclick = fit;
  window.updateRouteLabels = function (dict) {
    for (const [marker,label,side] of [[carPark,dict.map_parking,'right'],[pond,'Storträsk','left']]) {
      marker.getElement().setAttribute('aria-label', label);
      marker.unbindTooltip().bindTooltip(label, {
        permanent:true, direction:side, opacity:0.96, offset:[side === 'left' ? -11 : 11,0]
      });
    }
    for (const name of ['in','out']) {
      const button = el.querySelector('.leaflet-control-zoom-' + name);
      button.title = dict['zoom_' + name];
      button.setAttribute('aria-label',button.title);
    }
  };
})();

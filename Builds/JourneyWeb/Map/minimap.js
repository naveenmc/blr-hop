// Session-only 2D map. The public start is the default; device coordinates are
// used only after the game's opt-in GPS button starts its watch.
(function () {
  const publicStart = [77.7046, 12.9567];
  const card = document.getElementById('mini-map-card');
  const toggle = document.getElementById('mini-map-toggle');
  const close = document.getElementById('mini-map-close');
  const note = document.getElementById('mini-map-note');
  let map = null;
  let marker = null;
  let location = null;
  let heading = null;
  let loading = null;

  function loadMap() {
    if (map) { map.resize(); return Promise.resolve(); }
    if (loading) return loading;
    note.textContent = 'Loading real street map…';
    loading = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'Map/vendor/maplibre-gl.js';
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    }).then(() => {
      map = new maplibregl.Map({
        container: 'mini-map',
        style: 'https://tiles.openfreemap.org/styles/liberty',
        center: location || publicStart,
        zoom: 16,
        pitch: 0,
        bearing: 0,
        interactive: false,
        attributionControl: false,
        preserveDrawingBuffer: false
      });
      map.on('load', () => { note.textContent = location ? 'Live GPS area' : 'Public Marathahalli start'; updateMarker(); map.resize(); });
      map.on('error', () => { note.textContent = 'Street map unavailable. Walking view still works.'; });
    }).catch(() => { note.textContent = 'Street map unavailable. Walking view still works.'; loading = null; });
    return loading;
  }

  function updateMarker() {
    if (!map) return;
    if (!location) {
      if (marker) { marker.remove(); marker = null; }
      map.jumpTo({ center: publicStart, zoom: 16 });
      return;
    }
    if (!marker) {
      const arrow = document.createElement('div');
      arrow.className = 'mini-map-avatar';
      arrow.setAttribute('aria-label', 'Your live location');
      arrow.title = 'Your avatar · live GPS position';
      const label = document.createElement('span');
      label.textContent = 'YOU';
      arrow.appendChild(label);
      marker = new maplibregl.Marker({ element: arrow, rotationAlignment: 'map' }).setLngLat(location).addTo(map);
    }
    marker.setLngLat(location);
    if (heading !== null && Number.isFinite(heading)) marker.setRotation(heading);
    map.jumpTo({ center: location, zoom: 16 });
    note.textContent = 'Live GPS area';
  }

  toggle.addEventListener('click', () => {
    card.hidden = !card.hidden;
    toggle.setAttribute('aria-expanded', String(!card.hidden));
    if (!card.hidden) loadMap();
  });
  close.addEventListener('click', () => { card.hidden = true; toggle.setAttribute('aria-expanded', 'false'); });

  window.BLRHopMiniMap = {
    setLocation(lat, lon, course) {
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) return;
      location = [lon, lat];
      if (Number.isFinite(course) && course >= 0) heading = course;
      updateMarker();
    },
    setHeading(degrees) {
      if (!Number.isFinite(degrees)) return;
      heading = degrees;
      if (marker) marker.setRotation(degrees);
    },
    clearLocation() {
      location = null;
      heading = null;
      if (map) updateMarker();
      else note.textContent = 'Public Marathahalli start';
    }
  };
})();

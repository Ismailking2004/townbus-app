let placeSearchMap = null;

function injectPlaceSearchBox() {
  const gpsCard = document.querySelector('#tab-bus .glass-card');
  if (!gpsCard || document.getElementById('placeMapSearchCard')) return;

  const isTa = typeof currentLang !== 'undefined' && currentLang === 'ta';
  const box = document.createElement('div');
  box.id = 'placeMapSearchCard';
  box.className = 'glass-card';
  box.style.cssText = 'padding:14px 16px; margin-bottom:14px; border:1px solid rgba(236,72,153,0.35);';

  box.innerHTML = `
    <div style="font-size:0.9rem; font-weight:700; color:#fff; margin-bottom:4px;">
      🔍 ${isTa ? 'ஊர் / பஸ் ஸ்டாண்ட் மேப் தேடல்' : 'Search Bus Stand / Place Map'}
    </div>
    <div style="font-size:0.74rem; color:#e9d5ff; margin-bottom:10px;">
      ${isTa ? 'ஊர் பெயரை உள்ளிட்டு அந்த ஊரின் பஸ் ஸ்டாண்ட் மேப் & தூரம் பார்க்கவும்' : 'Enter any town name to view its bus stand map & distance'}
    </div>
    <div style="display:flex; gap:8px;">
      <input type="text" id="placeMapSearchInput" class="form-control"
        placeholder="${isTa ? 'ஊர் பெயர் (உதா: Cumbum, Theni, Madurai)' : 'Enter Town (e.g. Cumbum, Theni)'}"
        onkeydown="if(event.key==='Enter') searchPlaceBusStandMap()"
        style="flex:1; padding:10px 12px; font-size:0.88rem; border-radius:10px;" />
      <button onclick="searchPlaceBusStandMap()" style="background:var(--infinity-grad); color:#fff; border:none; padding:10px 14px; border-radius:10px; font-size:0.82rem; font-weight:700; cursor:pointer; white-space:nowrap;">
        🗺️ ${isTa ? 'தேடு' : 'Search'}
      </button>
    </div>
    <div id="placeMapSearchResult"></div>
  `;

  gpsCard.insertAdjacentElement('afterend', box);
}

async function searchPlaceBusStandMap() {
  const inputEl = document.getElementById('placeMapSearchInput');
  const resBox = document.getElementById('placeMapSearchResult');
  if (!inputEl || !resBox) return;

  const isTa = typeof currentLang !== 'undefined' && currentLang === 'ta';
  const queryText = inputEl.value.trim();
  if (!queryText) return alert(isTa ? 'ஊர் பெயரை உள்ளிடவும்!' : 'Enter a town name!');

  resBox.innerHTML = `<p style="color:#38bdf8; font-size:0.8rem; margin-top:8px;">🔍 ${isTa ? `"${queryText}" பஸ் ஸ்டாண்ட் மேப்பைத் தேடுகிறது...` : `Searching "${queryText}" map...`}</p>`;

  try {
    let geoRes = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(queryText + ' bus stand Tamil Nadu')}`);
    let geoData = await geoRes.json();
    if (!geoData || geoData.length === 0) {
      geoRes = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(queryText + ' Tamil Nadu')}`);
      geoData = await geoRes.json();
    }
    if (!geoData || geoData.length === 0) {
      resBox.innerHTML = `<p style="color:#fbbf24; font-size:0.8rem; margin-top:8px;">📍 ${isTa ? 'ஊர் கிடைக்கவில்லை. ஆங்கிலத்தில் (Cumbum) முயற்சிக்கவும்.' : 'Place not found.'}</p>`;
      return;
    }

    const targetLat = parseFloat(geoData[0].lat);
    const targetLon = parseFloat(geoData[0].lon);
    const shortTitle = geoData[0].display_name.split(',')[0] || queryText;

    let userLat = typeof currentUserCoords !== 'undefined' && currentUserCoords ? currentUserCoords.lat : null;
    let userLon = typeof currentUserCoords !== 'undefined' && currentUserCoords ? currentUserCoords.lon : null;

    if (!userLat && navigator.geolocation) {
      await new Promise(r => navigator.geolocation.getCurrentPosition(p => {
        userLat = p.coords.latitude;
        userLon = p.coords.longitude;
        if (typeof currentUserCoords !== 'undefined') currentUserCoords = { lat: userLat, lon: userLon };
        r();
      }, () => r(), { timeout: 4000 }));
    }

    let distBadge = isTa ? 'வரைபடம் தயார்' : 'Map Ready';
    let routeCoords = null;

    if (userLat && userLon) {
      try {
        const rRes = await fetch(`https://router.project-osrm.org/route/v1/driving/${userLon},${userLat};${targetLon},${targetLat}?overview=full&geometries=geojson`);
        const rData = await rRes.json();
        if (rData.routes && rData.routes[0]) {
          const km = rData.routes[0].distance / 1000;
          const mins = Math.max(1, Math.round(rData.routes[0].duration / 60));
          distBadge = `📏 ${km < 1 ? Math.round(km * 1000) + ' m' : km.toFixed(1) + ' km'} • 🚌 ~${mins} min`;
          routeCoords = rData.routes[0].geometry.coordinates.map(c => [c[1], c[0]]);
        }
      } catch (e) {}
    }

    const safeQ = queryText.replace(/'/g, '');
    const safeT = shortTitle.replace(/'/g, '');

    resBox.innerHTML = `
      <div style="margin-top:10px; border-radius:12px; overflow:hidden; border:1px solid rgba(236,72,153,0.45); background:#0f172a;">
        <div style="display:flex; justify-content:space-between; align-items:center; padding:8px 10px; background:rgba(236,72,153,0.16);">
          <div>
            <div style="font-size:0.84rem; font-weight:700; color:#fff;">🚏 ${shortTitle}</div>
            <div style="font-size:0.74rem; color:#38bdf8;">${distBadge}</div>
          </div>
          <button onclick="document.getElementById('placeMapSearchResult').innerHTML=''" style="background:#ef4444; color:#fff; border:none; border-radius:6px; padding:3px 8px; font-size:0.72rem; cursor:pointer;">✕</button>
        </div>
        <div id="searchedPlaceLeafletMap" style="width:100%; height:210px;"></div>
        <div style="padding:8px 10px; background:rgba(15,23,42,0.95);">
          <button onclick="openBusTimingsFromMap('${safeQ}', '${safeT}')" style="width:100%; background:var(--infinity-grad); color:#fff; border:none; padding:8px; border-radius:8px; font-size:0.78rem; font-weight:700; cursor:pointer;">
            🕒 ${isTa ? `${shortTitle} பஸ் நேரங்கள் பார்` : `View ${shortTitle} Bus Timings`}
          </button>
        </div>
      </div>
    `;

    if (typeof L !== 'undefined') {
      if (placeSearchMap) { placeSearchMap.remove(); placeSearchMap = null; }
      placeSearchMap = L.map('searchedPlaceLeafletMap', { zoomControl: false }).setView([targetLat, targetLon], 14);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(placeSearchMap);
      L.circleMarker([targetLat, targetLon], { radius: 9, color: '#fff', fillColor: '#ec4899', fillOpacity: 1, weight: 2 }).addTo(placeSearchMap);
      if (userLat && userLon) {
        L.circleMarker([userLat, userLon], { radius: 7, color: '#fff', fillColor: '#2563eb', fillOpacity: 1, weight: 2 }).addTo(placeSearchMap);
        if (routeCoords) {
          const line = L.polyline(routeCoords, { color: '#38bdf8', weight: 5, opacity: 0.9 }).addTo(placeSearchMap);
          placeSearchMap.fitBounds(line.getBounds(), { padding: [25, 25] });
        }
      }
    }
  } catch (e) {
    resBox.innerHTML = `<p style="color:#f87171; font-size:0.8rem; margin-top:8px;">⚠️ ${isTa ? 'இணைய இணைப்பைச் சரிபார்க்கவும்.' : 'Check internet.'}</p>`;
  }
}

setInterval(injectPlaceSearchBox, 600);
      

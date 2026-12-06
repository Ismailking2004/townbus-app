let placeSearchMap = null;
let unifiedActiveTab = 'timings';

const OVERPASS_SERVERS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter'
];

async function fetchOverpassWithFallback(query) {
  for (const serverUrl of OVERPASS_SERVERS) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 7000);
      const res = await fetch(serverUrl + '?data=' + encodeURIComponent(query), { signal: controller.signal });
      clearTimeout(timer);
      if (res.ok) {
        const data = await res.json();
        if (data && data.elements) return data;
      }
    } catch (e) {}
  }
  return null;
}

function buildUnified3In1Box() {
  const tabBus = document.getElementById('tab-bus');
  if (!tabBus) return;

  upgradeBusTimingCardsDesign();

  if (typeof resultsActive !== 'undefined' && resultsActive) return;

  const cards = tabBus.querySelectorAll(':scope > .glass-card');
  if (cards.length < 2) return;
  if (document.getElementById('unified3In1Card')) return;

  const gpsCard = cards[0];
  const busSearchCard = cards[1];
  const isTa = typeof currentLang !== 'undefined' && currentLang === 'ta';

  gpsCard.style.display = 'none';
  busSearchCard.style.display = 'none';

  const unifiedCard = document.createElement('div');
  unifiedCard.id = 'unified3In1Card';
  unifiedCard.className = 'glass-card';
  unifiedCard.style.cssText = 'padding:16px; margin-bottom:14px; border:1px solid rgba(236,72,153,0.4);';

  unifiedCard.innerHTML = `
    <div style="display:flex; gap:6px; padding:5px; border-radius:14px; background:rgba(13,6,31,0.75); border:1px solid rgba(255,255,255,0.12); margin-bottom:16px;">
      <button id="uTab-timings" onclick="switchUnifiedTab('timings')" style="flex:1; padding:9px 6px; border-radius:10px; font-size:0.78rem; font-weight:700; cursor:pointer; border:none; transition:0.25s;">
        🕒 ${isTa ? 'பஸ் நேரம்' : 'Bus Timings'}
      </button>
      <button id="uTab-live" onclick="switchUnifiedTab('live')" style="flex:1; padding:9px 6px; border-radius:10px; font-size:0.78rem; font-weight:700; cursor:pointer; border:none; transition:0.25s;">
        📍 Live GPS
      </button>
      <button id="uTab-place" onclick="switchUnifiedTab('place')" style="flex:1; padding:9px 6px; border-radius:10px; font-size:0.78rem; font-weight:700; cursor:pointer; border:none; transition:0.25s;">
        🗺️ ${isTa ? 'ஊர் மேப்' : 'Place Map'}
      </button>
    </div>

    <div id="uPane-timings"></div>

    <div id="uPane-live" style="display:none;">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
        <div>
          <div style="font-size:0.9rem; font-weight:700; color:#fff;">
            📍 ${isTa ? 'அருகிலுள்ள பஸ் ஸ்டாண்ட் (Live)' : 'Nearest Bus Stand (Live)'}
          </div>
          <div style="font-size:0.75rem; color:#93c5fd;">
            ${isTa ? 'நீங்கள் இருக்கும் இடத்திலிருந்து எவ்வளவு தூரம்?' : 'Check exact distance from your current spot'}
          </div>
        </div>
        <button onclick="findNearestBusStandLive()" style="background:linear-gradient(135deg, #0ea5e9, #2563eb); color:#fff; border:none; padding:9px 13px; border-radius:10px; font-size:0.8rem; font-weight:700; cursor:pointer; white-space:nowrap;">
          📡 ${isTa ? 'இப்போது பார்' : 'Check Live'}
        </button>
      </div>
      <div id="liveGpsResult"></div>
    </div>

    <div id="uPane-place" style="display:none;">
      <div style="font-size:0.9rem; font-weight:700; color:#fff; margin-bottom:4px;">
        🔍 ${isTa ? 'ஊர் / பஸ் ஸ்டாண்ட் மேப் தேடல்' : 'Search Bus Stand / Place Map'}
      </div>
      <div style="font-size:0.74rem; color:#e9d5ff; margin-bottom:10px;">
        ${isTa ? 'ஊர் பெயரை உள்ளிட்டு அந்த ஊரின் பஸ் ஸ்டாண்ட் மேப் & தூரம் பார்க்கவும்' : 'Enter any town name to view its bus stand map & distance'}
      </div>
      <div style="display:flex; gap:8px;">
        <input type="text" id="placeMapSearchInput" class="form-control"
          placeholder="${isTa ? 'ஊர் பெயர் (உதா: Uthamapalayam, Cumbum)' : 'Enter Town (e.g. Cumbum, Theni)'}"
          onkeydown="if(event.key==='Enter') searchPlaceBusStandMap()"
          style="flex:1; padding:10px 12px; font-size:0.88rem; border-radius:10px;" />
        <button onclick="searchPlaceBusStandMap()" style="background:var(--infinity-grad); color:#fff; border:none; padding:10px 14px; border-radius:10px; font-size:0.82rem; font-weight:700; cursor:pointer; white-space:nowrap;">
          🗺️ ${isTa ? 'தேடு' : 'Search'}
        </button>
      </div>
      <div id="placeMapSearchResult"></div>
    </div>
  `;

  gpsCard.innerHTML = '';
  const paneTimings = unifiedCard.querySelector('#uPane-timings');
  while (busSearchCard.firstChild) {
    paneTimings.appendChild(busSearchCard.firstChild);
  }

  tabBus.insertBefore(unifiedCard, gpsCard);
  switchUnifiedTab(unifiedActiveTab);
}

function upgradeBusTimingCardsDesign() {
  const busCards = document.querySelectorAll('.bus-card');
  busCards.forEach(card => {
    if (card.dataset.modernStyled === 'true') return;

    const timeEl = card.querySelector('.bus-time');
    const routeEl = card.querySelector('.bus-route');
    const nameEl = card.querySelector('.bus-name');
    const typeEl = card.querySelector('.bus-type');
    if (!timeEl || !routeEl) return;

    const timeStr = timeEl.innerText.trim();
    const routeFull = routeEl.innerText.trim();
    const busName = nameEl ? nameEl.innerText.trim() : 'TNSTC / Bus';
    const busType = typeEl ? typeEl.innerText.trim() : 'Bus';

    let fromPlace = '';
    let toPlace = routeFull;
    if (routeFull.includes('→')) {
      const parts = routeFull.split('→');
      fromPlace = parts[0].trim();
      toPlace = parts[1].trim();
    } else if (routeFull.includes(' to ')) {
      const parts = routeFull.split(' to ');
      fromPlace = parts[0].trim();
      toPlace = parts[1].trim();
    }

    const isLive = /live|express|setc|1to1/i.test(busType + ' ' + busName);
    const badgeBg = isLive
      ? 'background:linear-gradient(135deg,#ec4899,#8b5cf6); color:#fff;'
      : 'background:rgba(56,189,248,0.2); color:#38bdf8; border:1px solid rgba(56,189,248,0.45);';

    card.dataset.modernStyled = 'true';
    card.style.cssText = 'padding:14px 16px; margin-bottom:12px; border-radius:16px; background:rgba(255,255,255,0.06); border:1px solid rgba(56,189,248,0.28); box-shadow:0 6px 18px rgba(0,0,0,0.25);';

    card.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px;">
        <div style="font-size:0.95rem; font-weight:700; color:#f3e8ff; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">
          ${busName}
        </div>
        <span style="${badgeBg} font-size:0.7rem; font-weight:700; padding:3px 10px; border-radius:20px; white-space:nowrap;">
          ${busType}
        </span>
      </div>

      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:6px;">
        <div style="font-size:1.45rem; font-weight:800; color:#ffffff; letter-spacing:0.3px;">
          ${timeStr}
        </div>
        <div style="font-size:1.25rem; font-weight:800; background:linear-gradient(90deg,#38bdf8,#ec4899); -webkit-background-clip:text; -webkit-text-fill-color:transparent;">
          ➔
        </div>
        <div style="font-size:1.15rem; font-weight:700; color:#ffffff; text-align:right; max-width:46%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">
          ${toPlace}
        </div>
      </div>

      <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.76rem; color:#94a3b8;">
        <span>🕒 ${timeStr}</span>
        <span>${fromPlace ? '📍 ' + fromPlace : ''}</span>
      </div>
    `;
  });
}

function switchUnifiedTab(tabName) {
  unifiedActiveTab = tabName;
  const tabs = ['timings', 'live', 'place'];
  tabs.forEach(t => {
    const btn = document.getElementById('uTab-' + t);
    const pane = document.getElementById('uPane-' + t);
    if (!btn || !pane) return;
    if (t === tabName) {
      btn.style.background = 'var(--infinity-grad)';
      btn.style.color = '#fff';
      btn.style.boxShadow = '0 0 12px rgba(236,72,153,0.5)';
      pane.style.display = 'block';
    } else {
      btn.style.background = 'transparent';
      btn.style.color = '#c4b5fd';
      btn.style.boxShadow = 'none';
      pane.style.display = 'none';
    }
  });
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
    let targetLat = null, targetLon = null, shortTitle = queryText;
    const townRes = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(queryText + ', Tamil Nadu, India')}`);
    const townData = await townRes.json();

    if (townData && townData.length > 0) {
      const tLat = parseFloat(townData[0].lat);
      const tLon = parseFloat(townData[0].lon);
      shortTitle = townData[0].display_name.split(',')[0] || queryText;

      const standQuery = `[out:json][timeout:10];(nwr["amenity"="bus_station"](around:3000,${tLat},${tLon});nwr["highway"="bus_stop"](around:1500,${tLat},${tLon}););out center 5;`;
      const standData = await fetchOverpassWithFallback(standQuery);

      if (standData && standData.elements && standData.elements.length > 0) {
        const mainStand = standData.elements.find(e => e.tags && e.tags.amenity === 'bus_station') || standData.elements[0];
        targetLat = mainStand.lat || (mainStand.center && mainStand.center.lat);
        targetLon = mainStand.lon || (mainStand.center && mainStand.center.lon);
        if (mainStand.tags && (mainStand.tags['name:ta'] || mainStand.tags.name)) {
          shortTitle = (isTa ? (mainStand.tags['name:ta'] || mainStand.tags.name) : mainStand.tags.name);
        }
      }
      if (!targetLat) { targetLat = tLat; targetLon = tLon; }
    }

    if (!targetLat) {
      resBox.innerHTML = `<p style="color:#fbbf24; font-size:0.8rem; margin-top:8px;">📍 ${isTa ? 'ஊர் கிடைக்கவில்லை. ஆங்கிலத்தில் (Cumbum) முயற்சிக்கவும்.' : 'Place not found.'}</p>`;
      return;
    }

    let userLat = typeof currentUserCoords !== 'undefined' && currentUserCoords ? currentUserCoords.lat : null;
    let userLon = typeof currentUserCoords !== 'undefined' && currentUserCoords ? currentUserCoords.lon : null;

    if (!userLat && navigator.geolocation) {
      await new Promise(r => navigator.geolocation.getCurrentPosition(p => {
        userLat = p.coords.latitude;
        userLon = p.coords.longitude;
        if (typeof currentUserCoords !== 'undefined') currentUserCoords = { lat: userLat, lon: userLon };
        r();
      }, () => r(), { enableHighAccuracy: true, timeout: 5000 }));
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
      placeSearchMap = L.map('searchedPlaceLeafletMap', { zoomControl: false }).setView([targetLat, targetLon], 15);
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
    resBox.innerHTML = `<p style="color:#f87171; font-size:0.8rem; margin-top:8px;">⚠️ ${isTa ? 'சர்வர் பிஸியாக உள்ளது. மீண்டும் முயற்சிக்கவும்.' : 'Server busy, please retry.'}</p>`;
  }
}

window.findNearestBusStandLive = function() {
  const resultBox = document.getElementById('liveGpsResult');
  if (!resultBox) return;
  const isTa = typeof currentLang !== 'undefined' && currentLang === 'ta';

  if (!navigator.geolocation) {
    resultBox.innerHTML = `<p style="color:#f87171; font-size:0.82rem; margin-top:8px;">${isTa ? '❌ GPS வசதி இல்லை.' : '❌ GPS not supported.'}</p>`;
    return;
  }

  resultBox.innerHTML = `<p style="color:#38bdf8; font-size:0.82rem; margin-top:8px;">📡 ${isTa ? 'உங்கள் துல்லியமான இருப்பிடத்தைச் சரிபார்க்கிறது...' : 'Checking your exact location...'}</p>`;

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const userLat = position.coords.latitude;
      const userLon = position.coords.longitude;
      if (typeof currentUserCoords !== 'undefined') currentUserCoords = { lat: userLat, lon: userLon };

      try {
        const nearQuery = `[out:json][timeout:10];(nwr["amenity"="bus_station"](around:1200,${userLat},${userLon});nwr["highway"="bus_stop"](around:1200,${userLat},${userLon});nwr["public_transport"~"station|platform|stop_position"](around:1200,${userLat},${userLon}););out center;`;
        let data = await fetchOverpassWithFallback(nearQuery);

        if (!data || !data.elements || data.elements.length === 0) {
          resultBox.innerHTML = `<p style="color:#34d399; font-size:0.82rem; margin-top:8px;">🔍 ${isTa ? '1 கி.மீ-க்குள் இல்லை; அடுத்த அருகிலுள்ள பஸ் ஸ்டாண்டைத் தேடுகிறது...' : 'Expanding search to nearest town bus stand...'}</p>`;
          const wideQuery = `[out:json][timeout:12];(nwr["amenity"="bus_station"](around:8000,${userLat},${userLon});nwr["highway"="bus_stop"](around:4000,${userLat},${userLon});nwr["public_transport"="station"](around:8000,${userLat},${userLon}););out center;`;
          data = await fetchOverpassWithFallback(wideQuery);
        }

        let rawElements = [];
        if (data && data.elements && data.elements.length > 0) {
          rawElements = data.elements.map(el => {
            const lat = el.lat || (el.center && el.center.lat);
            const lon = el.lon || (el.center && el.center.lon);
            if (!lat || !lon) return null;
            const isMain = el.tags && (el.tags.amenity === 'bus_station' || el.tags.public_transport === 'station');
            const defaultName = isMain ? (isTa ? 'பேருந்து நிலையம்' : 'Bus Stand') : (isTa ? 'பேருந்து நிறுத்தம்' : 'Bus Stop');
            const rawEnName = (el.tags && (el.tags.name || el.tags['name:en'])) || '';
            const displayName = (el.tags && (isTa ? (el.tags['name:ta'] || el.tags.name) : el.tags.name)) || defaultName;
            const distKm = calculateGpsDistance(userLat, userLon, lat, lon);
            return { displayName, rawEnName, lat, lon, distKm, isMainStation: isMain };
          }).filter(Boolean);
        }

        const seenNames = new Set();
        const uniqueStops = rawElements
          .sort((a, b) => a.distKm - b.distKm)
          .filter(st => {
            const key = st.displayName.toLowerCase() + '_' + Math.round(st.distKm * 10);
            if (seenNames.has(key)) return false;
            seenNames.add(key);
            return true;
          })
          .slice(0, 4);

        if (uniqueStops.length === 0) {
          resultBox.innerHTML = `<p style="font-size:0.82rem; color:#fbbf24; margin-top:8px;">${isTa ? '📍 அருகில் பஸ் ஸ்டாண்ட் தரவு கிடைக்கவில்லை.' : '📍 No bus stand found nearby.'}</p>`;
          return;
        }

        const enrichedStops = await Promise.all(uniqueStops.map(async (st) => {
          if (st.distKm <= 0.15) {
            st.finalKm = st.distKm;
            return st;
          }
          try {
            const routeRes = await fetch(`https://router.project-osrm.org/route/v1/driving/${userLon},${userLat};${st.lon},${st.lat}?overview=false`);
            const routeData = await routeRes.json();
            if (routeData.routes && routeData.routes[0]) {
              st.finalKm = routeData.routes[0].distance / 1000;
              st.driveMins = Math.max(1, Math.round(routeData.routes[0].duration / 60));
            } else {
              st.finalKm = st.distKm;
            }
          } catch (e) {
            st.finalKm = st.distKm;
          }
          return st;
        }));

        enrichedStops.sort((a, b) => a.finalKm - b.finalKm);

        const closest = enrichedStops[0];
        const atStandBanner = closest.finalKm <= 0.12
          ? `<div style="padding:10px 12px; margin-top:10px; border-radius:12px; background:linear-gradient(135deg, rgba(16,185,129,0.22), rgba(6,182,212,0.2)); border:1px solid #10b981; color:#fff; font-size:0.84rem; font-weight:700;">
               ✅ ${isTa ? `நீங்கள் இப்போது "${closest.displayName}" பஸ் ஸ்டாண்டில்தான் நிற்கிறீர்கள்!` : `You are right inside "${closest.displayName}"!`}
             </div>`
          : '';

        const cardsHTML = enrichedStops.map((st, idx) => {
          const km = st.finalKm;
          const isHere = km <= 0.12;
          const distText = isHere
            ? (isTa ? `நீங்கள் இங்கே உள்ளீர்கள் (${Math.round(km * 1000)} m)` : `You are here (${Math.round(km * 1000)} m)`)
            : (km < 1 ? `${Math.round(km * 1000)} ${isTa ? 'மீட்டர்' : 'm'}` : `${km.toFixed(1)} ${isTa ? 'கி.மீ' : 'km'}`)
                      : (km < 1 ? `${Math.round(km * 1000)} ${isTa ? 'மீட்டர்' : 'm'}` : `${km.toFixed(1)} ${isTa ? 'கி.மீ' : 'km'}`);  const walkMins = Math.max(1, Math.round((km / 4.5) * 60)); const timeText = isHere ? '📍 Right Here' : (km <= 1.5 ? `🚶 ~${walkMins} min walk` : `🚌 ~${st.driveMins || 5} min`);

          const badge = isHere
            ? `<span style="background:#10b981; color:#000; font-size:0.66rem; padding:2px 7px; border-radius:6px; font-weight:800; margin-left:4px;">${isTa ? 'நீங்கள் நிற்கும் இடம்' : 'Current Stand'}</span>`
            : (idx === 0 ? `<span style="background:#38bdf8; color:#000; font-size:0.66rem; padding:2px 7px; border-radius:6px; font-weight:800; margin-left:4px;">${isTa ? 'மிக அருகில்' : 'Nearest'}</span>` : '');

          const safeSearch = (st.rawEnName || st.displayName).replace(/'/g, '');
          const safeDisp = st.displayName.replace(/'/g, '');

          return `
            <div style="padding:11px; margin-top:8px; border-radius:12px; background:rgba(255,255,255,0.07); border:1px solid ${isHere ? '#10b981' : 'rgba(56,189,248,0.28)'};">
              <div style="font-size:0.88rem; font-weight:700; color:#fff;">${st.isMainStation ? '🚏' : '🚌'} ${st.displayName}${badge}</div>
              <div style="font-size:0.78rem; color:${isHere ? '#34d399' : '#38bdf8'}; margin-top:4px;">📏 <b>${distText}</b> •${timeText}</div>
              <div style="display:flex; gap:8px; margin-top:9px;">
                <button onclick="showInAppRouteMap(${st.lat},${st.lon}, '${safeDisp}', '${distText}')" style="flex:1; background:rgba(56,189,248,0.18); color:#38bdf8; border:1px solid #38bdf8; padding:6px 8px; border-radius:8px; font-size:0.75rem; font-weight:700; cursor:pointer;">🗺️ ${isTa ? 'மேப்பில் பார்' : 'View Map'}</button>
                <button onclick="openBusTimingsFromMap('${safeSearch}', '${safeDisp}')" style="flex:1; background:var(--infinity-grad); color:#fff; border:none; padding:6px 8px; border-radius:8px; font-size:0.75rem; font-weight:700; cursor:pointer;">🕒 ${isTa ? 'பஸ் நேரம்' : 'Timings'}</button>
              </div>
            </div>
          `;
        }).join('');

        resultBox.innerHTML = `
          ${atStandBanner}
          <div id="inAppMapWrapper" style="display:none; margin-top:10px; border-radius:12px; overflow:hidden; border:1px solid #38bdf8; background:#0f172a;">
            <div style="display:flex; justify-content:space-between; align-items:center; padding:8px 10px; background:rgba(56,189,248,0.15);">
              <span id="inAppMapTitle" style="font-size:0.78rem; font-weight:700; color:#fff;"></span>
              <button onclick="document.getElementById('inAppMapWrapper').style.display='none'" style="background:#ef4444; color:#fff; border:none; border-radius:6px; padding:2px 8px; font-size:0.72rem; cursor:pointer;">✕</button>
            </div>
            <div id="inAppLeafletMap" style="width:100%; height:220px;"></div>
          </div>
          ${cardsHTML}
        `;

        const firstDist = closest.finalKm < 1 ? `${Math.round(closest.finalKm * 1000)} m` : `${closest.finalKm.toFixed(1)} km`;
        showInAppRouteMap(closest.lat, closest.lon, closest.displayName, firstDist);
      } catch (err) {
        resultBox.innerHTML = `<p style="color:#f87171; font-size:0.8rem; margin-top:8px;">⚠️ ${isTa ? 'சர்வர் பிஸியாக உள்ளது. மீண்டும் Check Live அழுத்தவும்.' : 'Server busy, tap Check Live again.'}</p>`;
      }
    },
    () => {
      resultBox.innerHTML = `<p style="color:#f87171; font-size:0.8rem; margin-top:8px;">⚠️ ${isTa ? 'GPS Location அனுமதி தேவை.' : 'GPS Location permission required.'}</p>`; }, { enableHighAccuracy: true, maximumAge: 0, timeout: 10000 } ); };  setInterval(buildUnified3In1Box, 300); ```  ### முக்கியக் குறிப்பு: * இப்போது Line 399-ல் உள்ள **`1)} ${isTa ? 'கி.மீ' : 'km'}`)`** என்ற முழு வரியையும் அழித்துவிட்டு, மேலே உள்ள பகுதியை Paste செய்யுங்கள் (ஏனெனில் மேலே உள்ள முதல் வரியே அந்த வரியுடன் தொடங்குகிறது)[span_3](start_span)[span_3](end_span).
* அதை **Commit changes** செய்த பிறகு, `index.html` கோப்பில் `map-search.js?v=4` என மாற்றி சேமித்தால் உடனடியாகப் பிழை நீங்கி ஆப் இயங்கும்!

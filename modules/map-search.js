let placeSearchMap = null;
let unifiedActiveTab = 'timings';

const OVERPASS_SERVERS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter'
];

async function fetchOverpassWithFallback(query) {
  for (const url of OVERPASS_SERVERS) {
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 7000);
      const res = await fetch(url + '?data=' + encodeURIComponent(query), { signal: ctrl.signal });
      clearTimeout(t);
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
  if (cards.length < 2 || document.getElementById('unified3In1Card')) return;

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
      <button id="uTab-timings" onclick="switchUnifiedTab('timings')" style="flex:1; padding:9px 6px; border-radius:10px; font-size:0.78rem; font-weight:700; cursor:pointer; border:none;">🕒 ${isTa ? 'பஸ் நேரம்' : 'Bus Timings'}</button>
      <button id="uTab-live" onclick="switchUnifiedTab('live')" style="flex:1; padding:9px 6px; border-radius:10px; font-size:0.78rem; font-weight:700; cursor:pointer; border:none;">📍 Live GPS</button>
      <button id="uTab-place" onclick="switchUnifiedTab('place')" style="flex:1; padding:9px 6px; border-radius:10px; font-size:0.78rem; font-weight:700; cursor:pointer; border:none;">🗺️ ${isTa ? 'ஊர் மேப்' : 'Place Map'}</button>
    </div>
    <div id="uPane-timings"></div>
    <div id="uPane-live" style="display:none;">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
        <div>
          <div style="font-size:0.9rem; font-weight:700; color:#fff;">📍 ${isTa ? 'அருகிலுள்ள பஸ் ஸ்டாண்ட் (Live)' : 'Nearest Bus Stand (Live)'}</div>
          <div style="font-size:0.75rem; color:#93c5fd;">${isTa ? 'நீங்கள் இருக்கும் இடத்திலிருந்து எவ்வளவு தூரம்?' : 'Distance from your current spot'}</div>
        </div>
        <button onclick="findNearestBusStandLive()" style="background:linear-gradient(135deg,#0ea5e9,#2563eb); color:#fff; border:none; padding:9px 13px; border-radius:10px; font-size:0.8rem; font-weight:700; cursor:pointer; white-space:nowrap;">📡 ${isTa ? 'இப்போது பார்' : 'Check Live'}</button>
      </div>
      <div id="liveGpsResult"></div>
    </div>
    <div id="uPane-place" style="display:none;">
      <div style="font-size:0.9rem; font-weight:700; color:#fff; margin-bottom:6px;">🔍 ${isTa ? 'ஊர் / பஸ் ஸ்டாண்ட் மேப் தேடல்' : 'Search Bus Stand Map'}</div>
      <div style="display:flex; gap:8px;">
        <input type="text" id="placeMapSearchInput" class="form-control" placeholder="${isTa ? 'ஊர் பெயர் (உதா: Cumbum, Theni)' : 'Enter Town (e.g. Cumbum)'}" onkeydown="if(event.key==='Enter') searchPlaceBusStandMap()" style="flex:1; padding:10px 12px; font-size:0.88rem; border-radius:10px;" />
        <button onclick="searchPlaceBusStandMap()" style="background:var(--infinity-grad); color:#fff; border:none; padding:10px 14px; border-radius:10px; font-size:0.82rem; font-weight:700; cursor:pointer;">🗺️ ${isTa ? 'தேடு' : 'Search'}</button>
      </div>
      <div id="placeMapSearchResult"></div>
    </div>
  `;

  gpsCard.innerHTML = '';
  const paneTimings = unifiedCard.querySelector('#uPane-timings');
  while (busSearchCard.firstChild) paneTimings.appendChild(busSearchCard.firstChild);

  tabBus.insertBefore(unifiedCard, gpsCard);
  switchUnifiedTab(unifiedActiveTab);
}

function upgradeBusTimingCardsDesign() {
  document.querySelectorAll('.bus-card').forEach(card => {
    if (card.dataset.modernStyled === 'true') return;
    const timeEl = card.querySelector('.bus-time');
    const routeEl = card.querySelector('.bus-route');
    if (!timeEl || !routeEl) return;

    const timeStr = timeEl.innerText.trim();
    const routeFull = routeEl.innerText.trim();
    const busName = card.querySelector('.bus-name')?.innerText.trim() || 'TNSTC / Bus';
    const busType = card.querySelector('.bus-type')?.innerText.trim() || 'Bus';

    let fromPlace = '', toPlace = routeFull;
    if (routeFull.includes('→')) {
      [fromPlace, toPlace] = routeFull.split('→').map(s => s.trim());
    } else if (routeFull.includes(' to ')) {
      [fromPlace, toPlace] = routeFull.split(' to ').map(s => s.trim());
    }

    const isLive = /live|express|setc|1to1/i.test(busType + ' ' + busName);
    const badgeStyle = isLive
      ? 'background:linear-gradient(135deg,#ec4899,#8b5cf6); color:#fff;'
      : 'background:rgba(56,189,248,0.2); color:#38bdf8; border:1px solid rgba(56,189,248,0.45);';

    card.dataset.modernStyled = 'true';
    card.style.cssText = 'padding:14px 16px; margin-bottom:12px; border-radius:16px; background:rgba(255,255,255,0.06); border:1px solid rgba(56,189,248,0.28);';
    card.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px;">
        <div style="font-size:0.95rem; font-weight:700; color:#f3e8ff; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${busName}</div>
        <span style="${badgeStyle} font-size:0.7rem; font-weight:700; padding:3px 10px; border-radius:20px; white-space:nowrap;">${busType}</span>
      </div>
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:6px;">
        <div style="font-size:1.45rem; font-weight:800; color:#fff;">${timeStr}</div>
        <div style="font-size:1.25rem; font-weight:800; color:#ec4899;">➔</div>
        <div style="font-size:1.15rem; font-weight:700; color:#fff; text-align:right; max-width:46%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${toPlace}</div>
      </div>
      <div style="display:flex; justify-content:space-between; font-size:0.76rem; color:#94a3b8;">
        <span>🕒 ${timeStr}</span>
        <span>${fromPlace ? '📍 ' + fromPlace : ''}</span>
      </div>
    `;
  });
}

function switchUnifiedTab(tabName) {
  unifiedActiveTab = tabName;
  ['timings', 'live', 'place'].forEach(t => {
    const btn = document.getElementById('uTab-' + t);
    const pane = document.getElementById('uPane-' + t);
    if (!btn || !pane) return;
    const active = t === tabName;
    btn.style.background = active ? 'var(--infinity-grad)' : 'transparent';
    btn.style.color = active ? '#fff' : '#c4b5fd';
    pane.style.display = active ? 'block' : 'none';
  });
}

async function searchPlaceBusStandMap() {
  const inputEl = document.getElementById('placeMapSearchInput');
  const resBox = document.getElementById('placeMapSearchResult');
  if (!inputEl || !resBox) return;
  const isTa = typeof currentLang !== 'undefined' && currentLang === 'ta';
  const queryText = inputEl.value.trim();
  if (!queryText) return alert(isTa ? 'ஊர் பெயரை உள்ளிடவும்!' : 'Enter a town name!');

  resBox.innerHTML = `<p style="color:#38bdf8; font-size:0.8rem; margin-top:8px;">🔍 ${isTa ? 'தேடுகிறது...' : 'Searching...'}</p>`;
  try {
    const townRes = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(queryText + ', Tamil Nadu, India')}`);
    const townData = await townRes.json();
    if (!townData || !townData.length) {
      resBox.innerHTML = `<p style="color:#fbbf24; font-size:0.8rem; margin-top:8px;">📍 ${isTa ? 'ஊர் கிடைக்கவில்லை.' : 'Place not found.'}</p>`;
      return;
    }
    let targetLat = parseFloat(townData[0].lat);
    let targetLon = parseFloat(townData[0].lon);
    let shortTitle = townData[0].display_name.split(',')[0] || queryText;

    const standData = await fetchOverpassWithFallback(`[out:json][timeout:10];(nwr["amenity"="bus_station"](around:3000,${targetLat},${targetLon});nwr["highway"="bus_stop"](around:1500,${targetLat},${targetLon}););out center 3;`);
    if (standData && standData.elements && standData.elements.length) {
      const s = standData.elements.find(e => e.tags && e.tags.amenity === 'bus_station') || standData.elements[0];
      targetLat = s.lat || (s.center && s.center.lat) || targetLat;
      targetLon = s.lon || (s.center && s.center.lon) || targetLon;
      if (s.tags && (s.tags['name:ta'] || s.tags.name)) shortTitle = isTa ? (s.tags['name:ta'] || s.tags.name) : s.tags.name;
    }

    const safeQ = queryText.replace(/'/g, '');
    const safeT = shortTitle.replace(/'/g, '');
    resBox.innerHTML = `
      <div style="margin-top:10px; border-radius:12px; overflow:hidden; border:1px solid rgba(236,72,153,0.45); background:#0f172a;">
        <div style="display:flex; justify-content:space-between; align-items:center; padding:8px 10px; background:rgba(236,72,153,0.16);">
          <span style="font-size:0.84rem; font-weight:700; color:#fff;">🚏 ${shortTitle}</span>
          <button onclick="document.getElementById('placeMapSearchResult').innerHTML=''" style="background:#ef4444; color:#fff; border:none; border-radius:6px; padding:3px 8px; font-size:0.72rem; cursor:pointer;">✕</button>
        </div>
        <div id="searchedPlaceLeafletMap" style="width:100%; height:200px;"></div>
        <div style="padding:8px;">
          <button onclick="openBusTimingsFromMap('${safeQ}', '${safeT}')" style="width:100%; background:var(--infinity-grad); color:#fff; border:none; padding:8px; border-radius:8px; font-size:0.78rem; font-weight:700; cursor:pointer;">🕒 ${isTa ? 'பஸ் நேரங்கள் பார்' : 'View Timings'}</button>
        </div>
      </div>
    `;
    if (typeof L !== 'undefined') {
      if (placeSearchMap) placeSearchMap.remove();
      placeSearchMap = L.map('searchedPlaceLeafletMap', { zoomControl: false }).setView([targetLat, targetLon], 15);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(placeSearchMap);
      L.circleMarker([targetLat, targetLon], { radius: 9, color: '#fff', fillColor: '#ec4899', fillOpacity: 1, weight: 2 }).addTo(placeSearchMap);
    }
  } catch (e) {
    resBox.innerHTML = `<p style="color:#f87171; font-size:0.8rem; margin-top:8px;">⚠️ Error loading map.</p>`;
  }
}

window.findNearestBusStandLive = function() {
  function getExactMeters(lat1, lon1, lat2, lon2) {
  if (typeof calculateGpsDistance === 'function') {
    return calculateGpsDistance(lat1, lon1, lat2, lon2);
  }
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

window.findNearestBusStandLive = function() {
  const resultBox = document.getElementById('liveGpsResult');
  if (!resultBox) return;
  const isTa = typeof currentLang !== 'undefined' && currentLang === 'ta';
  if (!navigator.geolocation) {
    resultBox.innerHTML = `<p style="color:#f87171; font-size:0.82rem; margin-top:8px;">❌ GPS not supported.</p>`;
    return;
  }
  resultBox.innerHTML = `<p style="color:#38bdf8; font-size:0.82rem; margin-top:8px;">📡 ${isTa ? '10–500 மீட்டருக்குள் உள்ள பஸ் ஸ்டாண்டைத் தேடுகிறது...' : 'Scanning within 10–500m for bus stands...'}</p>`;

  navigator.geolocation.getCurrentPosition(async (pos) => {
    const userLat = pos.coords.latitude;
    const userLon = pos.coords.longitude;
    if (typeof currentUserCoords !== 'undefined') currentUserCoords = { lat: userLat, lon: userLon };

    try {
      const q600 = `[out:json][timeout:10];(
        nwr["amenity"="bus_station"](around:600,${userLat},${userLon});
        nwr["highway"="bus_stop"](around:600,${userLat},${userLon});
        nwr["public_transport"~"station|platform|stop_position"](around:600,${userLat},${userLon});
        nwr["bus"="yes"](around:600,${userLat},${userLon});
        nwr["name"~"Bus Stand|Bus Stop|பேருந்து",i](around:600,${userLat},${userLon});
      );out center;`;
      let data = await fetchOverpassWithFallback(q600);

      if (!data || !data.elements || !data.elements.length) {
        const q8k = `[out:json][timeout:12];(
          nwr["amenity"="bus_station"](around:8000,${userLat},${userLon});
          nwr["highway"="bus_stop"](around:3000,${userLat},${userLon});
          nwr["name"~"Bus Stand|பேருந்து நிலையம்",i](around:8000,${userLat},${userLon});
        );out center;`;
        data = await fetchOverpassWithFallback(q8k);
      }

      let stops = (data && data.elements ? data.elements : []).map(el => {
        const lat = el.lat || (el.center && el.center.lat);
        const lon = el.lon || (el.center && el.center.lon);
        if (!lat || !lon) return null;
        const isMain = el.tags && (el.tags.amenity === 'bus_station' || /bus stand|பேருந்து நிலையம்/i.test(el.tags.name || ''));
        const name = (el.tags && (isTa ? (el.tags['name:ta'] || el.tags.name) : el.tags.name)) || (isMain ? (isTa ? 'பேருந்து நிலையம்' : 'Bus Stand') : (isTa ? 'பேருந்து நிறுத்தம்' : 'Bus Stop'));
        const enName = (el.tags && el.tags.name) || name;
        const distKm = getExactMeters(userLat, userLon, lat, lon);
        return { name, enName, lat, lon, distKm, isMain };
      }).filter(Boolean);

      if (!stops.length) {
        const delta = 0.04;
        const viewbox = `${userLon - delta},${userLat + delta},${userLon + delta},${userLat - delta}`;
        const nomRes = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=5&bounded=1&viewbox=${viewbox}&q=${encodeURIComponent('bus stand')}`);
        const nomData = await nomRes.json();
        if (nomData && nomData.length) {
          stops = nomData.map(item => {
            const lat = parseFloat(item.lat);
            const lon = parseFloat(item.lon);
            const nm = item.display_name.split(',')[0] || (isTa ? 'பேருந்து நிலையம்' : 'Bus Stand');
            return { name: nm, enName: nm, lat, lon, distKm: getExactMeters(userLat, userLon, lat, lon), isMain: true };
          });
        }
      }

      const seen = new Set();
      stops = stops.sort((a, b) => a.distKm - b.distKm).filter(st => {
        const k = st.name.toLowerCase() + '_' + Math.round(st.distKm * 20);
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      }).slice(0, 4);

      if (!stops.length) {
        resultBox.innerHTML = `<p style="font-size:0.82rem; color:#fbbf24; margin-top:8px;">📍 ${isTa ? 'அருகில் பஸ் ஸ்டாண்ட் தரவு கிடைக்கவில்லை.' : 'No bus stand found nearby.'}</p>`;
        return;
      }

      const closest = stops[0];
      const atStand = closest.distKm <= 0.15
        ? `<div style="padding:10px; margin-top:10px; border-radius:12px; background:rgba(16,185,129,0.22); border:1px solid #10b981; color:#fff; font-size:0.84rem; font-weight:700;">✅ ${isTa ? `நீங்கள் இப்போது "${closest.name}" பஸ் ஸ்டாண்டில்தான் நிற்கிறீர்கள் (${Math.round(closest.distKm * 1000)} m)!` : `You are right at "${closest.name}" (${Math.round(closest.distKm * 1000)} m)!`}</div>`
        : '';

      const cards = stops.map((st, idx) => {
        const m = Math.round(st.distKm * 1000);
        const distLabel = st.distKm < 1 ? `${m} m` : `${st.distKm.toFixed(1)} km`;
        const walkMin = Math.max(1, Math.round((st.distKm / 4.5) * 60));
        const subLabel = st.distKm <= 0.15 ? '📍 Right Here' : `🚶 ~${walkMin} min`;
        const safeEn = st.enName.replace(/'/g, '');
        const safeNm = st.name.replace(/'/g, '');
        return `
          <div style="padding:11px; margin-top:8px; border-radius:12px; background:rgba(255,255,255,0.07); border:1px solid ${idx === 0 ? '#10b981' : 'rgba(56,189,248,0.28)'};">
            <div style="font-size:0.88rem; font-weight:700; color:#fff;">${st.isMain ? '🚏' : '🚌'} ${st.name}</div>
            <div style="font-size:0.78rem; color:#38bdf8; margin-top:4px;">📏 <b>${distLabel}</b> • ${subLabel}</div>
            <div style="display:flex; gap:8px; margin-top:9px;">
              <button onclick="showInAppRouteMap(${st.lat}, ${st.lon}, '${safeNm}', '${distLabel}')" style="flex:1; background:rgba(56,189,248,0.18); color:#38bdf8; border:1px solid #38bdf8; padding:6px; border-radius:8px; font-size:0.75rem; font-weight:700; cursor:pointer;">🗺️ ${isTa ? 'மேப்' : 'Map'}</button>
              <button onclick="openBusTimingsFromMap('${safeEn}', '${safeNm}')" style="flex:1; background:var(--infinity-grad); color:#fff; border:none; padding:6px; border-radius:8px; font-size:0.75rem; font-weight:700; cursor:pointer;">🕒 ${isTa ? 'பஸ் நேரம்' : 'Timings'}</button>
            </div>
          </div>
        `;
      }).join('');

      resultBox.innerHTML = `
        ${atStand}
        <div id="inAppMapWrapper" style="display:none; margin-top:10px; border-radius:12px; overflow:hidden; border:1px solid #38bdf8; background:#0f172a;">
          <div style="display:flex; justify-content:space-between; align-items:center; padding:8px 10px; background:rgba(56,189,248,0.15);">
            <span id="inAppMapTitle" style="font-size:0.78rem; font-weight:700; color:#fff;"></span>
            <button onclick="document.getElementById('inAppMapWrapper').style.display='none'" style="background:#ef4444; color:#fff; border:none; border-radius:6px; padding:2px 8px; font-size:0.72rem; cursor:pointer;">✕</button>
          </div>
          <div id="inAppLeafletMap" style="width:100%; height:210px;"></div>
        </div>
        ${cards}
      `;
      const firstDist = closest.distKm < 1 ? `${Math.round(closest.distKm * 1000)} m` : `${closest.distKm.toFixed(1)} km`;
      showInAppRouteMap(closest.lat, closest.lon, closest.name, firstDist);
    } catch (e) {
      resultBox.innerHTML = `<p style="color:#f87171; font-size:0.8rem; margin-top:8px;">⚠️ ${isTa ? 'சர்வர் பிஸியாக உள்ளது.' : 'Server busy.'}</p>`;
    }
  }, () => {
    resultBox.innerHTML = `<p style="color:#f87171; font-size:0.8rem; margin-top:8px;">⚠️ ${isTa ? 'GPS அனுமதி தேவை.' : 'GPS permission required.'}</p>`;
  }, { enableHighAccuracy: true, maximumAge: 0, timeout: 10000 });
};

setInterval(buildUnified3In1Box, 300);
                                         

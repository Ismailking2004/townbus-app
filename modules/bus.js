const SHEET_API_URL = "https://script.google.com/macros/s/AKfycbx1J2adrzPbZzukDBwIBCkVu7R36hzUnshz0oyj7K58VM9whQb2bDeqXJZRSN7-lr77vA/exec";
let liveBusList = [];
let searchMode = 'onlyStart';
let resultsActive = false;
let busTypeFilter = 'all';
let showFullDay = false;
let savedFromVal = '';
let savedToVal = '';
let liveMiniMap = null;
let currentUserCoords = null;

async function syncBusSheet() {
  try {
    const res = await fetch(SHEET_API_URL);
    liveBusList = await res.json();
    localStorage.setItem('liveBusList', JSON.stringify(liveBusList));
  } catch (e) {
    liveBusList = JSON.parse(localStorage.getItem('liveBusList')) || [];
  }
  renderBusModule();
  if (typeof renderAdminModule === 'function') renderAdminModule();
}

function setBusSearchMode(mode) {
  searchMode = mode;
  renderBusModule();
}

function changeBusTypeFilter(val) {
  busTypeFilter = val;
  renderBusModule();
}

function toggleFullDayFilter() {
  showFullDay = !showFullDay;
  renderBusModule();
}

function goBackToSearch() {
  resultsActive = false;
  renderBusModule();
}

function parseAndFormatAMPM(rawTimeStr) {
  let clean = String(rawTimeStr || '').trim();
  let match = clean.match(/(\d{1,2}):(\d{2})\s*(am|pm)?/i);

  if (!match) {
    return { display: clean, compVal: 9999 };
  }

  let hr = parseInt(match[1], 10);
  let min = parseInt(match[2], 10) || 0;
  let periodRaw = (match[3] || '').toLowerCase();

  let hr24 = hr;
  if (periodRaw === 'pm' && hr < 12) hr24 = hr + 12;
  else if (periodRaw === 'am' && hr === 12) hr24 = 0;

  let period = hr24 >= 12 ? 'PM' : 'AM';
  let hr12 = hr24 % 12;
  if (hr12 === 0) hr12 = 12;

  return {
    display: `${String(hr12).padStart(2, '0')}:${String(min).padStart(2, '0')} ${period}`,
    compVal: hr24 * 60 + min
  };
}

function renderBusModule() {
  const container = document.getElementById('tab-bus');
  if (!container) return;
  const isTa = typeof currentLang !== 'undefined' && currentLang === 'ta';
  const selectedDistrict = document.getElementById('districtSelect')?.value || localStorage.getItem('selectedDistrict') || 'Theni';
  localStorage.setItem('selectedDistrict', selectedDistrict);

  if (resultsActive) {
    renderBusResultsPage(isTa);
    return;
  }

  const baseOors = typeof getDistrictStops === 'function' ? getDistrictStops(selectedDistrict) : [];
  const sheetFromOors = liveBusList
    .filter(b => b.district && b.district.toLowerCase() === selectedDistrict.toLowerCase())
    .map(b => b.fromOor);
  const sheetToOors = liveBusList
    .filter(b => b.district && b.district.toLowerCase() === selectedDistrict.toLowerCase() && b.toOor)
    .map(b => b.toOor);

  const allFromOors = [...new Set([...baseOors, ...sheetFromOors])];
  const allToOors = [...new Set([...baseOors, ...sheetToOors])];

  const fromOptions = allFromOors.map(o => `<option value="${o}">${o}</option>`).join('');
  const toOptions = allToOors.map(o => `<option value="${o}">${o}</option>`).join('');

  const tab1Style = searchMode === 'onlyStart'
    ? 'background:var(--infinity-grad); color:#fff; border:none; box-shadow:0 0 12px rgba(236,72,153,0.5);'
    : 'background:rgba(255,255,255,0.08); color:#c4b5fd; border:1px solid rgba(255,255,255,0.15);';

  const tab2Style = searchMode === 'fromTo'
    ? 'background:var(--infinity-grad); color:#fff; border:none; box-shadow:0 0 12px rgba(236,72,153,0.5);'
    : 'background:rgba(255,255,255,0.08); color:#c4b5fd; border:1px solid rgba(255,255,255,0.15);';

  const inputBoxesHTML = searchMode === 'onlyStart'
    ? `
      <div class="form-group">
        <label style="font-size:0.92rem; font-weight:600; color:#e9d5ff;">${isTa ? 'புறப்படும் ஊர்' : 'Departure Town / Stop'}</label>
        <select id="fromOorSelect" class="form-control" style="padding:14px; font-size:1rem; border-radius:12px;">
          <option value="">${isTa ? '-- புறப்படும் ஊரைத் தேர்ந்தெடுக்கவும் --' : '-- Select Starting Town --'}</option>
          ${fromOptions}
        </select>
      </div>
    `
    : `
      <div style="display:flex; gap:10px; margin-bottom:14px;">
        <div style="flex:1;">
          <label style="font-size:0.88rem; font-weight:600; color:#e9d5ff;">${isTa ? 'புறப்படும் இடம் (From)' : 'From'}</label>
          <select id="fromOorSelect" class="form-control" style="padding:13px 10px; font-size:0.95rem; border-radius:12px;">
            <option value="">${isTa ? 'புறப்படும் ஊர்' : 'Select From'}</option>
            ${fromOptions}
          </select>
        </div>
        <div style="flex:1;">
          <label style="font-size:0.88rem; font-weight:600; color:#e9d5ff;">${isTa ? 'சேரும் இடம் (To)' : 'To'}</label>
          <select id="toOorSelect" class="form-control" style="padding:13px 10px; font-size:0.95rem; border-radius:12px;">
            <option value="">${isTa ? 'சேரும் ஊர்' : 'Select To'}</option>
            ${toOptions}
          </select>
        </div>
      </div>
    `;

  const distTitle = (typeof tamilNaduData !== 'undefined' && tamilNaduData[selectedDistrict])
    ? tamilNaduData[selectedDistrict].ta
    : selectedDistrict;

  container.innerHTML = `
    <div class="glass-card" style="padding:14px 16px; margin-bottom:14px; border:1px solid rgba(56,189,248,0.35);">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
        <div>
          <div style="font-size:0.9rem; font-weight:700; color:#fff;">
            📍 ${isTa ? 'அருகிலுள்ள பஸ் ஸ்டாண்ட் (Live)' : 'Nearest Bus Stand (Live)'}
          </div>
          <div style="font-size:0.75rem; color:#93c5fd;">
            ${isTa ? 'நீங்கள் இருக்கும் இடத்திலிருந்து எவ்வளவு தூரம்?' : 'Check distance & walking time from your GPS'}
          </div>
        </div>
        <button onclick="findNearestBusStandLive()" style="background:linear-gradient(135deg, #0ea5e9, #2563eb); color:#fff; border:none; padding:9px 13px; border-radius:10px; font-size:0.8rem; font-weight:700; cursor:pointer; white-space:nowrap;">
          📡 ${isTa ? 'இப்போது பார்' : 'Check Live'}
        </button>
      </div>
      <div id="liveGpsResult"></div>
    </div>

    <div class="glass-card" style="padding:18px;">
      <div style="display:flex; gap:8px; margin-bottom:16px;">
        <button onclick="setBusSearchMode('onlyStart')" style="flex:1; padding:11px 8px; border-radius:12px; font-size:0.82rem; font-weight:600; cursor:pointer; ${tab1Style}">
          🕒 ${isTa ? 'புறப்படும் நேரம் மட்டும்' : 'Departure Times'}
        </button>
        <button onclick="setBusSearchMode('fromTo')" style="flex:1; padding:11px 8px; border-radius:12px; font-size:0.82rem; font-weight:600; cursor:pointer; ${tab2Style}">
          ⇄ ${isTa ? 'புறப்படும் & சேரும் இடம்' : 'Routes (From-To)'}
        </button>
      </div>

      ${inputBoxesHTML}

      <button class="btn-primary" style="padding:14px; font-size:1.05rem; font-weight:700;" onclick="startBusSearch()">
        🔍 ${isTa ? 'நேரங்களைப் பார் →' : 'View Timings →'}
      </button>
    </div>

    <div class="glass-card banner-card">
      <span class="badge">${isTa ? `${distTitle} மாவட்டம்` : `${selectedDistrict} District`}</span>
      <img src="https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=600&q=80" alt="District" />
      <p style="font-size:0.83rem; color:#e9d5ff; line-height:1.5;">
        ${isTa ? 'மேலே உள்ள இரண்டு ஆப்ஷன்களில் ஒன்றைத் தேர்ந்தெடுத்து பேருந்து நேரங்களை உடனுக்குடன் அறிந்து கொள்ளுங்கள்.' : 'Choose an option above to find active bus stop timings.'}
      </p>
    </div>
  `;
}

function startBusSearch() {
  const isTa = typeof currentLang !== 'undefined' && currentLang === 'ta';
  savedFromVal = document.getElementById('fromOorSelect')?.value || '';
  savedToVal = searchMode === 'fromTo' ? (document.getElementById('toOorSelect')?.value || '') : '';

  if (!savedFromVal) {
    alert(isTa ? 'புறப்படும் ஊரைத் தேர்ந்தெடுக்கவும்!' : 'Please select a starting town!');
    return;
  }
  if (searchMode === 'fromTo' && !savedToVal) {
    alert(isTa ? 'சேரும் ஊரையும் தேர்ந்தெடுக்கவும்!' : 'Please select destination town!');
    return;
  }

  resultsActive = true;
  busTypeFilter = 'all';
  showFullDay = false;
  renderBusModule();
}

function renderBusResultsPage(isTa) {
  const container = document.getElementById('tab-bus');
  const selectedDistrict = document.getElementById('districtSelect')?.value || 'Theni';

  const matchedList = liveBusList.filter(b => {
    const distMatch = b.district && b.district.toLowerCase() === selectedDistrict.toLowerCase();
    const fromMatch = b.fromOor && b.fromOor.toLowerCase() === savedFromVal.toLowerCase();
    if (searchMode === 'onlyStart') {
      return distMatch && fromMatch;
    } else {
      return distMatch && fromMatch && b.toOor && b.toOor.toLowerCase() === savedToVal.toLowerCase();
    }
  });

  const now = new Date();
  const nowCompVal = now.getHours() * 60 + now.getMinutes();

  let expandedTimes = [];
  matchedList.forEach(item => {
    const timesArr = item.timings || (item.timing ? [item.timing] : []);
    timesArr.forEach(tStr => {
      const parsed = parseAndFormatAMPM(tStr);
      expandedTimes.push({
        origStr: parsed.display,
        busType: item.busType,
        fromOor: item.fromOor,
        toOor: item.toOor || (isTa ? 'பல்வேறு ஊர்கள்' : 'Various Towns'),
        compVal: parsed.compVal
      });
    });
  });

  expandedTimes.sort((a, b) => a.compVal - b.compVal);

  let filteredTimes = showFullDay
    ? expandedTimes
    : expandedTimes.filter(t => t.compVal >= nowCompVal);

  if (busTypeFilter !== 'all') {
    filteredTimes = filteredTimes.filter(t => {
      const bt = (t.busType || '').toLowerCase();
      if (busTypeFilter === 'govt') return bt.includes('govt') || bt.includes('townbus');
      if (busTypeFilter === 'setc') return bt.includes('setc') || bt.includes('express');
      if (busTypeFilter === 'private') return bt.includes('private');
      if (busTypeFilter === 'vetri') return bt.includes('வெற்றி') || bt.includes('vetri');
      return true;
    });
  }

  const routeSummary = searchMode === 'fromTo' ? `${savedFromVal} → ${savedToVal}` : `${savedFromVal}`;

  const timingsCardsHTML = filteredTimes.length === 0
    ? `<div class="glass-card" style="padding:18px; text-align:center;">
         <p style="font-size:0.9rem; color:#c4b5fd;">${isTa ? 'தற்போதைய நேரத்திற்குப் பிறகு பேருந்துகள் இல்லை.' : 'No upcoming buses found after current time.'}</p>
         ${!showFullDay && expandedTimes.length > 0 ? `<button class="lang-btn" style="margin-top:10px;" onclick="toggleFullDayFilter()">${isTa ? 'முழு நாள் நேரங்களையும் பார்' : 'Show Full Day Timings'}</button>` : ''}
       </div>`
    : filteredTimes.map(t => `
        <div class="list-item" style="padding:14px 16px; margin-bottom:10px;">
          <div class="list-info">
            <h4 style="font-size:0.95rem; color:#fff;">🚌 ${t.busType}</h4>
            <p style="font-size:0.8rem; color:#a78bfa; margin-top:3px;">📍 ${t.fromOor} → ${t.toOor}</p>
          </div>
          <div style="font-size:1.1rem; font-weight:700; color:#38bdf8;">
            ${t.origStr}
          </div>
        </div>
      `).join('');

  container.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
      <button class="lang-btn" onclick="goBackToSearch()" style="padding:7px 12px; font-size:0.85rem;">← ${isTa ? 'பின்செல்' : 'Back'}</button>
      <span style="font-size:0.92rem; font-weight:700; color:#fff;">${routeSummary}</span>
      <button class="lang-btn" onclick="toggleFullDayFilter()" style="padding:6px 10px; font-size:0.75rem;">
        ${showFullDay ? (isTa ? 'இப்போது மட்டும்' : 'Upcoming') : (isTa ? 'முழு நாள்' : 'All Day')}
      </button>
    </div>

    <div style="margin-bottom:12px;">
      <select onchange="changeBusTypeFilter(this.value)" class="form-control" style="padding:10px 12px; font-size:0.88rem; font-weight:600; border-radius:12px; background:rgba(255,255,255,0.1); color:#fff; border:1px solid rgba(244,114,182,0.5);">
        <option value="all" ${busTypeFilter === 'all' ? 'selected' : ''}>🚌 ${isTa ? 'அனைத்தும் (All Buses)' : 'All Buses'}</option>
        <option value="govt" ${busTypeFilter === 'govt' ? 'selected' : ''}>🏢 ${isTa ? 'அரசுப் பேருந்து (Govt / Townbus)' : 'Govt / Townbus'}</option>
        <option value="setc" ${busTypeFilter === 'setc' ? 'selected' : ''}>⚡ ${isTa ? 'விரைவு / SETC' : 'Express / SETC'}</option>
        <option value="private" ${busTypeFilter === 'private' ? 'selected' : ''}>🚍 ${isTa ? 'தனியார் பேருந்து (Private)' : 'Private Bus'}</option>
        <option value="vetri" ${busTypeFilter === 'vetri' ? 'selected' : ''}>🚀 ${isTa ? 'வெற்றிப் பயணம் (Vetri)' : 'Vetri Payanam'}</option>
      </select>
    </div>

    <div>${timingsCardsHTML}</div>
  `;
}

function findNearestBusStandLive() {
  const resultBox = document.getElementById('liveGpsResult');
  if (!resultBox) return;
  const isTa = typeof currentLang !== 'undefined' && currentLang === 'ta';

  if (!navigator.geolocation) {
    resultBox.innerHTML = `<p style="color:#f87171; font-size:0.82rem; margin-top:8px;">${isTa ? '❌ GPS வசதி இல்லை.' : '❌ GPS not supported.'}</p>`;
    return;
  }

  resultBox.innerHTML = `<p style="color:#38bdf8; font-size:0.82rem; margin-top:8px;">📡 ${isTa ? 'உங்கள் இருப்பிடத்தைக் கண்டறிகிறது...' : 'Detecting live location...'}</p>`;

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const userLat = position.coords.latitude;
      const userLon = position.coords.longitude;
      currentUserCoords = { lat: userLat, lon: userLon };

      resultBox.innerHTML = `<p style="color:#34d399; font-size:0.82rem; margin-top:8px;">🔍 ${isTa ? 'அருகிலுள்ள பஸ் ஸ்டாண்டுகளைத் தேடுகிறது...' : 'Searching nearby bus stands...'}</p>`;

      try {
        const query = `[out:json][timeout:20];(nwr["amenity"="bus_station"](around:15000,${userLat},${userLon});nwr["highway"="bus_stop"](around:8000,${userLat},${userLon}););out center;`;
        const url = 'https://overpass-api.de/api/interpreter?data=' + encodeURIComponent(query);
        const res = await fetch(url);
        const data = await res.json();

        const rawElements = (data.elements || []).map(el => {
          const lat = el.lat || (el.center && el.center.lat);
          const lon = el.lon || (el.center && el.center.lon);
          if (!lat || !lon) return null;

          const isMain = el.tags && el.tags.amenity === 'bus_station';
          const defaultName = isMain ? (isTa ? 'பேருந்து நிலையம்' : 'Bus Stand') : (isTa ? 'பேருந்து நிறுத்தம்' : 'Bus Stop');
          const rawEnName = (el.tags && (el.tags.name || el.tags['name:en'])) || '';
          const displayName = (el.tags && (isTa ? (el.tags['name:ta'] || el.tags.name) : el.tags.name)) || defaultName;
          const distKm = calculateGpsDistance(userLat, userLon, lat, lon);

          return { displayName, rawEnName, lat, lon, distKm, isMainStation: isMain };
        }).filter(Boolean);

        const stopsWithDistance = rawElements
          .sort((a, b) => (a.isMainStation === b.isMainStation ? a.distKm - b.distKm : (a.isMainStation && a.distKm < 8 ? -1 : 1)))
          .slice(0, 4);

        if (stopsWithDistance.length === 0) {
          resultBox.innerHTML = `<p style="font-size:0.82rem; color:#fbbf24; margin-top:8px;">${isTa ? '📍 15 கி.மீ சுற்றளவில் பஸ் ஸ்டாண்ட் கிடைக்கவில்லை.' : '📍 No bus stand found within 15 km.'}</p>`;
          return;
        }

        const enrichedStops = await Promise.all(stopsWithDistance.map(async (st) => {
          try {
            const routeRes = await fetch(`https://router.project-osrm.org/route/v1/driving/${userLon},${userLat};${st.lon},${st.lat}?overview=false`);
            const routeData = await routeRes.json();
            if (routeData.routes && routeData.routes[0]) {
              st.roadKm = routeData.routes[0].distance / 1000;
              st.driveMins = Math.max(1, Math.round(routeData.routes[0].duration / 60));
            }
          } catch (e) {}
          return st;
        }));

        const cardsHTML = enrichedStops.map((st, idx) => {
          const finalKm = st.roadKm || st.distKm;
          const distText = finalKm < 1 ? `${Math.round(finalKm * 1000)} ${isTa ? 'மீ' : 'm'}` : `${finalKm.toFixed(1)} ${isTa ? 'கி.மீ' : 'km'}`;
          const walkMins = Math.max(1, Math.round((finalKm / 4.5) * 60));
          const timeText = finalKm <= 1.8 ? `🚶 ~${walkMins} min` : `🏍️ ~${st.driveMins || 5} min`;
          const badge = idx === 0 ? `<span style="background:#10b981; color:#000; font-size:0.66rem; padding:2px 6px; border-radius:6px; font-weight:700; margin-left:4px;">${isTa ? 'அருகில்' : 'Nearest'}</span>` : '';
          const safeSearch = (st.rawEnName || st.displayName).replace(/'/g, '');
          const safeDisp = st.displayName.replace(/'/g, '');

          return `
            <div style="padding:10px; margin-top:8px; border-radius:12px; background:rgba(255,255,255,0.07); border:1px solid rgba(56,189,248,0.25);">
              <div style="font-size:0.86rem; font-weight:700; color:#fff;">${st.isMainStation ? '🚏' : '🚌'} ${st.displayName} ${badge}</div>
              <div style="font-size:0.78rem; color:#38bdf8; margin-top:3px;">📏 <b>${distText}</b> • ${timeText}</div>
              <div style="display:flex; gap:8px; margin-top:9px;">
                <button onclick="showInAppRouteMap(${st.lat}, ${st.lon}, '${safeDisp}', '${distText}')" style="flex:1; background:rgba(56,189,248,0.18); color:#38bdf8; border:1px solid #38bdf8; padding:6px 8px; border-radius:8px; font-size:0.75rem; font-weight:700; cursor:pointer;">🗺️ ${isTa ? 'மேப்பில் பார்' : 'View Map'}</button>
                <button onclick="openBusTimingsFromMap('${safeSearch}', '${safeDisp}')" style="flex:1; background:var(--infinity-grad); color:#fff; border:none; padding:6px 8px; border-radius:8px; font-size:0.75rem; font-weight:700; cursor:pointer;">🕒 ${isTa ? 'பஸ் நேரம்' : 'Timings'}</button>
              </div>
            </div>
          `;
        }).join('');

        resultBox.innerHTML = `
          <div id="inAppMapWrapper" style="display:none; margin-top:10px; border-radius:12px; overflow:hidden; border:1px solid #38bdf8; background:#0f172a;">
            <div style="display:flex; justify-content:space-between; align-items:center; padding:8px 10px; background:rgba(56,189,248,0.15);">
              <span id="inAppMapTitle" style="font-size:0.78rem; font-weight:700; color:#fff;"></span>
              <button onclick="document.getElementById('inAppMapWrapper').style.display='none'" style="background:#ef4444; color:#fff; border:none; border-radius:6px; padding:2px 8px; font-size:0.72rem; cursor:pointer;">✕</button>
            </div>
            <div id="inAppLeafletMap" style="width:100%; height:220px;"></div>
          </div>
          ${cardsHTML}
        `;

        const firstStop = enrichedStops[0];
        const firstDist = (firstStop.roadKm || firstStop.distKm) < 1 ? `${Math.round((firstStop.roadKm || firstStop.distKm) * 1000)} m` : `${(firstStop.roadKm || firstStop.distKm).toFixed(1)} km`;
        showInAppRouteMap(firstStop.lat, firstStop.lon, firstStop.displayName, firstDist);
      } catch (err) {
        resultBox.innerHTML = `<p style="color:#f87171; font-size:0.8rem; margin-top:8px;">⚠️ ${isTa ? 'இணைய இணைப்பைச் சரிபார்க்கவும்.' : 'Check internet connection.'}</p>`;
      }
    },
    () => {
      resultBox.innerHTML = `<p style="color:#f87171; font-size:0.8rem; margin-top:8px;">⚠️ ${isTa ? 'Location அனுமதி தேவை.' : 'Location permission needed.'}</p>`;
    },
    { enableHighAccuracy: true, timeout: 10000 }
  );
}

async function showInAppRouteMap(destLat, destLon, stopName, distText) {
  const wrapper = document.getElementById('inAppMapWrapper');
  const titleEl = document.getElementById('inAppMapTitle');
  if (!wrapper || !currentUserCoords || typeof L === 'undefined') return;

  wrapper.style.display = 'block';
  titleEl.textContent = `📍 ${stopName} (${distText})`;

  if (liveMiniMap) {
    liveMiniMap.remove();
    liveMiniMap = null;
  }

  liveMiniMap = L.map('inAppLeafletMap', { zoomControl: false }).setView([currentUserCoords.lat, currentUserCoords.lon], 14);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(liveMiniMap);

  L.circleMarker([currentUserCoords.lat, currentUserCoords.lon], { radius: 8, color: '#fff', fillColor: '#2563eb', fillOpacity: 1, weight: 2 }).addTo(liveMiniMap);
  L.circleMarker([destLat, destLon], { radius: 9, color: '#fff', fillColor: '#ec4899', fillOpacity: 1, weight: 2 }).addTo(liveMiniMap);

  try {
    const res = await fetch(`https://router.project-osrm.org/route/v1/driving/${currentUserCoords.lon},${currentUserCoords.lat};${destLon},${destLat}?overview=full&geometries=geojson`);
    const data = await res.json();
    if (data.routes && data.routes[0]) {
      const coords = data.routes[0].geometry.coordinates.map(c => [c[1], c[0]]);
      const routeLine = L.polyline(coords, { color: '#38bdf8', weight: 5, opacity: 0.9 }).addTo(liveMiniMap);
      liveMiniMap.fitBounds(routeLine.getBounds(), { padding: [25, 25] });
      return;
    }
  } catch (e) {}

  liveMiniMap.fitBounds(L.latLngBounds([[currentUserCoords.lat, currentUserCoords.lon], [destLat, destLon]]), { padding: [30, 30] });
}

function openBusTimingsFromMap(rawEnName, displayName) {
  const cleanSearch = rawEnName.replace(/bus stand|bus stop|new|old|junction|பேருந்து நிலையம்|பஸ் ஸ்டாண்ட்/gi, '').trim() || displayName;
  let matchedStop = '';
  const foundInSheet = liveBusList.map(b => b.fromOor).find(s => s && (s.toLowerCase().includes(cleanSearch.toLowerCase()) || cleanSearch.toLowerCase().includes(s.toLowerCase())));

  if (foundInSheet) {
    matchedStop = foundInSheet;
    const rec = liveBusList.find(b => b.fromOor && b.fromOor.toLowerCase() === foundInSheet.toLowerCase());
    if (rec && rec.district && typeof tamilNaduData !== 'undefined' && tamilNaduData[rec.district]) {
      const distSelect = document.getElementById('districtSelect');
      if (distSelect) {
        distSelect.value = rec.district;
        localStorage.setItem('selectedDistrict', rec.district);
      }
    }
  } else if (typeof tamilNaduData !== 'undefined') {
    for (const [distKey, distObj] of Object.entries(tamilNaduData)) {
      const foundStop = distObj.stops.find(s => s.toLowerCase().includes(cleanSearch.toLowerCase()) || cleanSearch.toLowerCase().includes(s.toLowerCase()));
      if (foundStop) {
        matchedStop = foundStop;
        const distSelect = document.getElementById('districtSelect');
        if (distSelect) {
          distSelect.value = distKey;
          localStorage.setItem('selectedDistrict', distKey);
        }
        break;
      }
    }
  }

  savedFromVal = matchedStop || cleanSearch;
  savedToVal = '';
  searchMode = 'onlyStart';
  resultsActive = true;
  busTypeFilter = 'all';
  showFullDay = false;
  renderBusModule();
}

function calculateGpsDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

window.addEventListener('DOMContentLoaded', () => {
  liveBusList = JSON.parse(localStorage.getItem('liveBusList')) || [];
  renderBusModule();
  syncBusSheet();
});

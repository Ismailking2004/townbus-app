const SHEET_API_URL = "https://script.google.com/macros/s/AKfycbx1J2adrzPbZzukDBwIBCkVu7R36hzUnshz0oyj7K58VM9whQb2bDeqXJZRSN7-lr77vA/exec";
let liveBusList = [];
let searchMode = 'onlyStart';
let resultsActive = false;
let busTypeFilter = 'all';
let showFullDay = false;
let savedFromVal = '';
let savedToVal = '';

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
  const isTa = currentLang === 'ta';
  const selectedDistrict = document.getElementById('districtSelect')?.value || 'Theni';
  localStorage.setItem('selectedDistrict', selectedDistrict);

  if (resultsActive) {
    renderBusResultsPage(isTa);
    return;
  }

  const baseOors = typeof getDistrictStops === 'function' ? getDistrictStops(selectedDistrict) : [];
  const sheetFromOors = liveBusList
    .filter(b => b.district.toLowerCase() === selectedDistrict.toLowerCase())
    .map(b => b.fromOor);
  const sheetToOors = liveBusList
    .filter(b => b.district.toLowerCase() === selectedDistrict.toLowerCase() && b.toOor)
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

  container.innerHTML = `
    <!-- 📍 LIVE GPS: அருகிலுள்ள பஸ் ஸ்டாண்ட் & தூரம் -->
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
        <button onclick="findNearestBusStandLive()" style="background:linear-gradient(135deg, #0ea5e9, #2563eb); color:#fff; border:none; padding:9px 13px; border-radius:10px; font-size:0.8rem; font-weight:700; cursor:pointer; white-space:nowrap; box-shadow:0 0 10px rgba(14,165,233,0.4);">
          📡 ${isTa ? 'இப்போது பார்' : 'Check Live'}
        </button>
      </div>
      <div id="liveGpsResult"></div>
    </div>

    <!-- பேருந்து நேரங்கள் தேடும் பெட்டி -->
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
      <span class="badge">${isTa ? `${tamilNaduData[selectedDistrict]?.ta || selectedDistrict} மாவட்டம்` : `${selectedDistrict} District`}</span>
      <img src="${(JSON.parse(localStorage.getItem('districtBanners'))?.[selectedDistrict]?.img) || 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=600&q=80'}" alt="District" />
      <p style="font-size:0.83rem; color:#e9d5ff; line-height:1.5;">
        ${(JSON.parse(localStorage.getItem('districtBanners'))?.[selectedDistrict]?.desc) || (isTa ? 'மேலே உள்ள இரண்டு ஆப்ஷன்களில் ஒன்றைத் தேர்ந்தெடுத்து பேருந்து நேரங்களை உடனுக்குடன் அறிந்து கொள்ளுங்கள்.' : 'Choose an option above to find active bus stop timings.')}
      </p>
    </div>
  `;
}

function startBusSearch() {
  const isTa = currentLang === 'ta';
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
  const selectedDistrict = document.getElementById('districtSelect').value;

  const matchedList = liveBusList.filter(b => {
    const distMatch = b.district.toLowerCase() === selectedDistrict.toLowerCase();
    const fromMatch = b.fromOor.toLowerCase() === savedFromVal.toLowerCase();
    if (searchMode === 'onlyStart') {
      return distMatch && fromMatch;
    } else {
      return distMatch && fromMatch && b.toOor.toLowerCase() === savedToVal.toLowerCase();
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
      const bt = t.busType.toLowerCase();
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

// =========================================================
// 📍 LIVE GPS: அருகிலுள்ள பஸ் ஸ்டாண்ட் & தூரம் கண்டறியும் வசதி
// =========================================================

function findNearestBusStandLive() {
  const resultBox = document.getElementById('liveGpsResult');
  if (!resultBox) return;

  const isTa = typeof currentLang !== 'undefined' && currentLang === 'ta';

  if (!navigator.geolocation) {
    resultBox.innerHTML = `<p style="color:#f87171; font-size:0.82rem; margin-top:8px;">${isTa ? '❌ உங்கள் போனில் GPS வசதி இல்லை.' : '❌ GPS not supported on this device.'}</p>`;
    return;
  }

  resultBox.innerHTML = `<p style="color:#38bdf8; font-size:0.82rem; margin-top:8px;">📡 ${isTa ? 'உங்கள் இருப்பிடத்தை (Live GPS) கண்டறிகிறது...' : 'Detecting your live location...'}</p>`;

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const userLat = position.coords.latitude;
      const userLon = position.coords.longitude;

      resultBox.innerHTML = `<p style="color:#34d399; font-size:0.82rem; margin-top:8px;">🔍 ${isTa ? '15 கி.மீ சுற்றளவில் பஸ் ஸ்டாண்டுகளைத் தேடுகிறது...' : 'Searching bus stands within 15 km...'}</p>`;

      try {
        // node மற்றும் way (கட்டிடங்கள்) இரண்டையும் 15 கி.மீ சுற்றளவில் தேடுதல்
        const query = `[out:json][timeout:20];(nwr["amenity"="bus_station"](around:15000,${userLat},${userLon});nwr["highway"="bus_stop"](around:8000,${userLat},${userLon}););out center;`;
        const url = 'https://overpass-api.de/api/interpreter?data=' + encodeURIComponent(query);

        const res = await fetch(url);
        const data = await res.json();

        const rawElements = (data.elements || []).map(el => {
          const lat = el.lat || (el.center && el.center.lat);
          const lon = el.lon || (el.center && el.center.lon);
          if (!lat || !lon) return null;

          const isMain = el.tags && el.tags.amenity === 'bus_station';
          const defaultName = isMain
            ? (isTa ? 'பேருந்து நிலையம் (Bus Stand)' : 'Bus Station / Stand')
            : (isTa ? 'பேருந்து நிறுத்தம் (Bus Stop)' : 'Local Bus Stop');

          const name = (el.tags && (isTa ? (el.tags['name:ta'] || el.tags.name) : el.tags.name)) || defaultName;
          const distKm = calculateGpsDistance(userLat, userLon, lat, lon);

          return { name, lat, lon, distKm, isMainStation: isMain };
        }).filter(Boolean);

        // ஒரே பெயர்/இடம் திரும்ப வராமல் சுத்தம் செய்து அருகிலுள்ள 5 இடங்களை எடுத்தல்
        const stopsWithDistance = rawElements
          .sort((a, b) => (a.isMainStation === b.isMainStation ? a.distKm - b.distKm : (a.isMainStation && a.distKm < 8 ? -1 : 1)))
          .slice(0, 5);

        if (stopsWithDistance.length === 0) {
          resultBox.innerHTML = `
            <div style="padding:10px; background:rgba(255,255,255,0.06); border-radius:10px; margin-top:8px;">
              <p style="font-size:0.82rem; color:#fbbf24;">${isTa ? '📍 இந்தப் பகுதியின் வரைபடத் தரவு குறைவாக உள்ளது.' : '📍 Limited map data for this exact spot.'}</p>
              <a href="https://www.google.com/maps/search/bus+stand/@${userLat},${userLon},14z" target="_blank" style="display:inline-block; margin-top:6px; background:#38bdf8; color:#0f172a; padding:6px 12px; border-radius:8px; font-size:0.8rem; font-weight:700; text-decoration:none;">🗺️ Google Maps-ல் அருகிலுள்ள பஸ் ஸ்டாண்ட் பார்க்க →</a>
            </div>`;
          return;
        }

        const cardsHTML = stopsWithDistance.map((st, idx) => {
          const distText = st.distKm < 1
            ? `${Math.round(st.distKm * 1000)} ${isTa ? 'மீட்டர்' : 'm'}`
            : `${st.distKm.toFixed(1)} ${isTa ? 'கி.மீ' : 'km'}`;
          const walkMins = Math.max(1, Math.round((st.distKm / 4.5) * 60));
          const bikeMins = Math.max(1, Math.round((st.distKm / 30) * 60));
          const timeLabel = st.distKm <= 2
            ? `🚶 ~${walkMins} ${isTa ? 'நிமிடம்' : 'mins'}`
            : `🏍️ ~${bikeMins} ${isTa ? 'நிமிடம்' : 'mins'}`;

          const badge = idx === 0
            ? `<span style="background:#10b981; color:#000; font-size:0.68rem; padding:2px 6px; border-radius:6px; font-weight:700; margin-left:4px;">${isTa ? 'அருகில்' : 'Nearest'}</span>`
            : '';

          return `
            <div style="display:flex; justify-content:space-between; align-items:center; padding:10px; margin-top:8px; border-radius:10px; background:rgba(255,255,255,0.07); border:1px solid rgba(56,189,248,0.2);">
              <div style="padding-right:8px;">
                <div style="font-size:0.85rem; font-weight:700; color:#fff;">${st.isMainStation ? '🚏' : '🚌'} ${st.name} ${badge}</div>
                <div style="font-size:0.76rem; color:#38bdf8; margin-top:3px;">
                  📏 <b>${distText}</b> • ${timeLabel}
                </div>
              </div>
              <a href="https://www.google.com/maps/dir/?api=1&destination=${st.lat},${st.lon}" target="_blank" style="background:#38bdf8; color:#0f172a; padding:6px 10px; border-radius:8px; font-size:0.76rem; font-weight:700; text-decoration:none; white-space:nowrap;">
                🧭 ${isTa ? 'வழி' : 'Map'}
              </a>
            </div>
          `;
        }).join('');

        resultBox.innerHTML = cardsHTML;
      } catch (err) {
        resultBox.innerHTML = `<a href="https://www.google.com/maps/search/bus+stand/@${userLat},${userLon},14z" target="_blank" style="display:inline-block; margin-top:8px; color:#38bdf8; font-size:0.82rem;">🗺️ Google Maps-ல் அருகிலுள்ள பஸ் ஸ்டாண்ட் பார்க்க →</a>`;
      }
    },
    (error) => {
      resultBox.innerHTML = `<p style="color:#f87171; font-size:0.8rem; margin-top:8px;">⚠️ ${isTa ? 'Location அனுமதி மறுக்கப்பட்டது. போனில் GPS / Location ON செய்து மீண்டும் அழுத்தவும்.' : 'Location permission denied. Please turn ON GPS and try again.'}</p>`;
    },
    { enableHighAccuracy: true, timeout: 10000 }
  );
}

function calculateGpsDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

window.addEventListener('DOMContentLoaded', syncBusSheet);

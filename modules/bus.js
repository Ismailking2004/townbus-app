// இங்கே உங்கள் Google Apps Script Web App URL-ஐ ஒட்டவும்
const SHEET_API_URL = "https://script.google.com/macros/s/AKfycbzBYFU_LeYQa_Fd5TksBlCw2J3eSnHgnenG8pCp3J9NuIhBwERcyNaGMaPm4hruQ_NGFA/exec";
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

function changeBusTypeFilter(filter) {
  busTypeFilter = filter;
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
      let isAM = tStr.toLowerCase().includes('am');
      let isPM = tStr.toLowerCase().includes('pm');
      let timeOnly = tStr.replace(/[^0-9:]/g, '');
      let [hrStr, minStr] = timeOnly.split(':');
      let hr = parseInt(hrStr, 10);
      let min = parseInt(minStr, 10) || 0;

      if (!isNaN(hr)) {
        if (isPM && hr < 12) hr += 12;
        if (isAM && hr === 12) hr = 0;
      } else {
        hr = 24;
      }

      expandedTimes.push({
        origStr: tStr,
        busType: item.busType,
        fromOor: item.fromOor,
        toOor: item.toOor || (isTa ? 'பல்வேறு ஊர்கள்' : 'Various Towns'),
        compVal: hr * 60 + min
      });
    });
  });

  expandedTimes.sort((a, b) => a.compVal - b.compVal);

  let filteredTimes = showFullDay
    ? expandedTimes
    : expandedTimes.filter(t => t.compVal >= nowCompVal);

  if (busTypeFilter === 'govt') {
    filteredTimes = filteredTimes.filter(t =>
      t.busType.toLowerCase().includes('govt') ||
      t.busType.toLowerCase().includes('setc') ||
      t.busType.toLowerCase().includes('express') ||
      t.busType.toLowerCase().includes('townbus')
    );
  } else if (busTypeFilter === 'private') {
    filteredTimes = filteredTimes.filter(t =>
      t.busType.toLowerCase().includes('private') ||
      t.busType.toLowerCase().includes('வெற்றி') ||
      t.busType.toLowerCase().includes('vetri')
    );
  }

  const fAllStyle = busTypeFilter === 'all' ? 'background:rgba(236,72,153,0.35); border-color:#f472b6; color:#fff;' : 'background:rgba(255,255,255,0.06); color:#c4b5fd;';
  const fGovtStyle = busTypeFilter === 'govt' ? 'background:rgba(56,189,248,0.35); border-color:#38bdf8; color:#fff;' : 'background:rgba(255,255,255,0.06); color:#c4b5fd;';
  const fPrivStyle = busTypeFilter === 'private' ? 'background:rgba(168,85,247,0.35); border-color:#a855f7; color:#fff;' : 'background:rgba(255,255,255,0.06); color:#c4b5fd;';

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
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
      <button class="lang-btn" onclick="goBackToSearch()" style="padding:7px 12px; font-size:0.85rem;">← ${isTa ? 'பின்செல்' : 'Back'}</button>
      <span style="font-size:0.92rem; font-weight:700; color:#fff;">${routeSummary}</span>
      <button class="lang-btn" onclick="toggleFullDayFilter()" style="padding:6px 10px; font-size:0.75rem;">
        ${showFullDay ? (isTa ? 'இப்போது மட்டும்' : 'Upcoming') : (isTa ? 'முழு நாள்' : 'All Day')}
      </button>
    </div>

    <div style="display:flex; gap:6px; margin-bottom:14px;">
      <button onclick="changeBusTypeFilter('all')" style="flex:1; border-radius:10px; padding:8px 4px; font-size:0.78rem; font-weight:600; cursor:pointer; border:1px solid transparent; ${fAllStyle}">
        ${isTa ? 'அனைத்தும்' : 'All'}
      </button>
      <button onclick="changeBusTypeFilter('govt')" style="flex:1; border-radius:10px; padding:8px 4px; font-size:0.78rem; font-weight:600; cursor:pointer; border:1px solid transparent; ${fGovtStyle}">
        ${isTa ? 'அரசு / SETC' : 'Govt / SETC'}
      </button>
      <button onclick="changeBusTypeFilter('private')" style="flex:1; border-radius:10px; padding:8px 4px; font-size:0.78rem; font-weight:600; cursor:pointer; border:1px solid transparent; ${fPrivStyle}">
        ${isTa ? 'தனியார் / வெற்றி' : 'Private / Vetri'}
      </button>
    </div>

    <div>${timingsCardsHTML}</div>
  `;
}

window.addEventListener('DOMContentLoaded', syncBusSheet);

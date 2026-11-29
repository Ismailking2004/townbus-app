const SHEET_API_URL = "https://script.google.com/macros/s/AKfycbzBYFU_LeYQa_Fd5TksBlCw2J3eSnHgnenG8pCp3J9NuIhBwERcyNaGMaPm4hruQ_NGFA/exec";
let liveBusList = [];
let searchMode = 'onlyStart'; // 'onlyStart' அல்லது 'fromTo'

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

function renderBusModule() {
  const container = document.getElementById('tab-bus');
  if (!container) return;
  const isTa = currentLang === 'ta';
  const selectedDistrict = document.getElementById('districtSelect')?.value || 'Theni';
  localStorage.setItem('selectedDistrict', selectedDistrict);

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
        <label style="font-size:0.92rem;">${isTa ? 'புறப்படும் ஊர்' : 'Starting Town / Stop'}</label>
        <select id="fromOorSelect" class="form-control" style="padding:14px; font-size:1rem;">
          <option value="">${isTa ? '-- புறப்படும் ஊரைத் தேர்ந்தெடுக்கவும் --' : '-- Select Starting Town --'}</option>
          ${fromOptions}
        </select>
      </div>
    `
    : `
      <div style="display:flex; gap:10px; margin-bottom:14px;">
        <div style="flex:1;">
          <label style="font-size:0.88rem;">${isTa ? 'புறப்படும் இடம் (From)' : 'From'}</label>
          <select id="fromOorSelect" class="form-control" style="padding:13px 10px; font-size:0.95rem;">
            <option value="">${isTa ? 'புறப்படும் ஊர்' : 'Select From'}</option>
            ${fromOptions}
          </select>
        </div>
        <div style="flex:1;">
          <label style="font-size:0.88rem;">${isTa ? 'சேரும் இடம் (To)' : 'To'}</label>
          <select id="toOorSelect" class="form-control" style="padding:13px 10px; font-size:0.95rem;">
            <option value="">${isTa ? 'சேரும் ஊர்' : 'Select To'}</option>
            ${toOptions}
          </select>
        </div>
      </div>
    `;

  container.innerHTML = `
    <div class="glass-card" style="padding:18px;">
      <!-- இரண்டு ஆப்ஷன் பாக்ஸ்கள் (Mode Selector) -->
      <div style="display:flex; gap:8px; margin-bottom:16px;">
        <button onclick="setBusSearchMode('onlyStart')" style="flex:1; padding:11px 8px; border-radius:12px; font-size:0.82rem; font-weight:600; cursor:pointer; ${tab1Style}">
          🕒 ${isTa ? 'புறப்படும் நேரம் மட்டும்' : 'Starting Time Only'}
        </button>
        <button onclick="setBusSearchMode('fromTo')" style="flex:1; padding:11px 8px; border-radius:12px; font-size:0.82rem; font-weight:600; cursor:pointer; ${tab2Style}">
          ⇄ ${isTa ? 'புறப்படும் & சேரும் இடம்' : 'From → To Route'}
        </button>
      </div>

      ${inputBoxesHTML}

      <button class="btn-primary" style="padding:14px; font-size:1.05rem;" onclick="executeBusSearch()">
        🔍 ${isTa ? 'தேடு' : 'Search'}
      </button>
    </div>

    <!-- ஒன்லி பஸ் டைமிங் அட்டவணை (No Booking) -->
    <div class="glass-card" id="onlyTimingCard" style="display:none;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
        <h3 style="font-size:1rem; color:#f472b6;">🕒 ${isTa ? 'பேருந்து நேரங்கள்' : 'Bus Timings'}</h3>
        <button class="lang-btn" onclick="syncBusSheet()">🔄 Refresh</button>
      </div>
      <div id="timingRowsContainer"></div>
    </div>

    <!-- மாவட்டப் படம் & தகவல் -->
    <div class="glass-card banner-card">
      <span class="badge">${isTa ? `${tamilNaduData[selectedDistrict]?.ta || selectedDistrict} மாவட்டம்` : `${selectedDistrict} District`}</span>
      <img src="${(JSON.parse(localStorage.getItem('districtBanners'))?.[selectedDistrict]?.img) || 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=600&q=80'}" alt="District" />
      <p style="font-size:0.83rem; color:#e9d5ff; line-height:1.5;">
        ${(JSON.parse(localStorage.getItem('districtBanners'))?.[selectedDistrict]?.desc) || (isTa ? 'மேலே உள்ள இரண்டு ஆப்ஷன்களில் ஒன்றைத் தேர்ந்தெடுத்து பேருந்து நேரங்களை உடனுக்குடன் அறிந்து கொள்ளுங்கள்.' : 'Choose a search option above to view instant bus timings.')}
      </p>
    </div>
  `;
}

function executeBusSearch() {
  const isTa = currentLang === 'ta';
  const selectedDistrict = document.getElementById('districtSelect').value;
  const fromVal = document.getElementById('fromOorSelect')?.value || '';
  const toVal = searchMode === 'fromTo' ? (document.getElementById('toOorSelect')?.value || '') : '';

  if (!fromVal) {
    alert(isTa ? 'புறப்படும் ஊரைத் தேர்ந்தெடுக்கவும்!' : 'Please select Starting Town!');
    return;
  }

  if (searchMode === 'fromTo' && !toVal) {
    alert(isTa ? 'சேரும் ஊரையும் தேர்ந்தெடுக்கவும்!' : 'Please select Destination Town!');
    return;
  }

  const matched = liveBusList.filter(b => {
    const distMatch = b.district.toLowerCase() === selectedDistrict.toLowerCase();
    const fromMatch = b.fromOor.toLowerCase() === fromVal.toLowerCase();
    if (searchMode === 'onlyStart') {
      return distMatch && fromMatch;
    } else {
      return distMatch && fromMatch && b.toOor.toLowerCase() === toVal.toLowerCase();
    }
  });

  const card = document.getElementById('onlyTimingCard');
  const rowsEl = document.getElementById('timingRowsContainer');
  card.style.display = 'block';

  if (matched.length === 0) {
    rowsEl.innerHTML = `<p style="font-size:0.86rem; color:#c4b5fd; padding:10px 4px;">${isTa ? 'இந்த வழித்தடத்திற்கு இன்னும் நேரங்கள் சேர்க்கப்படவில்லை.' : 'No timings added for this selection yet.'}</p>`;
    return;
  }

  rowsEl.innerHTML = matched.map(item => `
    <div class="list-item" style="margin-top:8px; padding:13px;">
      <div class="list-info">
        <h4 style="font-size:0.95rem; color:#fff;">🚌 ${item.busType}</h4>
        ${item.toOor ? `<p style="font-size:0.78rem; color:#c4b5fd;">${item.fromOor} → ${item.toOor}</p>` : ''}
      </div>
      <div style="font-size:1.05rem; font-weight:700; color:#38bdf8;">
        ${item.timing}
      </div>
    </div>
  `).join('');
}

window.addEventListener('DOMContentLoaded', syncBusSheet);

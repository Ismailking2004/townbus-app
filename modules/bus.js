// இங்கே உங்கள் Google Apps Script Web App URL-ஐ ஒட்டவும்
const SHEET_API_URL = "https://script.google.com/macros/s/AKfycbzBYFU_LeYQa_Fd5TksBlCw2J3eSnHgnenG8pCp3J9NuIhBwERcyNaGMaPm4hruQ_NGFA/exec";
let liveBusList = [];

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

function renderBusModule() {
  const container = document.getElementById('tab-bus');
  if (!container) return;
  const isTa = currentLang === 'ta';
  const selectedDistrict = document.getElementById('districtSelect')?.value || 'Theni';
  localStorage.setItem('selectedDistrict', selectedDistrict);

  const baseOors = typeof getDistrictStops === 'function' ? getDistrictStops(selectedDistrict) : [];
  const sheetOors = liveBusList
    .filter(b => b.district.toLowerCase() === selectedDistrict.toLowerCase())
    .map(b => b.oor);
  const allOors = [...new Set([...baseOors, ...sheetOors])];

  const oorOptions = allOors.map(o => `<option value="${o}">${o}</option>`).join('');

  container.innerHTML = `
    <div class="glass-card">
      <div class="form-group">
        <label>${isTa ? 'ஊர் / பஸ் ஸ்டாண்ட் (Oor / Bus Stop)' : 'Select Oor / Bus Stop'}</label>
        <select id="userOorSelect" class="form-control" onchange="showOnlyTimings()">
          <option value="">${isTa ? '-- ஊரைத் தேர்ந்தெடுக்கவும் --' : '-- Select Oor / Stop --'}</option>
          ${oorOptions}
        </select>
      </div>
    </div>

    <div class="glass-card" id="onlyTimingCard" style="display:none;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
        <h3 style="font-size:1rem; color:#f472b6;">🕒 ${isTa ? 'புறப்படும் நேரங்கள்' : 'Bus Stop Starting Timings'}</h3>
        <button class="lang-btn" onclick="syncBusSheet()">🔄 Refresh</button>
      </div>

      <div style="display:flex; justify-content:space-between; padding:8px 12px; background:rgba(255,255,255,0.1); border-radius:10px; font-size:0.82rem; font-weight:600; color:#c4b5fd;">
        <span>${isTa ? 'பேருந்து வகை (Bus Type)' : 'Bus Type'}</span>
        <span>${isTa ? 'ஸ்டார்டிங் டைம் (Starting Time)' : 'Starting Time'}</span>
      </div>

      <div id="timingRowsContainer"></div>
    </div>

    <div class="glass-card banner-card">
      <span class="badge">${tamilNaduData[selectedDistrict]?.ta || selectedDistrict} ${isTa ? 'மாவட்டம்' : 'District'}</span>
      <img src="${(JSON.parse(localStorage.getItem('districtBanners'))?.[selectedDistrict]?.img) || 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=600&q=80'}" alt="District" />
      <p style="font-size:0.83rem; color:#e9d5ff; line-height:1.5;">
        ${(JSON.parse(localStorage.getItem('districtBanners'))?.[selectedDistrict]?.desc) || (isTa ? 'மாவட்டம் மற்றும் ஊரைத் தேர்ந்தெடுத்தால் பேருந்து புறப்படும் நேரங்கள் உடனுக்குடன் காட்டப்படும்.' : 'Select District and Oor to view instant bus stop starting timings.')}
      </p>
    </div>
  `;
}

function showOnlyTimings() {
  const isTa = currentLang === 'ta';
  const selectedDistrict = document.getElementById('districtSelect').value;
  const selectedOor = document.getElementById('userOorSelect').value;
  const card = document.getElementById('onlyTimingCard');
  const rowsEl = document.getElementById('timingRowsContainer');

  if (!selectedOor) {
    card.style.display = 'none';
    return;
  }

  const matched = liveBusList.filter(b =>
    b.district.toLowerCase() === selectedDistrict.toLowerCase() &&
    b.oor.toLowerCase() === selectedOor.toLowerCase()
  );

  card.style.display = 'block';
  if (matched.length === 0) {
    rowsEl.innerHTML = `<p style="font-size:0.85rem; color:#c4b5fd; padding:12px 4px;">${isTa ? 'இந்த ஊருக்கு இன்னும் நேரம் சேர்க்கப்படவில்லை.' : 'No timings added for this stop yet.'}</p>`;
    return;
  }

  rowsEl.innerHTML = matched.map(item => `
    <div class="list-item" style="margin-top:8px; padding:12px;">
      <div class="list-info">
        <h4 style="font-size:0.95rem; color:#fff;">🚌 ${item.busType}</h4>
      </div>
      <div style="font-size:1.05rem; font-weight:700; color:#38bdf8;">
        ${item.timing}
      </div>
    </div>
  `).join('');
}

window.addEventListener('DOMContentLoaded', syncBusSheet);

let savedAdminPin = localStorage.getItem('adminPin') || '1234';
let isAdminLoggedIn = false;

function renderAdminModule() {
  const container = document.getElementById('tab-more');
  if (!container) return;

  const isTa = currentLang === 'ta';
  const selectedDistrict = document.getElementById('districtSelect')?.value || 'Theni';
  const baseOors = typeof getDistrictStops === 'function' ? getDistrictStops(selectedDistrict) : [];
  const oorOptions = baseOors.map(o => `<option value="${o}">${o}</option>`).join('');

  const districtTimings = liveBusList.filter(b => b.district.toLowerCase() === selectedDistrict.toLowerCase());

  const manageListHTML = districtTimings.length === 0
    ? `<p style="font-size:0.8rem; color:#c4b5fd;">${isTa ? 'நேரங்கள் எதுவும் இல்லை.' : 'No timings yet.'}</p>`
    : districtTimings.map(b => `
        <div class="list-item" style="padding:8px 10px;">
          <div class="list-info">
            <h4 style="font-size:0.85rem;">${b.fromOor} ${b.toOor ? '→ ' + b.toOor : ''}</h4>
            <p style="font-size:0.78rem; color:#38bdf8;">${b.busType} • 🕒 ${(b.timings || [b.timing]).join(', ')}</p>
          </div>
          <button class="action-btn" style="background:#dc2626; padding:5px 9px;" onclick="adminDeleteFromSheet(${b.row})">🗑️</button>
        </div>
      `).join('');

  container.innerHTML = `
    <div class="glass-card">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
        <h3>🔐 ${isTa ? 'அட்மின் பேனல்' : 'Admin Panel'}</h3>
        ${isAdminLoggedIn ? `<button class="lang-btn" onclick="logoutAdmin()">Logout</button>` : ''}
      </div>

      <div id="adminLoginBox" style="display:${isAdminLoggedIn ? 'none' : 'block'};">
        <div class="form-group">
          <label>${isTa ? 'அட்மின் PIN (Default: 1234)' : 'Admin PIN (Default: 1234)'}</label>
          <input type="password" id="adminPinInput" placeholder="••••" />
        </div>
        <button class="btn-primary" onclick="unlockAdmin()">${isTa ? 'உள்நுழை' : 'Login'}</button>
      </div>

      <div id="adminControls" style="display:${isAdminLoggedIn ? 'block' : 'none'};">
        <div class="switch-row">
          <span>${isTa ? 'ஷாப்பிங் டேப் (Shopping Tab)' : 'Shopping Tab'}</span>
          <label class="switch">
            <input type="checkbox" id="toggleShopping" ${appSettings.shoppingOn ? 'checked' : ''} onchange="updateAdminSwitches()" />
            <span class="slider"></span>
          </label>
        </div>

        <h4 style="margin:16px 0 8px; font-size:0.95rem; color:#34d399;">⚡ ${isTa ? `மொத்தமாக நேரங்களை ஏற்ற (${selectedDistrict})` : `Bulk Paste Timings (${selectedDistrict})`}</h4>
        <div class="form-group">
          <label>${isTa ? 'புறப்படும் ஊர் (From)' : 'From Oor'}</label>
          <select id="bulkFromSelect" class="form-control">${oorOptions}</select>
        </div>
        <div class="form-group">
          <input type="text" id="bulkCustomFrom" placeholder="${isTa ? 'அல்லது புதிய புறப்படும் ஊர் (Optional)' : 'Or Type New From Oor'}" />
        </div>
        <div class="form-group">
          <label>${isTa ? 'சேரும் ஊர் (To - விருப்பப்பட்டால்)' : 'To Oor (Optional)'}</label>
          <input type="text" id="bulkToOor" placeholder="${isTa ? 'உதா: Madurai (காலியாகவும் விடலாம்)' : 'e.g. Madurai (Optional)'}" />
        </div>
        <div class="form-group">
          <label>${isTa ? 'பேருந்து வகை (Bus Type)' : 'Bus Type'}</label>
          <select id="bulkBusType" class="form-control">
            <option value="வெற்றிப் பயணம்">வெற்றிப் பயணம் (Vetri Payanam)</option>
            <option value="Townbus / Govt">நகரப் பேருந்து / அரசு (Townbus / Govt)</option>
            <option value="Private Bus">தனியார் பேருந்து (Private Bus)</option>
            <option value="Express / SETC">விரைவு / SETC (Express / SETC)</option>
          </select>
        </div>

        <!-- AI SMART EXTRACTOR (SCREENSHOT / POSTER SCANNER) -->
        <div style="margin:12px 0; padding:12px; border-radius:12px; background:rgba(56,189,248,0.1); border:1px dashed #38bdf8;">
          <label for="posterImageInput" style="display:block; text-align:center; cursor:pointer; font-weight:700; color:#38bdf8; font-size:0.9rem;">
            📷 ${isTa ? 'படத்திலிருந்து நேரங்களை எடு (Scan Instagram Post)' : 'Scan Times from Screenshot / Poster'}
          </label>
          <input type="file" id="posterImageInput" accept="image/*" style="display:none;" onchange="extractTimingsFromImage(event)" />
          <p id="ocrStatusText" style="font-size:0.78rem; color:#c4b5fd; text-align:center; margin-top:6px;">
            ${isTa ? 'இன்ஸ்டாகிராம் போஸ்ட் ஸ்கிரீன்ஷாட்டைத் தேர்ந்தெடுத்தால் நேரங்கள் தானாகப் பிரிக்கப்படும்.' : 'Upload a screenshot to auto-extract all bus timings.'}
          </p>
        </div>

        <div class="form-group">
          <label>${isTa ? 'நேரங்களை இங்கே Paste செய்யவும் (அல்லது மேலே ஸ்கேன் செய்யவும்):' : 'Paste or Scanned Timings:'}</label>
          <textarea id="bulkTextInput" rows="5" style="width:100%; padding:10px; border-radius:12px; background:rgba(13,6,31,0.75); color:#fff; border:1px solid rgba(255,255,255,0.2);" placeholder="06:20 AM, 06:40 AM, 09:05 AM&#10;12:50 PM, 01:30 PM"></textarea>
        </div>
        <button class="btn-primary" id="bulkSaveBtn" onclick="adminBulkUploadToSheet()">${isTa ? '⚡ ஒரே வரிசையாகச் சேமி' : '⚡ Upload All Timings'}</button>

        <h4 style="margin:20px 0 8px; font-size:0.92rem; color:#38bdf8;">➕ ${isTa ? 'ஒற்றை நேரம் சேர்க்க' : 'Add Single Timing'}</h4>
        <div class="form-group">
          <input type="text" id="adminFromOor" placeholder="${isTa ? 'புறப்படும் ஊர் (From)' : 'From Oor'}" />
        </div>
        <div class="form-group">
          <input type="text" id="adminToOor" placeholder="${isTa ? 'சேரும் ஊர் (To - Optional)' : 'To Oor (Optional)'}" />
        </div>
        <div class="form-group">
          <select id="adminBusType" class="form-control">
            <option value="வெற்றிப் பயணம்">வெற்றிப் பயணம்</option>
            <option value="Townbus / Govt">Townbus / Govt</option>
            <option value="Private Bus">Private Bus</option>
            <option value="Express / SETC">Express / SETC</option>
          </select>
        </div>
        <div class="form-group">
          <input type="text" id="adminTimingInput" placeholder="உதா: 06:50 AM" />
        </div>
        <button class="btn-primary" id="saveSheetBtn" onclick="adminAddToSheet()">${isTa ? 'Google Sheet-ல் சேமி' : 'Save Single Timing'}</button>

        <h4 style="margin:18px 0 8px; font-size:0.95rem; color:#c4b5fd;">📋 ${isTa ? 'சேர்க்கப்பட்ட நேரங்கள்' : 'Saved Timings'} (${districtTimings.length})</h4>
        <div style="max-height:220px; overflow-y:auto;">${manageListHTML}</div>
      </div>
    </div>
  `;
}

// படத்திலிருந்து நேரங்களை மட்டும் பிரித்தெடுக்கும் AI Smart Extractor
async function extractTimingsFromImage(event) {
  const file = event.target.files[0];
  if (!file) return;

  const statusEl = document.getElementById('ocrStatusText');
  const textArea = document.getElementById('bulkTextInput');

  if (typeof Tesseract === 'undefined') {
    statusEl.textContent = '⚠️ OCR நூலகம் லோட் ஆகவில்லை. இணைய இணைப்பைச் சரிபார்க்கவும்.';
    return;
  }

  statusEl.textContent = '⏳ படத்தை ஸ்கேன் செய்கிறது... (5 - 10 வினாடிகள் காத்திருக்கவும்)';

  try {
    const result = await Tesseract.recognize(file, 'eng');
    const rawText = result.data.text || '';

    // படத்திலிருந்து 06:20 AM, 14:30, 6.45 PM போன்ற நேர வடிவங்களை மட்டும் பிரித்தெடுத்தல்
    const timeMatches = rawText.match(/\b([0-2]?\d)[:.]([0-5]\d)\s*(am|pm|a\.m\.|p\.m\.)?/gi);

    if (!timeMatches || timeMatches.length === 0) {
      statusEl.textContent = '❌ படத்தில் தெளிவான நேரங்கள் எதுவும் கண்டறியப்படவில்லை.';
      return;
    }

    // நேரங்களை சுத்தமான HH:MM AM/PM வடிவத்திற்கு மாற்றுதல்
    const cleanedTimes = timeMatches.map(t => {
      let clean = t.replace('.', ':').replace(/\s+/g, ' ').trim();
      let parts = clean.match(/(\d{1,2}):(\d{2})\s*(am|pm|a\.m\.|p\.m\.)?/i);
      if (!parts) return clean;
      let hr = String(parts[1]).padStart(2, '0');
      let min = parts[2];
      let period = parts[3] ? parts[3].replace(/\./g, '').toUpperCase() : '';
      return period ? `${hr}:${min} ${period}` : `${hr}:${min}`;
    });

    // Duplicate நீக்கம்
    const uniqueTimes = [...new Set(cleanedTimes)];

    const existingBoxVal = textArea.value.trim();
    textArea.value = existingBoxVal
      ? `${existingBoxVal}, ${uniqueTimes.join(', ')}`
      : uniqueTimes.join(', ');

    statusEl.textContent = `✅ ${uniqueTimes.length} நேரங்கள் வெற்றிகரமாக எடுக்கப்பட்டன! கீழே சரிபார்த்து சேமிக்கவும்.`;
  } catch (err) {
    statusEl.textContent = '❌ படத்தை ஸ்கேன் செய்வதில் பிழை ஏற்பட்டது.';
  }
}

function unlockAdmin() {
  if (document.getElementById('adminPinInput').value === savedAdminPin) {
    isAdminLoggedIn = true;
    renderAdminModule();
  } else {
    alert('தவறான PIN!');
  }
}

function logoutAdmin() {
  isAdminLoggedIn = false;
  renderAdminModule();
}

function updateAdminSwitches() {
  appSettings.shoppingOn = document.getElementById('toggleShopping').checked;
  localStorage.setItem('appSettings', JSON.stringify(appSettings));
  applyGlobalSettings();
}

async function adminBulkUploadToSheet() {
  const district = document.getElementById('districtSelect').value;
  const customFrom = document.getElementById('bulkCustomFrom').value.trim();
  const fromOor = customFrom || document.getElementById('bulkFromSelect').value;
  const toOor = document.getElementById('bulkToOor').value.trim();
  const busType = document.getElementById('bulkBusType').value;
  const rawText = document.getElementById('bulkTextInput').value.trim();

  if (!fromOor || !rawText) return alert('புறப்படும் ஊர் மற்றும் நேரங்களின் பட்டியலை உள்ளிடவும்!');

  const lines = rawText.split(/[\n,]/).map(l => l.trim()).filter(l => l !== '');
  if (lines.length === 0) return alert('நேரங்கள் எதுவும் கிடைக்கவில்லை!');

  const btn = document.getElementById('bulkSaveBtn');
  btn.textContent = 'ஏற்றப்படுகிறது...';
  btn.disabled = true;

  await fetch(SHEET_API_URL, {
    method: 'POST',
    mode: 'no-cors',
    body: JSON.stringify({
      action: 'add',
      district,
      fromOor,
      toOor,
      busType,
      timing: lines.join(', ')
    })
  });

  alert('வெற்றிகரமாக Google Sheet-ல் ஏற்றப்பட்டது!');
  document.getElementById('bulkTextInput').value = '';
  setTimeout(syncBusSheet, 1500);
}

async function adminAddToSheet() {
  const district = document.getElementById('districtSelect').value;
  const fromOor = document.getElementById('adminFromOor').value.trim();
  const toOor = document.getElementById('adminToOor').value.trim();
  const busType = document.getElementById('adminBusType').value;
  const timing = document.getElementById('adminTimingInput').value.trim();

  if (!fromOor || !timing) return alert('புறப்படும் ஊர் மற்றும் நேரத்தை உள்ளிடவும்!');

  const btn = document.getElementById('saveSheetBtn');
  btn.textContent = 'சேமிக்கிறது...';
  btn.disabled = true;

  await fetch(SHEET_API_URL, {
    method: 'POST',
    mode: 'no-cors',
    body: JSON.stringify({ action: 'add', district, fromOor, toOor, busType, timing })
  });

  alert('வெற்றிகரமாக Google Sheet-ல் சேமிக்கப்பட்டது!');
  setTimeout(syncBusSheet, 1500);
}

async function adminDeleteFromSheet(row) {
  if (!confirm('Google Sheet-லிருந்து இந்த நேரத்தை நீக்கவா?')) return;
  await fetch(SHEET_API_URL, {
    method: 'POST',
    mode: 'no-cors',
    body: JSON.stringify({ action: 'delete', row })
  });
  setTimeout(syncBusSheet, 1500);
}

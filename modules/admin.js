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
            <h4 style="font-size:0.85rem;">${b.oor} • ${b.busType}</h4>
            <p style="font-size:0.8rem; color:#38bdf8;">🕒 ${b.timing}</p>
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

        <!-- 1. BULK PASTE UPLOAD (ஒரே நேரத்தில் 30-50 நேரங்களை மொத்தமாக ஏற்றும் வசதி) -->
        <h4 style="margin:16px 0 8px; font-size:0.95rem; color:#34d399;">⚡ ${isTa ? `மொத்தமாக நேரங்களை ஏற்ற (${selectedDistrict})` : `Bulk Paste Timings (${selectedDistrict})`}</h4>
        <div class="form-group">
          <label>${isTa ? 'ஊர் / பஸ் ஸ்டாண்ட் (Oor)' : 'Oor / Bus Stand'}</label>
          <select id="bulkOorSelect" class="form-control">${oorOptions}</select>
        </div>
        <div class="form-group">
          <input type="text" id="bulkCustomOor" placeholder="${isTa ? 'அல்லது புதிய ஊர் பெயர் (Optional)' : 'Or Type New Oor Name'}" />
        </div>
        <div class="form-group">
          <input type="text" id="bulkDestination" placeholder="${isTa ? 'செல்லும் ஊர் குறிப்பு (உதா: To Salem)' : 'Destination Note (e.g. To Salem)'}" />
        </div>
        <div class="form-group">
          <label>${isTa ? 'எழுத்து வடிவில் உள்ள நேரங்களை இங்கே Paste செய்யவும்:' : 'Paste All Timings Here (One per line):'}</label>
          <textarea id="bulkTextInput" rows="6" style="width:100%; padding:10px; border-radius:12px; background:rgba(13,6,31,0.75); color:#fff; border:1px solid rgba(255,255,255,0.2);" placeholder="3:25AM (BALAJI)&#10;4:50AM (SLR)&#10;6:10AM&#10;9:05AM (வெ.ப)"></textarea>
        </div>
        <button class="btn-primary" id="bulkSaveBtn" onclick="adminBulkUploadToSheet()">${isTa ? '⚡ அனைத்தையும் ஒரே நேரத்தில் சேமி' : '⚡ Upload All Timings'}</button>

        <!-- 2. SINGLE TIMING ADD (ஒற்றை நேரம் சேர்க்க) -->
        <h4 style="margin:20px 0 8px; font-size:0.92rem; color:#38bdf8;">➕ ${isTa ? `ஒற்றை நேரம் சேர்க்க (${selectedDistrict})` : `Add Single Timing`}</h4>
        <div class="form-group">
          <select id="adminOorSelect" class="form-control">${oorOptions}</select>
        </div>
        <div class="form-group">
          <input type="text" id="adminCustomOor" placeholder="${isTa ? 'அல்லது புதிய ஊர் பெயர்' : 'Or New Oor Name'}" />
        </div>
        <div class="form-group">
          <select id="adminBusType" class="form-control">
            <option value="Townbus">Townbus</option>
            <option value="Private Bus">Private Bus</option>
            <option value="Express">Express</option>
            <option value="SETC">SETC</option>
          </select>
        </div>
        <div class="form-group">
          <input type="text" id="adminTimingInput" placeholder="உதா: 06:50 AM (To Salem)" />
        </div>
        <button class="btn-primary" id="saveSheetBtn" onclick="adminAddToSheet()">${isTa ? 'Google Sheet-ல் சேமி' : 'Save Single Timing'}</button>

        <!-- 3. SAVED TIMINGS LIST -->
        <h4 style="margin:18px 0 8px; font-size:0.9rem; color:#c4b5fd;">📋 ${isTa ? 'சேர்க்கப்பட்ட நேரங்கள்' : 'Saved Timings'} (${districtTimings.length})</h4>
        <div style="max-height:220px; overflow-y:auto;">${manageListHTML}</div>
      </div>
    </div>
  `;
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

// மொத்தமாக Text-ஐப் பிரித்து Google Sheet-ல் ஏற்றும் ஃபங்ஷன்
async function adminBulkUploadToSheet() {
  const district = document.getElementById('districtSelect').value;
  const customOor = document.getElementById('bulkCustomOor').value.trim();
  const oor = customOor || document.getElementById('bulkOorSelect').value;
  const destNote = document.getElementById('bulkDestination').value.trim();
  const rawText = document.getElementById('bulkTextInput').value.trim();

  if (!oor || !rawText) return alert('ஊர் மற்றும் நேரங்களின் பட்டியலை உள்ளிடவும்!');

  const lines = rawText.split('\n').map(l => l.trim()).filter(l => l !== '');
  const parsedRows = [];

  lines.forEach(line => {
    // பிராக்கெட்டில் பஸ் பெயர் இருந்தால் பிரிக்கும் (உதா: 3:25AM (BALAJI))
    const match = line.match(/^(.*?)\((.*?)\)$/);
    let timePart = line.replace('*', '').trim();
    let busType = 'Townbus / Govt';

    if (match) {
      timePart = match[1].replace('*', '').trim();
      busType = `Private Bus (${match[2].trim()})`;
    }

    const finalTiming = destNote ? `${timePart} (${destNote})` : timePart;
    parsedRows.push([district, oor, busType, finalTiming]);
  });

  const btn = document.getElementById('bulkSaveBtn');
  btn.textContent = `${parsedRows.length} நேரங்கள் ஏற்றப்படுகின்றன...`;
  btn.disabled = true;

  await fetch(SHEET_API_URL, {
    method: 'POST',
    mode: 'no-cors',
    body: JSON.stringify({ action: 'bulkAdd', rows: parsedRows })
  });

  alert(`${parsedRows.length} பேருந்து நேரங்களும் வெற்றிகரமாகப் பிரிக்கப்பட்டு Google Sheet-ல் ஏற்றப்பட்டன!`);
  document.getElementById('bulkTextInput').value = '';
  setTimeout(syncBusSheet, 1500);
}

async function adminAddToSheet() {
  const district = document.getElementById('districtSelect').value;
  const customOor = document.getElementById('adminCustomOor').value.trim();
  const oor = customOor || document.getElementById('adminOorSelect').value;
  const busType = document.getElementById('adminBusType').value;
  const timing = document.getElementById('adminTimingInput').value.trim();

  if (!oor || !timing) return alert('ஊர் மற்றும் நேரத்தை உள்ளிடவும்!');

  const btn = document.getElementById('saveSheetBtn');
  btn.textContent = 'சேமிக்கிறது...';
  btn.disabled = true;

  await fetch(SHEET_API_URL, {
    method: 'POST',
    mode: 'no-cors',
    body: JSON.stringify({ action: 'add', district, oor, busType, timing })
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

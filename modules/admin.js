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
        <h3>🔐 ${isTa ? 'அட்மின் பேனல் (Google Sheet Sync)' : 'Admin Panel'}</h3>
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

        <h4 style="margin:15px 0 8px; font-size:0.92rem; color:#38bdf8;">➕ ${isTa ? `நேரம் சேர்க்க (${selectedDistrict})` : `Add Timing (${selectedDistrict})`}</h4>
        <div class="form-group">
          <label>${isTa ? 'ஊர் / பஸ் ஸ்டாண்ட் (Oor)' : 'Oor / Stop'}</label>
          <select id="adminOorSelect" class="form-control">${oorOptions}</select>
        </div>
        <div class="form-group">
          <label>${isTa ? 'அல்லது புதிய ஊர் பெயர் (Optional)' : 'Or Type New Oor Name'}</label>
          <input type="text" id="adminCustomOor" placeholder="${isTa ? 'பட்டியலில் இல்லாத ஊர் எனில் டைப் செய்க' : 'Type new stop if not in list'}" />
        </div>
        <div class="form-group">
          <label>${isTa ? 'பேருந்து வகை (Bus Type)' : 'Bus Type'}</label>
          <select id="adminBusType" class="form-control">
            <option value="Townbus">Townbus</option>
            <option value="Private Bus">Private Bus</option>
            <option value="Express">Express</option>
            <option value="SETC">SETC</option>
          </select>
        </div>
        <div class="form-group">
          <label>${isTa ? 'புறப்படும் நேரம் (Starting Time)' : 'Starting Time'}</label>
          <input type="text" id="adminTimingInput" placeholder="உதா: 06:50 AM அல்லது 19:06 அல்லது Next Day" />
        </div>
        <button class="btn-primary" id="saveSheetBtn" onclick="adminAddToSheet()">${isTa ? 'Google Sheet-ல் சேமி' : 'Save to Google Sheet'}</button>

        <h4 style="margin:18px 0 8px; font-size:0.9rem; color:#c4b5fd;">📋 ${isTa ? 'சேர்க்கப்பட்ட நேரங்கள்' : 'Saved Timings'} (${districtTimings.length})</h4>
        <div style="max-height:220px; overflow-y:auto;">${manageListHTML}</div>

        <h4 style="margin:18px 0 8px; font-size:0.9rem; color:#a78bfa;">🖼️ ${isTa ? `மாவட்டப் படம் & தகவல் மாற்ற (${selectedDistrict})` : `Edit District Banner (${selectedDistrict})`}</h4>
        <div class="form-group">
          <input type="text" id="bannerImgUrl" placeholder="${isTa ? 'படத்தின் லிங்க் (Image URL)' : 'Image URL (https://...)'}" />
        </div>
        <div class="form-group">
          <input type="text" id="bannerDescText" placeholder="${isTa ? 'மாவட்டச் சிறப்பு விளக்கம்' : 'District Description'}" />
        </div>
        <button class="btn-primary" onclick="adminSaveBanner()">${isTa ? 'படம் & தகவலைச் சேமி' : 'Save Banner'}</button>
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

async function adminAddToSheet() {
  const district = document.getElementById('districtSelect').value;
  const customOor = document.getElementById('adminCustomOor').value.trim();
  const oor = customOor || document.getElementById('adminOorSelect').value;
  const busType = document.getElementById('adminBusType').value;
  const timing = document.getElementById('adminTimingInput').value.trim();

  if (!oor || !timing) return alert('ஊர் மற்றும் நேரத்தை உள்ளிடவும்!');

  const btn = document.getElementById('saveSheetBtn');
  btn.textContent = 'சேமிக்கிறது... (Saving...)';
  btn.disabled = true;

  await fetch(SHEET_API_URL, {
    method: 'POST',
    mode: 'no-cors',
    body: JSON.stringify({ action: 'add', district, oor, busType, timing })
  });

  alert('வெற்றிகரமாக Google Sheet & ஆப்பில் சேமிக்கப்பட்டது!');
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

function adminSaveBanner() {
  const district = document.getElementById('districtSelect').value;
  const img = document.getElementById('bannerImgUrl').value.trim();
  const desc = document.getElementById('bannerDescText').value.trim();

  if (!img && !desc) return alert('படத்தின் லிங்க் அல்லது விளக்கத்தை உள்ளிடவும்!');

  let banners = JSON.parse(localStorage.getItem('districtBanners')) || {};
  banners[district] = {
    img: img || (banners[district]?.img || 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=600&q=80'),
    desc: desc || (banners[district]?.desc || '')
  };
  localStorage.setItem('districtBanners', JSON.stringify(banners));
  alert(`${district} மாவட்ட பேனர் அப்டேட் செய்யப்பட்டது!`);
  if (typeof renderBusModule === 'function') renderBusModule();
}

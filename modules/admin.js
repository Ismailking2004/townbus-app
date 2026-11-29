// அட்மின் PIN (Default: 1234)
let savedAdminPin = localStorage.getItem('adminPin') || '1234';
let isAdminLoggedIn = false;

function renderAdminModule() {
  const container = document.getElementById('tab-more');
  if (!container) return;

  const isTa = currentLang === 'ta';
  const selectedDistrict = document.getElementById('districtSelect')?.value || 'Theni';
  const stops = typeof getDistrictStops === 'function' ? getDistrictStops(selectedDistrict) : [];
  const stopOptions = stops.map(s => `<option value="${s}">${s}</option>`).join('');

  // தேர்ந்தெடுக்கப்பட்ட மாவட்டத்தின் பஸ் பட்டியல் (Delete செய்வதற்காக)
  const districtBuses = buses
    .map((b, index) => ({ ...b, originalIndex: index }))
    .filter(b => b.district === selectedDistrict);

  const busManageList = districtBuses.length === 0
    ? `<p style="font-size:0.8rem; color:#c4b5fd;">${isTa ? 'இந்த மாவட்டத்தில் பஸ் விவரங்கள் இல்லை.' : 'No buses added yet.'}</p>`
    : districtBuses.map(b => `
        <div class="list-item" style="padding:8px 10px;">
          <div class="list-info">
            <h4 style="font-size:0.85rem;">${b.timeDisplay} • ${b.busName}</h4>
            <p style="font-size:0.75rem;">${b.from} → ${b.to}</p>
          </div>
          <button class="action-btn" style="background:#dc2626; padding:5px 9px;" onclick="adminDeleteBus(${b.originalIndex})">🗑️</button>
        </div>
      `).join('');

  container.innerHTML = `
    <div class="glass-card">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
        <h3>🔐 ${isTa ? 'அட்மின் கட்டுப்பாட்டு அறை' : 'Admin Control Panel'}</h3>
        ${isAdminLoggedIn ? `<button class="lang-btn" onclick="logoutAdmin()">Logout</button>` : ''}
      </div>

      <!-- LOGIN SECTION -->
      <div id="adminLoginBox" style="display:${isAdminLoggedIn ? 'none' : 'block'};">
        <div class="form-group">
          <label>${isTa ? 'அட்மின் PIN உள்ளிடவும் (Default: 1234)' : 'Enter Admin PIN (Default: 1234)'}</label>
          <input type="password" id="adminPinInput" placeholder="••••" />
        </div>
        <button class="btn-primary" onclick="unlockAdmin()">${isTa ? 'உள்நுழை (Login)' : 'Login Admin'}</button>
      </div>

      <!-- ADMIN CONTROLS SECTION -->
      <div id="adminControls" style="display:${isAdminLoggedIn ? 'block' : 'none'};">
        
        <!-- 1. Feature Switches -->
        <h4 style="margin:10px 0 5px; font-size:0.9rem; color:#f472b6;">⚙️ ${isTa ? 'வசதிகள் கட்டுப்பாடு (ON / OFF)' : 'Feature Controls'}</h4>
        <div class="switch-row">
          <span>${isTa ? 'பஸ் புக்கிங் பட்டன் (Bus Booking)' : 'Bus Booking Button'}</span>
          <label class="switch">
            <input type="checkbox" id="toggleBooking" ${appSettings.bookingOn ? 'checked' : ''} onchange="updateAdminSwitches()" />
            <span class="slider"></span>
          </label>
        </div>

        <div class="switch-row">
          <span>${isTa ? 'ஷாப்பிங் டேப் (Shopping Store)' : 'Shopping Tab'}</span>
          <label class="switch">
            <input type="checkbox" id="toggleShopping" ${appSettings.shoppingOn ? 'checked' : ''} onchange="updateAdminSwitches()" />
            <span class="slider"></span>
          </label>
        </div>

        <!-- 2. Add New Bus Timing -->
        <h4 style="margin:18px 0 8px; font-size:0.9rem; color:#38bdf8;">🚌 ${isTa ? `புதிய பஸ் நேரம் சேர்க்க (${selectedDistrict})` : `Add Bus Timing (${selectedDistrict})`}</h4>
        <div class="form-group">
          <label>${isTa ? 'புறப்படும் இடம் (From)' : 'From'}</label>
          <select id="adminFrom" class="form-control">${stopOptions}</select>
        </div>
        <div class="form-group">
          <label>${isTa ? 'செல்லும் இடம் (To)' : 'To'}</label>
          <select id="adminTo" class="form-control">${stopOptions}</select>
        </div>
        <div class="form-group">
          <label>${isTa ? 'புறப்படும் நேரம் (Time)' : 'Departure Time'}</label>
          <input type="time" id="adminTime" class="form-control" />
        </div>
        <div class="form-group">
          <label>${isTa ? 'பஸ் பெயர் / வகை' : 'Bus Name / Type'}</label>
          <input type="text" id="adminBusName" placeholder="${isTa ? 'உதா: Town Bus / SETC Express' : 'e.g. Town Bus / Express'}" />
        </div>
        <button class="btn-primary" onclick="adminAddBus()">${isTa ? '+ பஸ் நேரத்தைச் சேமி' : '+ Save Bus Timing'}</button>

        <!-- 3. Manage / Delete Existing Buses -->
        <h4 style="margin:18px 0 8px; font-size:0.9rem; color:#c4b5fd;">📋 ${isTa ? 'சேர்க்கப்பட்ட பஸ்கள்' : 'Saved Buses'} (${districtBuses.length})</h4>
        <div style="max-height:200px; overflow-y:auto;">
          ${busManageList}
        </div>

        <!-- 4. Add New Town / Bus Stand -->
        <h4 style="margin:18px 0 8px; font-size:0.9rem; color:#34d399;">📍 ${isTa ? `புதிய ஊர் / பஸ் ஸ்டாண்ட் சேர்க்க (${selectedDistrict})` : `Add New Stop (${selectedDistrict})`}</h4>
        <div class="form-group">
          <input type="text" id="newStopName" placeholder="${isTa ? 'புதிய ஊர் / நிறுத்தம் பெயர்' : 'Enter Town / Bus Stand Name'}" />
        </div>
        <button class="btn-primary" onclick="adminAddStop()">${isTa ? '+ ஊர் சேர்க்க' : '+ Add Stop'}</button>

        <!-- 5. Change Admin PIN -->
        <h4 style="margin:18px 0 8px; font-size:0.9rem; color:#fbbf24;">🔑 ${isTa ? 'அட்மின் PIN மாற்ற' : 'Change Admin PIN'}</h4>
        <div style="display:flex; gap:8px;">
          <input type="password" id="newAdminPin" placeholder="${isTa ? 'புதிய PIN' : 'New PIN'}" />
          <button class="action-btn" style="white-space:nowrap;" onclick="changeAdminPin()">${isTa ? 'மாற்று' : 'Update'}</button>
        </div>

      </div>
    </div>
  `;
}

function unlockAdmin() {
  const entered = document.getElementById('adminPinInput').value;
  if (entered === savedAdminPin) {
    isAdminLoggedIn = true;
    renderAdminModule();
  } else {
    alert(currentLang === 'ta' ? 'தவறான PIN!' : 'Incorrect PIN!');
  }
}

function logoutAdmin() {
  isAdminLoggedIn = false;
  renderAdminModule();
}

function updateAdminSwitches() {
  appSettings.bookingOn = document.getElementById('toggleBooking').checked;
  appSettings.shoppingOn = document.getElementById('toggleShopping').checked;
  localStorage.setItem('appSettings', JSON.stringify(appSettings));
  applyGlobalSettings();
}

function adminAddBus() {
  const isTa = currentLang === 'ta';
  const district = document.getElementById('districtSelect').value;
  const from = document.getElementById('adminFrom').value;
  const to = document.getElementById('adminTo').value;
  const time24 = document.getElementById('adminTime').value;
  const busName = document.getElementById('adminBusName').value.trim() || 'Town Bus';

  if (!from || !to || !time24) {
    alert(isTa ? 'From, To மற்றும் நேரம் ஆகியவற்றை உள்ளிடவும்!' : 'Please fill From, To, and Time!');
    return;
  }

  if (from === to) {
    alert(isTa ? 'புறப்படும் இடமும் செல்லும் இடமும் ஒன்றாக இருக்கக் கூடாது!' : 'From and To cannot be the same!');
    return;
  }

  // 24-hour நேரத்தை AM/PM வடிவத்திற்கு மாற்றுதல்
  let [h, m] = time24.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  const timeDisplay = `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${ampm}`;

  buses.push({ district, from, to, time24, timeDisplay, busName });
  localStorage.setItem('buses', JSON.stringify(buses));

  alert(isTa ? `வெற்றிகரமாகச் சேர்க்கப்பட்டது: ${from} → ${to} (${timeDisplay})` : `Added: ${from} → ${to} (${timeDisplay})`);
  renderAdminModule();
  if (typeof renderBusModule === 'function') renderBusModule();
}

function adminDeleteBus(index) {
  const isTa = currentLang === 'ta';
  if (confirm(isTa ? 'இந்த பஸ் நேரத்தை நீக்கவா?' : 'Delete this bus timing?')) {
    buses.splice(index, 1);
    localStorage.setItem('buses', JSON.stringify(buses));
    renderAdminModule();
    if (typeof renderBusModule === 'function') renderBusModule();
  }
}

function adminAddStop() {
  const isTa = currentLang === 'ta';
  const district = document.getElementById('districtSelect').value;
  const newStop = document.getElementById('newStopName').value.trim();
  if (!newStop) {
    alert(isTa ? 'ஊர் / பஸ் ஸ்டாண்ட் பெயரை உள்ளிடவும்!' : 'Enter stop name!');
    return;
  }

  if (!customStops[district]) customStops[district] = [];
  if (!customStops[district].includes(newStop)) {
    customStops[district].push(newStop);
    localStorage.setItem('customStops', JSON.stringify(customStops));
  }

  alert(isTa ? `${district} மாவட்டத்தில் "${newStop}" சேர்க்கப்பட்டது!` : `"${newStop}" added to ${district}!`);
  renderAdminModule();
  if (typeof renderBusModule === 'function') renderBusModule();
}

function changeAdminPin() {
  const isTa = currentLang === 'ta';
  const newPin = document.getElementById('newAdminPin').value.trim();
  if (newPin.length < 4) {
    alert(isTa ? 'குறைந்தது 4 இலக்க PIN உள்ளிடவும்!' : 'Enter at least a 4-digit PIN!');
    return;
  }
  savedAdminPin = newPin;
  localStorage.setItem('adminPin', newPin);
  document.getElementById('newAdminPin').value = '';
  alert(isTa ? 'அட்மின் PIN மாற்றப்பட்டது!' : 'Admin PIN updated!');
}

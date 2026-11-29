function renderAdminModule() {
  const container = document.getElementById('tab-more');
  container.innerHTML = `
    <div class="glass-card">
      <h3 style="margin-bottom:10px;">🔐 Admin Panel (கட்டுப்பாட்டு அறை)</h3>
      <div id="adminLoginBox">
        <div class="form-group">
          <label>Admin PIN (Default: 1234)</label>
          <input type="password" id="adminPin" placeholder="Enter PIN" />
        </div>
        <button class="btn-primary" onclick="unlockAdmin()">Login Admin</button>
      </div>

      <div id="adminControls" style="display:none;">
        <div class="switch-row">
          <span>Bus Booking Button</span>
          <label class="switch">
            <input type="checkbox" id="toggleBooking" ${appSettings.bookingOn ? 'checked' : ''} onchange="updateAdminSwitches()" />
            <span class="slider"></span>
          </label>
        </div>

        <div class="switch-row">
          <span>Shopping Tab (கடை)</span>
          <label class="switch">
            <input type="checkbox" id="toggleShopping" ${appSettings.shoppingOn ? 'checked' : ''} onchange="updateAdminSwitches()" />
            <span class="slider"></span>
          </label>
        </div>

        <h4 style="margin:15px 0 8px; font-size:0.95rem;">+ புதிய பஸ் சேர்க்க (Add Bus)</h4>
        <div class="form-group">
          <input type="text" id="newRoute" placeholder="Route (உதா: Theni to Madurai)" />
        </div>
        <div class="form-group">
          <input type="text" id="newTime" placeholder="Time (உதா: 08:30 AM - 10:15 AM)" />
        </div>
        <button class="btn-primary" onclick="adminAddBus()">Save Bus Timing</button>
      </div>
    </div>
  `;
}

function unlockAdmin() {
  if (document.getElementById('adminPin').value === '1234') {
    document.getElementById('adminLoginBox').style.display = 'none';
    document.getElementById('adminControls').style.display = 'block';
  } else {
    alert('தவறான PIN!');
  }
}

function updateAdminSwitches() {
  appSettings.bookingOn = document.getElementById('toggleBooking').checked;
  appSettings.shoppingOn = document.getElementById('toggleShopping').checked;
  localStorage.setItem('appSettings', JSON.stringify(appSettings));
  applyGlobalSettings();
}

function adminAddBus() {
  const route = document.getElementById('newRoute').value;
  const time = document.getElementById('newTime').value;
  const district = document.getElementById('districtSelect').value;
  if (!route || !time) return alert('விவரங்களை உள்ளிடவும்');
  
  buses.unshift({ district, route, time, seats: 'Available' });
  localStorage.setItem('buses', JSON.stringify(buses));
  document.getElementById('newRoute').value = '';
  document.getElementById('newTime').value = '';
  alert('புதிய பஸ் நேரம் சேர்க்கப்பட்டது!');
  renderBusModule();
}

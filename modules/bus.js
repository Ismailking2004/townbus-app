// உதாரணப் பேருந்து நேரங்கள் (24-Hour Format 'HH:MM' அடிப்படையில் துல்லியமாக நேரம் கணக்கிடப்படும்)
let buses = JSON.parse(localStorage.getItem('buses')) || [
  { district: 'Theni', from: 'Theni New Bus Stand', to: 'Uthamapalayam', time24: '06:30', timeDisplay: '06:30 AM', busName: 'Town Bus 12A' },
  { district: 'Theni', from: 'Theni New Bus Stand', to: 'Uthamapalayam', time24: '09:30', timeDisplay: '09:30 AM', busName: 'SETC / Town' },
  { district: 'Theni', from: 'Theni New Bus Stand', to: 'Uthamapalayam', time24: '14:15', timeDisplay: '02:15 PM', busName: 'Kumily Express' },
  { district: 'Theni', from: 'Theni New Bus Stand', to: 'Uthamapalayam', time24: '18:45', timeDisplay: '06:45 PM', busName: 'Cumbum Rider' },
  { district: 'Theni', from: 'Theni New Bus Stand', to: 'Uthamapalayam', time24: '22:10', timeDisplay: '10:10 PM', busName: 'Night Service' },
  { district: 'Theni', from: 'Theni New Bus Stand', to: 'Andipatti', time24: '10:30', timeDisplay: '10:30 AM', busName: 'Vaigai Express' },
  { district: 'Theni', from: 'Theni New Bus Stand', to: 'Andipatti', time24: '17:00', timeDisplay: '05:00 PM', busName: 'Madurai Point' }
];

function renderBusModule() {
  const container = document.getElementById('tab-bus');
  const isTa = currentLang === 'ta';
  const selectedDistrict = document.getElementById('districtSelect').value || 'Theni';
  localStorage.setItem('selectedDistrict', selectedDistrict);

  const stops = getDistrictStops(selectedDistrict);
  const stopOptions = stops.map(s => `<option value="${s}">${s}</option>`).join('');

  container.innerHTML = `
    <div class="glass-card">
      <div class="form-group">
        <label>${isTa ? 'புறப்படும் இடம் (From)' : 'From (Starting Point)'}</label>
        <select id="fromInput" class="form-control">
          <option value="">${isTa ? '-- புறப்படும் ஊர் தேர்ந்தெடுக்கவும் --' : '-- Select From --'}</option>
          ${stopOptions}
        </select>
      </div>
      <div class="form-group">
        <label>${isTa ? 'செல்லும் இடம் (To)' : 'To (Destination)'}</label>
        <select id="toInput" class="form-control">
          <option value="">${isTa ? '-- செல்லும் ஊர் தேர்ந்தெடுக்கவும் --' : '-- Select To --'}</option>
          ${stopOptions}
        </select>
      </div>
      <button class="btn-primary" onclick="searchBuses()">${isTa ? 'இப்போது உள்ள பஸ் நேரங்களைப் பார்' : 'Show Available Timings'}</button>
    </div>

    <div class="glass-card" id="resultCard" style="display:none;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
        <h3 style="font-size:1rem;">${isTa ? 'அடுத்து உள்ள பேருந்துகள்' : 'Upcoming Bus Timings'}</h3>
        <span id="liveClockBadge" class="badge"></span>
      </div>
      <div id="busList"></div>
    </div>

    <div class="glass-card banner-card">
      <span class="badge">${tamilNaduData[selectedDistrict]?.ta || selectedDistrict} ${isTa ? 'மாவட்டம்' : 'District'}</span>
      <img src="https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=600&q=80" alt="District" />
      <p style="font-size:0.83rem; color:#e9d5ff; line-height:1.5;">
        ${isTa ? 'புறப்படும் இடம் மற்றும் செல்லும் இடத்தைத் தேர்ந்தெடுத்தால், தற்போதைய நேரத்திற்குப் பிறகு உள்ள பேருந்து நேரங்கள் மட்டும் காட்டப்படும்.' : 'Select From and To to view only the upcoming bus timings from the current time.'}
      </p>
    </div>
  `;
}

// தற்போதைய நேரத்தை (நிமிடங்களில்) கணக்கிடும் உதவி ஃபங்ஷன்
function getCurrentMinutes() {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
}

function timeToMinutes(time24) {
  const [h, m] = time24.split(':').map(Number);
  return h * 60 + m;
}

function searchBuses() {
  const isTa = currentLang === 'ta';
  const from = document.getElementById('fromInput').value;
  const to = document.getElementById('toInput').value;
  const selectedDistrict = document.getElementById('districtSelect').value;

  if (!from || !to) {
    alert(isTa ? 'தயவுசெய்து From மற்றும் To இரண்டையும் தேர்ந்தெடுக்கவும்!' : 'Please select both From and To!');
    return;
  }

  if (from === to) {
    alert(isTa ? 'புறப்படும் இடமும் செல்லும் இடமும் ஒன்றாக இருக்கக் கூடாது!' : 'From and To cannot be the same!');
    return;
  }

  // தற்போதைய நேரம் (Current Time)
  const now = new Date();
  const currentMins = getCurrentMinutes();
  const formattedNow = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  document.getElementById('resultCard').style.display = 'block';
  document.getElementById('liveClockBadge').textContent = `🕒 ${formattedNow}`;

  // From & To பொருந்தும் + தற்போதைய நேரத்திற்குப் பிறகு (Upcoming) உள்ள பஸ்கள் மட்டும்
  const upcomingBuses = buses
    .filter(b => 
      b.district === selectedDistrict &&
      b.from === from &&
      b.to === to &&
      timeToMinutes(b.time24) >= currentMins
    )
    .sort((a, b) => timeToMinutes(a.time24) - timeToMinutes(b.time24));

  const busListEl = document.getElementById('busList');
  busListEl.innerHTML = '';

  if (upcomingBuses.length === 0) {
    busListEl.innerHTML = `
      <p style="font-size:0.88rem; color:#f472b6; padding:10px 0;">
        ${isTa 
          ? `இன்று ${formattedNow}-க்குப் பிறகு ${from} → ${to} வழித்தடத்தில் பேருந்துகள் இல்லை.` 
          : `No upcoming buses from ${from} to ${to} after ${formattedNow} today.`}
      </p>`;
    return;
  }

  upcomingBuses.forEach(bus => {
    const diffMins = timeToMinutes(bus.time24) - currentMins;
    const waitText = diffMins === 0 
      ? (isTa ? 'இப்போது புறப்படுகிறது' : 'Departing Now')
      : (isTa ? `இன்னும் ${diffMins} நிமிடத்தில்` : `In ${diffMins} mins`);

    const bookBtn = appSettings.bookingOn
      ? `<button class="action-btn" onclick="alert('Booking: ${bus.from} → ${bus.to} at ${bus.timeDisplay}')">${isTa ? 'முன்பதிவு' : 'Book'}</button>`
      : '';

    busListEl.innerHTML += `
      <div class="list-item">
        <div class="list-info">
          <h4 style="color:#fff; font-size:1.05rem;">🕒 ${bus.timeDisplay} <span style="font-size:0.75rem; color:#38bdf8;">(${waitText})</span></h4>
          <p>${bus.busName} • ${bus.from} → ${bus.to}</p>
        </div>
        ${bookBtn}
      </div>
    `;
  });
    }
  

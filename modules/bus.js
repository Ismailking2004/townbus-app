let buses = JSON.parse(localStorage.getItem('buses')) || [
  { district: 'Theni', route: 'Theni to Andipatti', time: '10:30 AM → 12:15 PM', seats: 'Seat 8 Available' },
  { district: 'Theni', route: 'Theni to Periyakulam', time: '11:00 AM → 11:45 AM', seats: 'Town Bus' },
  { district: 'Madurai', route: 'Madurai to Theni', time: '02:00 PM → 03:45 PM', seats: 'Express' }
];

function renderBusModule() {
  const container = document.getElementById('tab-bus');
  const isTa = currentLang === 'ta';
  const selectedDistrict = document.getElementById('districtSelect').value;

  container.innerHTML = `
    <div class="glass-card">
      <div class="form-group">
        <label>${isTa ? 'புறப்படும் இடம் (From)' : 'From (Starting Point)'}</label>
        <input type="text" id="fromInput" placeholder="${isTa ? 'உதா: Theni / தேனி' : 'e.g. Theni'}" />
      </div>
      <div class="form-group">
        <label>${isTa ? 'செல்லும் இடம் (To)' : 'To (Destination)'}</label>
        <input type="text" id="toInput" placeholder="${isTa ? 'உதா: Andipatti / ஆண்டிபட்டி' : 'e.g. Andipatti'}" />
      </div>
      <button class="btn-primary" onclick="searchBuses()">${isTa ? 'பஸ் தேடு (Search)' : 'Search Buses'}</button>
    </div>

    <div class="glass-card">
      <h3 style="font-size:1rem; margin-bottom:8px;">${isTa ? 'பேருந்து நேரங்கள்' : 'Bus Timing Results'}</h3>
      <div id="busList"></div>
    </div>

    <div class="glass-card banner-card">
      <span class="badge">${selectedDistrict} ${isTa ? 'மாவட்டம்' : 'District'}</span>
      <img src="https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=600&q=80" alt="District" />
      <p style="font-size:0.83rem; color:#e9d5ff; line-height:1.5;">
        ${isTa ? 'உள்ளூர் பேருந்து நேரங்கள் மற்றும் முக்கிய சுற்றுலாத் தலங்களின் தகவல்களை உடனுக்குடன் தெரிந்து கொள்ளுங்கள்.' : 'Get instant local bus timings and district tourist spot updates.'}
      </p>
    </div>
  `;

  displayBusList(buses.filter(b => b.district === selectedDistrict));
}

function displayBusList(list) {
  const busListEl = document.getElementById('busList');
  if (!busListEl) return;
  busListEl.innerHTML = list.length === 0 ? `<p style="font-size:0.85rem; color:#c4b5fd;">No buses found.</p>` : '';

  list.forEach(bus => {
    const bookBtn = appSettings.bookingOn
      ? `<button class="action-btn" onclick="alert('Booking: ${bus.route}')">${currentLang === 'ta' ? 'முன்பதிவு' : 'Book Ticket'}</button>`
      : '';
    busListEl.innerHTML += `
      <div class="list-item">
        <div class="list-info">
          <h4>${bus.route}</h4>
          <p>${bus.time} • ${bus.seats}</p>
        </div>
        ${bookBtn}
      </div>
    `;
  });
}

function searchBuses() {
  const from = document.getElementById('fromInput').value.toLowerCase();
  const to = document.getElementById('toInput').value.toLowerCase();
  const filtered = buses.filter(b => b.route.toLowerCase().includes(from) && b.route.toLowerCase().includes(to));
  displayBusList(filtered);
}

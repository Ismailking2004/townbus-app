const SERVICES_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxFyCK0UQNbCtxhoc65du85VS6fXiKPVehENo2fmrUIJy1X3WYBVOu72ZD60oHHEbyP/exec';

const LOCAL_SERVICES_DATA = [
  {
    id: 'srv_1',
    district: 'Theni',
    category: 'auto',
    name: 'Raja Auto & Call Taxi',
    town: 'Uthamapalayam',
    phone: '9842100001',
    featured: true,
    note: '24/7 Local & Outstation Pickups'
  },
  {
    id: 'srv_2',
    district: 'Theni',
    category: 'courier',
    name: 'Theni Fast Parcel & Courier',
    town: 'Theni',
    phone: '9842100002',
    featured: true,
    note: 'Same Day TN & Kerala Dispatch'
  },
  {
    id: 'srv_3',
    district: 'Madurai',
    category: 'auto',
    name: 'Meenakshi Call Taxi & Auto',
    town: 'Arapalayam',
    phone: '9842100003',
    featured: true,
    note: 'Bus Stand & Railway Station Pickup'
  },
  {
    id: 'srv_4',
    district: 'All',
    category: 'emergency',
    name: '24x7 Ambulance & Emergency Help',
    town: 'All Towns',
    phone: '108',
    featured: false,
    note: 'Free Emergency Medical Transport'
  }
];

let activeServiceCategory = 'all';
let selectedServiceItem = null;
let lastRenderedDistrict = '';

function renderServicesModule() {
  const container = document.getElementById('tab-services') || document.getElementById('servicesContainer') || document.getElementById('services-list');
  if (!container) return;

  const isTa = typeof currentLang !== 'undefined' && currentLang === 'ta';
  
  if (!document.getElementById('servicesModuleWrapper')) {
    container.innerHTML = `
      <div id="servicesModuleWrapper" class="glass-card" style="padding:16px; margin-bottom:14px; border:1px solid rgba(236,72,153,0.4);">
        <div style="font-size:1.05rem; font-weight:800; color:#fff; margin-bottom:4px;">
          🛠️ ${isTa ? 'உள்ளூர் சேவைகள் & முன்பதிவு' : 'Local Services & Booking'}
        </div>
        <div style="font-size:0.76rem; color:#c4b5fd; margin-bottom:12px;">
          ${isTa ? 'ஆட்டோ, டாக்ஸி, கூரியர் & அவசரத் தொடர்புகள்' : 'Auto, Call Taxi, Courier & Emergency Contacts'}
        </div>

        <div style="display:flex; gap:6px; overflow-x:auto; padding-bottom:6px; margin-bottom:12px;">
          <button class="srv-cat-btn" data-cat="all" onclick="setServiceCategory('all')" style="padding:7px 12px; border-radius:20px; border:none; font-size:0.75rem; font-weight:700; cursor:pointer; white-space:nowrap;">${isTa ? 'அனைத்தும்' : 'All'}</button>
          <button class="srv-cat-btn" data-cat="auto" onclick="setServiceCategory('auto')" style="padding:7px 12px; border-radius:20px; border:none; font-size:0.75rem; font-weight:700; cursor:pointer; white-space:nowrap;">🛺 Auto / Cab</button>
          <button class="srv-cat-btn" data-cat="courier" onclick="setServiceCategory('courier')" style="padding:7px 12px; border-radius:20px; border:none; font-size:0.75rem; font-weight:700; cursor:pointer; white-space:nowrap;">📦 Courier</button>
          <button class="srv-cat-btn" data-cat="hotel" onclick="setServiceCategory('hotel')" style="padding:7px 12px; border-radius:20px; border:none; font-size:0.75rem; font-weight:700; cursor:pointer; white-space:nowrap;">🍽️ Hotels</button>
          <button class="srv-cat-btn" data-cat="emergency" onclick="setServiceCategory('emergency')" style="padding:7px 12px; border-radius:20px; border:none; font-size:0.75rem; font-weight:700; cursor:pointer; white-space:nowrap;">🚑 Emergency</button>
        </div>

        <div id="servicesListContainer"></div>

        <div style="margin-top:14px; padding:10px; border-radius:10px; background:rgba(255,255,255,0.04); font-size:0.72rem; color:#94a3b8; line-height:1.4;">
          ℹ️ ${isTa
            ? 'பொறுப்புத் துறப்பு: Townbus & Local உள்ளூர் சேவை வழங்குநர்களை இணைக்கும் பாலம் மட்டுமே; கட்டணம் மற்றும் பயண விவரங்களை நேரடியாகத் தொடர்பு கொண்டு உறுதிப்படுத்தவும்.'
            : 'Disclaimer: Townbus & Local only connects users with local providers. Please confirm fares and details directly.'}
        </div>
      </div>

      <div id="serviceBookingModal" style="display:none; position:fixed; inset:0; background:rgba(5,2,18,0.85); z-index:9999; align-items:center; justify-content:center; padding:16px;">
        <div style="width:100%; max-width:380px; background:#160b2e; border:1px solid rgba(236,72,153,0.5); border-radius:18px; padding:18px; box-shadow:0 12px 35px rgba(0,0,0,0.6);">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
            <div id="bkModalTitle" style="font-size:1rem; font-weight:800; color:#fff;">Book Service</div>
            <button onclick="closeServiceBookingModal()" style="background:rgba(255,255,255,0.12); color:#fff; border:none; width:28px; height:28px; border-radius:50%; cursor:pointer;">✕</button>
          </div>
          <div id="bkModalSub" style="font-size:0.76rem; color:#38bdf8; margin-bottom:12px;"></div>

          <label style="font-size:0.76rem; color:#e9d5ff; display:block; margin-bottom:4px;">${isTa ? 'உங்கள் பெயர் (Customer Name)' : 'Your Name'}</label>
          <input type="text" id="bkCustName" class="form-control" placeholder="${isTa ? 'உங்கள் பெயரை உள்ளிடவும்' : 'Enter your name'}" style="width:100%; padding:10px; border-radius:10px; margin-bottom:10px; font-size:0.88rem;" />

          <label style="font-size:0.76rem; color:#e9d5ff; display:block; margin-bottom:4px;">${isTa ? '10-இலக்க மொபைல் எண் (Mobile Number)' : '10-Digit Mobile Number'}</label>
          <input type="tel" id="bkCustPhone" maxlength="10" class="form-control" placeholder="9876543210" style="width:100%; padding:10px; border-radius:10px; margin-bottom:8px; font-size:0.88rem;" />

          <div style="font-size:0.7rem; color:#94a3b8; margin-bottom:12px;">
            🔒 ${isTa ? 'உங்கள் விவரம் சேவை வழங்குநரைத் தொடர்பு கொள்ள மட்டுமே பயன்படுத்தப்படும்.' : 'Your details are used only to connect with the service provider.'}
          </div>

          <div style="display:flex; gap:8px;">
            <button onclick="submitServiceBooking('Call')" style="flex:1; background:rgba(56,189,248,0.2); color:#38bdf8; border:1px solid #38bdf8; padding:10px; border-radius:10px; font-size:0.82rem; font-weight:700; cursor:pointer;">
              📞 Confirm & Call
            </button>
            <button onclick="submitServiceBooking('WhatsApp')" style="flex:1; background:linear-gradient(135deg,#10b981,#059669); color:#fff; border:none; padding:10px; border-radius:10px; font-size:0.82rem; font-weight:700; cursor:pointer;">
              💬 WhatsApp
            </button>
          </div>
        </div>
      </div>
    `;

    const savedName = localStorage.getItem('tb_cust_name');
    const savedPhone = localStorage.getItem('tb_cust_phone');
    if (savedName) document.getElementById('bkCustName').value = savedName;
    if (savedPhone) document.getElementById('bkCustPhone').value = savedPhone;

    setServiceCategory('all');
  } else {
    filterAndRenderServices();
  }
}

function setServiceCategory(cat) {
  activeServiceCategory = cat;
  document.querySelectorAll('.srv-cat-btn').forEach(btn => {
    const active = btn.dataset.cat === cat;
    btn.style.background = active ? 'var(--infinity-grad)' : 'rgba(255,255,255,0.08)';
    btn.style.color = active ? '#fff' : '#c4b5fd';
  });
  filterAndRenderServices();
}

function filterAndRenderServices() {
  const listEl = document.getElementById('servicesListContainer');
  if (!listEl) return;
  const isTa = typeof currentLang !== 'undefined' && currentLang === 'ta';
  const distSelect = document.getElementById('districtSelect') || document.querySelector('select');
  const selectedDistrict = distSelect ? distSelect.value : 'All';

  const filtered = LOCAL_SERVICES_DATA.filter(item => {
    const distMatch = item.district === 'All' || !selectedDistrict || selectedDistrict === 'All' || selectedDistrict === '' || item.district.toLowerCase().includes(selectedDistrict.toLowerCase()) || selectedDistrict.toLowerCase().includes(item.district.toLowerCase());
    const catMatch = activeServiceCategory === 'all' || item.category === activeServiceCategory;
    return distMatch && catMatch;
  }).sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));

  if (!filtered.length) {
    listEl.innerHTML = `<p style="color:#fbbf24; font-size:0.82rem; text-align:center; padding:16px 0;">📍 ${isTa ? 'இந்தப் பிரிவில் சேவைகள் விரைவில் இணைக்கப்படும்.' : 'Services in this category coming soon.'}</p>`;
    return;
  }

  listEl.innerHTML = filtered.map(item => {
    const starBadge = item.featured
      ? `<span style="background:linear-gradient(135deg,#f59e0b,#ec4899); color:#fff; font-size:0.66rem; font-weight:800; padding:2px 8px; border-radius:12px;">⭐ Featured</span>`
      : '';
    return `
      <div style="padding:13px; margin-bottom:10px; border-radius:14px; background:rgba(255,255,255,0.06); border:1px solid ${item.featured ? 'rgba(245,158,11,0.5)' : 'rgba(56,189,248,0.25)'};">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:4px;">
          <div style="font-size:0.94rem; font-weight:700; color:#fff;">${item.name}</div>
          ${starBadge}
        </div>
        <div style="font-size:0.75rem; color:#38bdf8; margin-bottom:4px;">📍 ${item.town} (${item.district})</div>
        <div style="font-size:0.74rem; color:#cbd5e1; margin-bottom:10px;">${item.note}</div>
        <button onclick="openServiceBookingModal('${item.id}')" style="width:100%; background:var(--infinity-grad); color:#fff; border:none; padding:9px; border-radius:10px; font-size:0.8rem; font-weight:700; cursor:pointer;">
          📞 ${isTa ? 'இப்போது புக் செய் / தொடர்பு கொள்' : 'Book / Connect Now'}
        </button>
      </div>
    `;
  }).join('');
}

function openServiceBookingModal(serviceId) {
  const item = LOCAL_SERVICES_DATA.find(s => s.id === serviceId);
  if (!item) return;
  selectedServiceItem = item;
  document.getElementById('bkModalTitle').innerText = item.name;
  document.getElementById('bkModalSub').innerText = `📍 ${item.town} • ${item.category.toUpperCase()}`;
  document.getElementById('serviceBookingModal').style.display = 'flex';
}

function closeServiceBookingModal() {
  document.getElementById('serviceBookingModal').style.display = 'none';
}

function submitServiceBooking(actionType) {
  if (!selectedServiceItem) return;
  const isTa = typeof currentLang !== 'undefined' && currentLang === 'ta';
  const custName = document.getElementById('bkCustName').value.trim();
  const custPhone = document.getElementById('bkCustPhone').value.trim();

  if (custName.length < 2) {
    return alert(isTa ? 'உங்கள் பெயரைச் சரியாக உள்ளிடவும்!' : 'Please enter your valid name!');
  }
  if (!/^[6-9]\d{9}$/.test(custPhone) || /^(\d)\1{9}$/.test(custPhone)) {
    return alert(isTa ? 'சரியான 10-இலக்க இந்திய மொபைல் எண்ணை உள்ளிடவும்!' : 'Please enter a valid 10-digit mobile number!');
  }

  const lastTime = parseInt(localStorage.getItem('tb_last_bk_time') || '0', 10);
  const lastProv = localStorage.getItem('tb_last_bk_prov') || '';
  if (lastProv === selectedServiceItem.id && Date.now() - lastTime < 120000) {
    return alert(isTa ? 'நீங்கள் ஏற்கனவே இந்தச் சேவையைப் புக் செய்துள்ளீர்கள். 2 நிமிடம் கழித்து முயற்சிக்கவும்.' : 'Already booked recently. Please wait 2 minutes.');
  }

  localStorage.setItem('tb_cust_name', custName);
  localStorage.setItem('tb_cust_phone', custPhone);
  localStorage.setItem('tb_last_bk_time', Date.now().toString());
  localStorage.setItem('tb_last_bk_prov', selectedServiceItem.id);

  if (SERVICES_SCRIPT_URL && SERVICES_SCRIPT_URL.startsWith('https://')) {
    fetch(SERVICES_SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        district: selectedServiceItem.district,
        category: selectedServiceItem.category,
        customerName: custName,
        customerPhone: custPhone,
        providerName: selectedServiceItem.name,
        providerPhone: selectedServiceItem.phone,
        actionType: actionType
      })
    }).catch(() => {});
  }

  closeServiceBookingModal();

  if (actionType === 'Call') {
    window.location.href = `tel:${selectedServiceItem.phone}`;
  } else {
    const cleanProvPhone = selectedServiceItem.phone.length === 10 ? '91' + selectedServiceItem.phone : selectedServiceItem.phone;
    const msg = `வணக்கம் ${selectedServiceItem.name}! 🙏\n*Townbus & Local* செயலி வழியாக புதிய புக்கிங் வந்துள்ளது:\n\n• *வாடிக்கையாளர் பெயர்:* ${custName}\n• *தொடர்பு எண்:* ${custPhone}\n• *சேவை / ஊர்:* ${selectedServiceItem.category.toUpperCase()} (${selectedServiceItem.town})\n\nநன்றி! — *Townbus & Local*`;
    window.open(`https://wa.me/${cleanProvPhone}?text=${encodeURIComponent(msg)}`, '_blank');
  }
}

setInterval(() => {
  if (!document.getElementById('servicesModuleWrapper')) {
    renderServicesModule();
  } else {
    const distSelect = document.getElementById('districtSelect') || document.querySelector('select');
    const curDist = distSelect ? distSelect.value : '';
    if (curDist !== lastRenderedDistrict) {
      lastRenderedDistrict = curDist;
      filterAndRenderServices();
    }
  }
}, 400);
            

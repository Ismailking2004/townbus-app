const DISTRICT_BANNERS = {
  Theni: { img: "https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=700&q=80", spot: "சுருளி அருவி & மேகமலை", desc: "தேனி மாவட்டத்தின் இயற்கை எழில் கொஞ்சும் அருவிகள், மேகமலை மற்றும் வைகை அணை." },
  Madurai: { img: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=700&q=80", spot: "மீனாட்சி அம்மன் கோவில்", desc: "தூங்கா நகரம் மதுரையின் வரலாற்றுச் சிறப்புமிக்க ஆலயங்கள் மற்றும் போக்குவரத்து மையம்." },
  Dindigul: { img: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=700&q=80", spot: "கொடைக்கானல் மலை", desc: "மலைகளின் இளவரசி கொடைக்கானல் மற்றும் திண்டுக்கல் மலைக்கோட்டை." },
  Coimbatore: { img: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=700&q=80", spot: "மருதமலை & ஈஷா", desc: "தென்னிந்தியாவின் மான்செஸ்டர் கோயம்புத்தூர் மற்றும் மேற்குத் தொடர்ச்சி மலைகள்." },
  Chennai: { img: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=700&q=80", spot: "மெரினா கடற்கரை", desc: "தமிழ்நாட்டின் தலைநகரம் சென்னை, மெரினா கடற்கரை மற்றும் முக்கிய பேருந்து முனையங்கள்." },
  Kanyakumari: { img: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=700&q=80", spot: "திருவள்ளுவர் சிலை & கடல்", desc: "முக்கடல் சங்கமிக்கும் கன்னியாகுமரி மற்றும் விவேகானந்தர் பாறை." },
  Tirunelveli: { img: "https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=700&q=80", spot: "குற்றாலம் & பாபநாசம்", desc: "பொருநை நதிக்கரை திருநெல்வேலி மற்றும் அருவிகளின் நகரம்." },
  Tenkasi: { img: "https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=700&q=80", spot: "குற்றால அருவிகள்", desc: "தென்காசி காசி விஸ்வநாதர் ஆலயம் மற்றும் குற்றாலம் சாரல்." },
  Nilgiris: { img: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=700&q=80", spot: "ஊட்டி மலைத்தொடர்", desc: "மலைகளின் அரசி ஊட்டி, தேயிலைத் தோட்டங்கள் மற்றும் மலை ரயில்." },
  Salem: { img: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=700&q=80", spot: "ஏற்காடு & மேட்டூர் அணை", desc: "ஏழைகளின் ஊட்டி ஏற்காடு மற்றும் சேலம் மாம்பழ நகரம்." },
  Thanjavur: { img: "https://images.unsplash.com/photo-1621996659490-3275b4d0d951?auto=format&fit=crop&w=700&q=80", spot: "தஞ்சை பெரிய கோவில்", desc: "சோழர் காலத்து பிரகதீஸ்வரர் ஆலயம் மற்றும் காவிரி டெல்டா." },
  Trichy: { img: "https://images.unsplash.com/photo-1621996659490-3275b4d0d951?auto=format&fit=crop&w=700&q=80", spot: "மலைக்கோட்டை & ஸ்ரீரங்கம்", desc: "தமிழ்நாட்டின் மையப் பகுதி திருச்சி மற்றும் காவிரி பாலம்." }
};

const DEFAULT_BANNER = {
  img: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=700&q=80",
  spot: "தமிழ்நாடு பேருந்து சேவை",
  desc: "உங்கள் மாவட்டத்தின் உள்ளூர் மற்றும் வெளியூர் பேருந்து நேரங்களை எளிதாக அறிந்து கொள்ளுங்கள்."
};

function updateDistrictAndCustomBoxes() {
  const tabBus = document.getElementById('tab-bus');
  if (!tabBus || (typeof resultsActive !== 'undefined' && resultsActive)) return;

  const bannerCard = tabBus.querySelector('.banner-card');
  if (!bannerCard) return;

  const selectedDistrict = document.getElementById('districtSelect')?.value || localStorage.getItem('selectedDistrict') || 'Theni';
  const isTa = typeof currentLang !== 'undefined' && currentLang === 'ta';
  const distObj = (typeof tamilNaduData !== 'undefined' && tamilNaduData[selectedDistrict]) ? tamilNaduData[selectedDistrict] : null;
  const distName = distObj ? (isTa ? `${distObj.ta} மாவட்டம்` : `${selectedDistrict} District`) : selectedDistrict;

  const info = DISTRICT_BANNERS[selectedDistrict] || DEFAULT_BANNER;
  const currentKey = selectedDistrict + '_' + (isTa ? 'ta' : 'en');

  // 1. மாவட்டப் புகைப்படம் & விளக்கத்தை அப்டேட் செய்தல்
  if (bannerCard.dataset.renderedKey !== currentKey) {
    bannerCard.dataset.renderedKey = currentKey;
    bannerCard.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
        <span class="badge" style="margin:0;">📍 ${distName}</span>
        <span style="font-size:0.72rem; color:#38bdf8; font-weight:600;">⚡ ${info.spot}</span>
      </div>
      <img src="${info.img}" alt="${selectedDistrict}" style="width:100%; height:145px; object-fit:cover; border-radius:12px; margin-bottom:8px;" />
      <p style="font-size:0.8rem; color:#e9d5ff; line-height:1.45; margin:0;">${info.desc}</p>
    `;
  }

  // 2. கீழே எனக்கான குறிப்பு / போட்டோ பெட்டி (Read-only + தனி அப்டேட் பக்கம் பட்டன்)
  let customBox = document.getElementById('customPersonalNoteBox');
  if (!customBox) {
    customBox = document.createElement('div');
    customBox.id = 'customPersonalNoteBox';
    customBox.className = 'glass-card';
    customBox.style.cssText = 'padding:14px 16px; margin-top:14px; border:1px solid rgba(56,189,248,0.35);';
    bannerCard.insertAdjacentElement('afterend', customBox);
  }

  const savedNote = localStorage.getItem('customHomeNoteText') || '';
  const savedPhoto = localStorage.getItem('customHomeNotePhoto') || '';
  const noteStateHash = savedNote + '||' + (savedPhoto ? savedPhoto.length : 0) + '||' + (isTa ? 'ta' : 'en');

  if (customBox.dataset.stateHash !== noteStateHash) {
    customBox.dataset.stateHash = noteStateHash;
    const photoHTML = savedPhoto
      ? `<img src="${savedPhoto}" alt="Notice" style="width:100%; max-height:190px; object-fit:cover; border-radius:10px; margin-bottom:8px; border:1px solid rgba(255,255,255,0.15);" />`
      : '';
    const textHTML = savedNote
      ? `<p style="font-size:0.84rem; color:#fff; line-height:1.5; white-space:pre-line; margin:0;">${savedNote}</p>`
      : `<p style="font-size:0.78rem; color:#94a3b8; margin:0;">${isTa ? 'இங்கே உங்கள் முக்கிய குறிப்புகள் அல்லது போட்டோவை அப்டேட் செய்து கொள்ளலாம்.' : 'Tap Update to add your custom note or photo here.'}</p>`;

    customBox.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
        <span style="font-size:0.86rem; font-weight:700; color:#38bdf8;">📌 ${isTa ? 'முக்கிய குறிப்பு / அறிவிப்பு' : 'Notice & Photo'}</span>
        <button onclick="openCustomNoteUpdatePage()" style="background:rgba(236,72,153,0.2); color:#f472b6; border:1px solid rgba(236,72,153,0.5); padding:4px 10px; border-radius:8px; font-size:0.74rem; font-weight:700; cursor:pointer;">
          ⚙️ ${isTa ? 'அப்டேட்' : 'Update'}
        </button>
      </div>
      ${photoHTML}
      ${textHTML}
    `;
  }
}

// =========================================================
// ⚙️ தனி அப்டேட் பக்கம் (பழைய Admin Page-ஐத் தொடாமல் தனியாக இயங்கும்)
// =========================================================
function openCustomNoteUpdatePage() {
  const isTa = typeof currentLang !== 'undefined' && currentLang === 'ta';
  const pin = prompt(isTa ? 'அப்டேட் பக்கத்தைத் திறக்க PIN (1234) உள்ளிடவும்:' : 'Enter PIN (1234) to open Update Page:');
  if (pin !== '1234') {
    if (pin !== null) alert(isTa ? '❌ தவறான PIN!' : '❌ Wrong PIN!');
    return;
  }

  let modal = document.getElementById('customNoteUpdateModal');
  if (modal) modal.remove();

  const currentText = localStorage.getItem('customHomeNoteText') || '';
  const currentImg = localStorage.getItem('customHomeNotePhoto') || '';

  modal = document.createElement('div');
  modal.id = 'customNoteUpdateModal';
  modal.style.cssText = 'position:fixed; inset:0; z-index:9999; background:rgba(10,5,26,0.95); backdrop-filter:blur(12px); overflow-y:auto; padding:20px 16px;';

  modal.innerHTML = `
    <div style="max-width:460px; margin:0 auto; background:#160c33; border:1px solid rgba(236,72,153,0.45); border-radius:18px; padding:18px;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
        <h3 style="margin:0; font-size:1rem; color:#fff;">⚙️ ${isTa ? 'குறிப்பு & போட்டோ அப்டேட் பக்கம்' : 'Update Note & Photo'}</h3>
        <button onclick="document.getElementById('customNoteUpdateModal').remove()" style="background:#ef4444; color:#fff; border:none; border-radius:8px; padding:5px 10px; font-weight:700; cursor:pointer;">✕</button>
      </div>

      <label style="display:block; font-size:0.82rem; color:#e9d5ff; margin-bottom:6px;">
        ✏️ ${isTa ? 'உங்கள் குறிப்பு / அறிவிப்பு வாசகம்:' : 'Your Note / Message:'}
      </label>
      <textarea id="customNoteInputArea" rows="4" class="form-control" placeholder="${isTa ? 'இங்கே எழுதவும்...' : 'Type your note here...'}" style="width:100%; border-radius:12px; padding:10px; font-size:0.9rem; margin-bottom:14px;">${currentText}</textarea>

      <label style="display:block; font-size:0.82rem; color:#e9d5ff; margin-bottom:6px;">
        🖼️ ${isTa ? 'போட்டோ சேர்க்க / மாற்ற (விருப்பப்பட்டால்):' : 'Upload / Change Photo (Optional):'}
      </label>
      <input type="file" id="customNotePhotoInput" accept="image/*" onchange="previewCustomNotePhoto(this)" style="width:100%; color:#fff; font-size:0.82rem; margin-bottom:10px;" />

      <div id="customNotePreviewWrap" style="margin-bottom:14px;">
        ${currentImg ? `<img src="${currentImg}" style="width:100%; max-height:170px; object-fit:cover; border-radius:10px; border:1px solid #38bdf8;" />` : ''}
      </div>

      <div style="display:flex; gap:8px;">
        <button onclick="saveCustomNoteAndPhoto()" style="flex:2; background:var(--infinity-grad); color:#fff; border:none; padding:12px; border-radius:12px; font-size:0.92rem; font-weight:700; cursor:pointer;">
          ✅ ${isTa ? 'சேமி (Save)' : 'Save'}
        </button>
        <button onclick="clearCustomNoteAndPhoto()" style="flex:1; background:rgba(239,68,68,0.2); color:#fca5a5; border:1px solid #ef4444; padding:12px; border-radius:12px; font-size:0.82rem; font-weight:700; cursor:pointer;">
          🗑️ ${isTa ? 'நீக்கு' : 'Clear'}
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
}

let tempUploadedPhotoBase64 = null;

function previewCustomNotePhoto(input) {
  const file = input.files && input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(e) {
    const img = new Image();
    img.onload = function() {
      // போன் மெமரியில் எளிதாகச் சேமிக்க படத்தைச் சிறிய அளவாக சுருக்குதல்
      const canvas = document.createElement('canvas');
      const maxW = 650;
      const scale = img.width > maxW ? (maxW / img.width) : 1;
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      tempUploadedPhotoBase64 = canvas.toDataURL('image/jpeg', 0.78);
      document.getElementById('customNotePreviewWrap').innerHTML =
        `<img src="${tempUploadedPhotoBase64}" style="width:100%; max-height:170px; object-fit:cover; border-radius:10px; border:1px solid #38bdf8;" />`;
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function saveCustomNoteAndPhoto() {
  const txt = document.getElementById('customNoteInputArea').value.trim();
  localStorage.setItem('customHomeNoteText', txt);
  if (tempUploadedPhotoBase64) {
    localStorage.setItem('customHomeNotePhoto', tempUploadedPhotoBase64);
    tempUploadedPhotoBase64 = null;
  }
  document.getElementById('customNoteUpdateModal').remove();
  updateDistrictAndCustomBoxes();
}

function clearCustomNoteAndPhoto() {
  localStorage.removeItem('customHomeNoteText');
  localStorage.removeItem('customHomeNotePhoto');
  tempUploadedPhotoBase64 = null;
  document.getElementById('customNoteUpdateModal').remove();
  updateDistrictAndCustomBoxes();
}

setInterval(updateDistrictAndCustomBoxes, 450);

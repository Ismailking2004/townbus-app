const DEFAULT_DISTRICT_BANNERS = {
  Theni: { img: "https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=700&q=80", spot: "சுருளி அருவி & மேகமலை", desc: "தேனி மாவட்டத்தின் இயற்கை எழில் கொஞ்சும் அருவிகள், மேகமலை மற்றும் வைகை அணை." },
  Madurai: { img: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=700&q=80", spot: "மீனாட்சி அம்மன் கோவில்", desc: "தூங்கா நகரம் மதுரையின் வரலாற்றுச் சிறப்புமிக்க ஆலயங்கள் மற்றும் போக்குவரத்து மையம்." },
  Dindigul: { img: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=700&q=80", spot: "கொடைக்கானல் மலை", desc: "மலைகளின் இளவரசி கொடைக்கானல் மற்றும் திண்டுக்கல் மலைக்கோட்டை." },
  Coimbatore: { img: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=700&q=80", spot: "மருதமலை & ஈஷா", desc: "தென்னிந்தியாவின் மான்செஸ்டர் கோயம்புத்தூர் மற்றும் மேற்குத் தொடர்ச்சி மலைகள்." },
  Tiruppur: { img: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=700&q=80", spot: "அமராவதி அணை & திருமூர்த்தி மலை", desc: "பின்னலாடை நகரம் திருப்பூர், திருமூர்த்தி அருவி மற்றும் அமராவதி அணை." },
  Chennai: { img: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=700&q=80", spot: "மெரினா கடற்கரை", desc: "தமிழ்நாட்டின் தலைநகரம் சென்னை, மெரினா கடற்கரை மற்றும் முக்கிய பேருந்து முனையங்கள்." },
  Kanyakumari: { img: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=700&q=80", spot: "திருவள்ளுவர் சிலை & கடல்", desc: "முக்கடல் சங்கமிக்கும் கன்னியாகுமரி மற்றும் விவேகானந்தர் பாறை." },
  Tirunelveli: { img: "https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=700&q=80", spot: "குற்றாலம் & பாபநாசம்", desc: "பொருநை நதிக்கரை திருநெல்வேலி மற்றும் அருவிகளின் நகரம்." },
  Tenkasi: { img: "https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=700&q=80", spot: "குற்றால அருவிகள்", desc: "தென்காசி காசி விஸ்வநாதர் ஆலயம் மற்றும் குற்றாலம் சாரல்." },
  Nilgiris: { img: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=700&q=80", spot: "ஊட்டி மலைத்தொடர்", desc: "மலைகளின் அரசி ஊட்டி, தேயிலைத் தோட்டங்கள் மற்றும் மலை ரயில்." },
  Salem: { img: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=700&q=80", spot: "ஏற்காடு & மேட்டூர் அணை", desc: "ஏழைகளின் ஊட்டி ஏற்காடு மற்றும் சேலம் மாம்பழ நகரம்." },
  Thanjavur: { img: "https://images.unsplash.com/photo-1621996659490-3275b4d0d951?auto=format&fit=crop&w=700&q=80", spot: "தஞ்சை பெரிய கோவில்", desc: "சோழர் காலத்து பிரகதீஸ்வரர் ஆலயம் மற்றும் காவிரி டெல்டா." },
  Trichy: { img: "https://images.unsplash.com/photo-1621996659490-3275b4d0d951?auto=format&fit=crop&w=700&q=80", spot: "மலைக்கோட்டை & ஸ்ரீரங்கம்", desc: "தமிழ்நாட்டின் மையப் பகுதி திருச்சி மற்றும் காவிரி பாலம்." }
};

const FALLBACK_BANNER = {
  img: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=700&q=80",
  spot: "தமிழ்நாடு பேருந்து சேவை",
  desc: "உங்கள் மாவட்டத்தின் உள்ளூர் மற்றும் வெளியூர் பேருந்து நேரங்களை எளிதாக அறிந்து கொள்ளுங்கள்."
};

function getDistrictBannerData(distKey) {
  const customMap = JSON.parse(localStorage.getItem('customDistrictBanners') || '{}');
  if (customMap[distKey]) return customMap[distKey];
  return DEFAULT_DISTRICT_BANNERS[distKey] || FALLBACK_BANNER;
}

// =========================================================
// 1. முகப்புப் பக்கம் (Bus Tab): Read-Only View (எடிட் பட்டன் இல்லாமல்)
// =========================================================
function renderHomeDistrictAndNoticeBoxes() {
  const tabBus = document.getElementById('tab-bus');
  if (!tabBus || (typeof resultsActive !== 'undefined' && resultsActive)) return;

  const bannerCard = tabBus.querySelector('.banner-card');
  if (!bannerCard) return;

  const selectedDistrict = document.getElementById('districtSelect')?.value || localStorage.getItem('selectedDistrict') || 'Theni';
  const isTa = typeof currentLang !== 'undefined' && currentLang === 'ta';
  const distObj = (typeof tamilNaduData !== 'undefined' && tamilNaduData[selectedDistrict]) ? tamilNaduData[selectedDistrict] : null;
  const distName = distObj ? (isTa ? `${distObj.ta} மாவட்டம்` : `${selectedDistrict} District`) : selectedDistrict;

  const info = getDistrictBannerData(selectedDistrict);
  const bannerHash = selectedDistrict + '_' + (isTa ? 'ta' : 'en') + '_' + info.spot + '_' + info.desc + '_' + (info.img ? info.img.length : 0);

  if (bannerCard.dataset.renderedKey !== bannerHash) {
    bannerCard.dataset.renderedKey = bannerHash;
    bannerCard.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:10px;">
        <span class="badge" style="margin:0; white-space:nowrap;">📍 ${distName}</span>
        <span style="font-size:0.74rem; color:#38bdf8; font-weight:600; text-align:right;">⚡ ${info.spot}</span>
      </div>
      <img src="${info.img}" alt="${selectedDistrict}" style="width:100%; height:150px; object-fit:cover; border-radius:12px; margin-bottom:10px;" />
      <p style="font-size:0.82rem; color:#e9d5ff; line-height:1.5; margin:0;">${info.desc}</p>
    `;
  }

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
  const noteHash = savedNote + '||' + (savedPhoto ? savedPhoto.length : 0) + '||' + (isTa ? 'ta' : 'en');

  if (customBox.dataset.stateHash !== noteHash) {
    customBox.dataset.stateHash = noteHash;
    const photoHTML = savedPhoto
      ? `<img src="${savedPhoto}" alt="Notice" style="width:100%; max-height:190px; object-fit:cover; border-radius:10px; margin-bottom:8px; border:1px solid rgba(255,255,255,0.15);" />`
      : '';
    const textHTML = savedNote
      ? `<p style="font-size:0.84rem; color:#fff; line-height:1.5; white-space:pre-line; margin:0;">${savedNote}</p>`
      : `<p style="font-size:0.78rem; color:#94a3b8; margin:0;">${isTa ? 'தற்போது புதிய அறிவிப்புகள் எதுவும் இல்லை.' : 'No new notices at the moment.'}</p>`;

    customBox.innerHTML = `
      <div style="font-size:0.86rem; font-weight:700; color:#38bdf8; margin-bottom:8px;">
        📌 ${isTa ? 'முக்கிய குறிப்பு / அறிவிப்பு' : 'Notice & Updates'}
      </div>
      ${photoHTML}
      ${textHTML}
    `;
  }
}

// =========================================================
// 2. அட்மின் பேனல் (More -> Admin Panel): இரண்டு பெட்டிகளையும் எடிட் செய்யும் வசதி
// =========================================================
let tempDistPhotoBase64 = null;
let tempNoticePhotoBase64 = null;

function injectAdminMediaEditors() {
  const adminContainer = document.getElementById('tab-more');
  if (!adminContainer) return;

  // அட்மின் பேனல் திறந்திருக்கிறதா (PIN போட்டு உள்ளே வந்த பிறகு) என்பதைச் சரிபார்த்தல்
  const hasAdminInputs = adminContainer.querySelector('input, select, button');
  const isLoginScreen = adminContainer.innerText.includes('Admin Login') || adminContainer.innerText.includes('PIN');
  if (!hasAdminInputs || isLoginScreen) return;
  if (document.getElementById('adminHomeMediaEditorWrap')) return;

  const isTa = typeof currentLang !== 'undefined' && currentLang === 'ta';
  const currentDist = document.getElementById('districtSelect')?.value || 'Theni';
  const distKeys = (typeof tamilNaduData !== 'undefined') ? Object.keys(tamilNaduData) : Object.keys(DEFAULT_DISTRICT_BANNERS);
  const distOptions = distKeys.map(k => `<option value="${k}" ${k === currentDist ? 'selected' : ''}>${k}</option>`).join('');

  const curBanner = getDistrictBannerData(currentDist);
  const curNoticeText = localStorage.getItem('customHomeNoteText') || '';
  const curNoticePhoto = localStorage.getItem('customHomeNotePhoto') || '';

  const editorWrap = document.createElement('div');
  editorWrap.id = 'adminHomeMediaEditorWrap';
  editorWrap.style.marginTop = '16px';

  editorWrap.innerHTML = `
    <!-- Editor 1: மாவட்டப் புகைப்படம் & தகவல் மாற்றம் -->
    <div class="glass-card" style="padding:16px; margin-bottom:14px; border:1px solid rgba(236,72,153,0.45);">
      <h4 style="margin:0 0 10px 0; font-size:0.95rem; color:#fff;">🖼️ 1. ${isTa ? 'மாவட்டப் படம் & தகவல் மாற்றம்' : 'Edit District Photo & Info'}</h4>
      
      <select id="adminEditDistSelect" onchange="loadAdminDistrictFields(this.value)" class="form-control" style="padding:10px; border-radius:10px; margin-bottom:10px;">
        ${distOptions}
      </select>

      <div style="display:flex; gap:10px; align-items:center; margin-bottom:10px;">
        <img id="adminDistImgPreview" src="${curBanner.img}" style="width:78px; height:78px; object-fit:cover; border-radius:10px; border:1px solid #38bdf8;" />
        <div style="flex:1;">
          <input type="text" id="adminDistSpotInput" value="${curBanner.spot}" class="form-control" placeholder="சிறப்பு இடம் (Spot Title)" style="padding:8px 10px; font-size:0.84rem; border-radius:8px; margin-bottom:6px;" />
          <textarea id="adminDistDescInput" rows="2" class="form-control" placeholder="மாவட்ட விளக்கம்..." style="padding:8px 10px; font-size:0.8rem; border-radius:8px;">${curBanner.desc}</textarea>
        </div>
      </div>

      <label style="display:block; text-align:center; padding:9px; border-radius:10px; background:rgba(255,255,255,0.08); border:1px dashed #c4b5fd; color:#e9d5ff; font-size:0.8rem; cursor:pointer; margin-bottom:10px;">
        📤 ${isTa ? 'புதிய மாவட்டப் போட்டோ தேர்ந்தெடுக்கவும்' : 'Upload New District Photo'}
        <input type="file" accept="image/*" onchange="handleAdminImageUpload(this, 'dist')" style="display:none;" />
      </label>

      <div style="display:flex; gap:8px;">
        <button onclick="saveAdminDistrictBanner()" style="flex:2; background:var(--infinity-grad); color:#fff; border:none; padding:10px; border-radius:10px; font-size:0.85rem; font-weight:700; cursor:pointer;">
          ✅ ${isTa ? 'மாவட்ட தகவல் சேமி' : 'Save District Info'}
        </button>
        <button onclick="resetAdminDistrictBanner()" style="flex:1; background:rgba(239,68,68,0.2); color:#fca5a5; border:1px solid #ef4444; padding:10px; border-radius:10px; font-size:0.78rem; font-weight:700; cursor:pointer;">
          ↺ Reset
        </button>
      </div>
    </div>

    <!-- Editor 2: முகப்புப் பக்க குறிப்பு & போட்டோ மாற்றம் -->
    <div class="glass-card" style="padding:16px; margin-bottom:14px; border:1px solid rgba(56,189,248,0.45);">
      <h4 style="margin:0 0 10px 0; font-size:0.95rem; color:#fff;">📌 2. ${isTa ? 'முகப்புக் குறிப்பு & போட்டோ மாற்றம்' : 'Edit Home Notice & Photo'}</h4>
      
      <textarea id="adminNoticeTextInput" rows="3" class="form-control" placeholder="${isTa ? 'முகப்புப் பக்கத்தில் காட்ட வேண்டிய குறிப்பை எழுதவும்...' : 'Type custom notice message...'}" style="padding:10px; font-size:0.85rem; border-radius:10px; margin-bottom:10px;">${curNoticeText}</textarea>

      <div id="adminNoticeImgPreviewBox" style="margin-bottom:10px;">
        ${curNoticePhoto ? `<img src="${curNoticePhoto}" style="width:100%; max-height:140px; object-fit:cover; border-radius:10px; border:1px solid #38bdf8;" />` : ''}
      </div>

      <label style="display:block; text-align:center; padding:9px; border-radius:10px; background:rgba(255,255,255,0.08); border:1px dashed #38bdf8; color:#93c5fd; font-size:0.8rem; cursor:pointer; margin-bottom:10px;">
        📤 ${isTa ? 'அறிவிப்பு போட்டோ Upload செய்யவும்' : 'Upload Notice Photo'}
        <input type="file" accept="image/*" onchange="handleAdminImageUpload(this, 'notice')" style="display:none;" />
      </label>

      <div style="display:flex; gap:8px;">
        <button onclick="saveAdminHomeNotice()" style="flex:2; background:linear-gradient(135deg, #0ea5e9, #2563eb); color:#fff; border:none; padding:10px; border-radius:10px; font-size:0.85rem; font-weight:700; cursor:pointer;">
          ✅ ${isTa ? 'அறிவிப்பு சேமி' : 'Save Notice'}
        </button>
        <button onclick="clearAdminHomeNotice()" style="flex:1; background:rgba(239,68,68,0.2); color:#fca5a5; border:1px solid #ef4444; padding:10px; border-radius:10px; font-size:0.78rem; font-weight:700; cursor:pointer;">
          🗑️ Clear
        </button>
      </div>
    </div>
  `;

  adminContainer.appendChild(editorWrap);
}

function loadAdminDistrictFields(distKey) {
  tempDistPhotoBase64 = null;
  const info = getDistrictBannerData(distKey);
  document.getElementById('adminDistImgPreview').src = info.img;
  document.getElementById('adminDistSpotInput').value = info.spot;
  document.getElementById('adminDistDescInput').value = info.desc;
}

function handleAdminImageUpload(input, targetType) {
  const file = input.files && input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(e) {
    const img = new Image();
    img.onload = function() {
      const canvas = document.createElement('canvas');
      const maxW = 650;
      const scale = img.width > maxW ? (maxW / img.width) : 1;
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      const compressed = canvas.toDataURL('image/jpeg', 0.78);

      if (targetType === 'dist') {
        tempDistPhotoBase64 = compressed;
        document.getElementById('adminDistImgPreview').src = compressed;
      } else {
        tempNoticePhotoBase64 = compressed;
        document.getElementById('adminNoticeImgPreviewBox').innerHTML =
          `<img src="${compressed}" style="width:100%; max-height:140px; object-fit:cover; border-radius:10px; border:1px solid #38bdf8;" />`;
      }
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function saveAdminDistrictBanner() {
  const distKey = document.getElementById('adminEditDistSelect').value;
  const spot = document.getElementById('adminDistSpotInput').value.trim();
  const desc = document.getElementById('adminDistDescInput').value.trim();
  const oldInfo = getDistrictBannerData(distKey);

  const customMap = JSON.parse(localStorage.getItem('customDistrictBanners') || '{}');
  customMap[distKey] = {
    img: tempDistPhotoBase64 || oldInfo.img,
    spot: spot || oldInfo.spot,
    desc: desc || oldInfo.desc
  };
  localStorage.setItem('customDistrictBanners', JSON.stringify(customMap));
  tempDistPhotoBase64 = null;
  renderHomeDistrictAndNoticeBoxes();
  alert('✅ மாவட்டப் படம் & தகவல் சேமிக்கப்பட்டது!');
}

function resetAdminDistrictBanner() {
  const distKey = document.getElementById('adminEditDistSelect').value;
  const customMap = JSON.parse(localStorage.getItem('customDistrictBanners') || '{}');
  delete customMap[distKey];
  localStorage.setItem('customDistrictBanners', JSON.stringify(customMap));
  loadAdminDistrictFields(distKey);
  renderHomeDistrictAndNoticeBoxes();
  alert('↺ இயல்புநிலை (Default) படத்திற்கு மாற்றப்பட்டது!');
}

function saveAdminHomeNotice() {
  const txt = document.getElementById('adminNoticeTextInput').value.trim();
  localStorage.setItem('customHomeNoteText', txt);
  if (tempNoticePhotoBase64) {
    localStorage.setItem('customHomeNotePhoto', tempNoticePhotoBase64);
    tempNoticePhotoBase64 = null;
  }
  renderHomeDistrictAndNoticeBoxes();
  alert('✅ முகப்புக் குறிப்பு & போட்டோ சேமிக்கப்பட்டது!');
}

function clearAdminHomeNotice() {
  localStorage.removeItem('customHomeNoteText');
  localStorage.removeItem('customHomeNotePhoto');
  tempNoticePhotoBase64 = null;
  document.getElementById('adminNoticeTextInput').value = '';
  document.getElementById('adminNoticeImgPreviewBox').innerHTML = '';
  renderHomeDistrictAndNoticeBoxes();
  alert('🗑️ முகப்புக் குறிப்பு நீக்கப்பட்டது!');
}

setInterval(() => {
  renderHomeDistrictAndNoticeBoxes();
  injectAdminMediaEditors();
}, 500);

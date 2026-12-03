let currentLang = localStorage.getItem('appLang') || 'ta';
let deferredPrompt = null;

let appSettings = JSON.parse(localStorage.getItem('appSettings')) || {
  shoppingOn: false
};

// கீழே உள்ள 5 டேப்களை (Bus, Shop, Info, Services, More) மாற்றும் ஃபங்ஷன்
function switchTab(tabName, el) {
  document.querySelectorAll('.tab-section').forEach(sec => sec.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));

  const target = document.getElementById('tab-' + tabName);
  if (target) target.classList.add('active');
  if (el) el.classList.add('active');

  if (tabName === 'more' && typeof renderAdminModule === 'function') {
    renderAdminModule();
  }
}

function applyGlobalSettings() {
  localStorage.setItem('appLang', currentLang);
  const shopTab = document.getElementById('navShop');
  if (shopTab) {
    if (appSettings.shoppingOn) {
      shopTab.classList.remove('hidden-slot');
    } else {
      shopTab.classList.add('hidden-slot');
    }
  }
  if (typeof renderBusModule === 'function') renderBusModule();
  if (typeof renderShopModule === 'function') renderShopModule();
  if (typeof renderInfoModule === 'function') renderInfoModule();
  if (typeof renderServicesModule === 'function') renderServicesModule();
  if (typeof renderAdminModule === 'function') renderAdminModule();
}

function toggleLanguage() {
  currentLang = currentLang === 'ta' ? 'en' : 'ta';
  document.querySelectorAll('[data-ta]').forEach(el => {
    el.textContent = el.getAttribute('data-' + currentLang);
  });
  if (typeof loadAllDistricts === 'function') loadAllDistricts();
  applyGlobalSettings();
}

function onDistrictChange() {
  const select = document.getElementById('districtSelect');
  if (select) localStorage.setItem('selectedDistrict', select.value);
  if (typeof resultsActive !== 'undefined') resultsActive = false;
  applyGlobalSettings();
}

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
});

function installApp() {
  if (deferredPrompt) {
    deferredPrompt.prompt();
  } else {
    alert(currentLang === 'ta'
      ? 'உங்கள் பிரவுசர் மெனுவில் (⋮) "Add to Home Screen" அல்லது "Install App" என்பதைத் தொட்டு இன்ஸ்டால் செய்யவும்.'
      : 'Tap "Add to Home Screen" or "Install App" from your browser menu (⋮).');
  }
}

window.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-ta]').forEach(el => {
    el.textContent = el.getAttribute('data-' + currentLang);
  });
  applyGlobalSettings();
  if (typeof renderAdminModule === 'function') renderAdminModule();
});

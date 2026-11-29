let currentLang = 'ta';
let deferredPrompt;

let appSettings = JSON.parse(localStorage.getItem('appSettings')) || {
  bookingOn: true,
  shoppingOn: false
};

function applyGlobalSettings() {
  const navShop = document.getElementById('navShop');
  if (appSettings.shoppingOn) {
    navShop.classList.remove('hidden-slot');
  } else {
    navShop.classList.add('hidden-slot');
  }
  if (typeof renderBusModule === 'function') renderBusModule();
  if (typeof renderShopModule === 'function') renderShopModule();
  if (typeof renderInfoModule === 'function') renderInfoModule();
  if (typeof renderServicesModule === 'function') renderServicesModule();
}

function switchTab(tabName, el) {
  document.querySelectorAll('.tab-section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById('tab-' + tabName).classList.add('active');
  el.classList.add('active');
}

function toggleLanguage() {
  currentLang = currentLang === 'ta' ? 'en' : 'ta';
  document.querySelectorAll('[data-ta]').forEach(el => {
    el.textContent = el.getAttribute('data-' + currentLang);
  });
  applyGlobalSettings();
}

function onDistrictChange() {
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
      ? 'உங்கள் பிரவுசர் மெனுவில் (⋮) "Add to Home Screen" என்பதைத் தொட்டு இன்ஸ்டால் செய்யவும்.' 
      : 'Tap "Add to Home Screen" or "Install App" in your browser menu (⋮).');
  }
}

window.addEventListener('DOMContentLoaded', () => {
  applyGlobalSettings();
  if (typeof renderAdminModule === 'function') renderAdminModule();
});

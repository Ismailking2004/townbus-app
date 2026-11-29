function renderServicesModule() {
  const container = document.getElementById('tab-services');
  const isTa = currentLang === 'ta';

  container.innerHTML = `
    <div class="glass-card">
      <h3>${isTa ? 'உள்ளூர் சேவைகள்' : 'Local Services'}</h3>
      <div class="list-item">
        <div class="list-info">
          <h4>${isTa ? 'கால் டாக்ஸி & ஆட்டோ' : 'Call Taxi & Auto'}</h4>
          <p>24/7 Local & Outstation Booking</p>
        </div>
        <button class="action-btn" onclick="alert('Calling Taxi Service...')">${isTa ? 'அழைக்க' : 'Call'}</button>
      </div>
    </div>
  `;
}

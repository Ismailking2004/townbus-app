function renderInfoModule() {
  const container = document.getElementById('tab-info');
  const isTa = currentLang === 'ta';

  container.innerHTML = `
    <div class="glass-card">
      <h3>${isTa ? 'முக்கிய தகவல்கள் & உதவி எண்கள்' : 'District Info & Helplines'}</h3>
      <div class="list-item">
        <div class="list-info">
          <h4>${isTa ? 'அவசர உதவி எண்கள்' : 'Emergency Helplines'}</h4>
          <p>Police: 100 | Ambulance: 108 | Fire: 101</p>
        </div>
      </div>
      <div class="list-item">
        <div class="list-info">
          <h4>${isTa ? 'மக்கள் பிரதிநிதிகள் (MLA / MP)' : 'MLA / MP Contacts'}</h4>
          <p>${isTa ? 'தொகுதி வாரியான தொடர்பு விவரங்கள்' : 'Constituency Representative Details'}</p>
        </div>
      </div>
    </div>
  `;
}

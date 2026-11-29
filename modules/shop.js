let products = [
  { nameTa: 'MAR Mouth Chill (மூலிகை)', nameEn: 'MAR Mouth Chill (Herbal)', price: '₹150', desc: 'Prepaid Delivery' },
  { nameTa: 'Homemade தேங்காய் பர்பி (500g)', nameEn: 'Homemade Coconut Burfi (500g)', price: '₹220', desc: 'Fresh Pack' }
];

function renderShopModule() {
  const container = document.getElementById('tab-shop');
  const isTa = currentLang === 'ta';

  let itemsHTML = products.map(p => `
    <div class="list-item">
      <div class="list-info">
        <h4>${isTa ? p.nameTa : p.nameEn}</h4>
        <p>${p.price} • ${p.desc}</p>
      </div>
      <button class="action-btn" onclick="alert('Order: ${p.nameEn}')">${isTa ? 'ஆர்டர்' : 'Order'}</button>
    </div>
  `).join('');

  container.innerHTML = `
    <div class="glass-card">
      <h3>${isTa ? 'உள்ளூர் தயாரிப்புகள் (Shopping)' : 'Local Products Store'}</h3>
      ${itemsHTML}
    </div>
  `;
}

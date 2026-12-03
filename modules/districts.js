const tamilNaduData = {
  "Ariyalur": { ta: "அரியலூர்", stops: ["Ariyalur Bus Stand", "Jayankondam", "Sendurai", "Udayarpalayam"] },
  "Chengalpattu": { ta: "செங்கல்பட்டு", stops: ["Chengalpattu", "Tambaram", "Guduvancheri", "Madurantakam", "Mahabalipuram"] },
  "Chennai": { ta: "சென்னை", stops: ["Kilambakkam", "Koyambedu", "Broadway", "Tambaram", "T. Nagar", "Guindy", "Avadi"] },
  "Coimbatore": { ta: "கோயம்புத்தூர்", stops: ["Gandhipuram", "Ukkadam", "Singanallur", "Pollachi", "Mettupalayam", "Sulur"] },
  "Cuddalore": { ta: "கடலூர்", stops: ["Cuddalore", "Chidambaram", "Neyveli", "Panruti", "Virudhachalam"] },
  "Dharmapuri": { ta: "தருமபுரி", stops: ["Dharmapuri", "Harur", "Palacode", "Pennagaram", "Hogenakkal"] },
  "Dindigul": { ta: "திண்டுக்கல்", stops: ["Dindigul", "Palani", "Oddanchatram", "Kodaikanal", "Batlagundu", "Natham"] },
  "Erode": { ta: "ஈரோடு", stops: ["Erode", "Gobichettipalayam", "Sathyamangalam", "Bhavani", "Perundurai"] },
  "Kallakurichi": { ta: "கள்ளக்குறிச்சி", stops: ["Kallakurichi", "Tirukoilur", "Ulundurpet", "Sankarapuram"] },
  "Kancheepuram": { ta: "காஞ்சிபுரம்", stops: ["Kanchipuram", "Sriperumbudur", "Walajabad", "Uthiramerur"] },
  "Kanniyakumari": { ta: "கன்னியாகுமரி", stops: ["Nagercoil", "Kanyakumari", "Marthandam", "Thuckalay", "Colachel"] },
  "Karur": { ta: "கரூர்", stops: ["Karur", "Kulithalai", "Aravakurichi", "Krishnarayapuram"] },
  "Krishnagiri": { ta: "கிருஷ்ணகிரி", stops: ["Krishnagiri", "Hosur", "Denkanikottai", "Uthangarai"] },
  "Madurai": { ta: "மதுரை", stops: ["Mattuthavani", "Arapalayam", "Periyar Bus Stand", "Thirumangalam", "Melur", "Usilampatti"] },
  "Mayiladuthurai": { ta: "மயிலாடுதுறை", stops: ["Mayiladuthurai", "Sirkazhi", "Kuthalam", "Tharangambadi"] },
  "Nagapattinam": { ta: "நாகப்பட்டினம்", stops: ["Nagapattinam", "Velankanni", "Vedaranyam", "Kilvelur"] },
  "Namakkal": { ta: "நாமக்கல்", stops: ["Namakkal", "Tiruchengode", "Rasipuram", "Paramathi Velur", "Komarapalayam"] },
  "Nilgiris": { ta: "நீலகிரி", stops: ["Ooty", "Coonoor", "Gudalur", "Kotagiri"] },
  "Perambalur": { ta: "பெரம்பலூர்", stops: ["Perambalur", "Kunnam", "Veppanthattai", "Alathur"] },
  "Pudukkottai": { ta: "புதுக்கோட்டை", stops: ["Pudukkottai", "Aranthangi", "Alangudi", "Illuppur"] },
  "Ramanathapuram": { ta: "இராமநாதபுரம்", stops: ["Ramanathapuram", "Rameswaram", "Paramakudi", "Kilakarai", "Kamuthi"] },
  "Ranipet": { ta: "இராணிப்பேட்டை", stops: ["Ranipet", "Arcot", "Walajapet", "Arakkonam"] },
  "Salem": { ta: "சேலம்", stops: ["Salem New Bus Stand", "Old Bus Stand", "Attur", "Mettur", "Omalur", "Sankari"] },
  "Sivaganga": { ta: "சிவகங்கை", stops: ["Sivaganga", "Karaikudi", "Devakottai", "Manamadurai"] },
  "Tenkasi": { ta: "தென்காசி", stops: ["Tenkasi", "Sankarankovil", "Courtallam", "Kadayanallur", "Shenkottai"] },
  "Thanjavur": { ta: "தஞ்சாவூர்", stops: ["Thanjavur", "Kumbakonam", "Pattukkottai", "Peravurani", "Orathanadu"] },
  "Theni": { ta: "தேனி", stops: ["Theni Bus Stand", "Andipatti", "Periyakulam", "Bodinayakanur", "Uthamapalayam", "Cumbum", "Chinnamanur"] },
  "Thoothukudi": { ta: "தூத்துக்குடி", stops: ["Thoothukudi", "Kovilpatti", "Tiruchendur", "Kayalpattinam"] },
  "Tiruchirappalli": { ta: "திருச்சிராப்பள்ளி", stops: ["Thuraiyur", "Chatram Bus Stand", "Central Bus Stand", "Srirangam", "Manapparai", "Lalgudi"] },
  "Tirunelveli": { ta: "திருநெல்வேலி", stops: ["Tirunelveli New Bus Stand", "Junction", "Ambasamudram", "Valliyoor"] },
  "Tirupathur": { ta: "திருப்பத்தூர்", stops: ["Tirupathur", "Vaniyambadi", "Ambur", "Jolarpettai"] },
  "Tiruppur": { ta: "திருப்பூர்", stops: ["Tiruppur", "Avinashi", "Palladam", "Udumalpet", "Dharapuram"] },
  "Tiruvallur": { ta: "திருவள்ளூர்", stops: ["Tiruvallur", "Avadi", "Poonamallee", "Gummidipoondi", "Tiruttani"] },
  "Tiruvannamalai": { ta: "திருவண்ணாமலை", stops: ["Tiruvannamalai", "Arani", "Cheyyar", "Polur", "Vandavasi"] },
  "Tiruvarur": { ta: "திருவாரூர்", stops: ["Tiruvarur", "Mannargudi", "Thiruthuraipoondi", "Nannilam"] },
  "Vellore": { ta: "வேலூர்", stops: ["Vellore", "Katpadi", "Gudiyatham", "Anaicut"] },
  "Viluppuram": { ta: "விழுப்புரம்", stops: ["Viluppuram", "Tindivanam", "Gingee", "Vikravandi"] },
  "Virudhunagar": { ta: "விருதுநகர்", stops: ["Virudhunagar", "Sivakasi", "Rajapalayam", "Srivilliputhur", "Aruppukkottai"] }
};

function getDistrictStops(districtEn) {
  return tamilNaduData[districtEn] ? tamilNaduData[districtEn].stops : [];
}

function loadAllDistricts() {
  const select = document.getElementById('districtSelect');
  if (!select) return;
  const savedDistrict = localStorage.getItem('selectedDistrict') || 'Theni';
  const lang = typeof currentLang !== 'undefined' ? currentLang : (localStorage.getItem('appLang') || 'ta');
  select.innerHTML = '';

  Object.keys(tamilNaduData).forEach(distEn => {
    const opt = document.createElement('option');
    opt.value = distEn;
    // தமிழ் என்றால் தமிழ் மட்டும், ஆங்கிலம் என்றால் ஆங்கிலம் மட்டும்
    opt.textContent = lang === 'ta' 
      ? `📍 ${tamilNaduData[distEn].ta}` 
      : `📍 ${distEn}`;
    if (distEn === savedDistrict) opt.selected = true;
    select.appendChild(opt);
  });

  // மேலே மாவட்டத்தை மாற்றிய உடனேயே பேருந்து பக்கம் & அட்மின் பேனல் இரண்டையும் புதுப்பித்தல்
  select.onchange = function() {
    localStorage.setItem('selectedDistrict', this.value);
    if (typeof resultsActive !== 'undefined') resultsActive = false;
    if (typeof renderBusModule === 'function') renderBusModule();
    if (typeof renderAdminModule === 'function') renderAdminModule();
  };
}

window.addEventListener('DOMContentLoaded', loadAllDistricts);


  select.onchange = function() {
    localStorage.setItem('selectedDistrict', this.value);
    if (typeof resultsActive !== 'undefined') resultsActive = false;
    if (typeof renderBusModule === 'function') renderBusModule();
    if (typeof renderAdminModule === 'function') renderAdminModule();
  };
}

window.addEventListener('DOMContentLoaded', loadAllDistricts);


  // மேலே மாவட்டத்தை மாற்றிய உடனேயே பேருந்து பக்கம் & அட்மின் பேனல் இரண்டையும் ஆட்டோமேட்டிக்காகப் புதுப்பித்தல்
  select.onchange = function() {
    localStorage.setItem('selectedDistrict', this.value);
    if (typeof resultsActive !== 'undefined') resultsActive = false;
    if (typeof renderBusModule === 'function') renderBusModule();
    if (typeof renderAdminModule === 'function') renderAdminModule();
  };
}

window.addEventListener('DOMContentLoaded', loadAllDistricts);

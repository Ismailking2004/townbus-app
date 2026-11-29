// தமிழ்நாட்டின் 38 மாவட்டங்கள் & முக்கிய ஊர்கள் / பஸ் ஸ்டாண்டுகள்
const tamilNaduData = {
  "Ariyalur": { ta: "அரியலூர்", stops: ["Ariyalur Bus Stand", "Jayankondam", "Sendurai", "Udayarpalayam", "Andimadam"] },
  "Chengalpattu": { ta: "செங்கல்பட்டு", stops: ["Chengalpattu New Bus Stand", "Tambaram", "Guduvancheri", "Madurantakam", "Mahabalipuram", "Tiruporur"] },
  "Chennai": { ta: "சென்னை", stops: ["Kilambakkam (KCBT)", "Koyambedu (CMBT)", "Broadway", "Tambaram", "T. Nagar", "Guindy", "Adyar", "Avadi", "Poonamallee"] },
  "Coimbatore": { ta: "கோயம்புத்தூர்", stops: ["Gandhipuram Central", "Ukkadam", "Singanallur", "Pollachi", "Mettupalayam", "Sulur", "Annur", "Valparai"] },
  "Cuddalore": { ta: "கடலூர்", stops: ["Cuddalore Bus Stand", "Chidambaram", "Neyveli", "Panruti", "Virudhachalam", "Tittakudi"] },
  "Dharmapuri": { ta: "தருமபுரி", stops: ["Dharmapuri Town Bus Stand", "Harur", "Palacode", "Pennagaram", "Pappireddipatti", "Hogenakkal"] },
  "Dindigul": { ta: "திண்டுக்கல்", stops: ["Dindigul Bus Stand", "Palani", "Oddanchatram", "Kodaikanal", "Batlagundu", "Natham", "Nilakottai", "Vedasandur"] },
  "Erode": { ta: "ஈரோடு", stops: ["Erode Central Bus Stand", "Gobichettipalayam", "Sathyamangalam", "Bhavani", "Perundurai", "Anthiyur", "Kodumudi"] },
  "Kallakurichi": { ta: "கள்ளக்குறிச்சி", stops: ["Kallakurichi Bus Stand", "Tirukoilur", "Ulundurpet", "Sankarapuram", "Chinnasalem"] },
  "Kancheepuram": { ta: "காஞ்சிபுரம்", stops: ["Kanchipuram Bus Stand", "Sriperumbudur", "Walajabad", "Uthiramerur", "Kundrathur"] },
  "Kanniyakumari": { ta: "கன்னியாகுமரி", stops: ["Nagercoil Vadasery", "Kanyakumari", "Marthandam", "Thuckalay", "Colachel", "Kuzhithurai"] },
  "Karur": { ta: "கரூர்", stops: ["Karur Bus Stand", "Kulithalai", "Aravakurichi", "Krishnarayapuram", "Pallapatti"] },
  "Krishnagiri": { ta: "கிருஷ்ணகிரி", stops: ["Krishnagiri Bus Stand", "Hosur", "Denkanikottai", "Pochampalli", "Uthangarai", "Bargur"] },
  "Madurai": { ta: "மதுரை", stops: ["Mattuthavani (MGR)", "Arapalayam", "Periyar Bus Stand", "Thirumangalam", "Melur", "Usilampatti", "Vadipatti", "Sholavandan"] },
  "Mayiladuthurai": { ta: "மயிலாடுதுறை", stops: ["Mayiladuthurai Bus Stand", "Sirkazhi", "Kuthalam", "Tharangambadi", "Poompuhar"] },
  "Nagapattinam": { ta: "நாகப்பட்டினம்", stops: ["Nagapattinam Bus Stand", "Velankanni", "Vedaranyam", "Kilvelur", "Thirukkuvalai"] },
  "Namakkal": { ta: "நாமக்கல்", stops: ["Namakkal Bus Stand", "Tiruchengode", "Rasipuram", "Paramathi Velur", "Komarapalayam", "Sendamangalam"] },
  "Nilgiris": { ta: "நீலகிரி", stops: ["Ooty (Udhagamandalam)", "Coonoor", "Gudalur", "Kotagiri", "Pandalur"] },
  "Perambalur": { ta: "பெரம்பலூர்", stops: ["Perambalur New Bus Stand", "Kunnam", "Veppanthattai", "Alathur"] },
  "Pudukkottai": { ta: "புதுக்கோட்டை", stops: ["Pudukkottai Bus Stand", "Aranthangi", "Alangudi", "Illuppur", "Ponnamaravathi", "Keeranur"] },
  "Ramanathapuram": { ta: "இராமநாதபுரம்", stops: ["Ramanathapuram Bus Stand", "Rameswaram", "Paramakudi", "Kilakarai", "Kamuthi", "Mudukulathur"] },
  "Ranipet": { ta: "இராணிப்பேட்டை", stops: ["Ranipet Bus Stand", "Arcot", "Walajapet", "Arakkonam", "Sholinghur"] },
  "Salem": { ta: "சேலம்", stops: ["Salem New Bus Stand", "Old Bus Stand", "Attur", "Mettur", "Omalur", "Sankari", "Edappadi", "Yercaud"] },
  "Sivaganga": { ta: "சிவகங்கை", stops: ["Sivaganga Bus Stand", "Karaikudi", "Devakottai", "Manamadurai", "Tiruppattur", "Ilayangudi"] },
  "Tenkasi": { ta: "தென்காசி", stops: ["Tenkasi New Bus Stand", "Sankarankovil", "Courtallam", "Kadayanallur", "Shenkottai", "Alangulam"] },
  "Thanjavur": { ta: "தஞ்சாவூர்", stops: ["Thanjavur New Bus Stand", "Old Bus Stand", "Kumbakonam", "Pattukkottai", "Peravurani", "Orathanadu", "Thiruvaiyaru"] },
  "Theni": { ta: "தேனி", stops: ["Theni New Bus Stand", "Andipatti", "Periyakulam", "Bodinayakanur", "Uthamapalayam", "Cumbum", "Chinnamanur", "Gudalur"] },
  "Thoothukudi": { ta: "தூத்துக்குடி", stops: ["Thoothukudi New Bus Stand", "Kovilpatti", "Tiruchendur", "Kayalpattinam", "Srivaikuntam", "Ettayapuram"] },
  "Tiruchirappalli": { ta: "திருச்சிராப்பள்ளி", stops: ["Chatram Bus Stand", "Central Bus Stand", "Panjappur", "Srirangam", "Manapparai", "Lalgudi", "Thuraiyur", "Musiri"] },
  "Tirunelveli": { ta: "திருநெல்வேலி", stops: ["Tirunelveli New Bus Stand", "Junction Bus Stand", "Ambasamudram", "Valliyoor", "Nanguneri", "Cheranmahadevi", "Tisayanvilai"] },
  "Tirupathur": { ta: "திருப்பத்தூர்", stops: ["Tirupathur Bus Stand", "Vaniyambadi", "Ambur", "Natrampalli", "Jolarpettai"] },
  "Tiruppur": { ta: "திருப்பூர்", stops: ["Tiruppur New Bus Stand", "Old Bus Stand", "Avinashi", "Palladam", "Udumalpet", "Dharapuram", "Kangeyam"] },
  "Tiruvallur": { ta: "திருவள்ளூர்", stops: ["Tiruvallur Bus Stand", "Avadi", "Poonamallee", "Gummidipoondi", "Tiruttani", "Ponneri"] },
  "Tiruvannamalai": { ta: "திருவண்ணாமலை", stops: ["Tiruvannamalai Bus Stand", "Arani", "Cheyyar", "Polur", "Vandavasi", "Chengam"] },
  "Tiruvarur": { ta: "திருவாரூர்", stops: ["Tiruvarur Bus Stand", "Mannargudi", "Thiruthuraipoondi", "Nannilam", "Needamangalam"] },
  "Vellore": { ta: "வேலூர்", stops: ["Vellore New Bus Stand", "Katpadi", "Gudiyatham", "Anaicut", "K.V. Kuppam"] },
  "Viluppuram": { ta: "விழுப்புரம்", stops: ["Viluppuram New Bus Stand", "Tindivanam", "Gingee", "Vikravandi", "Marakkanam"] },
  "Virudhunagar": { ta: "விருதுநகர்", stops: ["Virudhunagar Bus Stand", "Sivakasi", "Rajapalayam", "Srivilliputhur", "Aruppukkottai", "Sattur"] }
};

// Custom stops added from Admin Panel
let customStops = JSON.parse(localStorage.getItem('customStops')) || {};

function getDistrictStops(districtEn) {
  const baseStops = tamilNaduData[districtEn] ? tamilNaduData[districtEn].stops : [];
  const extraStops = customStops[districtEn] || [];
  return [...new Set([...baseStops, ...extraStops])];
}

function loadAllDistricts() {
  const select = document.getElementById('districtSelect');
  if (!select) return;
  const savedDistrict = localStorage.getItem('selectedDistrict') || 'Theni';
  select.innerHTML = '';

  Object.keys(tamilNaduData).forEach(distEn => {
    const opt = document.createElement('option');
    opt.value = distEn;
    opt.textContent = `📍 ${tamilNaduData[distEn].ta} / ${distEn}`;
    if (distEn === savedDistrict) opt.selected = true;
    select.appendChild(opt);
  });
}

window.addEventListener('DOMContentLoaded', loadAllDistricts);
    

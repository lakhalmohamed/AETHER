/* ============================================================
   Fichier : app.js — le cerveau de AETHER
   - Recherche de ville (avec suggestions automatiques)
   - Appel à l'API Open-Meteo (météo actuelle + 7 jours)
   - Bascule °C / °F
   - Mémorise la dernière ville (localStorage)
   - Enregistre le Service Worker (mode hors-ligne)
   ============================================================ */

// Raccourci pour trouver un élément HTML par son id
const $ = id => document.getElementById(id);

// Table de traduction : code météo Open-Meteo → [icône, texte]
const WMO = {
  0:  ['☀️', 'Ciel dégagé'],      1:  ['🌤️', 'Plutôt dégagé'],
  2:  ['⛅', 'Partiellement nuageux'], 3: ['☁️', 'Couvert'],
  45: ['🌫️', 'Brouillard'],       48: ['🌫️', 'Brouillard givrant'],
  51: ['🌦️', 'Bruine légère'],    53: ['🌦️', 'Bruine'],
  55: ['🌦️', 'Bruine forte'],     56: ['🌧️', 'Bruine verglaçante'],
  57: ['🌧️', 'Bruine verglaçante'],
  61: ['🌧️', 'Pluie légère'],     63: ['🌧️', 'Pluie'],
  65: ['🌧️', 'Forte pluie'],      66: ['🌧️', 'Pluie verglaçante'],
  67: ['🌧️', 'Pluie verglaçante'],
  71: ['🌨️', 'Neige légère'],      73: ['🌨️', 'Neige'],
  75: ['🌨️', 'Forte neige'],      77: ['🌨️', 'Grésil'],
  80: ['🌦️', 'Averses'],          81: ['🌦️', 'Averses'],
  82: ['⛈️', 'Fortes averses'],    85: ['🌨️', 'Averses de neige'],
  86: ['🌨️', 'Averses de neige'],
  95: ['⛈️', 'Orage'],            96: ['⛈️', 'Orage + grêle'],
  99: ['⛈️', 'Orage violent'],
};

const DAYS = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];

// Unité de température : 'C' ou 'F' (mémorisée entre les sessions)
let unit = localStorage.getItem('unit') || 'C';

// La dernière ville affichée (pour la restaurer au démarrage)
let lastPlace = null;

// Convertit une température °C → unité choisie
function toTemp(celsius) {
  return unit === 'F' ? celsius * 9 / 5 + 32 : celsius;
}
function fmtTemp(celsius) {
  return Math.round(toTemp(celsius)) + '°';
}

// ============================================================
// 1. GÉOCODAGE : nom de ville → coordonnées GPS
// ============================================================
async function geocode(name, count = 1) {
  const url =
    'https://geocoding-api.open-meteo.com/v1/search' +
    '?name=' + encodeURIComponent(name) +
    '&count=' + count + '&language=fr&format=json';

  const data = await (await fetch(url)).json();
  return data.results || [];   // tableau de villes trouvées
}

// Groupe météo → sert à changer le fond de la page (voir style.css)
function weatherGroup(code) {
  if ([0, 1, 2].includes(code)) return 'clear';   // soleil / peu nuageux
  if (code === 3) return 'cloud';                 // couvert
  if ([45, 48].includes(code)) return 'fog';      // brouillard
  if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return 'rain';
  if ([71, 73, 75, 77, 85, 86].includes(code)) return 'snow';
  return 'storm';                                 // orages 95-99
}

// ============================================================
// 2. MÉTÉO : coordonnées → affichage
// ============================================================
async function loadWeather(place) {
  lastPlace = place;
  localStorage.setItem('lastPlace', JSON.stringify(place));
  $('city').textContent = place.name + ', ' + place.country + ' ⏳';

  const url =
    'https://api.open-meteo.com/v1/forecast' +
    '?latitude=' + place.latitude +
    '&longitude=' + place.longitude +
    // Données actuelles + prévisions 7 jours, fuseau horaire local
    '&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m' +
    '&daily=weather_code,temperature_2m_max,temperature_2m_min' +
    '&timezone=auto&forecast_days=7';

  const data = await (await fetch(url)).json();
  const c = data.current;

  // Change le fond de la page selon le type de météo (style.css)
  document.body.dataset.weather = weatherGroup(c.weather_code);

  // --- Météo actuelle ---
  const info = WMO[c.weather_code] || ['❓', 'Inconnu'];
  $('icon').textContent = info[0];
  $('temp').textContent = fmtTemp(c.temperature_2m);
  $('desc').textContent = info[1];
  $('wind').textContent =
    Math.round(unit === 'F' ? c.wind_speed_10m * 0.621371 : c.wind_speed_10m) +
    (unit === 'F' ? ' mph' : ' km/h');
  $('humidity').textContent = c.relative_humidity_2m + '%';
  $('city').textContent = place.name + ', ' + place.country;

  // --- Prévisions 7 jours ---
  renderForecast(data.daily);
}

// Affiche les 7 jours dans la liste <ul id="forecast">
function renderForecast(daily) {
  $('forecast').innerHTML = daily.time.map((t, i) => {
    const icon = (WMO[daily.weather_code[i]] || ['❓'])[0];
    const day = i === 0 ? 'Aujourd’hui'
      : DAYS[new Date(t + 'T12:00:00').getDay()];
    return '<li>' +
      '<span class="day">' + day + '</span>' +
      '<span>' + icon + '</span>' +
      '<span class="temps">' +
        '<span class="max">' + fmtTemp(daily.temperature_2m_max[i]) + '</span>' +
        ' / ' + fmtTemp(daily.temperature_2m_min[i]) +
      '</span>' +
    '</li>';
  }).join('');
}

// ============================================================
// 3. RECHERCHE : saisie + suggestions automatiques
// ============================================================

// QUAND le formulaire est envoyé → recherche la ville
$('search').addEventListener('submit', async event => {
  event.preventDefault();               // évite le rechargement de page
  const name = $('q').value.trim();
  if (!name) return;
  hideSuggestions();
  await selectCity(name);
});

// Fonction commune : prend un nom de ville, géocode, charge la météo
async function selectCity(name) {
  $('city').textContent = 'Recherche… ⏳';
  try {
    const results = await geocode(name);
    if (!results.length) {
      $('city').textContent = 'Ville introuvable ❌';
      return;
    }
    $('q').value = '';
    await loadWeather({
      name: results[0].name,
      latitude: results[0].latitude,
      longitude: results[0].longitude,
      country: results[0].country || '',
    });
  } catch (e) {
    // Pas d'internet ou erreur API → page hors-ligne
    if (!navigator.onLine) {
      location.href = './offline.html';
    } else {
      $('city').textContent = 'Erreur lors de la recherche ⚠️';
    }
  }
}

// Suggestions automatiques pendant la frappe (anti-spam : debounce)
let debounceTimer;
$('q').addEventListener('input', () => {
  clearTimeout(debounceTimer);          // annule le timer précédent
  const q = $('q').value.trim();
  if (q.length < 3) { hideSuggestions(); return; }

  // On attend 300ms après la dernière frappe avant d'appeler l'API
  debounceTimer = setTimeout(async () => {
    try {
      const results = await geocode(q, 5);   // 5 suggestions max
      const ul = $('suggestions');
      ul.innerHTML = results.map((r, i) =>
        '<li data-i="' + i + '">' + r.name +
        (r.admin1 ? ', ' + r.admin1 : '') +
        (r.country ? ', ' + r.country : '') +
        '</li>'
      ).join('');
      ul.dataset.results = JSON.stringify(results); // mémorise les résultats
      ul.classList.remove('hidden');
    } catch (e) { /* suggestions indisponibles : pas grave */ }
  }, 300);
});

// Clic sur une suggestion → charge cette ville
$('suggestions').addEventListener('click', async e => {
  const li = e.target.closest('li');
  if (!li) return;
  const results = JSON.parse($('suggestions').dataset.results || '[]');
  const r = results[li.dataset.i];
  if (!r) return;
  $('q').value = '';
  hideSuggestions();
  await loadWeather({
    name: r.name, latitude: r.latitude, longitude: r.longitude,
    country: r.country || '',
  });
});

// Cache la liste des suggestions
function hideSuggestions() {
  $('suggestions').classList.add('hidden');
}
// Ferme les suggestions si on clique en dehors du formulaire
document.addEventListener('click', e => {
  if (!e.target.closest('#search')) hideSuggestions();
});

// ============================================================
// 4. BOUTONS : Actualiser + °C/°F
// ============================================================

// Actualiser → recharge la dernière ville
$('refresh').addEventListener('click', async () => {
  if (lastPlace) await loadWeather(lastPlace);
  else await detectLocation();
});

// Bascule °C ↔ °F, mémorisée + réaffiche la météo
$('unit').addEventListener('click', async () => {
  unit = unit === 'C' ? 'F' : 'C';
  localStorage.setItem('unit', unit);
  updateUnitButton();
  if (lastPlace) await loadWeather(lastPlace);
});

function updateUnitButton() {
  $('unit').textContent = '°' + unit;
}

// ============================================================
// 5. GÉOLOCALISATION : position de l'utilisateur
// ============================================================
function detectLocation() {
  if (!navigator.geolocation) {
    $('city').textContent = 'Géolocalisation non supportée';
    return;
  }
  navigator.geolocation.getCurrentPosition(
    pos => loadWeather({
      name: 'Position actuelle',
      latitude: pos.coords.latitude,
      longitude: pos.coords.longitude,
      country: '',
    }),
    () => { $('city').textContent = 'Position refusée — recherchez une ville'; }
  );
}

// ============================================================
// 6. DÉMARRAGE : que faire à l'ouverture de l'app ?
// ============================================================
updateUnitButton();

const saved = localStorage.getItem('lastPlace');
if (saved) {
  // 1) Si l'utilisateur a déjà cherché une ville → on la recharge
  loadWeather(JSON.parse(saved)).catch(() => detectLocation());
} else {
  // 2) Sinon → on demande sa position
  detectLocation();
}

// ============================================================
// 7. SERVICE WORKER : active le mode hors-ligne / PWA
// ============================================================
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js')
    .then(() => console.log('Service Worker ✔ enregistré'))
    .catch(err => console.log('Service Worker ✘', err));
}

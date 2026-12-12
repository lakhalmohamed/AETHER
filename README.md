# AETHER — Weather Studio

> Progressive Web App météo **installable et offline-ready** — projet universitaire
> *Web Technologies & Distributed Architectures*
>
> **Stack :** HTML5 · CSS3 · JavaScript vanilla · Open-Meteo APIs · Service Worker · Web App Manifest · Canvas 2D · SVG icons · localStorage
>
> Langue de l'interface : **anglais**. Ce README est rédigé en français.

---

## Table des matières

1. [Présentation](#1-présentation)
2. [Fonctionnalités détaillées](#2-fonctionnalités-détaillées)
3. [Stack technique](#3-stack-technique)
4. [Architecture & systèmes distribués](#4-architecture--systèmes-distribués)
5. [Structure des fichiers](#5-structure-des-fichiers)
6. [Le HTML — index.html](#6-le-html--indexhtml)
7. [Le CSS — css/style.css](#7-le-css--cssstylecss)
8. [Le JavaScript — js/app.js](#8-le-javascript--jsappjs)
9. [L'API Open-Meteo](#9-lapi-open-meteo)
10. [La PWA : manifest.json](#10-la-pwa--manifestjson)
11. [Le Service Worker — sw.js](#11-le-service-worker--swjs)
12. [La page hors-ligne — offline.html](#12-la-page-hors-ligne--offlinehtml)
13. [Installation de l'application](#13-installation-de-lapplication)
14. [Lancer le projet](#14-lancer-le-projet)
15. [Tests & vérifications](#15-tests--vérifications)
16. [Glossaire](#16-glossaire)
17. [Questions du professeur](#17-questions-du-professeur)

---

## 1. Présentation

**AETHER — Weather Studio** est une Progressive Web App (PWA) météo. Elle offre une
expérience proche d'une application native — icône sur le bureau/écran
d'accueil, fenêtre `standalone`, interface disponible hors-ligne — tout en
étant composée uniquement de **HTML + CSS + JavaScript**, sans framework,
sans backend propre et sans base de données.

L'application consomme directement les API publiques **Open-Meteo** depuis le
navigateur : géocodage, prévisions météo et qualité de l'air.

### Objectifs pédagogiques

- Comprendre le triptyque **HTML / CSS / JS** et leurs interactions
- Consommer des **API REST** externes (Open-Meteo)
- Mettre en œuvre les concepts **PWA** : manifest, service worker, offline
- Manipuler le **DOM**, les **événements**, le **stockage local**, le **Canvas 2D**
- Appliquer les principes des **systèmes distribués** : client, API,
  requêtes HTTP, JSON, cache

---

## 2. Fonctionnalités détaillées

| # | Fonctionnalité | Description technique | Fichier |
|---|---|---|---|
| 1 | Recherche de ville | Géocodage via `geocoding-api.open-meteo.com` | `js/app.js` |
| 2 | Suggestions automatiques | Debounce 300 ms, 5 résultats, dropdown cliquable | `js/app.js` |
| 3 | Météo actuelle | Température, icône SVG, jour/nuit, ressenti, description | `js/app.js`, `js/icons.js` |
| 4 | Détails actuels | Vent + boussole, humidité, UV, pression, précipitations, rafales | `js/app.js`, `index.html` |
| 5 | Prévisions horaires | 6 cartes horaires + courbe Canvas 2D sur 24 h | `js/app.js` |
| 6 | Prévisions 7 jours | Max/min quotidiens, icônes, pluie, barres de plage | `js/app.js` |
| 7 | Bascule °C / °F | Conversion JS + mémorisation `localStorage` | `js/app.js` |
| 8 | Mémorisation ville | Dernière ville rechargée au démarrage (`lastPlace`) | `js/app.js` |
| 9 | Géolocalisation | `navigator.geolocation` au premier lancement / refresh | `js/app.js` |
| 10 | Mode hors-ligne | Cache-first Service Worker + page `offline.html` | `sw.js`, `offline.html` |
| 11 | Installation PWA | Manifest + icône SVG + `display: standalone` | `manifest.json` |
| 12 | Design responsive | Dashboard multi-panneaux, breakpoints 900/600/380 px | `css/style.css` |
| 13 | Effets météo animés | Particules Canvas : pluie, neige, étoiles, brume, orages | `js/app.js` |
| 14 | Données enrichies | Lever/coucher, durée du jour, UV max, vent max 7 j, pluie 7 j | `js/app.js` |
| 15 | Qualité de l'air | API `air-quality-api.open-meteo.com` : US AQI + PM2.5 | `js/app.js` |
| 16 | Panneaux pédagogiques | Explication du temps + lexique météo interactif | `index.html`, `js/app.js` |

---

## 3. Stack technique

| Technologie | Type | Rôle |
|---|---|---|
| HTML5 | Standard | Structure sémantique de la page |
| CSS3 | Standard | Dashboard responsive, panneaux translucides, micro-interactions |
| JavaScript | ES6+ vanilla | Logique métier, DOM, fetch, events, Canvas 2D |
| Open-Meteo | API REST publique | Géocodage, météo, qualité de l'air — sans clé API |
| Web App Manifest | JSON | Configuration d'installation PWA |
| Service Worker | JS | Cache, interception réseau, offline |
| Cache Storage API | Web API | Stockage des assets et réponses GET |
| localStorage | Web API | Persistance `lastPlace` et `unit` |
| SVG inline | Icônes | Pictogrammes météo/UI via `js/icons.js` |
| Google Fonts | CDN | Typographie Inter, avec fallback système |

> **Ce qui n'est PAS utilisé** : React, Vue, Angular, backend Node/Express,
> base de données, bundler, packages npm applicatifs. Le projet reste
> volontairement minimal pour la compréhension.

---

## 4. Architecture & systèmes distribués

```
┌──────────────────────────────────────────────────────────────┐
│                         NAVIGATEUR                          │
│                                                              │
│  ┌──────────┐    <link>    ┌────────────┐  <script>         │
│  │ index.html├────────────►│ css/style  │                   │
│  │          │               └────────────┘                   │
│  │          │    <script>  ┌────────────┐  <script>         │
│  │          ├─────────────►│ js/icons.js├──────────────┐     │
│  │          │               └────────────┘             │     │
│  │          ├─────────────►┌────────────┐              │     │
│  │          │               │ js/app.js ├──────────────┼─────┤
│  └────┬─────┘               └─────┬──────┘              │     │
│       │ register                  │ fetch() HTTP/HTTPS  │     │
│       ▼                           ▼                     │     │
│  ┌─────────┐               ┌──────────────┐             │     │
│  │  sw.js  │               │  Open-Meteo  │◄────────────┘     │
│  └────┬────┘               │     APIs     │                   │
│       │                    └──────────────┘                   │
│       ▼                                                       │
│  ┌─────────────┐                                              │
│  │ Cache Storage│                                              │
│  └─────────────┘                                              │
│                                                              │
│  manifest.json ──► identité PWA / installabilité             │
└──────────────────────────────────────────────────────────────┘
```

### Endpoints consommés

| Endpoint | Usage |
|---|---|
| `geocoding-api.open-meteo.com/v1/search` | Nom de ville → latitude/longitude |
| `api.open-meteo.com/v1/forecast` | Prévisions courantes, horaires, journalières |
| `air-quality-api.open-meteo.com/v1/air-quality` | US AQI + PM2.5 |

### Concepts des systèmes distribués illustrés

| Concept | Application dans AETHER |
|---|---|
| Client-serveur | Le navigateur appelle directement les API Open-Meteo |
| API REST | Endpoints HTTP GET retournant du JSON |
| Sérialisation | Échanges en JSON, parsing via `response.json()` |
| Cache distribué | Service Worker + Cache Storage côté client |
| Résilience | `try/catch`, `offline.html`, suggestions silencieuses |
| Latence | Debounce 300 ms pour limiter les appels de géocodage |
| Statelessness | Requêtes API indépendantes, état local dans `localStorage` |

---

## 5. Structure des fichiers

```
AETHER/
├── index.html          → Page principale (structure HTML)
├── offline.html        → Page affichée sans internet
├── manifest.json       → Config PWA (rendu installable)
├── sw.js               → Service Worker (cache + offline) — RACINE obligatoire
├── README.md           → Ce fichier
│
├── css/
│   └── style.css       → Tout le design (CSS3)
│
├── js/
│   ├── icons.js        → Bibliothèque d'icônes SVG inline
│   └── app.js          → Toute la logique (JavaScript)
│
└── img/
    └── icon.svg        → Icône de l'application
```

> `sw.js` doit rester à la racine : un Service Worker ne contrôle que son
> propre dossier et ses sous-dossiers (son "scope").

### Règles de communication

- `index.html` lie `css/style.css` (`<link rel="stylesheet">`)
- `index.html` lie `manifest.json` (`<link rel="manifest">`)
- `index.html` charge Google Fonts (Inter) puis `js/icons.js` et `js/app.js`
- `js/icons.js` expose `svgIcon(name, className)` utilisé par `js/app.js`
- `js/app.js` enregistre `sw.js` via `navigator.serviceWorker.register`
- `manifest.json` référence `img/icon.svg` et `start_url`
- `sw.js` met en cache les fichiers essentiels listés dans `ASSETS`

---

## 6. Le HTML — index.html

### Structure générale

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>AETHER — Weather Studio</title>
  <link rel="stylesheet" href="css/style.css" />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap" rel="stylesheet" />
  <link rel="manifest" href="manifest.json" />
  <meta name="theme-color" content="#10121c" />
</head>
<body>
  <canvas id="fx" aria-hidden="true"></canvas>
  <main class="card dashboard">
    <!-- topbar, météo actuelle, panneaux horaires/semaine/environnement/lexique -->
  </main>
  <script src="js/icons.js"></script>
  <script src="js/app.js"></script>
</body>
</html>
```

### Éléments clés et leurs `id`

| Élément | `id` | Rôle | Rempli par |
|---|---|---|---|
| `<canvas>` | `fx` | Particules météo plein écran | `js/app.js` |
| `<form>` | `search` | Recherche ville | `submit` listener |
| `<input>` | `q` | Champ ville | `input` listener |
| `<ul>` | `suggestions` | Suggestions géocodage | listeners `input` / `click` |
| `<button>` | `refresh` | Actualiser la météo | `click` listener |
| `<button>` | `unit` | Bascule °C/°F | `click` listener |
| `<p>` | `city` | Ville affichée | `loadWeather()` |
| `<span>` | `daynight` | Badge DAY/NIGHT | `loadWeather()` |
| `<span>` | `temp` | Température | `loadWeather()` |
| `<p>` | `feels` | Température ressentie + description | `loadWeather()` |
| `<p>` | `desc` | Description météo | `loadWeather()` |
| `<span>` | `icon` | Icône météo SVG | `svgIcon()` |
| `<span>` | `windArrow` | Flèche direction vent | `transform` CSS |
| `<span>` | `wind`, `humidity`, `uv`, `pressure`, `precip`, `gusts` | Détails actuels | `loadWeather()` |
| `<canvas>` | `tempCurve` | Courbe température 24 h | `drawCurve()` |
| `<ul>` | `hourly` | 6 prochaines heures | `renderHourly()` |
| `<ul>` | `forecast` | Prévisions 7 jours | `renderForecast()` |
| `<div>` | `insight`, `insight-head`, `insight-text`, `insight-tip` | Panneau pédagogique | `renderInsight()` |
| `<span>` | `daylength` | Durée du jour | `renderEnv()` |
| `<strong>` | `sunrise`, `sunset`, `uvmax`, `windmax`, `rain7`, `aqi` | Données environnement | `renderEnv()`, `loadAir()` |
| `<em>` | `aqi-sub` | Détail PM2.5 | `loadAir()` |

### Bonnes pratiques HTML utilisées

- `lang="en"` pour l'accessibilité et le SEO
- `charset="UTF-8"` pour les caractères spéciaux
- `viewport` pour le responsive mobile
- `aria-label`, `aria-labelledby`, `aria-hidden` pour l'accessibilité
- `autocomplete="off"` sur la recherche
- Balises sémantiques : `main`, `section`, `header`, `footer`, `form`

---

## 7. Le CSS — css/style.css

### Philosophie de design

Le design final est un **dashboard clair style "Google Weather"** :

- fond dégradé qui change selon la météo (`body[data-weather]`) et le jour/nuit (`body.night`)
- panneaux translucides blancs avec `backdrop-filter`
- accent bleu `#0b57d0`
- grille 12 colonnes sur desktop, empilement sur tablette/mobile
- particules Canvas derrière la carte pour pluie/neige/étoiles/brume/orage

Les anciennes variantes sombres "glassmorphism" restent dans le fichier comme
couches de base, mais le thème clair est appliqué en fin de fichier.

### Techniques CSS utilisées

| Technique | Exemple | Effet |
|---|---|---|
| CSS Grid | `grid-template-columns: repeat(12, ...)` | Dashboard multi-panneaux |
| Flexbox | `display: flex` + `gap` | Alignements et détails météo |
| Animations | `@keyframes aurora/cardIn/bob/glow/icSpin` | Entrée, icônes, particules UI |
| Transitions | `transition: transform/background` | Micro-interactions au survol |
| Dégradés | `linear-gradient`, `radial-gradient` | Fonds météo et panneaux |
| Media queries | `min-width: 901px`, `max-width: 900/600/380px` | Desktop, tablette, mobile |
| `clamp()` | Tailles fluides | Typographie et espacements adaptatifs |
| `prefers-reduced-motion` | Désactive animations | Accessibilité |

### Palette actuelle

```
Jour clair      : dégradés bleus #bae6fd → #f8fafc
Nuit            : dégradés sombres #0f172a → #1e293b
Panneaux        : rgba(255,255,255,0.68–0.85)
Accent          : #0b57d0
Texte jour      : #0f172a / #334155 / #64748b
Texte nuit      : #e2e8f0 / #cbd5e1
```

---

## 8. Le JavaScript — js/app.js

### Structure du fichier

```js
// 1. OUTILS        : $, WMO, DAYS, unit, conversions, formatage
// 2. GÉOCODAGE     : geocode(name, count)
// 3. MÉTÉO         : loadWeather, renderForecast, renderEnv,
//                    renderHourly, drawCurve, renderInsight, loadAir
// 4. FX CANVAS     : particules animées + éclairs d'orage
// 5. RECHERCHE     : submit, suggestions, debounce, clic suggestion
// 6. BOUTONS       : refresh, °C/°F
// 7. GÉOLOCALISATION : detectLocation()
// 8. DÉMARRAGE     : lastPlace / geolocation / resize
// 9. SERVICE WORKER : register('sw.js')
```

### Table WMO actuelle

Open-Meteo retourne des **codes WMO numériques**. `WMO` associe chaque code à
une clé d'icône SVG et un libellé anglais :

```js
const WMO = {
  0:  { i: 'sun',           t: 'Clear sky' },
  1:  { i: 'cloudSun',      t: 'Mainly clear' },
  2:  { i: 'cloudSun',      t: 'Partly cloudy' },
  3:  { i: 'cloud',         t: 'Overcast' },
  45: { i: 'fog',           t: 'Fog' },
  61: { i: 'cloudRain',     t: 'Light rain' },
  71: { i: 'cloudSnow',     t: 'Light snow' },
  95: { i: 'cloudLightning',t: 'Thunderstorm' },
  // ... codes complets dans js/app.js
};

function wmoIcon(code, isDay = 1) {
  if (code === 0) return isDay ? 'sun' : 'moon';
  if (code === 1 || code === 2) return isDay ? 'cloudSun' : 'cloudMoon';
  return (WMO[code] || {}).i || 'cloud';
}
```

Les icônes sont rendues par `svgIcon()` depuis `js/icons.js`, pas par des emojis.

### Géocodage

```js
async function geocode(name, count = 1) {
  const url =
    'https://geocoding-api.open-meteo.com/v1/search' +
    '?name=' + encodeURIComponent(name) +
    '&count=' + count + '&language=en&format=json';

  const data = await (await fetch(url)).json();
  return data.results || [];
}
```

- `count = 1` pour la recherche directe
- `count = 5` pour les suggestions pendant la frappe

### `loadWeather(place)` — flux principal

```js
async function loadWeather(place) {
  lastPlace = place;
  localStorage.setItem('lastPlace', JSON.stringify(place));

  const url =
    'https://api.open-meteo.com/v1/forecast' +
    '?latitude=' + place.latitude +
    '&longitude=' + place.longitude +
    '&current=temperature_2m,relative_humidity_2m,apparent_temperature,' +
    'is_day,precipitation,weather_code,pressure_msl,' +
    'wind_speed_10m,wind_direction_10m,wind_gusts_10m' +
    '&hourly=temperature_2m,weather_code,precipitation_probability,is_day' +
    '&daily=weather_code,temperature_2m_max,temperature_2m_min,' +
    'sunrise,sunset,uv_index_max,precipitation_sum,wind_speed_10m_max' +
    '&timezone=auto&forecast_days=7';

  const data = await (await fetch(url)).json();
  const c = data.current;

  const group = weatherGroup(c.weather_code);
  document.body.dataset.weather = group;
  document.body.classList.toggle('night', !c.is_day);
  setFX(group, c.is_day ? 1 : 0);

  $('icon').innerHTML = svgIcon(wmoIcon(c.weather_code, c.is_day), 'ic-hero');
  $('temp').textContent = fmtTemp(c.temperature_2m);
  $('desc').textContent = wmoInfo(c.weather_code).t;

  renderForecast(data.daily);
  renderEnv(data.daily);
  renderHourly(data.hourly, data.current.time);
  renderInsight(group, c.is_day ? 1 : 0, c, data.daily, data.hourly);
  loadAir(place).catch(() => {});
}
```

Points importants :

- `weatherGroup(code)` choisit le fond CSS et les particules Canvas
- `wmoIcon(code, isDay)` gère les variantes jour/nuit
- `loadAir()` est non bloquante : si l'API qualité de l'air échoue, le reste
  de l'app continue de fonctionner
- `renderHourly()` affiche 6 cartes et dessine `drawCurve()` sur 24 h
- `renderForecast()` ajoute des barres de plage min/max et l'icône de pluie

### Debounce des suggestions

```js
let debounceTimer;
$('q').addEventListener('input', () => {
  clearTimeout(debounceTimer);
  const q = $('q').value.trim();
  if (q.length < 3) { hideSuggestions(); return; }

  debounceTimer = setTimeout(async () => {
    const results = await geocode(q, 5);
    // remplit #suggestions puis l'affiche
  }, 300);
});
```

Sans debounce, chaque frappe déclencherait une requête API.

### Démarrage et Service Worker

```js
updateUnitButton();

const saved = localStorage.getItem('lastPlace');
if (saved) {
  loadWeather(JSON.parse(saved)).catch(() => detectLocation());
} else {
  detectLocation();
}

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js');
}
```

---

## 9. L'API Open-Meteo

### Pourquoi Open-Meteo ?

- API publique et gratuite, sans clé
- CORS activé : appelable directement depuis le navigateur
- Données actuelles + prévisions journalières/horaires
- Plusieurs endpoints spécialisés : géocodage, météo, qualité de l'air

### Endpoint 1 — Géocodage

```
GET https://geocoding-api.open-meteo.com/v1/search
    ?name=paris&count=5&language=en&format=json
```

Réponse utile :

```json
{
  "results": [
    {
      "name": "Paris",
      "latitude": 48.8534951,
      "longitude": 2.3483915,
      "country": "France",
      "admin1": "Île-de-France"
    }
  ]
}
```

### Endpoint 2 — Prévisions météo

```
GET https://api.open-meteo.com/v1/forecast
    ?latitude=48.85&longitude=2.35
    &current=temperature_2m,relative_humidity_2m,apparent_temperature,
            is_day,precipitation,weather_code,pressure_msl,
            wind_speed_10m,wind_direction_10m,wind_gusts_10m
    &hourly=temperature_2m,weather_code,precipitation_probability,is_day
    &daily=weather_code,temperature_2m_max,temperature_2m_min,
           sunrise,sunset,uv_index_max,precipitation_sum,wind_speed_10m_max
    &timezone=auto&forecast_days=7
```

### Endpoint 3 — Qualité de l'air

```
GET https://air-quality-api.open-meteo.com/v1/air-quality
    ?latitude=48.85&longitude=2.35
    &current=us_aqi,pm2_5&timezone=auto
```

Réponse utilisée : `current.us_aqi` et `current.pm2_5`. L'appel est fait après
la météo et les erreurs sont ignorées proprement.

### Paramètres utiles

| Paramètre | Effet |
|---|---|
| `latitude`, `longitude` | Coordonnées GPS |
| `current` | Variables météo actuelles |
| `hourly` | Variables horaires pour courbe et cartes |
| `daily` | Variables journalières pour semaine/environnement |
| `timezone=auto` | Fuseau horaire automatique |
| `forecast_days=7` | 7 jours de prévision |
| `temperature_unit=fahrenheit` | Possible côté API, mais l'app convertit en JS |
| `wind_speed_unit=mph` | Possible côté API, mais l'app convertit en JS |

---

## 10. La PWA — manifest.json

### Rôle

Le manifeste décrit l'identité de l'app pour le navigateur : nom, icône,
URL de démarrage et mode d'affichage. Sans lui, l'installation PWA n'est pas
possible.

### Contenu actuel

```json
{
  "name": "AETHER — Weather Studio",
  "short_name": "AETHER",
  "description": "Educational PWA weather app: forecasts, air quality, charts and explained concepts",
  "start_url": "./index.html",
  "display": "standalone",
  "background_color": "#0a0c15",
  "theme_color": "#10121c",
  "icons": [
    {
      "src": "img/icon.svg",
      "sizes": "any",
      "type": "image/svg+xml",
      "purpose": "any"
    }
  ]
}
```

### `"display": "standalone"`

| Valeur | Effet |
|---|---|
| `browser` | Onglet navigateur normal |
| `standalone` | Plein écran, sans UI navigateur |
| `fullscreen` | Comme standalone, plus restrictif |
| `minimal-ui` | UI navigateur minimale |

---

## 11. Le Service Worker — sw.js

### Rôle

Un Service Worker est un script JavaScript qui tourne en arrière-plan et peut
intercepter les requêtes réseau de l'app. Ici il implémente une stratégie
**cache-first**.

### Cache actuel

```js
const CACHE_NAME = 'aether-v18';

const ASSETS = [
  './index.html',
  './offline.html',
  './css/style.css',
  './js/icons.js',
  './js/app.js',
  './manifest.json',
  './img/icon.svg',
];
```

### Cycle de vie

```
1ère visite :
install  → ouvre CACHE_NAME et addAll(ASSETS)
activate → supprime les anciens caches, clients.claim()
fetch    → pour chaque GET : cache → réseau → offline.html si navigation
```

### Points techniques

- `event.waitUntil()` garantit que le cache est prêt avant la fin de l'étape
- `self.skipWaiting()` active le SW sans attendre la fermeture des pages
- `self.clients.claim()` prend le contrôle des pages déjà ouvertes
- `response.clone()` permet de mettre une réponse en cache tout en la
  renvoyant à la page
- `event.request.mode === 'navigate'` détecte les navigations pour afficher
  `offline.html`

### Limites à connaître

| Limite | Explication |
|---|---|
| HTTPS requis | Obligatoire en production, sauf `localhost` |
| `file://` interdit | Il faut un serveur HTTP |
| Première visite | Nécessite internet pour remplir le cache |
| Données live | La météo nécessite internet même si l'UI est offline |
| Cache-first global | Les réponses GET, y compris API, peuvent être mises en cache ; incrémenter `CACHE_NAME` lors des mises à jour |
| Scope | Le SW contrôle uniquement son dossier et sous-dossiers |

---

## 12. La page hors-ligne — offline.html

`offline.html` est une page légère enregistrée dans le cache par `sw.js`.
Elle s'affiche quand une navigation échoue sans connexion.

Contenu actuel :

- Titre : `AETHER — Offline`
- Message : `No connection`
- Explication : l'interface peut fonctionner offline, mais les données météo
  ont besoin d'internet
- Bouton `Retry` (`location.reload()`)
- Lien retour vers `index.html`

---

## 13. Installation de l'application

### Sur ordinateur — Chrome / Edge

1. Lancer le serveur : `npx serve -l 3000 .`
2. Ouvrir `http://localhost:3000`
3. Cliquer sur l'icône d'installation dans la barre d'adresse
   ou utiliser le menu → `Installer AETHER`
4. L'app s'ouvre en mode `standalone`, sans barre d'adresse

### Sur smartphone

| Plateforme | Méthode |
|---|---|
| Android / Chrome | Menu ⋮ → `Add to Home screen` / `Install` |
| iOS / Safari | Partager → `Add to Home Screen` |

### Critères d'installabilité

| Critère | Statut |
|---|---|
| Manifest valide | `manifest.json` |
| Service Worker avec handler `fetch` | `sw.js` |
| HTTPS ou localhost | `localhost:3000` en dev |
| Icône | `img/icon.svg` |
| `start_url` + `display` | `./index.html`, `standalone` |
| Pas de mixed content | APIs et fonts en HTTPS |

---

## 14. Lancer le projet

### Méthode 1 — `npx serve` (recommandée)

```bash
cd AETHER
npx serve -l 3000 .
# → http://localhost:3000
```

### Méthode 2 — Live Server dans VS Code

1. Ouvrir le dossier `AETHER`
2. Clic droit sur `index.html` → `Open with Live Server`
3. Rechargement automatique à chaque sauvegarde

### Méthode 3 — serveur HTTP simple

```bash
cd AETHER
python -m http.server 8000
# → http://localhost:8000
```

### Méthode 4 — Node.js simple

```bash
cd AETHER
npx http-server -p 3000
```

---

## 15. Tests & vérifications

### Checklist manuelle

- [ ] Le dashboard s'affiche sur écran PC
- [ ] La mise en page s'adapte tablette et mobile
- [ ] La recherche accepte la saisie
- [ ] Les suggestions apparaissent après 3 caractères
- [ ] Cliquer sur une suggestion charge la météo
- [ ] Température, icône SVG, jour/nuit et ressenti s'affichent
- [ ] Vent, humidité, UV, pression, précipitations et rafales s'affichent
- [ ] Les 6 cartes horaires et la courbe 24 h s'affichent
- [ ] Les particules météo correspondent à la condition
- [ ] Le panneau pédagogique affiche une explication
- [ ] Lever/coucher, durée du jour, UV max, vent max et pluie 7 j s'affichent
- [ ] L'AQI et PM2.5 s'affichent quand l'API qualité de l'air répond
- [ ] Le lexique météo s'ouvre au clic
- [ ] Les prévisions 7 jours affichent icônes, pluie et barres min/max
- [ ] Le bouton °C/°F bascule l'unité
- [ ] Le bouton refresh recharge la météo
- [ ] La dernière ville est restaurée au rechargement
- [ ] La géolocalisation fonctionne ou affiche un message clair
- [ ] L'app s'installe et s'ouvre en `standalone`
- [ ] Mode offline : DevTools → Network → Offline → recharger → `offline.html`

### Vérification DevTools

| Onglet | Quoi vérifier |
|---|---|
| Console | Pas d'erreurs JS |
| Network | `geocoding-api.open-meteo.com`, `api.open-meteo.com`, `air-quality-api.open-meteo.com` en 200 |
| Application → Manifest | Nom, icône, `standalone` corrects |
| Application → Service Workers | `sw.js` activé |
| Application → Cache Storage | `aether-v18` avec les assets |
| Application → Local Storage | `lastPlace`, `unit` sauvegardés |

### Tests automatisés possibles

- Tests unitaires : `toTemp`, `fmtTemp`, `fmtSpeed`, `weatherGroup`, `wmoIcon`
- Tests E2E : Playwright/Cypress pour recherche, rendu et offline
- Lighthouse : PWA, accessibilité, performances

---

## 16. Glossaire

| Terme | Définition |
|---|---|
| API | Interface de programmation permettant la communication entre applications |
| REST | Style d'architecture API basé sur HTTP et JSON |
| JSON | Format d'échange de données structuré |
| DOM | Document Object Model — représentation de la page en objets JS |
| PWA | Progressive Web App — site installable comme une app native |
| Service Worker | Script background interceptant les requêtes réseau |
| Cache-first | Stratégie servant d'abord le cache, puis le réseau |
| Cache Storage | Stockage du navigateur utilisé par le Service Worker |
| Manifest | Fichier JSON décrivant l'app pour l'installation |
| CORS | Cross-Origin Resource Sharing — sécurité des requêtes cross-domain |
| HTTPS | HTTP sécurisé, obligatoire pour les PWA en production |
| Geocoding | Conversion nom/adresse → coordonnées GPS |
| Debounce | Retard volontaire pour limiter la fréquence d'exécution |
| localStorage | Stockage clé-valeur persistant côté navigateur |
| Canvas 2D | API de dessin bitmap dans le navigateur |
| SVG | Format vectoriel utilisé ici pour les icônes inline |
| WMO | Organisation Météorologique Mondiale — standard des codes météo |
| AQI | Air Quality Index — indice de qualité de l'air |
| Standalone | Mode d'affichage PWA sans UI navigateur |

---

## 17. Questions du professeur

### "C'est quoi une PWA ?"

Une Progressive Web App utilise des technologies web modernes — notamment
Service Worker et Manifest — pour offrir une expérience proche d'une app
native : installable, plein écran, partiellement fonctionnelle hors-ligne.

### "Différence entre site web et PWA ?"

| Critère | Site web | PWA |
|---|---|---|
| Accès | Onglet navigateur | Icône installée |
| UI | Barre d'adresse/onglets | Mode `standalone` |
| Internet | Requis | Interface dispo offline |
| Installation | Non | Oui |
| Technologies | HTML/CSS/JS | + Manifest + Service Worker |

### "Pourquoi pas de backend ?"

Open-Meteo est une API publique, gratuite et CORS-enabled : le navigateur
peut l'appeler directement. Il n'y a pas de serveur applicatif ni de base de
données à maintenir. C'est un exemple de système distribué client-serveur.

### "C'est quoi `async/await` ?"

`async` marque une fonction contenant des opérations asynchrones.
`await` suspend l'exécution jusqu'à la résolution d'une promesse, évitant les
race conditions sur les données API.

### "C'est quoi le debounce ?"

Le debounce retarde l'exécution d'une fonction jusqu'à ce que l'utilisateur
s'arrête de déclencher l'événement. Ici, on attend 300 ms après la dernière
frappe avant d'appeler le géocodage.

### "Comment le Service Worker permet le offline ?"

Le SW intercepte les requêtes. Si la ressource est en cache, il la sert sans
internet ; sinon il va sur le réseau et peut sauvegarder la réponse. Pour les
navigations sans connexion, il retourne `offline.html`.

### "Pourquoi `event.preventDefault()` ?"

Sans cela, soumettre un formulaire recharge la page. `preventDefault()`
permet de gérer la recherche en JavaScript sans rechargement.

### "`localStorage` vs `sessionStorage` ?"

`localStorage` persiste entre les sessions ; `sessionStorage` est effacé à la
fermeture de l'onglet. AETHER utilise `localStorage` pour `lastPlace` et
`unit`.

### "Comment déployer en production ?"

Sur un hébergeur statique avec HTTPS : GitHub Pages, Netlify, Vercel,
Firebase Hosting. Il faut conserver `sw.js` à la racine et penser à
incrémenter `CACHE_NAME` à chaque mise à jour.

### "Limites du projet ?"

- Les données météo live nécessitent internet
- Icône SVG : certains vieux navigateurs préfèrent PNG
- `localStorage` n'est pas chiffré
- Tests manuels uniquement pour l'instant
- Le cache-first peut conserver des réponses API ; une stratégie
  network-first pour Open-Meteo serait une amélioration possible
- Google Fonts dépend d'un CDN externe, avec fallback système

### "Évolutions possibles ?"

- Notifications météo
- Graphiques plus riches
- Plusieurs villes favorites
- Carte interactive
- Tests unitaires/E2E
- Cache réseau plus fin pour les API live

---

## Auteur

Projet réalisé dans le cadre du module **Web Technologies & Distributed
Architectures**.

**Technologies :** HTML5 · CSS3 · JavaScript ES6+ · Open-Meteo APIs ·
Service Worker · Web App Manifest · localStorage · Canvas 2D · SVG ·
Google Fonts · Flexbox · Grid · Animations CSS

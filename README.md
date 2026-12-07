# AETHER 🌦️

> Application météo **installable (PWA)** — Projet universitaire
> *Web Technologies & Distributed Architectures*
>
> **Stack :** HTML5 · CSS3 · JavaScript vanilla · Open-Meteo API · Service Worker · Web App Manifest

---

## 📑 Table des matières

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

**AETHER** est une Progressive Web App (PWA) météo. Elle offre une
expérience identique à une application native (icône sur le bureau,
plein écran, mode hors-ligne) tout en étant composée uniquement de
**HTML + CSS + JavaScript** — sans framework, sans backend, sans base
de données.

### Objectifs pédagogiques

- Comprendre le triptyque **HTML / CSS / JS** et leurs interactions
- Consommer une **API REST** externe (Open-Meteo)
- Mettre en œuvre les concepts **PWA** : manifest, service worker, offline
- Manipuler le **DOM**, les **événements**, le **stockage local**
- Appliquer les principes des **systèmes distribués** : client, API,
  requêtes HTTP, JSON, cache

---

## 2. Fonctionnalités détaillées

| # | Fonctionnalité | Description technique | Fichier |
|---|---|---|---|
| 1 | Recherche de ville | Géocodage via `geocoding-api.open-meteo.com` | `js/app.js` |
| 2 | Suggestions automatiques | Debounce 300ms + dropdown cliquable | `js/app.js` |
| 3 | Météo actuelle | Température, icône, vent, humidité | `js/app.js` |
| 4 | Prévisions horaires | Température, état du ciel et probabilité de pluie pour les 6 prochaines heures | `js/app.js` |
| 5 | Prévisions 7 jours | Max/min quotidiens + icônes | `js/app.js` |
| 6 | Bascule °C / °F | Conversion + mémorisation `localStorage` | `js/app.js` |
| 7 | Mémorisation ville | Dernière ville rechargée au démarrage | `js/app.js` |
| 8 | Géolocalisation | `navigator.geolocation` en fallback | `js/app.js` |
| 9 | Mode hors-ligne | Cache-first + page `offline.html` | `sw.js` |
| 10 | Installation PWA | Manifest + icône + `standalone` | `manifest.json` |
| 11 | Design responsive | Tableau de bord sombre, prévisions horaires et mise en page PC/mobile | `css/style.css` |
| 12 | Effets météo animés | Particules canvas : pluie, neige, étoiles, brume, éclairs d'orage | `js/app.js` |
| 13 | Courbe 24 h | Température + probabilités de pluie sur canvas 2D | `js/app.js` |
| 14 | Données enrichies | Ressenti, UV, pression, rafales, lever/coucher, durée du jour | `js/app.js` |
| 15 | Qualité de l'air | 2ᵉ API Open-Meteo (US AQI + PM2.5), code couleur | `js/app.js` |
| 16 | Panneau pédagogique | Explication du temps + lexique météo interactif | `index.html`, `js/app.js` |

---

## 3. Stack technique

| Technologie | Version/Type | Rôle |
|---|---|---|
| HTML5 | Standard | Structure sémantique de la page |
| CSS3 | Standard | Tableau de bord responsive, grille, dégradés et micro-interactions |
| JavaScript | ES6+ vanilla | Logique métier, DOM, fetch, events |
| Open-Meteo | API REST gratuite | Données météo (sans clé API) |
| Web App Manifest | JSON | Configuration d'installation PWA |
| Service Worker | JS | Cache, offline, interception réseau |
| localStorage | Web API | Persistance clé-valeur côté client |
| Google Fonts | CDN | Typographie (Inter) |

> **Ce qui n'est PAS utilisé** : React, Vue, Angular, Node.js backend,
> Express, bases de données, bundlers (Webpack/Vite), npm packages.
> Le projet est volontairement minimal pour la compréhension.

---

## 4. Architecture & systèmes distribués

```
┌──────────────────────────────────────────────────────────┐
│                      NAVIGATEUR                          │
│                                                           │
│  ┌─────────┐   lien     ┌──────────┐                     │
│  │ index   │───────────►│css/style│  (design)            │
│  │ .html   │            └──────────┘                     │
│  │         │   script    ┌──────────┐                     │
│  │         │───────────►│ js/app.js│                     │
│  │         │            └────┬─────┘                     │
│  │         │                 │ fetch() HTTP/HTTPS        │
│  │         │                 ▼                           │
│  │         │          ┌─────────────┐                    │
│  │         │          │  Open-Meteo │  (API externe)     │
│  │         │          │  API (REST) │                    │
│  │         │          └─────────────┘                    │
│  │         │                                            │
│  │         │   register  ┌──────────┐                    │
│  │         │───────────►│   sw.js  │                    │
│  │         │            └────┬─────┘                    │
│  │         │                 │                           │
│  │         │            ┌────▼─────┐                    │
│  │         │            │  Cache   │  (Cache Storage API)│
│  │         │            │ Storage  │                    │
│  └─────────┘            └──────────┘                    │
│                                                           │
│  manifest.json ──► config PWA (installable)              │
└──────────────────────────────────────────────────────────┘
```

### Concepts des systèmes distribués illustrés

| Concept | Application dans AETHER |
|---|---|
| **Client-serveur** | Le navigateur (client) appelle l'API Open-Meteo (serveur) |
| **API REST** | Endpoints HTTP GET retournant du JSON |
| **Sérialisation** | Les données sont échangangées en JSON |
| **Cache distribué** | Le Service Worker met en cache côté client |
| **Résilience** | `try/catch`, `offline.html`, messages d'erreur |
| **Latence** | `debounce` pour limiter les requêtes API |
| **Statelessness** | Chaque requête API est indépendante |

---

## 5. Structure des fichiers

Le projet est organisé en dossiers par responsabilité :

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
│   └── app.js          → Toute la logique (JavaScript)
│
└── img/
    └── icon.svg        → Icône de l'application
```

> ⚠️ **`sw.js` doit rester à la racine** : un Service Worker ne contrôle
> que son propre dossier et ses sous-dossiers (son "scope"). S'il était
> dans `js/`, il ne pourrait pas intercepter les requêtes de `index.html`.

**Règle de communication :**

- `index.html` lie `css/style.css` (`<link rel="stylesheet">`)
- `index.html` lie `manifest.json` (`<link rel="manifest">`)
- `index.html` charge `js/app.js` (`<script src="js/app.js">`)
- `js/app.js` enregistre `sw.js` (`navigator.serviceWorker.register`)
- `manifest.json` référence `img/icon.svg` et `index.html`
- `sw.js` met en cache tous les fichiers essentiels

---

## 6. Le HTML — index.html

### Structure générale

```html
<!DOCTYPE html>
<html lang="fr">
<head>
  <!-- Méta-informations : charset, viewport, titre, liens CSS/manifest -->
</head>
<body>
  <main class="card dashboard">
    <!-- Barre d'outils, météo actuelle, prévisions horaires et semaine -->
  </main>
  <script src="js/app.js"></script>
</body>
</html>
```

### Éléments clés et leurs `id`

| Élément HTML | `id` | Rôle | Rempli par |
|---|---|---|---|
| `<form>` | `search` | Formulaire de recherche | `js/app.js` écoute `submit` |
| `<input>` | `q` | Champ texte ville | `js/app.js` lit `.value` |
| `<ul>` | `suggestions` | Liste suggestions | `js/app.js` remplit `.innerHTML` |
| `<p>` | `city` | Nom de la ville | `js/app.js` écrit `.textContent` |
| `<span>` | `icon` | Icône météo | `js/app.js` (emoji) |
| `<span>` | `temp` | Température | `js/app.js` (ex: "22°") |
| `<p>` | `desc` | Description temps | `js/app.js` |
| `<span>` | `wind` | Vitesse vent | `js/app.js` |
| `<span>` | `humidity` | Humidité | `js/app.js` |
| `<ul>` | `hourly` | Prévisions des six prochaines heures | `js/app.js` → `renderHourly()` |
| `<ul>` | `forecast` | Prévisions 7 jours | `js/app.js` → `renderForecast()` |
| `<button>` | `unit` | Bascule °C/°F | `js/app.js` écoute `click` |
| `<button>` | `refresh` | Actualiser | `js/app.js` écoute `click` |

### Bonnes pratiques HTML utilisées

- `lang="fr"` → accessibilité + SEO
- `charset="UTF-8"` → accents corrects
- `viewport` → responsive mobile
- `aria-label` → accessibilité lecteur d'écran
- `autocomplete="off"` → pas de suggestions navigateur sur le champ
- `<main>`, `<section>`, `<header>` → HTML sémantique

---

## 7. Le CSS — css/style.css

### Philosophie de design

Le tableau de bord utilise une palette sombre, des panneaux contrastés,
une illustration météo lumineuse et une grille qui passe de deux colonnes
sur grand écran à une colonne sur écran étroit. Les prévisions horaires et
hebdomadaires se réorganisent également pour rester lisibles sur mobile.

### Techniques CSS utilisées

| Technique | Exemple | Effet |
|---|---|---|
| Flexbox | `display: flex` + `justify-content` | Alignement horizontal/vertical |
| Animations | `@keyframes` + `animation` | Nuages flottants, carte entrée, icône |
| Transitions | `transition: transform 0.15s` | Effets au survol fluides |
| Dégradés | `linear-gradient` | Fond animé, titre, boutons |
| Media queries | `@media (max-width: 900px/600px/380px)` | Grille tablette et mises en page mobile |
| Pseudo-éléments | `::before`, `::after` | Reflets et décors météo |
| `clamp()` | `clamp()` | Typographie, espacements et illustration adaptatifs |

### Palette de couleurs

```
Fond          : #090a11  (arrière-plan)
Panneaux      : #14151e  (cartes et prévisions)
Ambre         : #f4bd83  (accents et météo principale)
Texte         : #f4f3f8  (contenu principal)
```

---

## 8. Le JavaScript — js/app.js

### Structure du fichier (9 sections)

```js
// 1. OUTILS      : $, WMO, DAYS, unit, toTemp, fmtTemp, fmtSpeed, hhmm
// 2. GÉOCODAGE   : geocode(name) → coordonnées
// 3. MÉTÉO       : loadWeather(place), renderHourly, drawCurve,
//                  renderForecast, renderEnv, renderInsight, loadAir
// 4. FX CANVAS   : particules animées (pluie, neige, brume, orage)
// 5. RECHERCHE   : submit, suggestions, debounce, clic suggestion
// 6. BOUTONS     : refresh, °C/°F
// 7. GÉOLOCALISATION : detectLocation()
// 8. DÉMARRAGE + redimensionnement
// 9. SERVICE WORKER
```

### Fonction `geocode(name, count)`

```js
async function geocode(name, count = 1) {
  const url =
    'https://geocoding-api.open-meteo.com/v1/search' +
    '?name=' + encodeURIComponent(name) +
    '&count=' + count + '&language=fr&format=json';

  const data = await (await fetch(url)).json();
  return data.results || [];
}
```

- `async` : fonction contenant des `await`
- `await fetch(url)` : attend la réponse HTTP
- `await response.json()` : parse le JSON
- `encodeURIComponent` : encode les espaces et caractères spéciaux
- `count` : nombre de résultats (1 pour recherche, 5 pour suggestions)

### Fonction `loadWeather(place)`

```js
async function loadWeather(place) {
  // 1. Sauvegarde la ville dans localStorage
  lastPlace = place;
  localStorage.setItem('lastPlace', JSON.stringify(place));

  // 2. Affiche "⏳" pendant le chargement
  $('city').textContent = place.name + ', ' + place.country + ' ⏳';

  // 3. Construit l'URL de l'API météo
  const url = '...forecast?latitude=...&longitude=...' +
    '&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m' +
    '&hourly=temperature_2m,weather_code,precipitation_probability' +
    '&daily=weather_code,temperature_2m_max,temperature_2m_min' +
    '&timezone=auto&forecast_days=7';

  // 4. Fetch + parse
  const data = await (await fetch(url)).json();
  const c = data.current;

  // 5. Traduit le code météo
  const info = WMO[c.weather_code] || ['❓', 'Inconnu'];

  // 6. Remplit le DOM
  $('icon').textContent = info[0];
  $('temp').textContent = fmtTemp(c.temperature_2m);
  $('desc').textContent = info[1];
  $('wind').textContent = ...;
  $('humidity').textContent = c.relative_humidity_2m + '%';
  $('city').textContent = place.name + ', ' + place.country;

  // 7. Prévisions horaires et journalières
  renderHourly(data.hourly, data.current.time);
  renderForecast(data.daily);
}
```

### Debounce pour les suggestions

```js
let debounceTimer;
$('q').addEventListener('input', () => {
  clearTimeout(debounceTimer);   // annule le timer précédent
  const q = $('q').value.trim();
  if (q.length < 3) { hideSuggestions(); return; }

  debounceTimer = setTimeout(async () => {
    const results = await geocode(q, 5);
    // ...affiche les suggestions
  }, 300);   // attend 300ms après la dernière frappe
});
```

**Pourquoi ?** Sans debounce, chaque lettre tapée déclencherait une requête
API → surcharge + lag. Avec, on attend que l'utilisateur arrête de taper.

### La table WMO

Open-Meteo utilise des **codes numériques** (standard WMO) :

| Code | Signification | Icône | Texte |
|---|---|---|---|
| 0 | Ciel dégagé | ☀️ | Ciel dégagé |
| 1 | Plutôt dégagé | 🌤️ | Plutôt dégagé |
| 2 | Partiellement nuageux | ⛅ | Partiellement nuageux |
| 3 | Couvert | ☁️ | Couvert |
| 45/48 | Brouillard | 🌫️ | Brouillard |
| 51-55 | Bruine | 🌦️ | Bruine |
| 61-65 | Pluie | 🌧️ | Pluie |
| 71-75 | Neige | 🌨️ | Neige |
| 80-82 | Averses | 🌦️/⛈️ | Averses |
| 95-99 | Orage | ⛈️ | Orage |

---

## 9. L'API Open-Meteo

### Pourquoi Open-Meteo ?

- ✅ **Gratuite** sans clé API
- ✅ **CORS** activé → appelable depuis le navigateur
- ✅ Données actuelles + prévisions 16 jours
- ✅ Deux endpoints utiles : géocodage + météo

### Endpoint 1 : Géocodage

```
GET https://geocoding-api.open-meteo.com/v1/search
    ?name=paris&count=5&language=fr&format=json
```

Réponse :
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

### Endpoint 2 : Météo

```
GET https://api.open-meteo.com/v1/forecast
    ?latitude=48.85&longitude=2.35
    &current=temperature_2m,relative_humidity_2m,apparent_temperature,
            is_day,precipitation,weather_code,pressure_msl,
            wind_speed_10m,wind_direction_10m,wind_gusts_10m
    &hourly=temperature_2m,weather_code,precipitation_probability
    &daily=weather_code,temperature_2m_max,temperature_2m_min,
           sunrise,sunset,uv_index_max,precipitation_sum,wind_speed_10m_max
    &timezone=auto&forecast_days=7
```

### Endpoint 3 : Qualité de l'air (2ᵉ API, non bloquante)

```
GET https://air-quality-api.open-meteo.com/v1/air-quality
    ?latitude=48.85&longitude=2.35
    &current=us_aqi,pm2_5&timezone=auto
```

→ US AQI (0-300+) coloré : vert ≤ 50, orange ≤ 100, rouge au-delà ;
PM2.5 en µg/m³. Si l'appel échoue, le reste de l'app fonctionne
normalement (`.catch()` silencieux).

Réponse (extrait) :
```json
{
  "current": {
    "temperature_2m": 12.3,
    "relative_humidity_2m": 65,
    "weather_code": 61,
    "wind_speed_10m": 14.2,
    "time": "2026-12-03T14:00"
  },
  "hourly": {
    "time": ["2026-12-03T14:00", "2026-12-03T15:00", "..."],
    "temperature_2m": [12.3, 12.0, "..."],
    "weather_code": [61, 61, "..."],
    "precipitation_probability": [65, 72, "..."]
  },
  "daily": {
    "time": ["2026-12-03", "2026-12-04", ...],
    "weather_code": [61, 3, 0, ...],
    "temperature_2m_max": [14.1, 11.2, 9.5, ...],
    "temperature_2m_min": [8.4, 5.1, 3.2, ...]
  }
}
```

### Paramètres utiles

| Paramètre | Effet |
|---|---|
| `latitude`, `longitude` | Coordonnées GPS (obligatoires) |
| `current` | Variables météo actuelles |
| `hourly` | Température, code météo et probabilité de pluie heure par heure |
| `daily` | Variables prévisions journalières |
| `timezone=auto` | Fuseau horaire automatique |
| `forecast_days=7` | Nombre de jours de prévision |
| `temperature_unit=fahrenheit` | Alternative à la conversion JS |
| `wind_speed_unit=mph` | Alternative pour le vent |

---

## 10. La PWA — manifest.json

### Rôle

Le manifeste est la **carte d'identité** de l'app. Sans lui, pas
d'installation possible.

### Champ par champ

```json
{
  "name": "AETHER",              // Nom complet (paramètres)
  "short_name": "AETHER",        // Nom sous l'icône
  "description": "...",             // Description
  "start_url": "./index.html",      // Page au lancement
  "display": "standalone",          // ← SANS barre d'adresse !
  "background_color": "#87ceeb",    // Fond splash screen
  "theme_color": "#0b3d91",         // Couleur barre titre
  "icons": [{                        // Icônes de l'app
    "src": "img/icon.svg",
    "sizes": "any",
    "type": "image/svg+xml",
    "purpose": "any"
  }]
}
```

### `"display": "standalone"` — LE point clé

| Valeur | Effet |
|---|---|
| `browser` | S'ouvre dans un onglet normal |
| `standalone` | **Plein écran, sans UI navigateur** |
| `fullscreen` | Comme standalone + pas de statut bar |
| `minimal-ui` | UI minimale (back, refresh) |

---

## 11. Le Service Worker — sw.js

### Qu'est-ce qu'un Service Worker ?

Script JS qui tourne **en arrière-plan**, indépendant de la page.
Il peut intercepter **toutes les requêtes réseau** de l'app et
répondre depuis le cache au lieu d'internet.

### Cycle de vie complet

```
1ère visite :
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   install   │────►│  activate   │────►│   fetch     │
│             │     │             │     │  (boucle)   │
│ Ouvre cache │     │ Nettoie     │     │ Intercepte  │
│ addAll()    │     │ anciens     │     │ chaque      │
│ skipWaiting │     │ caches      │     │ requête     │
└─────────────┘     └─────────────┘     └─────────────┘
                                              │
                                              ▼
                                    ┌─────────────────┐
                                    │ Cache d'abord : │
                                    │ 1. caches.match │
                                    │ 2. sinon fetch  │
                                    │ 3. sinon offline│
                                    └─────────────────┘
```

### Code commenté

```js
self.addEventListener('install', event => {
  event.waitUntil(                      // attend la fin avant d'installer
    caches.open(CACHE_NAME).then(cache =>
      cache.addAll(ASSETS)              // télécharge les 6 fichiers
    )
  );
  self.skipWaiting();                   // active immédiatement
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(                      // supprime anciens caches
        keys.filter(k => k !== CACHE_NAME)
            .map(k => caches.delete(k))
      )
    )
  );
  self.clients.claim();                 // contrôle les pages ouvertes
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;        // 1. Cache hit → servir

      return fetch(event.request).then(response => {
        const clone = response.clone();  // 2. Internet → sauvegarder
        caches.open(CACHE_NAME).then(cache =>
          cache.put(event.request, clone)
        );
        return response;
      }).catch(() => {
        // 3. Pas d'internet → page offline
        if (event.request.mode === 'navigate') {
          return caches.match('./offline.html');
        }
      });
    })
  );
});
```

### Points techniques importants

- **`event.waitUntil()`** : empêche l'installation/activation tant que la
  promesse n'est pas résolue → garantit que le cache est prêt
- **`self.skipWaiting()`** : force l'activation immédiate sans attendre
  la fermeture de toutes les pages
- **`self.clients.claim()`** : prend le contrôle des pages déjà ouvertes
- **`response.clone()`** : une réponse ne peut être lue qu'une fois →
  on clone pour le cache, l'original continue vers la page
- **`event.request.mode === 'navigate'`** : détecte si c'est une
  navigation (changement de page) vs une ressource (image, CSS...)

### ⚠️ Limites du Service Worker

| Limite | Explication |
|---|---|
| HTTPS requis | Obligatoire en production (sauf localhost) |
| `file://` interdit | Il faut un serveur HTTP |
| Première visite | Nécessite internet pour remplir le cache |
| Données live | L'API nécessite internet même si l'UI est offline |
| Scope | Le SW contrôle uniquement son dossier et sous-dossiers |

---

## 12. La page hors-ligne — offline.html

Page HTML simple affichée quand **aucune connexion internet** n'est
disponible. Elle est mise en cache par le Service Worker, donc elle
peut s'afficher même sans réseau.

Elle contient :
- Message "Pas de connexion"
- Explication que l'interface fonctionne offline mais pas les données live
- Bouton "Réessayer" (`location.reload()`)
- Lien retour à l'accueil

---

## 13. Installation de l'application

### Sur ordinateur (Chrome / Edge)

1. Lancer le serveur : `npx serve -l 3000 .`
2. Ouvrir `http://localhost:3000`
3. Cliquer sur l'icône d'installation dans la barre d'adresse
   (ou menu ⋮ → "Installer AETHER")
4. L'app s'ouvre **sans barre d'adresse** → mode `standalone`

### Sur smartphone

| Plateforme | Méthode |
|---|---|
| Android/Chrome | Menu ⋮ → "Ajouter à l'écran d'accueil" / "Installer" |
| iOS/Safari | Partager → "Sur l'écran d'accueil" |

### Critères d'installabilité PWA

| Critère | Statut |
|---|---|
| Manifest valide | ✅ `manifest.json` |
| Service Worker avec `fetch` handler | ✅ `sw.js` |
| HTTPS ou localhost | ✅ `localhost:3000` |
| Icônes | ✅ `img/icon.svg` |
| `start_url` + `display` | ✅ `./index.html`, `standalone` |
| Pas de mixed content | ✅ tout en HTTPS |

---

## 14. Lancer le projet

### Méthode 1 : npx serve (recommandée)

```bash
cd AETHER
npx serve -l 3000 .
# → http://localhost:3000
```

### Méthode 2 : Live Server (VS Code)

1. Ouvrir le dossier `AETHER` dans VS Code
2. Clic droit sur `index.html` → "Open with Live Server"
3. Auto-reload à chaque sauvegarde

### Méthode 3 : Python

```bash
cd AETHER
python -m http.server 8000
# → http://localhost:8000
```

### Méthode 4 : Node.js simple

```bash
cd AETHER
npx http-server -p 3000
```

---

## 15. Tests & vérifications

### Checklist de test manuel

- [ ] Le tableau de bord s'affiche correctement sur un écran PC
- [ ] La mise en page s'adapte aux vues tablette et mobile
- [ ] Le champ de recherche accepte la saisie
- [ ] Les suggestions apparaissent après 3 caractères
- [ ] Cliquer sur une suggestion charge la météo
- [ ] La température, icône, vent, humidité s'affichent
- [ ] Les prévisions des six prochaines heures s'affichent
- [ ] La courbe de température 24 h se dessine (canvas)
- [ ] Les particules météo bougent (pluie/neige/étoiles selon la météo)
- [ ] Le panneau "Pourquoi ce temps ?" affiche une explication
- [ ] Lever/coucher du soleil, durée du jour et UV max s'affichent
- [ ] La qualité de l'air (AQI) s'affiche en code couleur
- [ ] Le lexique météo s'ouvre au clic
- [ ] Les prévisions 7 jours s'affichent
- [ ] Le bouton °C/°F bascule l'unité
- [ ] Le bouton Actualiser recharge la météo
- [ ] La ville est mémorisée au rechargement
- [ ] L'app s'installe (icône dans la barre d'adresse)
- [ ] L'app installée s'ouvre en plein écran
- [ ] Mode hors-ligne : F12 → Network → Offline → recharger → page s'affiche

### Vérification dans DevTools

| Onglet | Quoi vérifier |
|---|---|
| **Console** | Pas d'erreurs JS (F12 → Console) |
| **Network** | Requêtes vers `api.open-meteo.com` (status 200) |
| **Application → Manifest** | Infos de l'app correctes |
| **Application → Service Workers** | `sw.js` activé et running |
| **Application → Cache Storage** | `aether-v8` avec les fichiers |
| **Application → Local Storage** | `lastPlace`, `unit` sauvegardés |

### Tests automatisés possibles (non implémentés)

- Tests unitaires des fonctions `toTemp`, `fmtTemp`, `WMO`
- Tests E2E avec Playwright/Cypress
- Lighthouse pour les performances et PWA

---

## 16. Glossaire

| Terme | Définition |
|---|---|
| **API** | Interface de programmation — permet à deux applications de communiquer |
| **REST** | Style d'architecture API utilisant HTTP (GET, POST...) et JSON |
| **JSON** | Format d'échange de données (texte structuré) |
| **DOM** | Document Object Model — représentation de la page en objets JS |
| **PWA** | Progressive Web App — site installable comme une app native |
| **Service Worker** | Script background qui intercepte les requêtes réseau |
| **Cache** | Stockage local temporaire pour accélérer/permettre offline |
| **Manifest** | Fichier JSON décrivant l'app pour l'installation |
| **CORS** | Cross-Origin Resource Sharing — sécurité des requêtes cross-domain |
| **HTTPS** | HTTP sécurisé (chiffrement) — obligatoire pour les PWA en prod |
| **Geocoding** | Conversion adresse/nom → coordonnées GPS |
| **Debounce** | Technique pour limiter la fréquence d'exécution d'une fonction |
| **localStorage** | Stockage clé-valeur persistant dans le navigateur |
| **Glassmorphism** | Style UI : surfaces translucides avec flou d'arrière-plan |
| **Flexbox** | Module CSS de mise en page en une dimension |
| **Responsive** | S'adapte à toutes les tailles d'écran |
| **WMO** | Organisation Météorologique Mondiale — standard des codes météo |
| **Standalone** | Mode d'affichage PWA sans UI navigateur |
| **SPA** | Single Page Application — pas de rechargement de page |

---

## 17. Questions du professeur

### ❓ "C'est quoi une PWA ?"

Une **Progressive Web App** est un site web qui utilise des technologies
modernes (Service Worker, Manifest) pour offrir une expérience
identique à une application native : installable, plein écran,
fonctionnant hors-ligne.

### ❓ "Différence entre site web et PWA ?"

| Critère | Site web | PWA |
|---|---|---|
| Accès | Onglet navigateur | Icône sur le bureau |
| UI | Barre d'adresse, onglets | Plein écran (`standalone`) |
| Internet | Requis | Interface dispo offline |
| Installation | Non | Oui |
| Technologie | HTML/CSS/JS | + Manifest + Service Worker |

### ❓ "Pourquoi pas de backend ?"

L'API Open-Meteo est **publique, gratuite et CORS-enabled** → le
navigateur peut l'appeler directement. Pas besoin de serveur
intermédiaire. C'est un exemple parfait de **système distribué
client-serveur** : le client (navigateur) communique directement avec
le serveur (API Open-Meteo).

### ❓ "C'est quoi `async/await` ?"

`async` = fonction qui peut contenir `await`. `await` = "suspend
l'exécution jusqu'à ce que la promesse soit résolue". Sans `await`,
le code continuerait avant d'avoir les données → race condition.

### ❓ "C'est quoi le debounce ?"

Technique qui **retarde l'exécution** d'une fonction jusqu'à ce que
l'utilisateur arrête de déclencher des événements. Ici : on attend
300ms après la dernière frappe avant d'appeler l'API de géocodage.

### ❓ "Comment le Service Worker permet le offline ?"

Le SW intercepte chaque requête. Si la ressource est en cache → il la
sert sans internet. Si non → il va sur internet et la sauvegarde pour
la prochaine fois. Résultat : l'interface fonctionne même sans réseau.

### ❓ "Pourquoi `event.preventDefault()` ?"

Sans ça, soumettre un formulaire HTML **recharge la page** par défaut.
`preventDefault()` annule ce comportement pour permettre une SPA
(Single Page Application) où tout est géré en JavaScript.

### ❓ "C'est quoi `localStorage` vs `sessionStorage` ?"

- `localStorage` : persiste **entre les sessions** (jusqu'à suppression)
- `sessionStorage` : effacé à la fermeture de l'onglet

On utilise `localStorage` pour mémoriser la ville et l'unité.

### ❓ "Comment déployer en production ?"

N'importe quel hébergeur statique avec **HTTPS** : GitHub Pages,
Netlify, Vercel, Firebase Hosting. Glisser-déposer le dossier = déployé.

### ❓ "Limites du projet ?"

- Les données météo live nécessitent internet (normal)
- Icône SVG (certains vieux navigateurs préfèrent PNG)
- Pas de tests unitaires automatisés
- `localStorage` non chiffré (données non sensibles)
- Pas de notifications push

### ❓ "Évolutions possibles ?"

- Notifications météo (API Notifications)
- Multi-villes favorites
- Carte interactive (Leaflet.js)
- Tests unitaires (Jest)
- Backend pour cache serveur

---

## 📝 Auteur

Projet réalisé dans le cadre du module **Web Technologies &
Distributed Architectures** — HTML5, CSS3, JavaScript vanilla, PWA.

**Technologies utilisées :** HTML5 · CSS3 · JavaScript ES6+ ·
Open-Meteo API · Service Worker · Web App Manifest · localStorage ·
Google Fonts · Flexbox · Animations CSS · Glassmorphism

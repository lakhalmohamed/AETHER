/* ============================================================
   Fichier : sw.js (Service Worker)
   - Sauvegarde les fichiers de l'app dans un cache local
   - Permet d'ouvrir l'app SANS internet
   - Affiche offline.html si pas de connexion
   ============================================================ */

// Nom du cache : incrémenter la version à chaque mise à jour (v1 → v2)
const CACHE_NAME = 'aether-v6';

// Fichiers essentiels sauvegardés dès la 1re visite
// ⚠️ sw.js DOIT rester à la racine : un Service Worker ne contrôle
//    que son propre dossier et ses sous-dossiers ("scope").
const ASSETS = [
  './index.html',
  './offline.html',   // page hors-ligne
  './presentation.html', // slides de présentation
  './css/style.css',
  './js/app.js',
  './manifest.json',
  './img/icon.svg',
];

// ---------- ÉVÉNEMENT install : 1re visite ----------
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
  );
  self.skipWaiting(); // active le SW immédiatement
});

// ---------- ÉVÉNEMENT activate : après installation ----------
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      // Supprime les anciens caches (versions précédentes)
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim(); // prend le contrôle des pages ouvertes
});

// ---------- ÉVÉNEMENT fetch : chaque requête réseau ----------
self.addEventListener('fetch', event => {
  // On ne gère que les requêtes GET (pas les POST etc.)
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;   // 1) trouvé en cache → on sert

      // 2) pas en cache → internet
      return fetch(event.request).then(response => {
        // On met la réponse en cache pour la prochaine fois
        const clone = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        return response;
      }).catch(() => {
        // 3) PAS D'INTERNET → on affiche la page hors-ligne
        if (event.request.mode === 'navigate') {
          return caches.match('./offline.html');
        }
      });
    })
  );
});

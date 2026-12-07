/* ============================================================
   Fichier : js/icons.js — bibliothèque d'icônes SVG d'AETHER
   Style "stroke" type Lucide/Feather : contour fin, currentColor,
   viewBox 24×24. Zéro dépendance, rendu net sur tous les OS.
   Usage : svgIcon('sun', 'ic-lg') → chaîne HTML <svg>…</svg>
   ============================================================ */

const ICONS = {
  // ---------- Météo ----------
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
  moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
  cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
  cloudSun: '<circle cx="8.5" cy="8.5" r="2"/><path d="M8.5 3.5v1.5M8.5 12.5v1.5M3.5 8.5h1.5M12.5 8.5h1.5"/><path d="M17.5 21H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
  cloudMoon: '<path d="M9.8 6.2A5.5 5.5 0 1 0 17.5 12.9a4.2 4.2 0 0 1-7.7-6.7z"/><path d="M17.5 21H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
  fog: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/><path d="M4 15h16M6 18h12"/>',
  cloudDrizzle: '<path d="M17.5 15H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/><path d="M8 18v2.5M12 19v2.5M16 18v2.5"/>',
  cloudRain: '<path d="M17.5 14H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/><path d="M8 17l-1 3M12 18l-1 3M16 17l-1 3"/>',
  cloudSnow: '<path d="M17.5 14H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/><circle cx="8" cy="18" r=".6"/><circle cx="12" cy="19" r=".6"/><circle cx="16" cy="18" r=".6"/><path d="M9.5 20.5h5"/>',
  cloudShowers: '<path d="M17.5 13H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/><path d="M8 16l-1 3M12 17l-1 3M16 16l-1 3"/><path d="M3 7h5a2.5 2.5 0 1 0-2.4-3.2"/>',
  cloudLightning: '<path d="M17.5 13H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/><path d="M12.8 22 7.5 13h4L9 5.5 17 14.5h-4.5L12.8 22z"/>',

  // ---------- UI ----------
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/>',
  mapPin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  compass: '<circle cx="12" cy="12" r="10"/><path d="m15.5 8.5-3 5-5 3 3-5z"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/>',
  droplets: '<path d="M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.85 7 5.3c-.29 1.55-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05z"/><path d="M12.56 6.6A10.97 10.97 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97"/>',
  gauge: '<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
  wind: '<path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2"/><path d="M9.6 4.6A2 2 0 1 1 11 8H2"/><path d="M12.6 19.4A2 2 0 1 0 14 16H2"/>',
  sunrise: '<path d="M12 4v8"/><path d="m8 8 4-4 4 4"/><path d="M2 17h20"/><path d="M7 13a5 5 0 0 1 10 0"/>',
  sunset: '<path d="M12 12v8"/><path d="m8 16 4 4 4-4"/><path d="M2 7h20"/><path d="M7 11a5 5 0 0 0 10 0"/>',
  calendar: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  lightbulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5A5.9 5.9 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
  circleHelp: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
  factory: '<path d="M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M17 18h1M12 18h1M7 18h1"/>',
  thermometer: '<path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z"/><path d="M12 9v4"/>',
  alertTriangle: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  xCircle: '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6M9 9l6 6"/>',
  loader: '<path d="M21 12a9 9 0 1 1-6.219-8.56"/>',
  sparkle: '<path d="M12 3l1.9 5.8L19.5 10l-5.6 1.2L12 17l-1.9-5.8L4.5 10l5.6-1.2z"/>',
  bookOpen: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
  arrowUp: '<path d="M12 19V5"/><path d="m5 12 7-7 7 7"/>',
  wifiOff: '<path d="M12 20h.01"/><path d="M8.5 16.43a5 5 0 0 1 7 0"/><path d="M5 12.86a10 10 0 0 1 4.17-2.17"/><path d="M2 8.82a15 15 0 0 1 4.66-2.53"/><path d="m3 3 18 18"/>',
};

// Retourne le SVG complet pour une icône nommée.
// cls : classes CSS de taille ('ic', 'ic-sm', 'ic-lg'...).
function svgIcon(name, cls = '') {
  const body = ICONS[name] || ICONS.circleHelp;
  return '<svg class="ic ' + cls + '" viewBox="0 0 24 24" fill="none" ' +
    'stroke="currentColor" stroke-width="2" stroke-linecap="round" ' +
    'stroke-linejoin="round" aria-hidden="true">' + body + '</svg>';
}

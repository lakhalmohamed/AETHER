/* ============================================================
   File: app.js — the brain of AETHER
   - City search (with auto suggestions)
   - Open-Meteo API: weather + air quality (2 REST calls)
   - Animated weather FX on canvas (rain, snow, storm...)
   - 24h temperature curve + educational "why" panel
   - °C / °F toggle, localStorage, geolocation, Service Worker
   ============================================================ */

// Shortcut to find an HTML element by id
const $ = id => document.getElementById(id);

// Translation table: Open-Meteo weather code → { icon, text }
// Icons are stroke SVGs from js/icons.js (see ICONS)
const WMO = {
  0:  { i: 'sun',           t: 'Clear sky' },
  1:  { i: 'cloudSun',      t: 'Mainly clear' },
  2:  { i: 'cloudSun',      t: 'Partly cloudy' },
  3:  { i: 'cloud',         t: 'Overcast' },
  45: { i: 'fog',           t: 'Fog' },
  48: { i: 'fog',           t: 'Rime fog' },
  51: { i: 'cloudDrizzle',  t: 'Light drizzle' },
  53: { i: 'cloudDrizzle',  t: 'Drizzle' },
  55: { i: 'cloudDrizzle',  t: 'Heavy drizzle' },
  56: { i: 'cloudDrizzle',  t: 'Freezing drizzle' },
  57: { i: 'cloudDrizzle',  t: 'Freezing drizzle' },
  61: { i: 'cloudRain',     t: 'Light rain' },
  63: { i: 'cloudRain',     t: 'Rain' },
  65: { i: 'cloudRain',     t: 'Heavy rain' },
  66: { i: 'cloudRain',     t: 'Freezing rain' },
  67: { i: 'cloudRain',     t: 'Freezing rain' },
  71: { i: 'cloudSnow',     t: 'Light snow' },
  73: { i: 'cloudSnow',     t: 'Snow' },
  75: { i: 'cloudSnow',     t: 'Heavy snow' },
  77: { i: 'cloudSnow',     t: 'Snow grains' },
  80: { i: 'cloudShowers',  t: 'Light showers' },
  81: { i: 'cloudShowers',  t: 'Showers' },
  82: { i: 'cloudShowers',  t: 'Violent showers' },
  85: { i: 'cloudSnow',     t: 'Snow showers' },
  86: { i: 'cloudSnow',     t: 'Snow showers' },
  95: { i: 'cloudLightning', t: 'Thunderstorm' },
  96: { i: 'cloudLightning', t: 'Storm + hail' },
  99: { i: 'cloudLightning', t: 'Violent thunderstorm' },
};

// Resolves the icon key for a WMO code, with night variants for clear skies
function wmoIcon(code, isDay = 1) {
  if (code === 0) return isDay ? 'sun' : 'moon';
  if (code === 1 || code === 2) return isDay ? 'cloudSun' : 'cloudMoon';
  return (WMO[code] || {}).i || 'cloud';
}
function wmoInfo(code) {
  return WMO[code] || { i: 'cloud', t: 'Unknown' };
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Temperature unit: 'C' or 'F' (persisted between sessions)
let unit = localStorage.getItem('unit') || 'C';

// Last displayed city (restored on startup)
let lastPlace = null;

// Convert °C → chosen unit
function toTemp(celsius) {
  return unit === 'F' ? celsius * 9 / 5 + 32 : celsius;
}
function fmtTemp(celsius) {
  return Math.round(toTemp(celsius)) + '°';
}
function fmtSpeed(kmh) {
  return Math.round(unit === 'F' ? kmh * 0.621371 : kmh) + (unit === 'F' ? ' mph' : ' km/h');
}
// "2026-12-05T07:12" → "07:12"
const hhmm = iso => iso ? iso.slice(11, 16) : '--:--';

// ============================================================
// 1. GEOCODING : city name → GPS coordinates
// ============================================================
async function geocode(name, count = 1) {
  const url =
    'https://geocoding-api.open-meteo.com/v1/search' +
    '?name=' + encodeURIComponent(name) +
    '&count=' + count + '&language=en&format=json';

  const data = await (await fetch(url)).json();
  return data.results || [];   // array of matching cities
}

// Weather group → drives page background AND canvas particles
function weatherGroup(code) {
  if ([0, 1, 2].includes(code)) return 'clear';   // sunny / partly cloudy
  if (code === 3) return 'cloud';                 // overcast
  if ([45, 48].includes(code)) return 'fog';      // fog
  if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return 'rain';
  if ([71, 73, 75, 77, 85, 86].includes(code)) return 'snow';
  return 'storm';                                 // thunderstorms 95-99
}

// ============================================================
// 2. WEATHER : coordinates → display
// ============================================================
async function loadWeather(place) {
  lastPlace = place;
  localStorage.setItem('lastPlace', JSON.stringify(place));
  $('city').textContent = place.name + ', ' + place.country + ' …';
  $('icon').innerHTML = svgIcon('loader', 'ic-spin');

  // Call 1/2 : full forecast (current + hourly + daily)
  const url =
    'https://api.open-meteo.com/v1/forecast' +
    '?latitude=' + place.latitude +
    '&longitude=' + place.longitude +
    // Current data : temperature, feels-like, humidity, wind, pressure...
    '&current=temperature_2m,relative_humidity_2m,apparent_temperature,' +
    'is_day,precipitation,weather_code,pressure_msl,' +
    'wind_speed_10m,wind_direction_10m,wind_gusts_10m' +
    // Hourly : for the 24h curve (+ is_day for day/night icons)
    '&hourly=temperature_2m,weather_code,precipitation_probability,is_day' +
    // Daily : sunrise/sunset, UV, rain totals, max wind
    '&daily=weather_code,temperature_2m_max,temperature_2m_min,' +
    'sunrise,sunset,uv_index_max,precipitation_sum,wind_speed_10m_max' +
    '&timezone=auto&forecast_days=7';

  const data = await (await fetch(url)).json();
  const c = data.current;

  const group = weatherGroup(c.weather_code);
  const isDay = c.is_day ? 1 : 0;

  // Switch page background + particles based on weather/time
  document.body.dataset.weather = group;
  document.body.classList.toggle('night', !isDay);
  setFX(group, isDay);

  // --- Current weather ---
  const info = wmoInfo(c.weather_code);
  $('icon').innerHTML = svgIcon(wmoIcon(c.weather_code, isDay), 'ic-hero');
  $('temp').textContent = fmtTemp(c.temperature_2m);
  $('daynight').innerHTML =
    svgIcon(isDay ? 'sun' : 'moon', 'ic-sm') + (isDay ? ' DAY' : ' NIGHT');
  $('feels').textContent = 'Feels like ' + fmtTemp(c.apparent_temperature) +
    ' · ' + info.t;

  $('desc').textContent = info.t;
  $('city').textContent = place.name + ', ' + place.country;

  // --- Details : wind (compass), humidity, UV, pressure, rain, gusts ---
  $('wind').textContent = fmtSpeed(c.wind_speed_10m);
  // Arrow points where the wind blows TO (API gives direction it comes FROM)
  $('windArrow').style.transform =
    'rotate(' + ((c.wind_direction_10m || 0) + 180) % 360 + 'deg)';
  $('humidity').textContent = c.relative_humidity_2m + '%';
  $('uv').textContent = Math.round(data.daily.uv_index_max[0] * 10) / 10;
  $('pressure').textContent = Math.round(c.pressure_msl) + ' hPa';
  $('precip').textContent = (c.precipitation ?? 0) + ' mm';
  $('gusts').textContent = fmtSpeed(c.wind_gusts_10m ?? c.wind_speed_10m);

  // --- Forecasts ---
  renderForecast(data.daily);
  renderEnv(data.daily);
  renderHourly(data.hourly, data.current.time);
  renderInsight(group, isDay, c, data.daily, data.hourly);

  // Call 2/2 (non-blocking) : air quality, separate API
  loadAir(place).catch(() => {});
}

// ---------- Air quality (2nd Open-Meteo endpoint) ----------
async function loadAir(place) {
  const url =
    'https://air-quality-api.open-meteo.com/v1/air-quality' +
    '?latitude=' + place.latitude +
    '&longitude=' + place.longitude +
    '&current=us_aqi,pm2_5&timezone=auto';
  const d = await (await fetch(url)).json();
  const aqi = d.current.us_aqi;
  if (aqi == null) return;

  $('aqi').textContent = Math.round(aqi);
  $('aqi').className = 'aqi-value ' +
    (aqi <= 50 ? 'good' : aqi <= 100 ? 'moderate' : 'poor');
  $('aqi-sub').textContent =
    ' · PM2.5 ' + Math.round(d.current.pm2_5 * 10) / 10 + ' µg/m³';
}

// ---------- Day cycle : sunrise/sunset, max UV, wind, rain ----------
function renderEnv(daily) {
  $('sunrise').textContent = hhmm(daily.sunrise[0]);
  $('sunset').textContent = hhmm(daily.sunset[0]);
  $('uvmax').textContent = 'UV ' + (Math.round(daily.uv_index_max[0] * 10) / 10);
  $('windmax').textContent = fmtSpeed(daily.wind_speed_10m_max[0]);

  // Day length = sunset − sunrise (expressed as h min)
  const mins =
    (new Date(daily.sunset[0]).getTime() - new Date(daily.sunrise[0]).getTime()) / 60000;
  $('daylength').textContent =
    Math.floor(mins / 60) + 'h' + String(Math.round(mins % 60)).padStart(2, '0');

  // 7-day cumulative rainfall
  const total = daily.precipitation_sum.reduce((a, b) => a + (b || 0), 0);
  $('rain7').textContent = Math.round(total * 10) / 10 + ' mm';
}

// ---------- Hourly forecast : 6 cards + 24h curve ----------
function renderHourly(hourly, currentTime) {
  let startIndex = hourly.time.indexOf(currentTime);
  if (startIndex < 0) {
    startIndex = hourly.time.findIndex(time => time >= currentTime);
  }
  if (startIndex < 0) startIndex = 0;

  lastHourly = { hourly, startIndex };
  $('hourly').innerHTML = hourly.time.slice(startIndex, startIndex + 6).map((time, offset) => {
    const index = startIndex + offset;
    const hour = Number(time.slice(-5, -3));
    const label = offset === 0 ? 'Now' : `${String(hour).padStart(2, '0')}:00`;
    const hDay = hourly.is_day ? hourly.is_day[index] : 1;
    const icon = svgIcon(wmoIcon(hourly.weather_code[index], hDay), 'ic-md');
    return '<li class="hour-card">' +
      '<span class="hour-label">' + label + '</span>' +
      '<span class="hour-icon" aria-hidden="true">' + icon + '</span>' +
      '<strong>' + fmtTemp(hourly.temperature_2m[index]) + '</strong>' +
      '<span class="hour-rain">' + svgIcon('droplets', 'ic-sm') + ' ' + (hourly.precipitation_probability[index] ?? 0) + '%</span>' +
    '</li>';
  }).join('');

  drawCurve(hourly, startIndex);
}

// ---------- 24h temperature curve (canvas 2D) ----------
function drawCurve(hourly, startIndex) {
  const canvas = $('tempCurve');
  const dpr = window.devicePixelRatio || 1;
  const W = canvas.clientWidth || 600;
  const H = canvas.clientHeight || 120;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, W, H);

  // 24 hours from now
  const temps = hourly.temperature_2m.slice(startIndex, startIndex + 24);
  const probs = hourly.precipitation_probability
    ? hourly.precipitation_probability.slice(startIndex, startIndex + 24) : null;
  if (!temps.length) return;

  const min = Math.min(...temps), max = Math.max(...temps);
  const span = Math.max(max - min, 1);          // avoid division by 0
  const pad = { l: 8, r: 8, t: 14, b: 22 };
  const iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
  const X = i => pad.l + (i / (temps.length - 1)) * iw;
  const Y = t => pad.t + ih - ((t - min) / span) * ih;

  // Rain probability bars (curve background)
  if (probs) {
    const bw = iw / temps.length;
    probs.forEach((p, i) => {
      if (!p) return;
      const bh = (p / 100) * (ih * 0.55);
      ctx.fillStyle = 'rgba(110, 165, 235, ' + (0.08 + p / 400) + ')';
      ctx.fillRect(X(i) - bw / 2 + 1, pad.t + ih - bh, bw - 2, bh);
    });
  }

  // Gradient area under the curve
  const grad = ctx.createLinearGradient(0, pad.t, 0, pad.t + ih);
  grad.addColorStop(0, 'rgba(11, 87, 208, 0.28)');
  grad.addColorStop(1, 'rgba(11, 87, 208, 0)');
  ctx.beginPath();
  temps.forEach((t, i) => i ? ctx.lineTo(X(i), Y(t)) : ctx.moveTo(X(i), Y(t)));
  ctx.lineTo(X(temps.length - 1), pad.t + ih);
  ctx.lineTo(X(0), pad.t + ih);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  // Smoothed curve (quadratic segments between points)
  ctx.beginPath();
  temps.forEach((t, i) => {
    if (i === 0) ctx.moveTo(X(i), Y(t));
    else {
      const mx = (X(i - 1) + X(i)) / 2;
      ctx.quadraticCurveTo(X(i - 1), Y(temps[i - 1]), mx, (Y(temps[i - 1]) + Y(t)) / 2);
    }
  });
  ctx.lineTo(X(temps.length - 1), Y(temps[temps.length - 1]));
  ctx.strokeStyle = '#0b57d0';
  ctx.lineWidth = 2.5;
  ctx.lineJoin = 'round';
  ctx.stroke();

  // Labels every 3h + last point
  temps.forEach((t, i) => {
    if (i % 3 !== 0 && i !== temps.length - 1) return;
    ctx.fillStyle = '#f4f2f8';
    ctx.font = '600 10px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(fmtTemp(t), X(i), Y(t) - 8);
  });
  ctx.fillStyle = 'rgba(244,242,248,0.55)';
  ctx.font = '600 10px Inter, sans-serif';
  ctx.fillText('Now', pad.l, H - 6);
  ctx.textAlign = 'right';
  ctx.fillText('+' + Math.min(23, temps.length - 1) + 'h', W - pad.r, H - 6);
}

// Redraw the curve when toggling °C/°F
function redrawCurve() {
  if (!lastHourly) return;
  drawCurve(lastHourly.hourly, lastHourly.startIndex);
}
let lastHourly = null;

// ---------- 7-day forecast : day | icon | rain | min—bar—max ----------
function renderForecast(daily) {
  // Weekly temperature scale for the range bars (Google Weather style)
  const gMin = Math.min(...daily.temperature_2m_min);
  const gMax = Math.max(...daily.temperature_2m_max);
  const span = Math.max(gMax - gMin, 1);

  $('forecast').innerHTML = daily.time.map((t, i) => {
    const icon = svgIcon(wmoIcon(daily.weather_code[i], 1), 'ic-md');
    const day = i === 0 ? 'Today'
      : DAYS[new Date(t + 'T12:00:00').getDay()];
    const rain = daily.precipitation_sum[i];
    const rainTag = '<span class="f-rain">' + (rain > 0.5
      ? svgIcon('droplets', 'ic-sm') + Math.round(rain) + 'mm' : '') + '</span>';
    const lo = daily.temperature_2m_min[i];
    const hi = daily.temperature_2m_max[i];
    const left = Math.min(96, Math.max(0, ((lo - gMin) / span) * 100));
    const width = Math.min(100 - left, Math.max(6, ((hi - lo) / span) * 100));
    return '<li>' +
      '<span class="day">' + day + '</span>' +
      '<span class="f-ic">' + icon + '</span>' +
      rainTag +
      '<span class="f-temps">' +
        '<b class="lo">' + fmtTemp(lo) + '</b>' +
        '<span class="range"><i style="left:' + left + '%;width:' + width + '%"></i></span>' +
        '<b class="hi">' + fmtTemp(hi) + '</b>' +
      '</span>' +
    '</li>';
  }).join('');
}

// ============================================================
// 3. EDUCATIONAL PANEL : "Why is it like this?"
// ============================================================
const INSIGHT = {
  clear: {
    day:  ['Clear sky',
      'Solar radiation reaches the ground almost unobstructed: temperatures climb quickly in the morning. With no clouds to trap heat, nights are often cooler — radiation escapes straight back to space.',
      'Tip: this is the ideal moment to observe the sky — air transparency is at its peak.'],
    night: ['Clear night',
      'Without clouds, the ground loses heat by radiation toward space: expect a sharp drop before dawn (thermal inversion).',
      'Tip: a very pure sky = great conditions for amateur astronomy.'],
  },
  cloud: {
    day:  ['Overcast',
      'A cloud layer (stratus or stratocumulus) diffuses sunlight: day-night temperature gaps shrink, because clouds absorb radiation by day and radiate it back down at night.',
      'Tip: cloud cover acts like a thermal "blanket" for the planet.'],
    night: ['Cloudy night',
      'Clouds trap the heat emitted by the ground: the night stays milder than under clear skies, but morning will likely be grey.',
      'Tip: compare with a clear night — the difference can reach several degrees.'],
  },
  rain: {
    day:  ['Rainy weather',
      'Water droplets formed around condensation nuclei inside a saturated cloud (the Bergeron process: ice in the cloud attracts vapor). Once too heavy, they fall.',
      'Tip: humid air often precedes rain — watch for high humidity and falling pressure.'],
    night: ['Night rain',
      'Nighttime cooling promotes condensation: saturated air forms low clouds (stratus) that produce light rain or drizzle.',
      'Tip: night rain is typical of humid tropical air masses.'],
  },
  snow: {
    day:  ['Snowfall',
      'A whole layer of sub-zero air is needed for ice crystals (dendrites) to reach the ground without melting. Snow is an excellent insulator: it traps a pocket of warm air near the surface.',
      'Tip: "melted snow = rain" — the precipitation type reveals the whole air column temperature.'],
    night: ['Night snow',
      'Radiative cooling chills the ground: if the atmosphere is saturated, vapor deposits directly as ice crystals.',
      'Tip: fresh snow can hold up to 90 % air — hence its insulating power.'],
  },
  storm: {
    day:  ['Thunderstorms',
      'Warm, humid air rises violently (convection): ice pellets collide inside the cloud, building electrical charges. Lightning is the discharge that rebalances them — it can reach 30,000 °C.',
      'Safety tip: count the seconds between flash and thunder, divide by 3 → distance in km.'],
    night: ['Night storms',
      'Atmospheric instability triggers storms even at night, but invisible without lightning: thunder alone reveals them. They can be violent because daytime cooling has not yet dissipated the energy.',
      'Tip: lightning strikes about 40 times per second worldwide — Earth is a giant battery.'],
  },
  fog: {
    day:  ['Fog',
      'Air saturated with water vapor (100 % humidity) condenses into suspended micro-droplets: visibility drops below 1 km. It often forms at dawn when the radiatively cooled ground saturates the adjacent air.',
      'Tip: fog lifts when the sun warms the droplets — patience before takeoff!'],
    night: ['Night fog',
      'Radiative cooling: air near the ground reaches its dew point and vapor condenses into fine droplets. This is "radiation fog", common in valleys.',
      'Tip: morning fog in lowlands can persist until 10 a.m. in autumn.'],
  },
};

// Dynamic message based on actual conditions
function renderInsight(group, isDay, c, daily, hourly) {
  const base = (INSIGHT[group] || INSIGHT.cloud)[isDay ? 'day' : 'night'];
  const notes = [];

  // Feels-like vs actual temperature
  const delta = c.apparent_temperature - c.temperature_2m;
  if (delta <= -3) notes.push('Wind accelerates heat loss: you feel colder than the displayed temperature (wind chill).');
  else if (delta >= 3) notes.push('Humid air prevents sweat from evaporating: heat feels stronger (humidex effect).');

  // Notable humidity
  if (c.relative_humidity_2m >= 85) notes.push('Very high humidity: evaporation is slowed — muggy air typical of tropical masses.');

  // Rain coming soon
  if (hourly.precipitation_probability) {
    let idx = hourly.time.indexOf(c.time);
    if (idx < 0) idx = hourly.time.findIndex(t => t >= c.time);
    if (idx < 0) idx = 0;
    const soon = Math.max(...hourly.precipitation_probability.slice(idx, idx + 6));
    if (soon >= 60) notes.push('Rain probability ≥ 60 % in the next 6 hours: a front or instability is approaching.');
  }

  // Pressure reading
  if (c.pressure_msl < 1005) notes.push('Low pressure (' + Math.round(c.pressure_msl) + ' hPa): thinner air, often associated with unsettled weather.');
  else if (c.pressure_msl > 1020) notes.push('High pressure (' + Math.round(c.pressure_msl) + ' hPa): anticyclone — skies often stable and dry.');

  $('insight-head').innerHTML = svgIcon('circleHelp', 'ic-sm') + ' ' + base[0];
  $('insight-text').textContent = base[1] +
    (notes.length ? ' ' + notes[0] : '');
  $('insight-tip').innerHTML = svgIcon('lightbulb', 'ic-sm') + ' ' +
    base[2] + (notes.length > 1 ? ' ' + notes[1] : '');
}

// ============================================================
// 4. FX CANVAS : animated weather particles (zero libraries)
// ============================================================
const fx = $('fx');
const fctx = fx.getContext('2d');
const fxState = { group: 'cloud', isDay: 1, parts: [], flash: 0, nextBolt: 400 };
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

function fxResize() {
  fx.width = innerWidth * (devicePixelRatio || 1);
  fx.height = innerHeight * (devicePixelRatio || 1);
  fx.style.width = innerWidth + 'px';
  fx.style.height = innerHeight + 'px';
  fctx.setTransform(devicePixelRatio || 1, 0, 0, devicePixelRatio || 1, 0, 0);
}
addEventListener('resize', fxResize);
fxResize();

const rand = (a, b) => a + Math.random() * (b - a);

function seedParticles() {
  const W = innerWidth, H = innerHeight;
  const g = fxState.group;
  fxState.parts = [];

  const counts = {
    rain: 130, snow: 110, star: 150, mote: 45, mist: 16, cloudbit: 12,
    storm: 170,
  };
  const n = counts[g] || 30;

  for (let i = 0; i < n; i++) {
    const kind = g === 'rain' ? 'drop' : g === 'snow' ? 'flake'
      : g === 'storm' ? 'drop' : g === 'star' ? 'star'
      : g === 'mote' ? 'mote' : g === 'mist' ? 'mist'
      : g === 'cloud' ? 'cloudbit' : 'star';
    fxState.parts.push({
      kind,
      x: rand(0, W), y: rand(0, H),
      vx: 0, vy: 0, size: 0, alpha: 0, phase: rand(0, Math.PI * 2),
    });
  }
}

function setFX(group, isDay) {
  const changed = fxState.group !== group || fxState.isDay !== isDay;
  fxState.group = group;
  fxState.isDay = isDay;
  if (changed || !fxState.parts.length) seedParticles();
  // Day clouds / night stars under clear skies : pick the right decor
  if (group === 'clear') {
    fxState.parts.forEach(p => {
      p.kind = isDay ? 'mote' : 'star';
      p.size = isDay ? rand(1, 2.4) : rand(0.6, 1.8);
      p.alpha = isDay ? rand(0.15, 0.4) : rand(0.3, 0.9);
      p.vy = isDay ? rand(-0.15, -0.05) : 0;
      p.vx = isDay ? rand(-0.08, 0.08) : 0;
    });
  }
}

function fxFrame() {
  if (reducedMotion) return;   // accessibility : no animation
  requestAnimationFrame(fxFrame);
  const W = innerWidth, H = innerHeight;
  const t = performance.now() / 1000;
  fctx.clearRect(0, 0, W, H);

  for (const p of fxState.parts) {
    switch (p.kind) {
      case 'drop':   // rain : fast slanted streak
        if (!p.vy) { p.vy = rand(9, 14); p.vx = rand(-2.4, -1.2); p.size = rand(12, 22); }
        p.x += p.vx; p.y += p.vy;
        fctx.strokeStyle = 'rgba(59, 110, 180, 0.4)';
        fctx.lineWidth = 1;
        fctx.beginPath();
        fctx.moveTo(p.x, p.y);
        fctx.lineTo(p.x - p.vx * 0.12, p.y - p.size);
        fctx.stroke();
        break;

      case 'flake':  // snow : gentle fall + sway
        if (!p.vy) { p.vy = rand(0.5, 1.4); p.size = rand(1.4, 3.4); }
        p.y += p.vy; p.x += Math.sin(t * 1.4 + p.phase) * 0.5;
        fctx.fillStyle = 'rgba(100, 116, 139, 0.8)';
        fctx.beginPath();
        fctx.arc(p.x, p.y, p.size * 0.5, 0, Math.PI * 2);
        fctx.fill();
        break;

      case 'star':   // stars : twinkle
        p.alpha = 0.3 + 0.7 * Math.abs(Math.sin(t * 1.6 + p.phase));
        fctx.fillStyle = 'rgba(255, 255, 255,' + (p.alpha * 0.9) + ')';
        fctx.fillRect(p.x, p.y, p.size || 1.4, p.size || 1.4);
        break;

      case 'mote':   // golden dust (clear day)
        p.y += p.vy || -0.1; p.x += Math.sin(t + p.phase) * 0.15;
        fctx.fillStyle = 'rgba(255, 214, 150,' + (p.alpha || 0.3) + ')';
        fctx.beginPath();
        fctx.arc(p.x, p.y, (p.size || 1.8) * 0.6, 0, Math.PI * 2);
        fctx.fill();
        break;

      case 'mist':   // fog : large slow blurry blobs
        if (!p.size) { p.size = rand(140, 300); p.vx = rand(0.08, 0.3) * (Math.random() < 0.5 ? -1 : 1); p.vy = rand(-0.04, 0.04); p.alpha = rand(0.05, 0.11); }
        p.x += p.vx; p.y += p.vy;
        const mg = fctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
        mg.addColorStop(0, 'rgba(100, 116, 139,' + p.alpha + ')');
        mg.addColorStop(1, 'rgba(100, 116, 139,0)');
        fctx.fillStyle = mg;
        fctx.beginPath(); fctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); fctx.fill();
        break;

      case 'cloudbit': // drifting clouds (overcast day)
        if (!p.size) { p.size = rand(120, 260); p.vx = rand(0.1, 0.35); p.alpha = rand(0.07, 0.14); }
        p.x += p.vx;
        const cg = fctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
        cg.addColorStop(0, 'rgba(100, 116, 139,' + p.alpha + ')');
        cg.addColorStop(1, 'rgba(100, 116, 139,0)');
        fctx.fillStyle = cg;
        fctx.beginPath(); fctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); fctx.fill();
        break;
    }

    // Off-screen recycling
    const m = p.size || 10;
    if (p.y > H + m) { p.y = -m; p.x = rand(0, W); }
    if (p.y < -m * 2) { p.y = H + m; p.x = rand(0, W); }
    if (p.x > W + m) p.x = -m;
    if (p.x < -m) p.x = W + m;
  }

  // Storm lightning : random white flash
  if (fxState.group === 'storm') {
    fxState.nextBolt -= 16;
    if (fxState.nextBolt <= 0) { fxState.flash = 0.85; fxState.nextBolt = rand(2500, 8000); }
  }
  if (fxState.flash > 0.01) {
    fctx.fillStyle = 'rgba(210, 225, 255,' + (fxState.flash * 0.28) + ')';
    fctx.fillRect(0, 0, W, H);
    fxState.flash *= 0.86;
  }
}
requestAnimationFrame(fxFrame);

// ============================================================
// 5. SEARCH : input + auto suggestions
// ============================================================

// WHEN the form is submitted → search the city
$('search').addEventListener('submit', async event => {
  event.preventDefault();               // avoid page reload
  const name = $('q').value.trim();
  if (!name) return;
  hideSuggestions();
  await selectCity(name);
});

// Common function : take a city name, geocode, load weather
async function selectCity(name) {
  $('city').textContent = 'Searching…';
  try {
    const results = await geocode(name);
    if (!results.length) {
      $('icon').innerHTML = svgIcon('xCircle', 'ic-hero');
      $('city').textContent = 'City not found';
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
    // No internet or API error → offline page
    if (!navigator.onLine) {
      location.href = './offline.html';
    } else {
      $('icon').innerHTML = svgIcon('alertTriangle', 'ic-hero');
      $('city').textContent = 'Search error';
    }
  }
}

// Auto suggestions while typing (anti-spam : debounce)
let debounceTimer;
$('q').addEventListener('input', () => {
  clearTimeout(debounceTimer);          // cancel previous timer
  const q = $('q').value.trim();
  if (q.length < 3) { hideSuggestions(); return; }

  // Wait 300ms after the last keystroke before calling the API
  debounceTimer = setTimeout(async () => {
    try {
      const results = await geocode(q, 5);   // 5 suggestions max
      const ul = $('suggestions');
      ul.innerHTML = results.map((r, i) =>
        '<li data-i="' + i + '">' + svgIcon('mapPin', 'ic-sm') + ' ' + r.name +
        (r.admin1 ? ', ' + r.admin1 : '') +
        (r.country ? ', ' + r.country : '') +
        '</li>'
      ).join('');
      ul.dataset.results = JSON.stringify(results); // remember results
      ul.classList.remove('hidden');
    } catch (e) { /* suggestions unavailable : no big deal */ }
  }, 300);
});

// Click on a suggestion → load that city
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

// Hide the suggestions list
function hideSuggestions() {
  $('suggestions').classList.add('hidden');
}
// Close suggestions when clicking outside the form
document.addEventListener('click', e => {
  if (!e.target.closest('#search')) hideSuggestions();
});

// ============================================================
// 6. BUTTONS : Refresh + °C/°F
// ============================================================

// Refresh → reload last city
$('refresh').addEventListener('click', async () => {
  if (lastPlace) await loadWeather(lastPlace);
  else await detectLocation();
});

// Toggle °C ↔ °F, persisted + weather redisplayed
$('unit').addEventListener('click', async () => {
  unit = unit === 'C' ? 'F' : 'C';
  localStorage.setItem('unit', unit);
  updateUnitButton();
  redrawCurve();
  if (lastPlace) await loadWeather(lastPlace);
});

function updateUnitButton() {
  $('unit').textContent = '°' + unit;
  document.querySelector('.temperature-unit').textContent = unit;
}

// ============================================================
// 7. GEOLOCATION : user position
// ============================================================
function detectLocation() {
  if (!navigator.geolocation) {
    $('city').textContent = 'Geolocation not supported';
    return;
  }
  navigator.geolocation.getCurrentPosition(
    pos => loadWeather({
      name: 'Current location',
      latitude: pos.coords.latitude,
      longitude: pos.coords.longitude,
      country: '',
    }),
    () => { $('city').textContent = 'Location denied — search a city'; }
  );
}

// ============================================================
// 8. STARTUP : what to do when the app opens ?
// ============================================================
updateUnitButton();

const saved = localStorage.getItem('lastPlace');
if (saved) {
  // 1) If the user already searched a city → reload it
  loadWeather(JSON.parse(saved)).catch(() => detectLocation());
} else {
  // 2) Otherwise → ask for their position
  detectLocation();
}

// Redraw the curve on window resize
addEventListener('resize', () => redrawCurve());

// ============================================================
// 9. SERVICE WORKER : enables offline mode / PWA
// ============================================================
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js')
    .then(() => console.log('Service Worker ✔ registered'))
    .catch(err => console.log('Service Worker ✘', err));
}

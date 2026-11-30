'use strict';
// Full-width photo panoramas for FiberRing screens (decorative, empty alt).
// Free photos from Unsplash (Unsplash License): light, ready-to-eat whole-grain
// dishes (toast, granola, rice, grain bowls, oatmeal); no visible faces. Loaded from images.unsplash.com.
(function () {
  const PHOTOS = {
    checkin:  {id: '1588137378633-dea1336ce1e2', pos: '50% 50%'},  // avocado toast on a white plate
    staples:  {id: '1641536885341-301aeb52f1c0', pos: '50% 50%'},  // a bowl of granola
    swaps:    {id: '1615865417491-9941019fbc00', pos: '50% 50%'},  // brown rice cooked with vegetables
    habit:    {id: '1631311695255-8dde6bf96cb5', pos: '50% 55%'},  // a grain bowl with chickpeas
    overview: {id: '1497888329096-51c27beff665', pos: '60% 50%'},  // two bowls of oatmeal with fruit
    today:    {id: '1593450298197-e6031f033a44', pos: '50% 55%'},  // a yogurt and granola parfait
    progress: {id: '1547592180-85f173990554', pos: '50% 55%'},  // a colorful quinoa bowl with green beans and tomatoes
    prefs:    {id: '1615161581810-f6cb0cb18c69', pos: '50% 50%'},  // a bright breakfast table
    shopping: {id: '1791672558438-2b707a9180b4', pos: '50% 50%'}   // a rustic breakfast table with bread and eggs
  };
  // One fixed size per photo, so the copies preloaded below are the exact files the screens use.
  const url = id => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&h=820&q=80`;
  const SPLASH = 'https://images.unsplash.com/photo-1536511657325-a3f3226b3bbe?auto=format&fit=crop&w=900&h=1600&q=80';
  // Lock screen wallpaper: an original drawing in the style of the iPhone 18 Pro
  // default ("Vitra", Glacier colorway): overlapping glass-like curves with
  // luminous edges on a finely textured icy-blue background. Not Apple's file.
  const LOCK = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 870" preserveAspectRatio="xMidYMid slice">
<defs>
<linearGradient id="bg" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#0d1b2a"/><stop offset=".55" stop-color="#1b3a55"/><stop offset="1" stop-color="#2c5677"/></linearGradient>
<linearGradient id="ga" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d6ecff" stop-opacity=".62"/><stop offset=".55" stop-color="#8fbde3" stop-opacity=".22"/><stop offset="1" stop-color="#4f86b4" stop-opacity=".05"/></linearGradient>
<linearGradient id="gb" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2f9ff" stop-opacity=".5"/><stop offset=".6" stop-color="#a7cdec" stop-opacity=".16"/><stop offset="1" stop-color="#5b8fbd" stop-opacity=".04"/></linearGradient>
<linearGradient id="gc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe6fb" stop-opacity=".42"/><stop offset="1" stop-color="#2c5677" stop-opacity=".1"/></linearGradient>
<filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter>
<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .07 0"/></filter>
</defs>
<rect width="400" height="870" fill="url(#bg)"/>
<path d="M-60 430C60 330 170 370 262 258C330 172 382 96 470 62L470 138C392 166 352 236 292 324C202 456 82 436 -60 528Z" fill="url(#gb)"/>
<path d="M-50 650C92 528 202 570 302 438C380 336 412 258 462 214L462 306C420 346 392 424 322 526C232 656 100 648 -50 770Z" fill="url(#ga)"/>
<path d="M-40 880C118 770 242 806 332 694C384 630 422 604 462 594L462 900L-40 900Z" fill="url(#gc)"/>
<g fill="none" stroke="#e9f5ff" stroke-linecap="round">
<path d="M-60 430C60 330 170 370 262 258C330 172 382 96 470 62" stroke-width="7" opacity=".35" filter="url(#glow)"/>
<path d="M-60 430C60 330 170 370 262 258C330 172 382 96 470 62" stroke-width="1.4" opacity=".9"/>
<path d="M-50 650C92 528 202 570 302 438C380 336 412 258 462 214" stroke-width="8" opacity=".4" filter="url(#glow)"/>
<path d="M-50 650C92 528 202 570 302 438C380 336 412 258 462 214" stroke-width="1.6" opacity=".95"/>
<path d="M-40 880C118 770 242 806 332 694C384 630 422 604 462 594" stroke-width="6" opacity=".3" filter="url(#glow)"/>
<path d="M-40 880C118 770 242 806 332 694C384 630 422 604 462 594" stroke-width="1.2" opacity=".8"/>
</g>
<rect width="400" height="870" filter="url(#grain)"/>
</svg>`).replace(/'/g, '%27');
  window.FR_SPLASH = SPLASH;
  window.FR_LOCK = LOCK;
  const art = {};
  for (const [key, {id, pos}] of Object.entries(PHOTOS)) {
    art[key] = `<figure class="scene scene-photo" aria-hidden="true"><img src="${url(id)}" alt="" decoding="sync" style="object-position:${pos}"></figure>`;
  }
  // Preload and decode every photo while the splash shows, so screens open without a loading gap.
  window.FR_PRELOAD = Promise.all([SPLASH, ...Object.values(PHOTOS).map(p => url(p.id))].map(src => {
    const img = new Image();
    img.src = src;
    return img.decode ? img.decode().catch(() => {}) : Promise.resolve();
  }));
  window.FR_ART = art;
})();

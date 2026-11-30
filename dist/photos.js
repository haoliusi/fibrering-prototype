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
    prefs:    {id: '1615161581810-f6cb0cb18c69', pos: '50% 50%'}   // a bright breakfast table
  };
  // One fixed size per photo, so the copies preloaded below are the exact files the screens use.
  const url = id => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&h=820&q=80`;
  const SPLASH = 'https://images.unsplash.com/photo-1536511657325-a3f3226b3bbe?auto=format&fit=crop&w=900&h=1600&q=80';
  window.FR_SPLASH = SPLASH;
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

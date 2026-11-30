const GOAL=15;
var MEALS=["Breakfast","Lunch","Dinner","Snack"];
var CATS=[
{id:"grains",name:"Grains",icon:'<path d="M3 11h18a9 9 0 0 1-18 0Z"/><path d="M8 8c1-2 3-2 4-4m1 4c1-1.5 2.5-2 4-2"/>'},
{id:"breads",name:"Breads",icon:'<path d="M6 20v-9a4 4 0 0 1-2-3.5C4 4 8 3.5 12 3.5S20 4 20 7.5a4 4 0 0 1-2 3.5v9Z"/>'},
{id:"breakfast",name:"Cereal",icon:'<path d="M3 11h18a9 9 0 0 1-18 0Z"/><circle cx="7" cy="8" r="1"/><circle cx="12" cy="6" r="1"/><circle cx="17" cy="8" r="1"/>'},
{id:"pasta",name:"Pasta",icon:'<path d="M4 7c2-2 4 2 6 0s4 2 6 0 3-1 4 0M4 12c2-2 4 2 6 0s4 2 6 0 3-1 4 0M4 17c2-2 4 2 6 0s4 2 6 0 3-1 4 0"/>'},
{id:"snacks",name:"Snacks",icon:'<path d="M6 10h12l-2 11H8Z"/><path d="M7 10a2.5 2.5 0 0 1 3-4 2.5 2.5 0 0 1 4 0 2.5 2.5 0 0 1 3 4"/>'},
{id:"sides",name:"Sides & drinks",icon:'<path d="M20 4C9 3 3 10 7 16s14 2 13-12ZM5 21l10-11"/>'}];
var CAT_ALL='<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>';
function catIcon(p){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>'}
var STAPLES=[
{id:"rice",cat:"grains",name:"White rice",freq:4},
{id:"couscous",cat:"grains",name:"Couscous",freq:3},
{id:"bread",cat:"breads",name:"White bread",freq:5},
{id:"tortilla",cat:"breads",name:"Flour tortillas",freq:3},
{id:"bagel",cat:"breads",name:"Plain bagels",freq:3},
{id:"cereal",cat:"breakfast",name:"Standard cereal",freq:3},
{id:"pancakes",cat:"grains",name:"Pancakes",freq:3},
{id:"pasta",cat:"pasta",name:"White pasta",freq:3},
{id:"noodles",cat:"pasta",name:"Egg noodles",freq:3},
{id:"chips",cat:"snacks",name:"Potato chips",freq:3},
{id:"crackers",cat:"snacks",name:"Saltine crackers",freq:3},
{id:"mashed",cat:"sides",name:"Mashed potatoes",freq:3},
{id:"juice",cat:"sides",name:"Orange juice",freq:3}];
// USDA/HHS Food Sources of Fiber: standard portions, normalized to ½ cup cooked.
const FOODS = {
  "black beans": 7.5, lentils: 7.8, chickpeas: 6.3, broccoli: 5.2 / 2,
  "green peas": 8.8 / 2, carrots: 4.8 / 2, spinach: 4.3 / 2,
  "kidney beans": 5.7, "pinto beans": 7.7, edamame: 4.1,
  kale: 4.7 / 2, cauliflower: 4.9 / 2, "green beans": 4 / 2,
  "brussels sprouts": 6.4 / 2
};
const OVERVIEW_SCREEN = 8;
// Setup steps in order: Check-in, Your staples, Swaps, Habit. Overview follows them.
const STAPLES_SCREEN = 10;
const SETUP_SCREENS = [0, STAPLES_SCREEN, 1, 2];
var S={tab:0,cat:"all",on:{rice:true,bread:true,cereal:true},freq:{rice:4,bread:5,cereal:3},adopted:{},
habit:{anchor:"Lunch",food:"black beans",cups:0.5,time:"12:00",reminderEnabled:false},meal:"Lunch",toast:"",
fib:{Breakfast:0,Lunch:0,Dinner:0,Snack:0},done:{},fiberVersion:3,last:null,asked:true,msg:"",onb:0,ready:6,conf:8,why:{},habitLogged:false,history:[],theme:"light"};
var INITIAL=JSON.parse(JSON.stringify(S));
try { var saved=JSON.parse(localStorage.getItem("fibrering-v1")); if(saved && saved.onb>=0) {
  S=Object.assign(S,saved);
  // Existing completed setups should open with the new primary navigation.
  S.onboarded ??= !!(saved.tab >= 3 && saved.tab <= 7 && saved.planConfirmed && saved.habit?.anchorChosen && saved.habit?.foodChosen);
  S.habit.anchorChosen ??= saved.tab>=3 || !!S.habitEntry || S.habit.anchor!=='Lunch';
  S.habit.foodChosen ??= saved.tab>=3 || !!S.habitEntry || S.habit.food!=='black beans';
  if((saved.fiberVersion||0)<2) {
    S.fib.Breakfast=Math.max(0,S.fib.Breakfast-9);
    if(S.habitEntry?.meal!=='Breakfast' && S.swapEntry?.meal!=='Breakfast') delete S.done.Breakfast;
    S.history=[];
  }
  if ((saved.fiberVersion || 0) < 3) {
    // The old one-tap answer did not record which swaps were completed.
    if (S.swapEntry) {
      const {meal, amount} = S.swapEntry;
      S.fib[meal] = Math.max(0, S.fib[meal] - amount);
      if (S.habitEntry?.meal !== meal) delete S.done[meal];
      S.last = S.habitEntry ? {meal: S.habitEntry.meal, amt: S.habitEntry.amount} : null;
    }
    S.swapEntry = null;
    S.swapAnswer = null;
    S.history = [];
  }
  S.fiberVersion = 3;
  S.habit.cups ??= 0.5;
} } catch(e) {}
S.onb=3;
document.documentElement.dataset.theme="light";
S.onboarded ??= false;
S.staplesReviewed ??= (S.tab >= 1 && S.tab !== STAPLES_SCREEN) || !!S.planConfirmed;
S.habit.reminderEnabled ??= S.onboarded;
S.editing = false;
// Version 1 used screen 9 for reminders and allowed users to skip them.
// The notification preview screen (3) was removed; land on Today or the overview instead.
if (S.tab === 3) { if (S.habit.reminderEnabled) { S.onboarded = true; S.tab = 4; } else S.tab = OVERVIEW_SCREEN; }
if ((!S.onboarded && S.tab === 9) || (!S.habit.reminderEnabled && (S.onboarded || S.tab === 3))) {
  S.onboarded = false;
  S.habitReviewed = true;
  S.tab = OVERVIEW_SCREEN;
  S.reminderDialogOpen = true;
}
// First visit opens on the home screen (Today) with an onboarding sheet over it.
// A refresh keeps people where they were: in setup, or browsing the empty states.
S.setupStarted ??= ![0, 4, 5, 6].includes(S.tab) || !!S.staplesReviewed;
if (S.onboarded) S.tab = 4;
else if (!S.setupStarted) { if (![4, 5, 6].includes(S.tab)) S.tab = 4; }
else if (![...SETUP_SCREENS, OVERVIEW_SCREEN].includes(S.tab)) S.tab = 0;
function welcomePending() { return !S.onboarded && !S.setupStarted; }
// One-time tour of the tab bar, shown the first time Today opens after onboarding.
const TOUR = [
  {screen: 4, tab: 0, title: 'Today', text: 'Each day, check off the swaps and habit you did. Your added fiber updates as you go.'},
  {screen: 5, tab: 1, title: 'Progress', text: 'See how much fiber you’ve added today and how much is left to reach your goal.'},
  {screen: 6, tab: 2, title: 'Preferences', text: 'Change your staples, meal plan, habit or reminder anytime. You can replay this tour here too.'}
];
let tourStep = -1;
function startTour() { tourStep = 0; goToScreen(TOUR[0].screen); }
function endTour() { tourStep = -1; S.tourDone = true; goToScreen(4); el('nav').querySelector('[data-id="4"]')?.focus({preventScroll: true}); }
function applyTour() {
  const card = el('tour-card'), scrim = el('tour-scrim'), nav = el('nav'), phone = document.querySelector('.phone');
  const on = tourStep >= 0 && !nav.hidden;
  const stepChanged = card.dataset.step !== String(on ? tourStep : -1);
  card.dataset.step = on ? tourStep : -1;
  card.hidden = scrim.hidden = !on;
  phone.classList.toggle('touring', on);
  nav.querySelectorAll('button').forEach((b, i) => b.classList.toggle('tour-target', on && i === TOUR[tourStep]?.tab));
  if (!on) return;
  const step = TOUR[tourStep];
  el('tour-count').textContent = 'Quick tour · ' + (tourStep + 1) + ' of ' + TOUR.length;
  el('tour-title').textContent = step.title;
  el('tour-text').textContent = step.text;
  card.querySelector('[data-act="tourNext"]').textContent = tourStep === TOUR.length - 1 ? 'Got it' : 'Next';
  // Sit just above the tab bar and point at the highlighted tab (offsets ignore the desktop preview's scale).
  const tab = nav.querySelectorAll('button')[step.tab];
  card.style.setProperty('--tour-bottom', (phone.clientHeight - nav.offsetTop + 14) + 'px');
  card.style.setProperty('--tour-x', (nav.offsetLeft + tab.offsetLeft + tab.offsetWidth / 2 - card.offsetLeft) + 'px');
  if (stepChanged) requestAnimationFrame(() => el('tour-title').focus({preventScroll: true}));
}
   // "Not now" on the onboarding sheet, for this visit only
// Empty state used on Today, Progress and Preferences until setup is complete.
function setupEmpty(icon, title, text) {
  return '<section class="card empty-card"><span class="card-icon" aria-hidden="true">'+lineIcon(icon)+'</span><div><h2 class="card-title">'+title+'</h2><p class="mut">'+text+'</p></div></section>';
}
const SETUP_CTA = '<button type="button" class="btn setup-cta" data-act="startSetup">Complete setup</button>';
S.customStaples=Array.isArray(S.customStaples)?S.customStaples:[];
function esc(v){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function staples(){return STAPLES.concat(S.customStaples.map(x=>({...x,cat:'custom',name:esc(x.name),to:'a higher-fiber alternative'})))}
if(S.cat!=='all'&&!CATS.some(c=>c.id===S.cat))S.cat='all';
S.swapChoices=S.swapChoices||{};S.declined=S.declined||{};
// Grams of fiber per portion. USDA SR Legacy / FoodData Central and USDA/HHS/VA
// portion tables. Options listed in `examples` vary widely by brand.
const SWAPS = {
  rice: {portion: '100 g cooked', original: 0.4,
    options: {'Brown rice': 1.6, 'Brown & wild rice blend': 1.7, 'Wild rice': 1.8, Quinoa: 2.8, 'Cauliflower rice': 2, 'Pearled barley': 3.8, Bulgur: 4.5}},
  couscous: {portion: '1 cup cooked', original: 2.2, examples: ['Whole wheat couscous'],
    options: {'Whole wheat couscous': 5.6, Quinoa: 5.2, Bulgur: 8.2, 'Brown rice': 3.5, 'Pearled barley': 6}},
  bread: {portion: '30 g slice', original: 2.7 * 0.3, examples: ['Sprouted grain bread', 'High-fiber bread'],
    options: {'100% whole grain bread': 6 * 0.3, 'Whole wheat pita': 6.1 * 0.3, 'Whole rye bread': 5.8 * 0.3, 'Pumpernickel bread': 6.5 * 0.3, 'Oat bran bread': 4.5 * 0.3, 'Sprouted grain bread': 3, 'High-fiber bread': 5}},
  tortilla: {portion: 'one wrap', original: 1.4, examples: ['Whole wheat tortilla', 'High-fiber tortilla'],
    options: {'Whole wheat tortilla': 4, '2 small corn tortillas': 3, 'High-fiber tortilla': 9, 'Whole wheat pita': 4.7}},
  bagel: {portion: 'one medium bagel or muffin', original: 2.4, examples: ['Whole wheat bagel'],
    options: {'Whole wheat bagel': 6, 'Oat bran bagel': 3.9, 'Whole wheat English muffin': 4.4, 'Whole grain toast (2 slices)': 3.6}},
  cereal: {portion: '½ cup prepared', original: 0.4, baseline: 'corn flakes',
    options: {'Bran cereal': 5.5 * 2 / 3, 'Shredded wheat': 3, 'Whole grain oat O’s': 1.4, 'High-fiber cereal': 14, Muesli: 3.1, Oatmeal: 2}},
  pancakes: {portion: 'one breakfast serving', original: 1, examples: ['Whole grain waffles'],
    options: {'Whole wheat pancakes': 3, 'Buckwheat pancakes': 2.5, 'Pancakes with ½ cup raspberries': 5, 'Whole grain waffles': 3, 'Pancakes with 1 tbsp chia seeds': 5.1, 'Oatmeal with ½ cup raspberries': 6}},
  pasta: {portion: '1 cup cooked', original: 2.5, examples: ['Whole grain blend pasta', 'Chickpea pasta', 'Red lentil pasta', 'Edamame pasta'],
    options: {'Whole grain blend pasta': 4, 'Whole wheat pasta': 6.3, 'Chickpea pasta': 8, 'Pasta with ½ cup broccoli': 5.1, 'Red lentil pasta': 6, 'Edamame pasta': 13}},
  noodles: {portion: '1 cup cooked', original: 1.9, examples: ['Whole wheat egg noodles', 'Chickpea pasta', 'Red lentil pasta'],
    options: {'Whole wheat egg noodles': 5, 'Egg noodles with ½ cup broccoli': 4.5, 'Whole wheat pasta': 6.3, 'Egg noodles with ½ cup green peas': 6.3, 'Chickpea pasta': 8, 'Red lentil pasta': 6}},
  chips: {portion: 'one snack', original: 1.2, baseline: '1 oz potato chips', examples: ['Whole grain tortilla chips', 'Roasted chickpeas (1 oz)'],
    options: {'3 cups air-popped popcorn': 3.5, 'Whole grain tortilla chips': 2.5, 'Roasted chickpeas (1 oz)': 5, '1 oz almonds': 3.5, '10 baby carrots with 2 tbsp hummus': 4.5, 'A medium pear': 5.5}},
  crackers: {portion: 'one snack', original: 0.4, baseline: '5 saltines', examples: ['Whole grain crackers', 'Rye crispbread', 'Seed crackers'],
    options: {'Whole grain crackers': 3, 'Rye crispbread': 3.5, 'Seed crackers': 3, '3 cups air-popped popcorn': 3.5, '1 oz almonds': 3.5, 'A medium apple': 4.4}},
  mashed: {portion: '½ cup side', original: 1.6,
    options: {'Mashed potatoes with skins': 2.1, 'Mashed sweet potato': 3.8, 'Mashed white beans': 6.2, 'Green peas': 4.4, 'Black beans': 7.5, Broccoli: 2.6}},
  juice: {portion: 'one serving', original: 0.5, baseline: '1 cup orange juice',
    options: {'A whole orange': 3.1, '2 clementines': 2.6, 'Half a grapefruit': 2, 'A medium apple with skin': 4.4, 'A medium pear': 5.5, '1 cup raspberries': 8}}
};
// People can add their own swap when they know its fiber, so it can be tracked.
S.customSwaps = S.customSwaps && typeof S.customSwaps === 'object' ? S.customSwaps : {};
function swapData(id) {
  const base = SWAPS[id], extra = S.customSwaps[id] || {};
  if (base) return {...base, options: {...base.options, ...extra}, custom: Object.keys(extra)};
  const own = S.customStaples.find(x => x.id === id);
  if (!own || typeof own.base !== 'number' || !Object.keys(extra).length) return null;
  return {portion: 'serving', original: own.base, options: {...extra}, custom: Object.keys(extra)};
}
function optGain(id, opt) { const d = swapData(id); return roundFiber(d.options[opt] - d.original); }
S.completedSwaps ??= {};
const roundFiber = value => Math.round((value + 1e-9) * 10) / 10;
function choice(staple) {
  const options = swapData(staple.id)?.options;
  if (!options) return staple.to;
  const selected = S.swapChoices[staple.id];
  return Object.hasOwn(options, selected) ? selected : Object.keys(options)[0];
}
function swapGain(staple) {
  const data = swapData(staple.id);
  return data ? roundFiber(data.options[choice(staple)] - data.original) : null;
}
function habitGain() {
  const perHalfCup = FOODS[S.habit.food] ?? S.customFoods?.[S.habit.food] ?? 0;
  return roundFiber(perHalfCup * (S.habit.cups || 0) * 2);
}
function habitServing() {
  const cups = S.habit.cups;
  const amount = ({0.25:'¼', 0.5:'½', 0.75:'¾'})[cups] ?? cups;
  return amount + (cups > 1 ? ' cups' : ' cup') + ' of cooked ' + S.habit.food;
}
function habitMeal() {
  return S.habit.anchor === 'Snack' ? 'your snack' : S.habit.anchor.toLowerCase();
}
function habitReady() {
  return S.habit.anchorChosen && S.habit.foodChosen && S.habit.cups > 0;
}
const SETUP_LABELS = ['Check-in', 'Staples', 'Swaps', 'Habit'];
const PRIMARY_TABS = [
  {label: 'Today', screen: 4, icon: '<rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4V2h6v2m-6 8 2 2 4-4"/>'},
  {label: 'Progress', screen: 5, icon: '<circle cx="12" cy="12" r="9"/><path d="M12 3v9l6 6"/>'},
  {label: 'Preferences', screen: 6, icon: '<path d="M4 6h8m4 0h4M4 12h2m4 0h10M4 18h10m4 0h2"/><circle cx="14" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="16" cy="18" r="2"/>'}
];
const CHECK_ICON = '<path pathLength="1" d="m5 12 4 4L19 6"/>';
const BACK_ICON = '<path d="m14 6-6 6 6 6"/>';
const INFO_ICON = '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>';
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const motionEasing = getComputedStyle(document.documentElement).getPropertyValue('--motion-arrive').trim();
const activeMotion = new Set();
reducedMotion.addEventListener('change', event => {
  if (event.matches) activeMotion.forEach(animation => animation.cancel());
});
const stapleDialog = el('staple-dialog');
const stapleForm = el('staple-form');
const stapleName = el('staple-name');
const reminderDialog = el('reminder-dialog');
var openOpts={},swapFormFor=null;

function lineIcon(paths) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths+'</svg>';
}
function selectedStaples() {
  return staples().filter(staple => S.on[staple.id]);
}
function hasMealPlan(selection = selectedStaples()) {
  return selection.some(staple => S.adopted[staple.id]);
}
function lastAvailableSetupStep(selection = selectedStaples()) {
  if (!selection.length) return 0;
  if (!S.staplesReviewed) return 1;
  if (!S.planConfirmed || !hasMealPlan(selection)) return 2;
  return S.habitReviewed && habitReady() ? 4 : 3;
}
function returnToOverview() {
  return S.returnToOverview && lastAvailableSetupStep() === 4;
}
function canContinueHabit() {
  return habitReady() && (S.editing || lastAvailableSetupStep() >= 3);
}
function playMotion(element, frames, duration) {
  if (!element?.animate || reducedMotion.matches) return;
  for (const animation of element.getAnimations()) {
    if (activeMotion.has(animation)) animation.cancel();
  }
  const animation = element.animate(frames, {duration, easing: motionEasing});
  const release = () => activeMotion.delete(animation);
  activeMotion.add(animation);
  animation.finished.then(release, release);
  return animation;
}
function animateValue(element) {
  playMotion(element, [{transform: 'translateY(5px)'}, {transform: 'none'}], 180);
}
function animateCheck(action, id) {
  const control = el('scr').querySelector(`[data-act="${action}"][data-id="${CSS.escape(id)}"][aria-pressed="true"]`);
  const check = control?.querySelector('path[pathLength]');
  // The tick badge pops so the eye lands on what was just selected.
  playMotion(control?.querySelector('.tick'), [
    {transform: 'scale(.6)'}, {transform: 'scale(1.12)', offset: .6}, {transform: 'none'}
  ], 240);
  playMotion(check, [
    {strokeDasharray: '1', strokeDashoffset: '1'},
    {strokeDasharray: '1', strokeDashoffset: '0'}
  ], 210);
}
function goToScreen(screen, toast = '') {
  const previous = S.tab;
  goToScreen.animation?.cancel();
  if (screen === OVERVIEW_SCREEN || screen === 4) S.returnToOverview = false;
  S.tab = screen;
  S.toast = toast;
  render();
  const content = el('scr');
  const heading = content.querySelector('h1');
  if (heading) {
    heading.tabIndex = -1;
    heading.focus({preventScroll: true});
  }
  if (previous !== screen && screen !== 3) {
    goToScreen.animation = playMotion(content, [
      {opacity: 0.96, transform: 'translateY(8px)'},
      {opacity: 1, transform: 'none'}
    ], 200);
  }
}
function el(id){return document.getElementById(id)}
function total(){return MEALS.reduce(function(a,m){return Math.round((a+S.fib[m])*10)/10},0)}
function ring(){var t=total(),p=Math.min(t/GOAL,1),c=2*Math.PI*66;
return '<svg class="ring" width="170" height="170" viewBox="0 0 170 170" role="img" aria-label="'+t+' of '+GOAL+' grams of added fiber today"><circle cx="85" cy="85" r="66" fill="none" stroke="var(--track)" stroke-width="14"/>'+(p>0?'<circle cx="85" cy="85" r="66" fill="none" stroke="var(--coral)" stroke-width="14" stroke-linecap="round" stroke-dasharray="'+(c*p).toFixed(1)+' '+c.toFixed(1)+'" transform="rotate(-90 85 85)"/>':'')+'<text x="85" y="88" text-anchor="middle" font-family="Fraunces,Georgia,serif" font-size="30" fill="var(--ink)">'+t+' g</text><text x="85" y="108" text-anchor="middle" font-size="12" fill="var(--mut)">of '+GOAL+' g added</text></svg>'}
function message() {
  const remaining = roundFiber(GOAL - total());
  if (remaining <= 0) return 'Goal reached for today. Nice work.';
  return remaining + ' g to go toward today’s added fiber goal.';
}
function log(meal,amt,txt,habit){
S.history.push({fib:{...S.fib},done:{...S.done},last:S.last,habitLogged:S.habitLogged,habitAnswer:S.habitAnswer,habitEntry:S.habitEntry,swapAnswer:S.swapAnswer,swapEntry:S.swapEntry});
S.fib[meal]+=amt;S.done[meal]=true;S.last={meal:meal,amt:amt};if(habit)S.habitLogged=true;S.toast=txt;render()
}
function fmtTime(t){var p=String(t||'').split(':'),h=+p[0],m=p[1]||'00';if(isNaN(h))return esc(t);return (h%12||12)+':'+m+(h<12?' AM':' PM')}
// Icons shown beside the card titles on Setup overview and Preferences.
const CARD_ICONS = {
  'Staples': '<path d="M4 11h16a8 8 0 0 1-16 0Z"/><path d="M9 7.5c-.8-1.2.8-2-.1-3.5M13 7.5c-.8-1.2.8-2-.1-3.5"/>',
  'Meal plan': '<path d="M4 8h14m-4-4 4 4-4 4M20 16H6m4-4-4 4 4 4"/>',
  'Swaps': '<path d="M4 8h14m-4-4 4 4-4 4M20 16H6m4-4-4 4 4 4"/>',
  'Habit': '<path d="M5 12a7 7 0 0 1 12.2-4.7M19 12a7 7 0 0 1-12.2 4.7"/><path d="M17.5 3.5v4h-4M6.5 20.5v-4h4"/>',
  'Reminder': '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12a2 2 0 0 0 4 0"/>'
};
function prefSec(title, action, body, screen) {
  const target = screen === undefined ? '' : ' data-id="'+screen+'"';
  const popup = action === 'editReminder' ? ' aria-haspopup="dialog" aria-controls="reminder-dialog"' : '';
  const icon = CARD_ICONS[title] ? '<span class="card-icon" aria-hidden="true">'+lineIcon(CARD_ICONS[title])+'</span>' : '';
  return '<section class="card settings-card"><div class="row sb settings-heading"><h2 class="card-title">'+icon+'<span>'+title+'</span></h2><button type="button" class="chip" data-act="'+action+'"'+target+popup+' aria-label="Edit '+title.toLowerCase()+'">Edit</button></div>'+body+'</section>';
}
function setupSections(overview) {
  const selection = selectedStaples();
  const swaps = selection.filter(staple => S.adopted[staple.id]);
  const staplesBody = selection.length ? selection.map(staple => {
    const frequency = S.freq[staple.id] || 3;
    return '<div class="data-row row sb"><span>'+staple.name+'</span><span class="mut">'+frequency+(frequency===1?' time':' times')+' per week</span></div>';
  }).join('') : '<p class="mut">None selected.</p>';
  let swapsBody = swaps.length ? swaps.map(staple => {
    const gain = swapGain(staple);
    return '<div class="data-row">'+staple.name+' → <b>'+esc(choice(staple))+'</b><div class="mut">'+(gain===null?'Fiber estimate unavailable':'Estimated +'+gain+' g fiber per swap')+'</div></div>';
  }).join('') : '<p class="mut">No swaps in your meal plan.</p>';
  if (overview && swaps.length > 1) {
    const estimates = swaps.map(swapGain).filter(value => value !== null);
    if (estimates.length) {
      const added = roundFiber(estimates.reduce((sum, value) => sum + value, 0));
      swapsBody += '<div class="data-row overview-estimate"><b>Estimated +'+added+' g fiber</b><div class="mut">If you complete each listed swap once today.'+(estimates.length===swaps.length?'':' Swaps without an estimate are excluded.')+'</div></div>';
    }
  }
  const habitBody = '<div class="data-row">When I serve <b>'+esc(habitMeal())+'</b>, I’ll add <b>'+esc(habitServing())+'</b>.<div class="mut">Estimated +'+habitGain()+' g fiber</div></div>';
  return prefSec('Staples',overview?'reviewEdit':'editStaples',staplesBody,overview?0:undefined)+
    prefSec('Meal plan',overview?'reviewEdit':'editSwaps',swapsBody,overview?1:undefined)+
    prefSec('Habit',overview?'reviewEdit':'editHabit',habitBody,overview?2:undefined);
}
function view(){var h="";
if(S.tab==0){h='<h1>Quick check-in</h1><p class="sub">Pick the foods you usually eat. You’ll review how often you eat them next.</p>';
h+='<div class="cats" role="group" aria-label="Staple categories">'+[{id:'all',name:'All',icon:CAT_ALL}].concat(CATS).map(function(c){return '<button type="button" class="cat'+(S.cat===c.id?' on':'')+'" data-act="cat" data-id="'+c.id+'" aria-pressed="'+(S.cat===c.id)+'">'+catIcon(c.icon)+c.name+'</button>'}).join('')+'</div>';
function tiles(list){return '<div class="tiles">'+list.map(function(s){var on=!!S.on[s.id],d=swapData(s.id),k=d?Object.keys(d.options).length:0;return '<button type="button" class="tile'+(on?' on':'')+'" data-act="toggleStaple" data-id="'+s.id+'" aria-pressed="'+on+'"><span class="nm">'+s.name+'</span><small>'+(on?'Added':k?k+' swap options':'Your own')+'</small><span class="tick" aria-hidden="true">'+lineIcon(on?CHECK_ICON:'<path d="M6 12h12m-6-6v12"/>')+'</span></button>'}).join('')+'</div>'}
var cats=S.cat==='all'?CATS.concat(S.customStaples.length?[{id:'custom',name:'Your own'}]:[]):CATS.filter(function(c){return c.id===S.cat});
cats.forEach(function(c){var list=staples().filter(function(s){return s.cat===c.id});if(S.cat==='all')h+='<h2 class="grp">'+c.name+'</h2>';h+=tiles(list)});
h+='<button class="btn ghost" type="button" data-act="openStaple" aria-haspopup="dialog" aria-controls="staple-dialog">Can’t find it? Add your own</button>';
}
if(S.tab==1){var sel=selectedStaples();
h='<h1>Set your swaps</h1><p class="sub'+(S.editing?'':' swap-intro')+'">Add at least one swap to your meal plan to continue.</p>';
if(!S.editing)h+='<button type="button" class="link edit-staples" data-act="setupStep" data-id="0">Edit staples</button>';
if(S.swapsNeedReview)h+='<p class="note">A staple was removed from your meal plan. Review your swaps before continuing.</p>';
if(!sel.length)h+='<div class="note">No staples yet. Pick a few in Check-in.</div>';
sel.forEach(function(s){var a=S.adopted[s.id],d=swapData(s.id),f=S.freq[s.id]||3,own=!SWAPS[s.id];h+='<section class="card swap-card" aria-labelledby="swap-h-'+s.id+'"><h2 class="card-title" id="swap-h-'+s.id+'">Swap '+s.name.toLowerCase()+' for</h2><p class="mut swap-context">You eat '+s.name.toLowerCase()+' about '+f+(f===1?' time':' times')+' a week</p>';
if(d){var keys=Object.keys(d.options),cur=choice(s),open=!!openOpts[s.id],shown=open?keys:keys.slice(0,3);if(!shown.includes(cur))shown=shown.concat([cur]);var hidden=keys.length-shown.length;
h+='<div class="opts" role="radiogroup" aria-labelledby="swap-h-'+s.id+'">'+shown.map(function(o){var on=cur===o,mineOpt=d.custom.includes(o),ex=(d.examples||[]).includes(o);return '<div class="opt-row"><button type="button" class="opt'+(on?' on':'')+'" role="radio" aria-checked="'+on+'" data-act="pickSwap" data-id="'+s.id+'" data-opt="'+esc(o)+'"><span class="rad" aria-hidden="true"></span><span class="nm">'+esc(o)+(mineOpt?'<small>Your swap · from your label</small>':ex?'<small>Example product · check the label</small>':'')+'</span><span class="gain">+'+optGain(s.id,o)+' g</span></button>'+(mineOpt?'<button type="button" class="rm" data-act="removeSwap" data-id="'+s.id+'" data-opt="'+esc(o)+'" aria-label="Remove your swap '+esc(o)+'">×</button>':'')+'</div>';}).join('')+'</div>';
h+='<div class="more-opts">'+(hidden>0?'<button type="button" class="link" data-act="moreOpts" data-id="'+s.id+'" aria-expanded="false">See '+hidden+' more option'+(hidden===1?'':'s')+'</button>':keys.length>3?'<button type="button" class="link" data-act="moreOpts" data-id="'+s.id+'" aria-expanded="true">Show fewer</button>':'')+((open||keys.length<=3)&&swapFormFor!==s.id?'<button type="button" class="link" data-act="swapForm" data-id="'+s.id+'">＋ Add your own swap</button>':'')+'</div>';
h+='<p class="mut swap-detail">Fiber added per '+d.portion+', compared with '+(d.baseline||s.name.toLowerCase())+'. One swap a day.</p>'}
else if(swapFormFor!==s.id)h+='<div class="note">Add a swap and its fiber per serving so it counts toward your progress.</div><button type="button" class="chip" data-act="swapForm" data-id="'+s.id+'" style="margin-bottom:12px">＋ Add your own swap</button>';
if(swapFormFor===s.id){var needBase=own&&typeof (S.customStaples.find(function(x){return x.id===s.id})||{}).base!=='number';
h+='<form class="swap-form" data-id="'+s.id+'"><b>Your own swap</b><p class="mut" style="margin:2px 0 0">Use the nutrition label. Your progress uses this number.</p><label for="sw-name-'+s.id+'">Swap name</label><input id="sw-name-'+s.id+'" name="nm" maxlength="60" required placeholder="e.g. Farro">'+
(needBase?'<label for="sw-base-'+s.id+'">Fiber in your usual '+s.name.toLowerCase()+' (g per serving)</label><input id="sw-base-'+s.id+'" name="base" type="number" inputmode="decimal" min="0" max="100" step="any" required>':'')+
'<label for="sw-fib-'+s.id+'">Fiber in the swap (g per '+(d?d.portion:'serving')+')</label><input id="sw-fib-'+s.id+'" name="fib" type="number" inputmode="decimal" min="0.1" max="100" step="any" required>'+(d?'<p class="mut" style="margin:6px 0 0">Your usual '+s.name.toLowerCase()+' has about '+roundFiber(d.original)+' g.</p>':'')+
'<div class="staple-actions"><button class="btn ghost" type="button" data-act="swapForm" data-id="">Cancel</button><button class="btn" type="submit">Add swap</button></div></form>'}
h+=(d?'<div class="row swap-actions"><button class="btn swap-plan" type="button" data-act="adopt" data-id="'+s.id+'" aria-pressed="'+!!a+'" aria-label="'+(a?'Added to meal plan':'Add to meal plan')+'"><span class="swap-plan-labels" aria-hidden="true"><span class="swap-plan-idle">Add to meal plan</span><span class="swap-plan-added">'+lineIcon(CHECK_ICON)+'Added to meal plan</span></span></button></div>':'')+'</section>'});
h+='<button class="sources-trigger" type="button" data-act="openSources" aria-haspopup="dialog" aria-controls="sources-dialog">Portion sizes &amp; sources'+lineIcon(INFO_ICON)+'</button>'}
if (S.tab === 2) {
  const hb = S.habit;
  const foodOptions = Object.keys({...S.customFoods, ...FOODS});
  h = `<h1>Build your habit</h1>
    <p class="sub">Pair a small addition with a meal you already eat.</p>
    <div class="card habit-field">
      <label for="habit-meal"><b>WHEN</b> I serve</label>
      <select id="habit-meal" data-act="anchor">
        <option value="" disabled${hb.anchorChosen ? '' : ' selected'}>Choose a meal</option>
        ${MEALS.map(meal => '<option'+(hb.anchorChosen && hb.anchor === meal ? ' selected' : '')+'>'+meal+'</option>').join('')}
      </select>
    </div>
    <div class="card habit-field">
      <label for="habit-food"><b>THEN</b> I add</label>
      <select id="habit-food" data-act="food">
        <option value="" disabled${hb.foodChosen ? '' : ' selected'}>Choose a food</option>
        ${foodOptions.map(food => '<option'+(hb.foodChosen && hb.food === food ? ' selected' : '')+'>'+esc(food)+'</option>').join('')}
      </select>
      <label for="habit-cups" class="mut habit-portion">Portion (cups, cooked)</label>
      <input id="habit-cups" data-act="habitCups" type="number" inputmode="decimal" min="0.01" step="any" value="${esc(hb.cups || '')}">
    </div>
    `;
}
if (S.tab === STAPLES_SCREEN) {
  const selection = selectedStaples();
  h = '<h1>Your staples</h1><p class="sub">'+(selection.length ? 'How many times per week do you usually eat each of these foods?' : 'Choose at least one food to continue.')+'</p>'+
    '<div class="staples-list">'+selection.map(staple => {
      const {id, name} = staple;
      const f = S.freq[id] || 3;
      return `<div class="mine-item">
      <span class="nm">${name}</span>
      <div class="step" role="group" aria-label="Times per week for ${name}">
        <button type="button" data-act="freqStep" data-id="${id}" data-d="-1" aria-label="Fewer times per week for ${name}" ${f<=1?'disabled':''}>−</button>
        <output aria-live="polite">${f}× / wk</output>
        <button type="button" data-act="freqStep" data-id="${id}" data-d="1" aria-label="More times per week for ${name}" ${f>=7?'disabled':''}>+</button>
      </div>
      <button type="button" class="rm" data-act="removeStaple" data-id="${id}" aria-label="Remove ${name}">×</button>
    </div>`;
    }).join('')+'</div><button type="button" class="link keep-choosing" id="keep-choosing" data-act="back">Keep choosing foods</button>';
}
if (S.tab === OVERVIEW_SCREEN) {
  h = '<h1>Your preferences</h1><p class="sub">Review your choices, then set a daily reminder.</p><div class="overview-sections">'+setupSections(true)+'</div>';
}
if (S.tab === 4 && !S.onboarded) {
  h = '<h1>Today</h1><p class="sub">Your swaps and habit will show up here.</p>'+
    setupEmpty(CARD_ICONS['Meal plan'], 'No swaps yet', 'Choose a few easy swaps during setup.')+
    setupEmpty(CARD_ICONS['Habit'], 'No habit yet', 'Pair a small fiber boost with a meal you already eat.')+
    SETUP_CTA;
}
else if(S.tab==4){
var amt=habitGain();
var plan=staples().filter(x=>S.on[x.id]&&S.adopted[x.id]);
h='<h1>Today</h1><section class="card today-card"><h2 class="card-title">Which swaps did you make today?</h2>'+
(plan.length ? plan.map(staple=>{
  const gain = swapGain(staple);
  return '<label class="stp today-swap"><input type="checkbox" data-act="completeSwap" data-id="'+staple.id+'"'+(Object.hasOwn(S.completedSwaps, staple.id)?' checked':'')+'><span>'+staple.name+' → '+esc(choice(staple))+'<br><span class="mut">'+(gain===null?'Fiber estimate unavailable':'Estimated +'+gain+' g added fiber')+'</span></span></label>';
}).join('') : '<p class="mut">Choose a swap in your meal plan first.</p>')+'</section><section class="card today-card"><h2 class="card-title">Did you add '+esc(habitServing())+' to '+esc(habitMeal())+'?</h2><p class="mut">Estimated +'+amt+' g fiber</p><div class="row"><button class="chip '+(S.habitAnswer==='yes'?'on':'')+'" data-act="yes" aria-pressed="'+(S.habitAnswer==='yes')+'">Yes, +'+amt+' g</button><button class="chip '+(S.habitAnswer==='skip'?'on':'')+'" data-act="skip" aria-pressed="'+(S.habitAnswer==='skip')+'">Skip</button></div><p class="mut" role="status">'+(S.habitAnswer==='skip'?'Skipped for today. Your habit is still in your plan.':S.habitAnswer==='yes'?'Habit completed. Your progress is updated.':'')+'</p></section><div class="card row sb today-total"><span>Added fiber today</span><b>'+total()+' of '+GOAL+' g</b></div><button class="btn" data-act="viewProgress">View progress</button>'}
if (S.tab === 5 && !S.onboarded) {
  h = '<h1>Added fiber today</h1><p class="sub">Daily goal: +'+GOAL+' g added fiber.</p>'+
    setupEmpty('<circle cx="12" cy="12" r="9"/><path d="M12 3v9l6 6"/>', 'No fiber logged yet', 'Finish setup to start tracking your swaps and habit.')+SETUP_CTA;
}
else if(S.tab==5){h='<h1>Added fiber today</h1><p class="sub">Daily goal: +'+GOAL+' g added fiber.</p>'+ring()+'<div class="note">'+message()+'</div>'+
'<div class="card divided-list"><div class="row sb data-row"><span>Swaps</span><b>'+((S.swapEntry&&S.swapAnswer==='yes')?S.swapEntry.amount:0)+' g added</b></div><div class="row sb data-row"><span>Habit</span><b>'+((S.habitEntry&&S.habitAnswer==='yes')?S.habitEntry.amount:0)+' g added</b></div></div>'+
'<button class="btn ghost" data-act="reset">Restart</button>'}
if (S.tab === 6 && !S.onboarded) {
  h = '<h1>Your preferences</h1><p class="sub">Review your choices and change them anytime.</p>'+
    setupEmpty(CARD_ICONS['Staples'], 'Nothing set up yet', 'Your staples, meal plan, habit and reminder will appear here after setup.')+SETUP_CTA;
}
else if(S.tab==6){
h='<h1>Your preferences</h1><p class="sub">Review your choices and change them anytime.</p><div class="toast">'+S.toast+'</div>'+setupSections(false)+
prefSec('Reminder','editReminder','<div class="data-row">'+(S.habit.reminderEnabled?'At '+fmtTime(S.habit.time):'Off')+'</div>')+
'<div class="card row sb goal-card"><span class="card-title"><span class="card-icon" aria-hidden="true">'+lineIcon('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".6" fill="currentColor"/>')+'</span><span>Daily goal</span></span><b>+'+GOAL+' g added fiber</b></div><button type="button" class="link replay-tour" data-act="replayTour">Show app tour</button>'}
return h}
function renderSetup() {
  const steps = el('setup-steps');
  const footer = el('setup-footer');
  const summary = el('setup-summary');
  const stepIndex = SETUP_SCREENS.indexOf(S.tab);
  const inSetup = stepIndex !== -1 || S.tab === OVERVIEW_SCREEN;
  steps.hidden = stepIndex === -1 || S.editing;
  footer.hidden = !inSetup;
  if (!inSetup) return;

  const selection = selectedStaples();
  if (!steps.hidden) {
    steps.style.setProperty('--nav-index', stepIndex);
    const unlocked = lastAvailableSetupStep(selection);
    const stepKey = `${stepIndex}:${unlocked}`;
    if (steps.dataset.key !== stepKey) {
      steps.dataset.key = stepKey;
      steps.innerHTML = '<ol>'+SETUP_LABELS.map((label, index) => {
        const current = index === stepIndex;
        const available = index <= unlocked;
        const complete = index < unlocked && !current;
        const content = '<span class="step-marker" aria-hidden="true">'+(complete ? lineIcon(CHECK_ICON) : index+1)+'</span><span>'+label+'</span>';
        if (current) return '<li><span class="setup-step current" aria-current="step">'+content+'</span></li>';
        if (!available) return '<li><span class="setup-step upcoming">'+content+'</span></li>';
        return '<li><button type="button" class="setup-step'+(complete ? ' complete' : '')+'" data-act="setupStep" data-id="'+index+'"'+(complete ? ' aria-label="'+label+', completed"' : '')+'>'+content+'</button></li>';
      }).join('')+'</ol>';
    }
  }

  summary.hidden = S.tab !== 0;
  if (!summary.hidden) {
    const count = selection.length;
    const value = el('staple-count-value');
    const label = count === 1 ? 'staple selected' : 'staples selected';
    if (value.textContent !== String(count)) {
      const hadCount = value.textContent !== '';
      value.textContent = count;
      el('staple-count-label').textContent = label;
      if (hadCount) animateValue(value);
    }

  }

  const actions = el('setup-actions');
  const [action, label] = {
    0: ['reviewStaples', 'Review staples'],
    [STAPLES_SCREEN]: ['saveStaples', S.editing ? 'Save staples' : returnToOverview() ? 'Return to overview' : 'Continue to swaps'],
    1: ['confirmPlan', S.editing ? 'Save swaps' : S.returnToOverview && S.habitReviewed && habitReady() ? 'Return to overview' : 'Continue to habit'],
    2: ['saveHabit', S.editing ? 'Save habit' : 'Continue to overview'],
    [OVERVIEW_SCREEN]: ['openReminder', 'Set up reminder']
  }[S.tab];
  const back = S.tab > 0 || S.editing || returnToOverview();
  const actionKey = `${S.tab}:${back}:${label}`;
  if (actions.dataset.key !== actionKey) {
    actions.dataset.key = actionKey;
    actions.innerHTML = (back ? '<button type="button" class="btn ghost setup-back" data-act="back">'+lineIcon(BACK_ICON)+'Back</button>' : '')+
      '<button type="button" class="btn" id="setup-next" data-act="'+action+'">'+label+'</button>';
  }
  const ready = {
    0: () => selection.length > 0,
    [STAPLES_SCREEN]: () => selection.length > 0,
    1: () => hasMealPlan(selection),
    2: canContinueHabit,
    [OVERVIEW_SCREEN]: () => lastAvailableSetupStep(selection) === 4
  }[S.tab]();
  const next = el('setup-next');
  next.disabled = !ready;
  if (S.tab === OVERVIEW_SCREEN) {
    next.setAttribute('aria-haspopup', 'dialog');
    next.setAttribute('aria-controls', 'reminder-dialog');
  }
}

function persist() {
  try { localStorage.setItem('fibrering-v1', JSON.stringify(S)); } catch(e) {}
}
function render(){
persist();
document.documentElement.dataset.theme="light";
const sc = el('scr');
const sameScreen = render.lastTab === S.tab;
const top = sameScreen ? sc.scrollTop : 0;
const categoryScroll = sameScreen ? sc.querySelector('.cats')?.scrollLeft : 0;
const active = sameScreen && sc.contains(document.activeElement) ? document.activeElement : null;
render.lastTab = S.tab;
// The setup progress bar lives inside the scrolling page (over the picture);
// park it outside while the page is rebuilt so the node and its state survive.
const stepsNode = document.getElementById('setup-steps');
if (stepsNode && sc.contains(stepsNode)) sc.before(stepsNode);
sc.innerHTML = view();
const sceneKey = {0:'checkin', [STAPLES_SCREEN]:'staples', 1:'swaps', 2:'habit', [OVERVIEW_SCREEN]:'overview', 4:'today', 5:'progress', 6:'prefs'}[S.tab];
if (sceneKey && window.FR_ART) sc.querySelector(':scope > h1')?.insertAdjacentHTML('beforebegin', window.FR_ART[sceneKey]);
renderSetup();
if (!stepsNode.hidden) sc.prepend(stepsNode);
if(S.onb===0)sc.classList.add('welcome');else sc.classList.remove('welcome');
sc.querySelectorAll('.toast').forEach(x=>x.setAttribute('role','status'));
sc.querySelectorAll('select[data-act]:not([data-act=swapChoice])').forEach(x=>x.setAttribute('aria-label',({freq:'Times per week',anchor:'Habit meal',food:'Habit food'})[x.dataset.act]||x.dataset.act));
enhanceSelects(sc);
sc.querySelectorAll('.chip').forEach(x=>{if(['why','meal'].includes(x.dataset.act))x.setAttribute('aria-pressed',x.classList.contains('on'))});
sc.scrollTop=top;
if (categoryScroll) sc.querySelector('.cats').scrollLeft = categoryScroll;
if (active?.dataset.act) {
  const keys = ['act', 'id', 'd', 'opt', 'key'];
  const next = [...sc.querySelectorAll('[data-act]:enabled')].find(control => keys.every(key => control.dataset[key] === active.dataset[key]));
  next?.focus({preventScroll: true});
}
const nav = el('nav');
const preview = welcomePending();                 // browsing before setup: empty states + nav
const welcome = preview && !S.welcomeDismissed && S.tab === 4;
const sheet = el('onboard-sheet');
if (sheet.hidden === welcome) {
  sheet.hidden = el('onboard-scrim').hidden = !welcome;
  if (welcome) requestAnimationFrame(() => el('onboard-title').focus({preventScroll: true}));
}
sc.inert = nav.inert = welcome || tourStep >= 0;
document.querySelector('.phone').classList.toggle('has-sheet', welcome);
nav.hidden = !(S.onboarded || preview) || S.editing;
if (nav.hidden) { applyTour(); return; }
nav.style.setProperty('--nav-index', PRIMARY_TABS.findIndex(tab => tab.screen === S.tab));
nav.innerHTML = PRIMARY_TABS.map(({label, screen, icon}) => {
  return '<button type="button" data-act="tab" data-id="'+screen+'"'+(S.tab === screen ? ' class="on" aria-current="page"' : '')+
    '><span class="nav-icon">'+lineIcon(icon)+'</span><span>'+label+'</span></button>';
}).join('');
applyTour();
}

document.addEventListener("click",function(e){var b=e.target.closest("[data-act]");if(!b)return;var a=b.dataset.act,id=b.dataset.id;
if (a === 'back' && S.tab === STAPLES_SCREEN) goToScreen(0);
else if (a === 'back') {
  const previous = S.editing ? 6 : returnToOverview() ? OVERVIEW_SCREEN :
    S.tab === OVERVIEW_SCREEN ? 2 : SETUP_SCREENS[SETUP_SCREENS.indexOf(S.tab)-1] ?? 0;
  S.editing = false;
  goToScreen(previous);
}
else if (a === 'setupStep' && !S.editing && SETUP_SCREENS.includes(S.tab) && SETUP_SCREENS[+id] !== undefined && +id <= lastAvailableSetupStep()) {
  goToScreen(SETUP_SCREENS[+id]);
}
else if (a === 'reviewEdit' && S.tab === OVERVIEW_SCREEN && [0, 1, 2].includes(+id)) {
  S.returnToOverview = true;
  goToScreen(+id);
}
else if (a === 'startSetup') {
  S.setupStarted = true;
  goToScreen(0);
}
else if (a === 'dismissWelcome') {
  S.welcomeDismissed = true;   // saved, so a refresh doesn't reopen the sheet
  render();
  el('scr').querySelector('.setup-cta')?.focus({preventScroll: true});
}
else if (a === 'reviewStaples' && selectedStaples().length) goToScreen(STAPLES_SCREEN);
else if (a === 'openStaple' && !stapleDialog.open) {
  stapleForm.reset();
  stapleName.setCustomValidity('');
  showAppDialog(stapleDialog, b);
  if (!matchMedia('(pointer: coarse)').matches) stapleName.focus();
}
else if (a === 'openSources') showAppDialog(el('sources-dialog'), b);
else if (a === 'closeDialog') b.closest('dialog').close();
else if(a=="cat"){S.cat=id;render()}
else if (a === 'toggleStaple' || a === 'removeStaple') {
  const staple = staples().find(item => item.id === id);
  if (!staple) return;
  const removedAt = a === 'removeStaple' ? [...el('scr').querySelectorAll('.mine-item')].indexOf(b.closest('.mine-item')) : -1;
  S.on[id] = a === 'toggleStaple' && !S.on[id];
  if (S.on[id]) {
    S.freq[id] = S.freq[id] || staple.freq || 3;
  } else {
    if (S.adopted[id]) {
      S.adopted[id] = false;
      S.planConfirmed = false;
      S.swapsNeedReview = true;
    }
    clearSwap(id);
  }
  S.toast = '';
  render();
  if (a === 'removeStaple') {
    const rows = el('scr').querySelectorAll('.mine-item .rm');
    (rows[Math.min(removedAt, rows.length - 1)] || el('keep-choosing'))?.focus({preventScroll: true});
  }
  else if (S.on[id]) animateCheck(a, id);
}
else if (a === 'freqStep') {
  const group = b.closest('.step');
  const frequency = Math.max(1, Math.min(7, (S.freq[id] || 3) + Number(b.dataset.d)));
  S.freq[id] = frequency;
  persist();
  group.querySelector('output').value = frequency+'× / wk';
  const [less, more] = group.querySelectorAll('button');
  less.disabled = frequency === 1;
  more.disabled = frequency === 7;
  if (b.disabled) (b === less ? more : less).focus();
}
else if(a=="moreOpts"){openOpts[id]=!openOpts[id];if(!openOpts[id]&&swapFormFor===id)swapFormFor=null;render()}
else if(a=="swapForm"){swapFormFor=id||null;render();if(id){var f=document.querySelector('.swap-form input');if(f)f.focus()}}
else if(a=="removeSwap"){var ro=b.dataset.opt,mineSw=S.customSwaps[id];if(!mineSw||!Object.hasOwn(mineSw,ro))return;if(!confirm('Remove "'+ro+'" from your swaps?'))return;
  var wasChosen=choice({id:id})===ro;delete mineSw[ro];if(!Object.keys(mineSw).length)delete S.customSwaps[id];
  if(wasChosen){clearSwap(id);delete S.swapChoices[id];S.planConfirmed=false}
  if(!swapData(id)){S.adopted[id]=false;clearSwap(id)}
  S.toast='';render()}
else if(a=="pickSwap"){var o=b.dataset.opt,sd=swapData(id);if(!sd||!Object.hasOwn(sd.options,o)||choice({id:id})===o)return;clearSwap(id);S.planConfirmed=false;S.swapChoices[id]=o;S.declined[id]=false;render();playMotion(el('scr').querySelector('.opt.on[data-id="'+CSS.escape(id)+'"] .rad'),[{transform:'scale(.7)'},{transform:'scale(1.15)',offset:.6},{transform:'none'}],220)}

else if(a=="undo"){var prev=S.history.pop();if(prev)Object.assign(S,prev);S.toast="Last entry undone.";render()}
else if(a=="custom"){var inp=el("grams"),v=Number(inp.value);if(!Number.isFinite(v)||v<=0||v>100){inp.setCustomValidity("Enter an amount between 0.1 and 100 grams.");inp.reportValidity();return}log(S.meal,Math.round(v*10)/10,"Fiber added to "+S.meal.toLowerCase()+".")}
else if (a === 'tab') {
  S.editing = false;
  goToScreen(+id);
}
else if (a === 'saveStaples' && S.tab === STAPLES_SCREEN && selectedStaples().length) {
  const destination = returnToOverview() ? OVERVIEW_SCREEN : 1;
  if (S.editing) {
    S.editing = false;
    goToScreen(6, 'Staples updated.'+(S.swapsNeedReview ? ' Review your swaps to update your meal plan.' : ''));
  } else {
    S.staplesReviewed = true;
    goToScreen(destination);
  }
}
else if (a === 'confirmPlan' && hasMealPlan()) {
  S.planConfirmed = true;
  S.swapsNeedReview = false;
  const editing = S.editing;
  S.editing = false;
  goToScreen(editing ? 6 : returnToOverview() ? OVERVIEW_SCREEN : 2, editing ? 'Swaps updated.' : '');
}
else if (a === 'adopt') {
  S.planConfirmed = false;
  S.adopted[id] = !S.adopted[id];
  S.declined[id] = false;
  if (!S.adopted[id]) clearSwap(id);
  render();
  if (S.adopted[id]) animateCheck(a, id);
}
else if(a=="hide"){S.planConfirmed=false;S.declined[id]=!S.declined[id];S.adopted[id]=false;render()}
else if (a === 'tourNext' && tourStep >= 0) {
  if (tourStep >= TOUR.length - 1) endTour();
  else { tourStep++; goToScreen(TOUR[tourStep].screen); }
}
else if (a === 'tourSkip' && tourStep >= 0) endTour();
else if (a === 'replayTour') startTour();
else if(a=="editStaples"||a=="editSwaps"||a=="editHabit"){S.editing=true;goToScreen(a=="editStaples"?0:a=="editSwaps"?1:2)}
else if ((a === 'openReminder' && S.tab === OVERVIEW_SCREEN && lastAvailableSetupStep() === 4) || (a === 'editReminder' && S.tab === 6)) openReminder(b);
else if (a === 'viewProgress') goToScreen(5);
else if (a === 'saveHabit' && canContinueHabit()) {
  if (S.habitEntry && (S.habitEntry.meal !== S.habit.anchor || (S.habitAnswer === 'yes' && S.habitEntry.amount !== habitGain()))) {
    const {meal, amount} = S.habitEntry;
    S.fib[meal] = roundFiber(Math.max(0, S.fib[meal] - amount));
    if (S.swapEntry?.meal !== meal) delete S.done[meal];
    S.habitAnswer = null;
    S.habitEntry = null;
    S.habitLogged = false;
    S.last = S.swapEntry ? {meal:S.swapEntry.meal, amt:S.swapEntry.amount} : null;
  }
  if (S.editing) {
    S.editing = false;
    goToScreen(6, 'Habit updated.');
  } else {
    S.habitReviewed = true;
    goToScreen(OVERVIEW_SCREEN);
  }
}
else if(a=="yes"){answerHabit("yes")}
else if(a=="skip"){answerHabit("skip")}
else if(a=="meal"){S.meal=id;render()}
else if(a=="add"){log(S.meal,+b.dataset.n,b.dataset.t+" added to "+S.meal.toLowerCase()+".")}
else if(a=="reset"){
  S = {
    ...JSON.parse(JSON.stringify(INITIAL)),
    onb: 3,
    tab: 4,
    onboarded: false,
    customStaples: [],
    swapChoices: {},
    declined: {},
    completedSwaps: {},
    customSwaps: {}
  };
  openOpts = {};
  tourStep = -1;
  swapFormFor = null;
  render.lastTab = undefined;
  render();
  el("scr").scrollTop = 0;
}});

document.addEventListener("input",function(e){var t=e.target,a=t.dataset.act;if(a=="ready"){S.ready=+t.value;el("rv").textContent=t.value}else if(a=="conf"){S.conf=+t.value;el("cv").textContent=t.value}});
document.addEventListener("change",function(e){var t=e.target,a=t.dataset.act;if(a=="ready"||a=="conf"){render();return}if(!a)return;
if(a=="habitCups")return;
if(a=="completeSwap"){recordSwap(t.dataset.id,t.checked);return}
if(a=="swapChoice"){clearSwap(t.dataset.id);S.planConfirmed=false;S.swapChoices[t.dataset.id]=t.value;S.declined[t.dataset.id]=false}
else if(a=="stp"){S.on[t.dataset.id]=t.checked;if(!t.checked)clearSwap(t.dataset.id)}else if(a=="freq"){S.freq[t.dataset.id]=+t.value;render();return}
else if(a=="anchor"){S.habit.anchor=t.value;S.habit.anchorChosen=!!t.value}else if(a=="food"){S.habit.food=t.value;S.habit.foodChosen=!!t.value}
S.toast="";render()});
if (S.tab === OVERVIEW_SCREEN && lastAvailableSetupStep() < 4) {
  S.tab = SETUP_SCREENS[lastAvailableSetupStep()];
  S.reminderDialogOpen = false;
}
const launchScreen = el('launch-screen');
function finishLaunch() {
  launchScreen.hidden = true;
  render();
  if (S.tab === OVERVIEW_SCREEN && S.reminderDialogOpen) openReminder(el('setup-next'));
}
// Keep the splash up until the photos are ready (at least 1 s, at most 2.5 s),
// so no screen opens with an empty photo area.
Promise.all([
  new Promise(resolve => setTimeout(resolve, 1000)),
  Promise.race([window.FR_PRELOAD || Promise.resolve(), new Promise(resolve => setTimeout(resolve, 2500))])
]).then(finishLaunch);

document.addEventListener('submit',function(e){var f=e.target;if(!f.classList.contains('swap-form'))return;e.preventDefault();
var id=f.dataset.id,st=staples().find(function(x){return x.id===id});if(!st)return;
var nm=f.elements.nm,fib=f.elements.fib,base=f.elements.base,name=nm.value.trim(),g=fib.valueAsNumber;
[nm,fib,base].forEach(function(x){if(x)x.setCustomValidity('')});
if(!name){nm.setCustomValidity('Enter a swap name.');nm.reportValidity();return}
var d=SWAPS[id],existing=Object.keys(Object.assign({},d?d.options:{},S.customSwaps[id]||{}));
if(existing.some(function(k){return k.toLowerCase()===name.toLowerCase()})){nm.setCustomValidity('That swap is already in the list.');nm.reportValidity();return}
var orig;if(base){var bv=base.valueAsNumber;if(!Number.isFinite(bv)||bv<0||bv>100){base.setCustomValidity('Enter grams between 0 and 100.');base.reportValidity();return}orig=bv}else orig=d?d.original:customStapleBase(id);
if(!Number.isFinite(g)||g<=0||g>100){fib.setCustomValidity('Enter grams between 0.1 and 100.');fib.reportValidity();return}
if(g<=orig){fib.setCustomValidity('A swap should have more fiber than your usual '+st.name.toLowerCase()+' ('+roundFiber(orig)+' g).');fib.reportValidity();return}
if(base){var cs=S.customStaples.find(function(x){return x.id===id});if(cs)cs.base=orig}
(S.customSwaps[id]=S.customSwaps[id]||{})[name]=g;clearSwap(id);S.planConfirmed=false;S.swapChoices[id]=name;S.declined[id]=false;openOpts[id]=true;swapFormFor=null;render()});
document.addEventListener('input',function(e){if(e.target.closest('.swap-form'))e.target.setCustomValidity('')});
function customStapleBase(id){var cs=S.customStaples.find(function(x){return x.id===id});return cs?cs.base:0}
stapleName.addEventListener('input', () => stapleName.setCustomValidity(''));
stapleForm.addEventListener('submit', event => {
  event.preventDefault();
  const name = stapleName.value.trim();
  if (!name) {
    stapleName.setCustomValidity('Enter a staple name.');
    stapleName.reportValidity();
    return;
  }

  const existing = staples().find(staple => staple.name.toLowerCase() === esc(name).toLowerCase());
  const id = existing ? existing.id : 'custom-'+Date.now();
  if (!existing) S.customStaples.push({id, name});
  S.on[id] = true;
  S.freq[id] = Number(el('staple-freq').value);
  stapleDialog.close();
  render();
});

function openReminder(trigger) {
  const setup = S.tab === OVERVIEW_SCREEN;
  el('habit-time').value = (setup ? S.reminderDraft : null) ?? S.habit.time ?? INITIAL.habit.time;
  el('reminder-description').textContent = 'Choose a time to remind yourself to add ' + habitServing() + ' to ' + habitMeal() + '.';
  el('reminder-submit').textContent = setup ? 'Save & finish setup' : 'Save reminder';
  el('reminder-back').textContent = setup ? 'Back to overview' : 'Cancel';
  if (setup) {
    S.reminderDialogOpen = true;
    persist();
  }
  showAppDialog(reminderDialog, trigger);
}
el('reminder-form').addEventListener('submit', event => {
  event.preventDefault();
  if (!reminderDialog.open) return;
  const setup = S.tab === OVERVIEW_SCREEN;
  S.habit.time = el('habit-time').value;
  S.habit.reminderEnabled = true;
  delete S.reminderDraft;
  delete S.reminderDialogOpen;
  reminderDialog.close();
  if (setup) {
    S.onboarded = true;
    goToScreen(4);
    if (!S.tourDone) startTour();
  }
  else {
    S.toast = 'Reminder updated.';
    render();
  }
});
reminderDialog.addEventListener('close', () => {
  if (!reminderDialog.open && S.reminderDialogOpen) {
    delete S.reminderDialogOpen;
    persist();
  }
});
function showAppDialog(dialog, trigger) {
  if (dialog.open) return;
  trigger.focus({preventScroll: true});
  dialog.showModal();
}
function isDialogBackdrop(event) {
  if (event.target !== event.currentTarget) return false;
  const {top, right, bottom, left} = event.currentTarget.getBoundingClientRect();
  return event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom;
}
document.querySelectorAll('.app-dialog').forEach(dialog => {
  let pressedBackdrop = false;
  dialog.addEventListener('pointerdown', event => {
    pressedBackdrop = isDialogBackdrop(event);
  });
  dialog.addEventListener('click', event => {
    if (pressedBackdrop && isDialogBackdrop(event)) dialog.close();
    pressedBackdrop = false;
  });
});

function keepInputVisible(){
var viewport=window.visualViewport;
document.documentElement.style.setProperty('--visible-height',(viewport?viewport.height:innerHeight)+'px');
var active=document.activeElement;
if(active && active.matches('.scr input:not([type=checkbox]):not([type=radio]),.scr textarea'))requestAnimationFrame(()=>active.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'}));
}
document.addEventListener('focusin',e=>{if(e.target.matches('.scr input:not([type=checkbox]):not([type=radio]),.scr textarea'))keepInputVisible()});
if(window.visualViewport)window.visualViewport.addEventListener('resize',keepInputVisible);
window.addEventListener('resize',keepInputVisible);
keepInputVisible();

function sizeDesktopDevice(){var scale=Math.max(0.1,Math.min(1,(innerHeight-48)/888,(innerWidth-48)/416));document.documentElement.style.setProperty('--phone-scale',scale)}
window.addEventListener('resize',sizeDesktopDevice);sizeDesktopDevice();

function answerHabit(answer){if(S.habitAnswer===answer && S.habitEntry?.amount===(answer==='yes'?habitGain():0) && S.habitEntry?.meal===S.habit.anchor)return;S.history.push({fib:{...S.fib},done:{...S.done},last:S.last,habitLogged:S.habitLogged,habitAnswer:S.habitAnswer,habitEntry:S.habitEntry,swapAnswer:S.swapAnswer,swapEntry:S.swapEntry});if(S.habitEntry){const oldMeal=S.habitEntry.meal;S.fib[oldMeal]=roundFiber(Math.max(0,S.fib[oldMeal]-S.habitEntry.amount));if(oldMeal!==S.habit.anchor&&S.swapEntry?.meal!==oldMeal)delete S.done[oldMeal]}var amount=answer==='yes'?habitGain():0;S.habitAnswer=answer;S.habitEntry={meal:S.habit.anchor,amount:amount};S.fib[S.habit.anchor]+=amount;S.done[S.habit.anchor]=true;S.habitLogged=true;S.last={meal:S.habit.anchor,amt:amount};render()}
document.addEventListener('input', event => {
  const input = event.target;
  if (input.id === 'habit-cups') {
    const cups = input.valueAsNumber;
    S.habit.cups = input.validity.valid && Number.isFinite(cups) ? cups : 0;
    el('setup-next').disabled = !canContinueHabit();
  } else if (input.id === 'habit-time' && S.tab === OVERVIEW_SCREEN) {
    S.reminderDraft = input.value;
  } else {
    return;
  }
  persist();
});

function updateSwapTotal() {
  if (S.swapEntry) S.fib[S.swapEntry.meal] = roundFiber(Math.max(0, S.fib[S.swapEntry.meal] - S.swapEntry.amount));
  const amount = roundFiber(Object.values(S.completedSwaps).reduce((sum, grams) => sum + grams, 0));
  const meal = S.swapEntry?.meal || S.habit.anchor;
  S.swapEntry = amount > 0 ? {meal, amount} : null;
  S.swapAnswer = amount > 0 ? 'yes' : null;
  S.fib[meal] = roundFiber(S.fib[meal] + amount);
  if (amount > 0) {
    S.done[meal] = true;
    S.last = {meal, amt: amount};
  } else {
    if (S.habitEntry?.meal !== meal) delete S.done[meal];
    S.last = S.habitEntry ? {meal: S.habitEntry.meal, amt: S.habitEntry.amount} : null;
  }
}
function clearSwap(id) {
  if (!Object.hasOwn(S.completedSwaps, id)) return;
  delete S.completedSwaps[id];
  updateSwapTotal();
}
function recordSwap(id, completed) {
  const staple = staples().find(item => item.id === id && S.on[id] && S.adopted[id]);
  if (!staple) return;
  if (completed) S.completedSwaps[id] = swapGain(staple) ?? 0;
  else delete S.completedSwaps[id];
  updateSwapTotal();
  render();
}

// Page shortcuts must not interrupt editing or native form controls.
document.addEventListener('keydown',function(e){
if(e.defaultPrevented||e.isComposing||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
var target=e.target;
if(target instanceof Element && target.closest('input,textarea,select,[contenteditable]:not([contenteditable="false"]),[role="slider"],[role="combobox"],[role="textbox"]'))return;
if(!launchScreen.hidden||!S.onboarded||S.editing||tourStep>=0||document.querySelector('dialog[open]'))return;var order=PRIMARY_TABS.map(tab=>tab.screen),next=order[Math.max(0,Math.min(order.length-1,order.indexOf(S.tab)+(e.key==='ArrowRight'?1:-1)))];
if(next===S.tab)return;
e.preventDefault();goToScreen(next);
});

// Once the page scrolls under the floating status/progress bars, give them a
// soft white backdrop so they stay readable; at the top the picture shows through.
el('scr').addEventListener('scroll', function () {
  document.querySelector('.phone').classList.toggle('is-scrolled', this.scrollTop > 24);
}, {passive: true});


// ---------------------------------------------------------------------------
// Custom dropdowns. The native <select> stays in the page (hidden) as the
// source of truth, so the existing change handlers keep working. The list
// opens inside the page (not a system popup) and scrolls with the content.
// Keyboard: Enter/Space/↓ opens; ↑/↓/Home/End move; Enter/Space picks;
// Esc closes; typing a letter jumps to the next matching option.
// ---------------------------------------------------------------------------
let ddCount = 0;
function closeDropdown(wrap, refocus) {
  const btn = wrap.querySelector('.dd-btn'), list = wrap.querySelector('.dd-list');
  if (!list || list.hidden) return;
  list.hidden = true;
  wrap.classList.remove('open');
  btn.setAttribute('aria-expanded', 'false');
  if (refocus) btn.focus();
}
function enhanceSelects(root) {
  root.querySelectorAll('select:not([data-enhanced])').forEach(sel => {
    sel.dataset.enhanced = '1';
    const n = ++ddCount;
    const wrap = document.createElement('div');
    wrap.className = 'dd';
    sel.before(wrap);
    wrap.append(sel);
    sel.classList.add('dd-native');
    sel.tabIndex = -1;
    sel.setAttribute('aria-hidden', 'true');

    const label = sel.id && document.querySelector(`label[for="${CSS.escape(sel.id)}"]`);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'dd-btn';
    btn.id = (sel.id || 'dd' + n) + '-button';
    btn.setAttribute('aria-haspopup', 'listbox');
    btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<span class="dd-value"></span>' + lineIcon('<path d="m6 9 6 6 6-6"/>');
    if (label) {
      label.id ||= btn.id + '-label';
      label.htmlFor = btn.id;
      btn.setAttribute('aria-labelledby', label.id + ' ' + btn.id);
    } else if (sel.getAttribute('aria-label')) btn.setAttribute('aria-label', sel.getAttribute('aria-label'));

    const list = document.createElement('ul');
    list.className = 'dd-list';
    list.id = btn.id + '-list';
    list.setAttribute('role', 'listbox');
    list.tabIndex = -1;
    list.hidden = true;
    if (label) list.setAttribute('aria-labelledby', label.id);
    btn.setAttribute('aria-controls', list.id);
    [...sel.options].forEach((o, k) => {
      if (o.disabled && o.value === '') return; // placeholder only shows on the button
      const li = document.createElement('li');
      li.id = list.id + '-' + k;
      li.setAttribute('role', 'option');
      li.dataset.value = o.value;
      li.innerHTML = '<span>' + esc(o.textContent) + '</span>' + lineIcon(CHECK_ICON.replace(' pathLength="1"', ''));
      list.append(li);
    });
    wrap.append(btn, list);

    const options = () => [...list.querySelectorAll('[role=option]')];
    const sync = () => {
      const o = sel.selectedOptions[0];
      const empty = !o || (o.disabled && o.value === '');
      btn.querySelector('.dd-value').textContent = o ? o.textContent : '';
      btn.classList.toggle('placeholder', empty);
      options().forEach(li => li.setAttribute('aria-selected', String(!empty && li.dataset.value === sel.value)));
    };
    const setActive = li => {
      options().forEach(x => x.classList.toggle('active', x === li));
      if (li) { list.setAttribute('aria-activedescendant', li.id); li.scrollIntoView({block: 'nearest'}); }
    };
    const open = () => {
      document.querySelectorAll('.dd.open').forEach(w => w !== wrap && closeDropdown(w));
      list.hidden = false;
      wrap.classList.add('open');
      btn.setAttribute('aria-expanded', 'true');
      setActive(options().find(li => li.getAttribute('aria-selected') === 'true') || options()[0]);
      list.focus({preventScroll: true});
      // Keep the open list on screen inside the scrolling page.
      list.scrollIntoView({block: 'nearest', behavior: reducedMotion.matches ? 'auto' : 'smooth'});
    };
    const pick = li => {
      const value = li.dataset.value;
      closeDropdown(wrap);
      if (sel.value !== value) {
        sel.value = value;
        sel.dispatchEvent(new Event('change', {bubbles: true}));
      } else sync();
      // The page may have re-rendered; return focus to this dropdown's button.
      (document.getElementById(btn.id) || btn).focus({preventScroll: true});
    };

    btn.addEventListener('click', () => (list.hidden ? open() : closeDropdown(wrap, true)));
    btn.addEventListener('keydown', e => {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); open(); }
    });
    list.addEventListener('click', e => { const li = e.target.closest('[role=option]'); if (li) pick(li); });
    list.addEventListener('mousemove', e => { const li = e.target.closest('[role=option]'); if (li && !li.classList.contains('active')) setActive(li); });
    list.addEventListener('keydown', e => {
      const all = options(), cur = all.findIndex(li => li.classList.contains('active'));
      const go = k => { e.preventDefault(); setActive(all[Math.max(0, Math.min(all.length - 1, k))]); };
      if (e.key === 'ArrowDown') go(cur + 1);
      else if (e.key === 'ArrowUp') go(cur - 1);
      else if (e.key === 'Home') go(0);
      else if (e.key === 'End') go(all.length - 1);
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (all[cur]) pick(all[cur]); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeDropdown(wrap, true); }
      else if (e.key === 'Tab') closeDropdown(wrap);
      else if (e.key.length === 1) {
        const ch = e.key.toLowerCase();
        const next = [...all.slice(cur + 1), ...all.slice(0, cur + 1)].find(li => li.textContent.trim().toLowerCase().startsWith(ch));
        if (next) setActive(next);
      }
    });
    list.addEventListener('focusout', e => { if (!wrap.contains(e.relatedTarget)) closeDropdown(wrap); });
    sel.addEventListener('change', sync);
    sel.form?.addEventListener('reset', () => setTimeout(sync));
    sync();
  });
}
document.addEventListener('pointerdown', e => {
  document.querySelectorAll('.dd.open').forEach(w => { if (!w.contains(e.target)) closeDropdown(w); });
});
enhanceSelects(document.getElementById('staple-form'));

// Esc closes the onboarding sheet, like "Not now".
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && tourStep >= 0) { e.preventDefault(); endTour(); return; }
  if (e.key === 'Escape' && !el('onboard-sheet').hidden) {
    e.preventDefault();
    el('onboard-sheet').querySelector('[data-act="dismissWelcome"]').click();
  }
});

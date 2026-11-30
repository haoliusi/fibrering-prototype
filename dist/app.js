const GOAL=15;
var MEALS=["Breakfast","Lunch","Dinner","Snack"];
var CATS=[
{id:"grains",name:"Grains",icon:'<path d="M3 11h18a9 9 0 0 1-18 0Z"/><path d="M8 8c1-2 3-2 4-4m1 4c1-1.5 2.5-2 4-2"/>'},
{id:"breads",name:"Breads",icon:'<path d="M6 20v-9a4 4 0 0 1-2-3.5C4 4 8 3.5 12 3.5S20 4 20 7.5a4 4 0 0 1-2 3.5v9Z"/>'},
{id:"breakfast",name:"Breakfast",icon:'<path d="M4 9h13v5a6 6 0 0 1-12 0Z"/><path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 3v3m4-3v3"/>'},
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
{id:"pancakes",cat:"breakfast",name:"Pancakes",freq:3},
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
var S={tab:0,cat:"all",on:{rice:true,bread:true,cereal:true},freq:{rice:4,bread:5,cereal:3},adopted:{},
habit:{anchor:"Lunch",food:"black beans",cups:0.5,time:"12:00"},meal:"Lunch",toast:"",
fib:{Breakfast:0,Lunch:0,Dinner:0,Snack:0},done:{},fiberVersion:3,last:null,asked:true,msg:"",onb:0,ready:6,conf:8,why:{},habitLogged:false,history:[],theme:"light"};
var INITIAL=JSON.parse(JSON.stringify(S));
try { var saved=JSON.parse(localStorage.getItem("fibrering-v1")); if(saved && saved.onb>=0) {
  S=Object.assign(S,saved);
  // Existing completed setups should open with the new primary navigation.
  S.onboarded ??= !!(saved.tab >= 3 && saved.planConfirmed && saved.habit?.anchorChosen && saved.habit?.foodChosen);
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
S.staplesReviewed ??= S.tab >= 1 || !!S.planConfirmed;
S.editing = false;
S.tab = S.onboarded ? 4 : Math.min(S.tab, 2);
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
S.shop = Array.isArray(S.shop) ? S.shop : [];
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
function habitPortion() {
  const cups = S.habit.cups;
  return cups + (cups === 1 ? ' cup' : ' cups') + ' cooked';
}
function habitReady() {
  return S.habit.anchorChosen && S.habit.foodChosen && S.habit.cups > 0;
}
function updateHabitPreview() {
  const {anchor, food, cups} = S.habit;
  const ready = habitReady();
  const portion = ({0.25: '¼', 0.5: '½', 0.75: '¾'})[cups] ?? cups;
  el('habit-plan').textContent = ready
    ? `When I serve ${anchor.toLowerCase()}, I’ll add ${portion} ${cups > 1 ? 'cups' : 'cup'} of cooked ${food}.`
    : 'Choose a meal, food, and portion to see your plan.';
  el('habit-estimate').hidden = !S.habit.foodChosen || cups <= 0;
  el('habit-estimate-value').textContent = habitGain();
  el('setup-next').disabled = !ready || (!S.editing && lastAvailableSetupStep() !== 2);
}
function announceHabitChange(animateEstimate) {
  const estimate = el('habit-estimate');
  if (estimate.hidden) return;
  const plan = habitReady() ? el('habit-plan').textContent+' ' : '';
  const status = el('habit-update');
  const update = `${plan}${estimate.textContent}.`;
  if (status.textContent === update) return;
  status.textContent = update;
  if (animateEstimate) animateValue(el('habit-estimate-value'));
}

const SETUP_LABELS = ['Check-in', 'Swaps', 'Habit'];
const PRIMARY_TABS = [
  {label: 'Today', screen: 4, icon: '<rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4V2h6v2m-6 8 2 2 4-4"/>'},
  {label: 'Progress', screen: 5, icon: '<circle cx="12" cy="12" r="9"/><path d="M12 3v9l6 6"/>'},
  {label: 'Shopping', screen: 7, icon: '<path d="M3 10h18l-2 8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2l-2-8Zm4 0 4-6m6 6-4-6m-3 10v3m4-3v3"/>'},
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
  if (!selection.length || !S.staplesReviewed) return 0;
  return S.planConfirmed && hasMealPlan(selection) ? 2 : 1;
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
  const check = el('scr').querySelector(`[data-act="${action}"][data-id="${CSS.escape(id)}"][aria-pressed="true"] path[pathLength]`);
  playMotion(check, [
    {strokeDasharray: '1', strokeDashoffset: '1'},
    {strokeDasharray: '1', strokeDashoffset: '0'}
  ], 210);
}
function goToScreen(screen, toast = '') {
  const previous = S.tab;
  goToScreen.animation?.cancel();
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
function upcoming(){return MEALS.filter(function(m){return !S.done[m]})}
function ring(){var t=total(),p=Math.min(t/GOAL,1),c=2*Math.PI*66;
return '<svg class="ring" width="170" height="170" viewBox="0 0 170 170" role="img" aria-label="'+t+' of '+GOAL+' grams of added fiber today"><circle cx="85" cy="85" r="66" fill="none" stroke="var(--track)" stroke-width="14"/><circle cx="85" cy="85" r="66" fill="none" stroke="var(--grain)" stroke-width="14" stroke-linecap="round" stroke-dasharray="'+(c*p).toFixed(1)+' '+c.toFixed(1)+'" transform="rotate(-90 85 85)"/><text x="85" y="88" text-anchor="middle" font-family="Fraunces,Georgia,serif" font-size="30" fill="var(--ink)">'+t+' g</text><text x="85" y="108" text-anchor="middle" font-size="12" fill="var(--mut)">of '+GOAL+' g added</text></svg>'}
function message(){var t=total(),rem=Math.round((GOAL-t)*10)/10,up=upcoming();
if(rem<=0)return "Goal reached for today. Nice work.";
if(!up.length)return "All meals logged. You are "+rem+" g short today, and tomorrow starts fresh.";
var each=Math.ceil(rem/up.length),lead=S.last?(S.last.amt>0?S.last.amt+" g logged at "+S.last.meal.toLowerCase()+". ":S.last.meal+" skipped. "):"";
var s=lead+rem+" g of added fiber left, split evenly across "+up.join(" and ").toLowerCase()+" (about "+each+" g each).";
if(each>15)s+=" That is a big gap. Aim for a bit extra at your next meal and let the rest go.";
return s}
function log(meal,amt,txt,habit){
S.history.push({fib:{...S.fib},done:{...S.done},last:S.last,habitLogged:S.habitLogged,habitAnswer:S.habitAnswer,habitEntry:S.habitEntry,swapAnswer:S.swapAnswer,swapEntry:S.swapEntry});
S.fib[meal]+=amt;S.done[meal]=true;S.last={meal:meal,amt:amt};if(habit)S.habitLogged=true;S.toast=txt;render()
}
function fmtTime(t){var p=String(t||'').split(':'),h=+p[0],m=p[1]||'00';if(isNaN(h))return esc(t);return (h%12||12)+':'+m+(h<12?' AM':' PM')}
function prefSec(t,act,body){return '<div class="card"><div class="row sb"><b>'+t+'</b><button class="chip" data-act="'+act+'" aria-label="Edit '+t.toLowerCase()+'">Edit</button></div>'+body+'</div>'}
function view(){var h="";
if(S.tab==0){h='<h1>Quick check-in</h1><p class="sub">Choose the staples you eat often, then review how many times a week you eat each one. This takes about 30 seconds every two weeks.</p>';
var mine=selectedStaples(),n=mine.length;
h+='<div class="cats" role="group" aria-label="Staple categories">'+[{id:'all',name:'All',icon:CAT_ALL}].concat(CATS).map(function(c){return '<button type="button" class="cat'+(S.cat===c.id?' on':'')+'" data-act="cat" data-id="'+c.id+'" aria-pressed="'+(S.cat===c.id)+'">'+catIcon(c.icon)+c.name+'</button>'}).join('')+'</div>';
function tiles(list){return '<div class="tiles">'+list.map(function(s){var on=!!S.on[s.id],d=swapData(s.id),k=d?Object.keys(d.options).length:0;return '<button type="button" class="tile'+(on?' on':'')+'" data-act="toggleStaple" data-id="'+s.id+'" aria-pressed="'+on+'"><span class="nm">'+s.name+'</span><small>'+(on?'Added':k?k+' swap options':'Your own')+'</small><span class="tick" aria-hidden="true">'+lineIcon(on?CHECK_ICON:'<path d="M6 12h12m-6-6v12"/>')+'</span></button>'}).join('')+'</div>'}
var cats=S.cat==='all'?CATS.concat(S.customStaples.length?[{id:'custom',name:'Your own'}]:[]):CATS.filter(function(c){return c.id===S.cat});
cats.forEach(function(c){var list=staples().filter(function(s){return s.cat===c.id});if(S.cat==='all')h+='<h3 class="grp">'+c.name+'</h3>';h+=tiles(list)});
h+='<button class="btn ghost" type="button" data-act="openStaple" aria-haspopup="dialog" aria-controls="staple-dialog">Can’t find it? Add your own</button>';
h+='<h2 class="sec" id="staples-heading" tabindex="-1">Your staples</h2><section id="mine" class="card mine" aria-labelledby="staples-heading"><div class="mine-head"><span class="mut">How many times a week do you eat each one?</span></div>'+
(n?mine.map(function(s){var f=S.freq[s.id]||3;return '<div class="mine-item"><span class="nm">'+s.name+'</span><div class="step" role="group" aria-label="Times per week for '+s.name+'"><button type="button" data-act="freqStep" data-id="'+s.id+'" data-d="-1" aria-label="Fewer times per week"'+(f<=1?' disabled':'')+'>−</button><output aria-live="polite">'+f+'× / wk</output><button type="button" data-act="freqStep" data-id="'+s.id+'" data-d="1" aria-label="More times per week"'+(f>=7?' disabled':'')+'>+</button></div><button type="button" class="rm" data-act="removeStaple" data-id="'+s.id+'" aria-label="Remove '+s.name+'">×</button></div>'}).join(''):'<p class="mut" style="margin:8px 0 0">Nothing yet. Tap a staple above to add it.</p>')+'</section>'}
if(S.tab==1){var sel=selectedStaples();
h='<h1>Set your swaps</h1><p class="sub'+(S.editing?'':' swap-intro')+'">Add at least one swap to your meal plan to continue.</p>';
if(!S.editing)h+='<button type="button" class="link edit-staples" data-act="setupStep" data-id="0">Edit staples</button>';
if(S.swapsNeedReview)h+='<p class="note">A staple was removed from your meal plan. Review your swaps before continuing.</p>';
if(!sel.length)h+='<div class="note">No staples yet. Pick a few in Check-in.</div>';
sel.forEach(function(s){var a=S.adopted[s.id],d=swapData(s.id),f=S.freq[s.id]||3,own=!SWAPS[s.id];h+='<div class="card"><div class="mut">You eat '+s.name.toLowerCase()+' about '+f+(f===1?' time':' times')+' a week</div><div id="swap-h-'+s.id+'" style="font-weight:500;margin:8px 0">Swap '+s.name.toLowerCase()+' for</div>';
if(d){var keys=Object.keys(d.options),cur=choice(s),open=!!openOpts[s.id],shown=open?keys:keys.slice(0,3);if(!shown.includes(cur))shown=shown.concat([cur]);var hidden=keys.length-shown.length;
h+='<div class="opts" role="radiogroup" aria-labelledby="swap-h-'+s.id+'">'+shown.map(function(o){var on=cur===o,mineOpt=d.custom.includes(o),ex=(d.examples||[]).includes(o);return '<button type="button" class="opt'+(on?' on':'')+'" role="radio" aria-checked="'+on+'" data-act="pickSwap" data-id="'+s.id+'" data-opt="'+esc(o)+'"><span class="rad" aria-hidden="true"></span><span class="nm">'+esc(o)+(mineOpt?'<small>Your swap · from your label</small>':ex?'<small>Example product · check the label</small>':'')+'</span><span class="gain">+'+optGain(s.id,o)+' g</span></button>';}).map(function(btn,i){var o=shown[i];return d.custom.includes(o)?'<div class="opt-row">'+btn+'<button type="button" class="rm" data-act="removeSwap" data-id="'+s.id+'" data-opt="'+esc(o)+'" aria-label="Remove your swap '+esc(o)+'">×</button></div>':btn}).join('')+'</div>';
h+='<div class="more-opts">'+(hidden>0?'<button type="button" class="link" data-act="moreOpts" data-id="'+s.id+'" aria-expanded="false">See '+hidden+' more option'+(hidden===1?'':'s')+'</button>':keys.length>3?'<button type="button" class="link" data-act="moreOpts" data-id="'+s.id+'" aria-expanded="true">Show fewer</button>':'')+((open||keys.length<=3)&&swapFormFor!==s.id?'<button type="button" class="link" data-act="swapForm" data-id="'+s.id+'">＋ Add your own swap</button>':'')+'</div>';
h+='<p class="mut" style="margin:0 0 12px">Fiber added per '+d.portion+', compared with '+(d.baseline||s.name.toLowerCase())+'. One swap a day.</p>'}
else if(swapFormFor!==s.id)h+='<div class="note">Add a swap and its fiber per serving so it counts toward your progress.</div><button type="button" class="chip" data-act="swapForm" data-id="'+s.id+'" style="margin-bottom:12px">＋ Add your own swap</button>';
if(swapFormFor===s.id){var needBase=own&&typeof (S.customStaples.find(function(x){return x.id===s.id})||{}).base!=='number';
h+='<form class="card swap-form" data-id="'+s.id+'"><b>Your own swap</b><p class="mut" style="margin:2px 0 0">Use the nutrition label. Your progress uses this number.</p><label for="sw-name-'+s.id+'">Swap name</label><input id="sw-name-'+s.id+'" name="nm" maxlength="60" required placeholder="e.g. Farro">'+
(needBase?'<label for="sw-base-'+s.id+'">Fiber in your usual '+s.name.toLowerCase()+' (g per serving)</label><input id="sw-base-'+s.id+'" name="base" type="number" inputmode="decimal" min="0" max="100" step="any" required>':'')+
'<label for="sw-fib-'+s.id+'">Fiber in the swap (g per '+(d?d.portion:'serving')+')</label><input id="sw-fib-'+s.id+'" name="fib" type="number" inputmode="decimal" min="0.1" max="100" step="any" required>'+(d?'<p class="mut" style="margin:6px 0 0">Your usual '+s.name.toLowerCase()+' has about '+roundFiber(d.original)+' g.</p>':'')+
'<div class="staple-actions"><button class="btn ghost" type="button" data-act="swapForm" data-id="">Cancel</button><button class="btn" type="submit">Add swap</button></div></form>'}
var cur2=d?choice(s):null,listed=cur2&&onShop('swap|'+s.id+'|'+cur2);
h+='<div class="row">'+(d?'<button class="btn swap-plan" type="button" data-act="adopt" data-id="'+s.id+'" aria-pressed="'+!!a+'" aria-label="'+(a?'Added to meal plan':'Add to meal plan')+'"><span class="swap-plan-labels" aria-hidden="true"><span class="swap-plan-idle">Add to meal plan</span><span class="swap-plan-added">'+lineIcon(CHECK_ICON)+'Added to meal plan</span></span></button><button class="chip'+(listed?' on':'')+'" data-act="shopSwap" data-id="'+s.id+'" aria-pressed="'+!!listed+'">'+(listed?'On shopping list ✓':'Add to shopping list')+'</button>':'')+'</div></div>'});
var g=sel.filter(function(s){return S.adopted[s.id]});
h+='<h2 class="sec">Meal plan ('+g.length+')</h2>'+(g.length?g.map(function(s){return '<div class="card row sb"><span>'+esc(choice(s))+'</span><span class="mut">replaces '+s.name.toLowerCase()+'</span></div>'}).join(''):'<p class="mut">Nothing yet.</p>');if(g.length){
  const estimates = g.map(swapGain);
  const known = estimates.filter(value => value !== null);
  if(known.length)h+='<div class="note"><b>Estimated +'+roundFiber(known.reduce((sum, value) => sum + value, 0))+' g fiber today</b><div class="mut">If you complete each listed swap once today.'+(known.length===g.length?'':' Swaps without an estimate are excluded.')+'</div></div>';
}
h+=shopNote()+'<button class="sources-trigger" type="button" data-act="openSources" aria-haspopup="dialog" aria-controls="sources-dialog">Portion sizes &amp; sources'+lineIcon(INFO_ICON)+'</button>'}
if (S.tab === 2) {
  const hb = S.habit;
  const foodOptions = Object.keys({...S.customFoods, ...FOODS});
  const onList = hb.foodChosen && onShop('habit|'+hb.food);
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
    <section class="habit-preview" aria-labelledby="habit-preview-title">
      <h2 id="habit-preview-title">Your plan at a glance</h2>
      <p id="habit-plan"></p><span id="habit-estimate" hidden>Estimated +<span id="habit-estimate-value"></span> g fiber</span>
    </section>
    <div class="card row sb habit-reminder">
      <label for="habit-time">Reminder time</label>
      <input id="habit-time" type="time" data-act="time" value="${esc(hb.time)}">
    </div>
    ${hb.foodChosen ? '<button class="chip'+(onList ? ' on' : '')+'" data-act="shopHabit" aria-pressed="'+onList+'">'+(onList ? 'On shopping list ✓' : 'Add to shopping list')+'</button>'+shopNote() : ''}
    <p class="mut"><a class="habit-source" href="https://www.dietaryguidelines.gov/sites/default/files/2024-08/Food-Sources-Fiber-Standard-508C.pdf" target="_blank" rel="noopener">USDA/HHS cooked food portions</a></p>`;
}
if(S.tab==3){h='<div class="lockscreen"><div class="lock-top"><span>Friday</span><div class="lock-time">'+esc(S.habit.time)+'</div><h1>Notification preview</h1></div><div class="lock-actions"><button class="lock-notification" data-act="openToday"><strong>FibreRing <span>now</span></strong><p>'+esc(S.habit.anchor)+'time: add '+habitPortion()+' '+esc(S.habit.food)+'!</p><small>Tap to check in</small></button><button class="lock-back" type="button" data-act="back">Back to habit</button></div></div>'}
if(S.tab==4){
var amt=habitGain();
var plan=staples().filter(x=>S.on[x.id]&&S.adopted[x.id]);
h='<h1>Today</h1><div class="card"><b>Which swaps did you complete?</b>'+
(plan.length ? plan.map(staple=>{
  const gain = swapGain(staple);
  return '<label class="stp" style="margin-top:12px"><input type="checkbox" data-act="completeSwap" data-id="'+staple.id+'"'+(Object.hasOwn(S.completedSwaps, staple.id)?' checked':'')+'><span>'+staple.name+' → '+esc(choice(staple))+'<br><span class="mut">'+(gain===null?'Fiber estimate unavailable':'Estimated +'+gain+' g added fiber')+'</span></span></label>';
}).join('') : '<p class="mut">Choose a swap in your meal plan first.</p>')+'</div><div class="card"><b>Did you add your '+esc(S.habit.food)+' to '+esc(S.habit.anchor.toLowerCase())+'?</b><p class="mut">'+habitPortion()+' · estimated '+amt+' g fiber</p><div class="row"><button class="chip '+(S.habitAnswer==='yes'?'on':'')+'" data-act="yes" aria-pressed="'+(S.habitAnswer==='yes')+'">Yes, +'+amt+' g</button><button class="chip '+(S.habitAnswer==='skip'?'on':'')+'" data-act="skip" aria-pressed="'+(S.habitAnswer==='skip')+'">Skip</button></div><p class="mut" role="status">'+(S.habitAnswer==='skip'?'Skipped. No problem — try again at your next meal.':S.habitAnswer==='yes'?'Habit completed. Your progress is updated.':'')+'</p></div><div class="card row sb"><span>Added fiber today</span><b>'+total()+' of '+GOAL+' g</b></div><button class="btn" data-act="viewProgress">View progress</button>'}
if(S.tab==5){h='<h1>Added fiber today</h1><p class="sub">Daily goal: +'+GOAL+' g added fiber.</p>'+ring()+'<div class="note">'+message()+'</div>'+
'<div class="card row sb"><span>Swaps</span><b>'+((S.swapEntry&&S.swapAnswer==='yes')?S.swapEntry.amount:0)+' g added</b></div><div class="card row sb"><span>Habit</span><b>'+((S.habitEntry&&S.habitAnswer==='yes')?S.habitEntry.amount:0)+' g added</b></div>'+
'<button class="btn ghost" data-act="reset">Restart</button>'}
if(S.tab==6){var sel6=staples().filter(function(s){return S.on[s.id]}),ad6=sel6.filter(function(s){return S.adopted[s.id]});
h='<h1>Preferences</h1><p class="sub">What you chose during setup. Change any of it anytime.</p><div class="toast">'+S.toast+'</div>'+
prefSec('Staples','editStaples',sel6.length?sel6.map(function(s){return '<div class="row sb" style="margin-top:10px"><span>'+s.name+'</span><span class="mut">'+S.freq[s.id]+(S.freq[s.id]===1?' time':' times')+' per week</span></div>'}).join(''):'<p class="mut">None selected.</p>')+
prefSec('Swaps','editSwaps',ad6.length?ad6.map(function(s){var g=swapGain(s);return '<div style="margin-top:10px">'+s.name+' → <b>'+esc(choice(s))+'</b><div class="mut">'+(g===null?'Fiber estimate unavailable':'Estimated +'+g+' g fiber today')+'</div></div>'}).join(''):'<p class="mut">No swaps in your meal plan.</p>')+
prefSec('Habit','editHabit','<div style="margin-top:10px">When I serve <b>'+esc(S.habit.anchor.toLowerCase())+'</b>, I add <b>'+habitPortion()+' '+esc(S.habit.food)+'</b></div><div class="mut">Estimated +'+habitGain()+' g fiber · Reminder at '+fmtTime(S.habit.time)+'</div>')+
'<div class="card row sb"><span>Daily goal</span><b>+'+GOAL+' g added fiber</b></div>'}
if(S.tab==7)h=shoppingView();
return h}
function onShop(key){return S.shop.some(function(x){return x.key===key})}
function shopNote(){var k=S.shop.length;return k?'<p class="mut shop-note">'+k+' item'+(k===1?'':'s')+' on your shopping list. '+(S.onboarded?'Open the Shopping tab to see it.':'You’ll find it in the Shopping tab once setup is done.')+'</p>':''}
function num(v){return String(Math.round(v*100)/100)}
function shopItem(it){
  if(it.kind==='habit'){var c=it.food===S.habit.food&&S.habit.cups>0?S.habit.cups:it.cups;return {name:it.food.charAt(0).toUpperCase()+it.food.slice(1),qty:num(c*7)+' cups cooked for the week · '+num(c)+(c===1?' cup':' cups')+' a day',group:'For your habit'}}
  var st=staples().find(function(x){return x.id===it.staple}),n=st&&S.on[st.id]?(S.freq[st.id]||3):it.freq,d=swapData(it.staple),cat=st?(CATS.find(function(c){return c.id===st.cat})||{name:'Your own'}).name:'Your own';
  return {name:esc(it.opt),qty:n+(n===1?' serving':' servings')+' for the week'+(d?' · '+d.portion+' each':'')+(st?' · replaces '+st.name.toLowerCase():''),group:cat}}
function shoppingView(){var h='<h1>Shopping list</h1><p class="sub">Buy ahead so your swaps and habit are easy. Amounts cover one week.</p>';
  if(!S.shop.length)return h+'<div class="note">Your list is empty. Add items from your swaps or your habit.</div><button class="btn" data-act="editSwaps">Go to swaps</button><button class="btn ghost" data-act="editHabit">Go to habit</button>';
  var groups={},order=CATS.map(function(c){return c.name}).concat(['Your own','For your habit']);
  S.shop.forEach(function(it){var v=shopItem(it);(groups[v.group]=groups[v.group]||[]).push([it,v])});
  var left=S.shop.filter(function(x){return !x.bought}).length,got=S.shop.length-left;
  h+='<p class="picked"><b>'+left+' to buy</b>'+(got?' · '+got+' bought':'')+'</p>';
  order.filter(function(g){return groups[g]}).forEach(function(g){h+='<h3 class="grp">'+g+'</h3><div class="card shop">'+groups[g].map(function(p){var it=p[0],v=p[1];return '<div class="shop-item'+(it.bought?' got':'')+'"><label><input type="checkbox" data-act="bought" data-key="'+esc(it.key)+'"'+(it.bought?' checked':'')+'><span><span class="nm">'+v.name+'</span><span class="mut">'+v.qty+'</span></span></label><button type="button" class="rm" data-act="unshop" data-key="'+esc(it.key)+'" aria-label="Remove '+v.name+' from the list">×</button></div>'}).join('')+'</div>'});
  return h+(got?'<button class="btn ghost" data-act="clearBought">Clear bought items ('+got+')</button>':'')}
function renderSetup() {
  const steps = el('setup-steps');
  const footer = el('setup-footer');
  const summary = el('setup-summary');
  const inSetup = S.tab < SETUP_LABELS.length;
  steps.hidden = !inSetup || S.editing;
  footer.hidden = !inSetup;
  if (!inSetup) return;

  const selection = selectedStaples();
  if (!steps.hidden) {
    steps.style.setProperty('--nav-index', S.tab);
    const unlocked = lastAvailableSetupStep(selection);
    const stepKey = `${S.tab}:${unlocked}`;
    if (steps.dataset.key !== stepKey) {
      steps.dataset.key = stepKey;
      steps.innerHTML = '<ol>'+SETUP_LABELS.map((label, index) => {
        const current = index === S.tab;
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
    summary.querySelector('button').hidden = count === 0;
  }

  const actions = el('setup-actions');
  const actionKey = `${S.tab}:${S.editing}`;
  if (actions.dataset.key !== actionKey) {
    actions.dataset.key = actionKey;
    const [action, label] = [
      ['saveStaples', S.editing ? 'Save staples' : 'Continue to swaps'],
      ['confirmPlan', S.editing ? 'Save swaps' : 'Continue to habit'],
      ['saveHabit', S.editing ? 'Save habit' : 'Save & preview reminder']
    ][S.tab];
    const back = S.tab > 0 || S.editing;
    actions.innerHTML = (back ? '<button type="button" class="btn ghost setup-back" data-act="back">'+lineIcon(BACK_ICON)+'Back</button>' : '')+
      '<button type="button" class="btn" id="setup-next" data-act="'+action+'">'+label+'</button>';
  }
  if (S.tab === 2) updateHabitPreview();
  else el('setup-next').disabled = S.tab === 0 ? !selection.length : !hasMealPlan(selection);
}

function render(){
try{localStorage.setItem("fibrering-v1",JSON.stringify(S))}catch(e){}
document.documentElement.dataset.theme="light";
const sc = el('scr');
const sameScreen = render.lastTab === S.tab;
const top = sameScreen ? sc.scrollTop : 0;
const categoryScroll = sameScreen ? sc.querySelector('.cats')?.scrollLeft : 0;
const active = sameScreen && sc.contains(document.activeElement) ? document.activeElement : null;
render.lastTab = S.tab;
sc.innerHTML = view();
document.querySelector('.app-header').hidden=S.tab===3;
document.querySelector('.phone').classList.toggle('is-lockscreen',S.tab===3);
sc.classList.toggle('notification-screen',S.tab===3);
renderSetup();
if(S.onb===0)sc.classList.add('welcome');else sc.classList.remove('welcome');
sc.querySelectorAll('.toast').forEach(x=>x.setAttribute('role','status'));
sc.querySelectorAll('select[data-act]:not([data-act=swapChoice]),input[type=time]').forEach(x=>x.setAttribute('aria-label',({freq:'Times per week',anchor:'Habit meal',food:'Habit food',time:'Reminder time'})[x.dataset.act]||x.dataset.act));
sc.querySelectorAll('.chip').forEach(x=>{if(['why','meal'].includes(x.dataset.act))x.setAttribute('aria-pressed',x.classList.contains('on'))});
sc.scrollTop=top;
if (categoryScroll) sc.querySelector('.cats').scrollLeft = categoryScroll;
if (active?.dataset.act) {
  const keys = ['act', 'id', 'd', 'opt', 'key'];
  const next = [...sc.querySelectorAll('[data-act]:enabled')].find(control => keys.every(key => control.dataset[key] === active.dataset[key]));
  next?.focus({preventScroll: true});
}
const nav = el('nav');
nav.hidden = !S.onboarded || S.editing || S.tab === 3;
if (nav.hidden) return;
nav.style.setProperty('--nav-index', PRIMARY_TABS.findIndex(tab => tab.screen === S.tab));
const itemsToBuy = S.shop.filter(item => !item.bought).length;
nav.innerHTML = PRIMARY_TABS.map(({label, screen, icon}) => {
  const count = label === 'Shopping' ? itemsToBuy : 0;
  return '<button type="button" data-act="tab" data-id="'+screen+'"'+(S.tab === screen ? ' class="on" aria-current="page"' : '')+
    (count ? ' aria-label="Shopping, '+count+' to buy"' : '')+'><span class="nav-icon">'+lineIcon(icon)+
    (count ? '<span class="badge" aria-hidden="true">'+count+'</span>' : '')+'</span><span>'+label+'</span></button>';
}).join('');
}

document.addEventListener("click",function(e){var b=e.target.closest("[data-act]");if(!b)return;var a=b.dataset.act,id=b.dataset.id;
if (a === 'back') {
  const previous = S.editing ? 6 : Math.max(0, S.tab - 1);
  if (S.tab === 3) S.onboarded = false;
  S.editing = false;
  goToScreen(previous);
}
else if (a === 'setupStep' && !S.editing && S.tab < 3 && +id >= 0 && +id <= lastAvailableSetupStep()) {
  goToScreen(+id);
}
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
  if (a === 'removeStaple') el('staples-heading').focus({preventScroll: true});
  else if (S.on[id]) animateCheck(a, id);
}
else if(a=="freqStep"){S.freq[id]=Math.max(1,Math.min(7,(S.freq[id]||3)+Number(b.dataset.d)));render()}
else if (a === 'toMine') {
  const heading = el('staples-heading');
  heading.focus({preventScroll: true});
  heading.scrollIntoView({behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'start'});
}
else if(a=="moreOpts"){openOpts[id]=!openOpts[id];if(!openOpts[id]&&swapFormFor===id)swapFormFor=null;render()}
else if(a=="swapForm"){swapFormFor=id||null;render();if(id){var f=document.querySelector('.swap-form input');if(f)f.focus()}}
else if(a=="shopSwap"){var st=staples().find(function(x){return x.id===id}),o2=st&&swapData(id)?choice(st):null;if(!o2)return;var key='swap|'+id+'|'+o2;if(onShop(key))S.shop=S.shop.filter(function(x){return x.key!==key});else S.shop.push({key:key,kind:'swap',staple:id,opt:o2,freq:S.freq[id]||3,bought:false});render()}
else if(a=="shopHabit"){if(!S.habit.foodChosen)return;var hk='habit|'+S.habit.food;if(onShop(hk))S.shop=S.shop.filter(function(x){return x.key!==hk});else S.shop.push({key:hk,kind:'habit',food:S.habit.food,cups:S.habit.cups>0?S.habit.cups:0.5,bought:false});render()}
else if(a=="removeSwap"){var ro=b.dataset.opt,mineSw=S.customSwaps[id];if(!mineSw||!Object.hasOwn(mineSw,ro))return;if(!confirm('Remove "'+ro+'" from your swaps?'))return;
  var wasChosen=choice({id:id})===ro;delete mineSw[ro];if(!Object.keys(mineSw).length)delete S.customSwaps[id];
  if(wasChosen){clearSwap(id);delete S.swapChoices[id];S.planConfirmed=false}
  if(!swapData(id)){S.adopted[id]=false;clearSwap(id)}
  S.shop=S.shop.filter(function(x){return x.key!=='swap|'+id+'|'+ro});S.toast='';render()}
else if(a=="unshop"){S.shop=S.shop.filter(function(x){return x.key!==b.dataset.key});render()}
else if(a=="clearBought"){S.shop=S.shop.filter(function(x){return !x.bought});render()}
else if(a=="pickSwap"){var o=b.dataset.opt,sd=swapData(id);if(!sd||!Object.hasOwn(sd.options,o)||choice({id:id})===o)return;clearSwap(id);S.planConfirmed=false;S.swapChoices[id]=o;S.declined[id]=false;render()}

else if(a=="undo"){var prev=S.history.pop();if(prev)Object.assign(S,prev);S.toast="Last entry undone.";render()}
else if(a=="custom"){var inp=el("grams"),v=Number(inp.value);if(!Number.isFinite(v)||v<=0||v>100){inp.setCustomValidity("Enter an amount between 0.1 and 100 grams.");inp.reportValidity();return}log(S.meal,Math.round(v*10)/10,"Fiber added to "+S.meal.toLowerCase()+".")}
else if (a === 'tab') {
  S.editing = false;
  goToScreen(+id);
}
else if (a === 'saveStaples' && selectedStaples().length) {
  if (S.editing) {
    S.editing = false;
    goToScreen(6, 'Staples updated.'+(S.swapsNeedReview ? ' Review your swaps to update your meal plan.' : ''));
  } else {
    S.staplesReviewed = true;
    goToScreen(1);
  }
}
else if (a === 'confirmPlan' && hasMealPlan()) {
  S.planConfirmed = true;
  S.swapsNeedReview = false;
  const editing = S.editing;
  S.editing = false;
  goToScreen(editing ? 6 : 2, editing ? 'Swaps updated.' : '');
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
else if (a === 'openToday') goToScreen(4);
else if(a=="editStaples"||a=="editSwaps"||a=="editHabit"){S.editing=true;goToScreen(a=="editStaples"?0:a=="editSwaps"?1:2)}
else if (a === 'viewProgress') goToScreen(5);
else if (a === 'saveHabit' && habitReady() && (S.editing || lastAvailableSetupStep() === 2)) {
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
    S.onboarded = true;
    goToScreen(3);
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
    customStaples: [],
    swapChoices: {},
    declined: {},
    completedSwaps: {},
    customSwaps: {},
    shop: []
  };
  openOpts = {};
  swapFormFor = null;
  render.lastTab = undefined;
  render();
  el("scr").scrollTop = 0;
}});

document.addEventListener("input",function(e){var t=e.target,a=t.dataset.act;if(a=="ready"){S.ready=+t.value;el("rv").textContent=t.value}else if(a=="conf"){S.conf=+t.value;el("cv").textContent=t.value}});
document.addEventListener("change",function(e){var t=e.target,a=t.dataset.act;if(a=="ready"||a=="conf"){render();return}if(!a)return;
if(a=="habitCups"){announceHabitChange(true);return}
if(a=="completeSwap"){recordSwap(t.dataset.id,t.checked);return}
if(a=="bought"){var it=S.shop.find(function(x){return x.key===t.dataset.key});if(it)it.bought=t.checked;render();return}
if(a=="swapChoice"){clearSwap(t.dataset.id);S.planConfirmed=false;S.swapChoices[t.dataset.id]=t.value;S.declined[t.dataset.id]=false}
else if(a=="stp"){S.on[t.dataset.id]=t.checked;if(!t.checked)clearSwap(t.dataset.id)}else if(a=="freq"){S.freq[t.dataset.id]=+t.value;render();return}
else if(a=="anchor"){S.habit.anchor=t.value;S.habit.anchorChosen=!!t.value}else if(a=="food"){S.habit.food=t.value;S.habit.foodChosen=!!t.value}else if(a=="time"){S.habit.time=t.value}
S.toast="";render();
if (a === 'anchor' || a === 'food') announceHabitChange(a === 'food');
});
render();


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
  if (event.target.id !== 'habit-cups') return;
  const cups = event.target.valueAsNumber;
  S.habit.cups = event.target.validity.valid && Number.isFinite(cups) ? cups : 0;
  updateHabitPreview();
  try { localStorage.setItem("fibrering-v1", JSON.stringify(S)); } catch(e) {}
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
if(!S.onboarded||S.editing||S.tab===3)return;var order=PRIMARY_TABS.map(tab=>tab.screen),next=order[Math.max(0,Math.min(order.length-1,order.indexOf(S.tab)+(e.key==='ArrowRight'?1:-1)))];
if(next===S.tab)return;
e.preventDefault();goToScreen(next);
});

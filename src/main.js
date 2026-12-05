import '@fontsource-variable/archivo/wdth.css';
import './styles.css';
import { VEHICLES, PAINTS, INCLUDED_KM, fare } from './data.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const out = (name) => $$(`[data-out="${name}"]`);
const rupees = (n) => `₹${n.toLocaleString('en-IN')}`;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

const params = new URLSearchParams(location.search);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const stageEl = $('.stage');
const canvas = $('#scene');

const state = { vehicle: 'mini', paint: 0, bay: false, cargo: true, lights: false, km: 12, helper: false };
let scene = null;

/* ---------- Rendering ---------- */

function renderVehicle() {
  const v = VEHICLES[state.vehicle];
  for (const b of $$('[data-vehicle]')) {
    const on = b.dataset.vehicle === state.vehicle;
    b.setAttribute('aria-checked', on);
    b.tabIndex = on ? 0 : -1;
  }
  for (const key of ['name', 'kind', 'line', 'payload', 'space']) out(key).forEach((el) => { el.textContent = v[key]; });
  out('from').forEach((el) => { el.textContent = rupees(v.base); });
  out('bay').forEach((el) => { el.textContent = state.bay ? v.bayClose : v.bayOpen; });
  renderFare();
}

function renderFare() {
  const v = VEHICLES[state.vehicle];
  const helperAllowed = v.helper > 0;
  const helper = state.helper && helperAllowed;
  const f = fare(state.vehicle, state.km, helper);
  const extraKm = Math.max(0, state.km - INCLUDED_KM);

  out('km').forEach((el) => { el.textContent = `${state.km} km`; });
  out('total').forEach((el) => { el.textContent = rupees(f.total); });
  out('base-label').forEach((el) => { el.textContent = `Base fare, first ${INCLUDED_KM} km`; });
  out('base').forEach((el) => { el.textContent = rupees(f.base); });
  out('dist-label').forEach((el) => { el.textContent = `${extraKm} km at ${rupees(v.perKm)} per km`; });
  out('dist').forEach((el) => { el.textContent = rupees(f.distance); });
  out('help').forEach((el) => { el.textContent = rupees(f.help); });
  out('helper').forEach((el) => {
    el.textContent = helperAllowed ? `${rupees(v.helper)} for loading and unloading` : 'Not needed for a bike';
  });
  $('[data-row="help"]').hidden = !helper;

  const sw = $('[data-helper]');
  sw.disabled = !helperAllowed;
  sw.setAttribute('aria-checked', helper);

  const range = $('[data-km]');
  range.style.setProperty('--pct', `${((state.km - range.min) / (range.max - range.min)) * 100}%`);

  const subject = `Booking: ${v.name}, ${state.km} km`;
  const body = `Vehicle: ${v.name}\nDistance: ${state.km} km\nLoading helper: ${helper ? 'Yes' : 'No'}\nEstimated fare: ${rupees(f.total)}\n\nPickup:\nDrop:\nWhen:`;
  $('[data-book]').href = `mailto:hello@bhejo.in?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function renderToggles() {
  for (const b of $$('[data-toggle]')) b.setAttribute('aria-pressed', state[b.dataset.toggle]);
  out('bay').forEach((el) => { el.textContent = state.bay ? VEHICLES[state.vehicle].bayClose : VEHICLES[state.vehicle].bayOpen; });
}

function renderPaint() {
  $$('[data-paints] button').forEach((b, i) => {
    b.setAttribute('aria-checked', i === state.paint);
    b.tabIndex = i === state.paint ? 0 : -1;
  });
  out('paint').forEach((el) => { el.textContent = PAINTS[state.paint].name; });
}

/* ---------- Controls ---------- */

function selectVehicle(id) {
  state.vehicle = id;
  scene?.select(id);
  renderVehicle();
}

function selectPaint(i) {
  state.paint = i;
  scene?.setPaint(PAINTS[i].paint, PAINTS[i].ink);
  renderPaint();
}

// Arrow keys move through a radio group, as they do in a native one.
function rovingRadios(group, onPick) {
  group.addEventListener('keydown', (e) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    const items = $$('[role="radio"]', group);
    const next = items[(items.indexOf(document.activeElement) + step + items.length) % items.length];
    e.preventDefault();
    next.focus();
    onPick(next);
  });
}

for (const group of $$('[data-vehicle-group]')) {
  group.addEventListener('click', (e) => {
    const b = e.target.closest('[data-vehicle]');
    if (b) selectVehicle(b.dataset.vehicle);
  });
  rovingRadios(group, (b) => selectVehicle(b.dataset.vehicle));
}

const paintRow = $('[data-paints]');
PAINTS.forEach((p, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.setAttribute('role', 'radio');
  b.setAttribute('aria-label', p.name);
  b.style.setProperty('--swatch', p.paint);
  b.addEventListener('click', () => selectPaint(i));
  paintRow.append(b);
});
rovingRadios(paintRow, (b) => selectPaint($$('button', paintRow).indexOf(b)));

for (const b of $$('[data-toggle]')) {
  b.addEventListener('click', () => {
    const key = b.dataset.toggle;
    state[key] = !state[key];
    if (key === 'bay') scene?.setBay(state.bay);
    if (key === 'cargo') scene?.setCargo(state.cargo);
    if (key === 'lights') scene?.setLights(state.lights);
    renderToggles();
  });
}

$('[data-km]').addEventListener('input', (e) => {
  state.km = Number(e.target.value);
  renderFare();
});

$('[data-helper]').addEventListener('click', () => {
  state.helper = !state.helper;
  renderFare();
});

/* ---------- Scroll: hero fades out, showroom controls fade in ---------- */

const hero = $('[data-hero]');
const showroom = $('[data-showroom]');
const nav = $('[data-nav]');
let ticking = false;

function travel() {
  return stageEl.offsetHeight - window.innerHeight;
}

function onScroll() {
  ticking = false;
  const t = travel();
  const p = t > 0 ? clamp(-stageEl.getBoundingClientRect().top / t, 0, 1) : 1;
  const heroO = reducedMotion ? Number(p < 0.3) : 1 - smoothstep(0.03, 0.24, p);
  const showO = reducedMotion ? Number(p > 0.5) : smoothstep(0.5, 0.68, p);
  stageEl.style.setProperty('--hero', heroO.toFixed(3));
  stageEl.style.setProperty('--show', showO.toFixed(3));
  hero.inert = heroO < 0.5;
  showroom.inert = showO < 0.5;
  nav.classList.toggle('is-scrolled', window.scrollY > 8);
}

function requestScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(onScroll);
}

function goToFleet(e) {
  e.preventDefault();
  window.scrollTo({ top: stageEl.offsetTop + travel() * 0.82, behavior: reducedMotion ? 'auto' : 'smooth' });
  history.replaceState(null, '', '#fleet');
}

/* ---------- Boot ---------- */

async function fontsReady() {
  // The 3D liveries are drawn with the brand typeface, so it has to be loaded first.
  const load = document.fonts.load('800 expanded 64px "Archivo Variable"');
  await Promise.race([load, new Promise((r) => setTimeout(r, 2500))]);
}

async function startScene() {
  try {
    await fontsReady();
    const { initStage } = await import('./scene/index.js');
    scene = initStage(canvas, {
      stage: stageEl,
      reducedMotion,
      onThumbnails(thumbs) {
        for (const img of $$('[data-thumb]')) img.src = thumbs[img.dataset.thumb];
      },
    });
    // Apply anything the visitor changed while the scene was loading.
    if (state.vehicle !== scene.selected) scene.select(state.vehicle);
    scene.setPaint(PAINTS[state.paint].paint, PAINTS[state.paint].ink);
    scene.setBay(state.bay);
    scene.setCargo(state.cargo);
    scene.setLights(state.lights);
    stageEl.addEventListener('stage-grab', () => stageEl.classList.add('has-grabbed'), { once: true });
    canvas.addEventListener('scene-ready', () => stageEl.classList.add('is-ready'), { once: true });
  } catch (err) {
    console.error(err);
    document.documentElement.classList.add('no-webgl');
  }
}

if (params.has('sheet')) {
  document.documentElement.classList.add('is-sheet');
  await fontsReady();
  const { initSheet } = await import('./scene/sheet.js');
  initSheet(canvas, params);
} else {
  renderVehicle();
  renderToggles();
  renderPaint();
  for (const el of $$('[data-goto="fleet"]')) el.addEventListener('click', goToFleet);
  window.addEventListener('scroll', requestScroll, { passive: true });
  window.addEventListener('resize', requestScroll);
  onScroll();
  startScene();
}

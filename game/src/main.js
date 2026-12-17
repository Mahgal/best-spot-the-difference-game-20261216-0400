// Second Glance: The Clockmaker's Arcade — game state machine.
// Menu -> hunt through four scenes -> scene cards -> campaign grade.
import { SCENES, WRONG_PENALTY_S, HINT_COST_S, HINT_COOLDOWN_S, LOW_TIME_S, streakMultiplier, gradeFor } from './config.js';
import { differencesFor, hitDifference } from './differences.js';
import { renderBoard } from './render.js';
import { canvasToPanel, clampCrosshair, KEY_ACTIONS } from './input.js';
import { fmtTime, pipsHtml, starsFor, sceneCardHtml, endCardHtml, menuHtml } from './hud.js';
import { sfx } from './audio.js';
import { makeRng } from './random.js';
import { shotState } from './shots.js';

const $ = (id) => document.getElementById(id);
const canvas = $('board');
const rng = makeRng(20261216);

const state = {
  mode: 'menu', sceneIndex: 0, sceneId: SCENES[0].id,
  found: new Set(), foundAt: {}, sparkles: [],
  secondsLeft: SCENES[0].seconds, score: 0, sceneScore: 0, streak: 0,
  clicks: 0, wrongs: 0, hints: 0, hintReadyAt: 0, hintLevel: 0,
  hint: null, hover: null, loupeOn: false, crosshairOn: false,
  crosshair: { x: 280, y: 260 }, paused: false, frozen: false,
  shakeUntil: 0, shakePanel: -1, wrongMark: null, perScene: [],
  lastTickSecond: -1,
};

let toastTimer = 0;
function toast(text, ms = 1700) {
  const el = $('toast');
  el.textContent = text; el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), ms);
}

function totalDiffs() { return differencesFor(state.sceneId).length; }
function remaining() { return totalDiffs() - state.found.size; }

function syncHud() {
  const left = remaining();
  $('counter').innerHTML = left === 0 ? 'ALL FOUND' : `${left} <small>TO FIND</small>`;
  $('pips').innerHTML = pipsHtml(state.found.size, totalDiffs());
  $('timerNum').textContent = fmtTime(state.secondsLeft);
  const low = state.secondsLeft <= LOW_TIME_S && state.mode === 'play';
  $('timerNum').className = low ? 'low' : '';
  const bar = $('timerBar');
  bar.style.width = `${Math.max(0, Math.min(100, (state.secondsLeft / SCENES[state.sceneIndex].seconds) * 100))}%`;
  bar.className = low ? 'low' : '';
  document.body.className = low ? 'lowtime' : '';
  $('score').textContent = state.score;
  const mult = streakMultiplier(state.streak);
  $('streak').textContent = state.streak >= 2 ? `streak ${state.streak} · ×${mult}` : '';
  $('sceneName').innerHTML =
    `<span>Scene ${state.sceneIndex + 1} of 4</span>${SCENES[state.sceneIndex].name}`;
  const hintBtn = $('hintBtn');
  const cool = Math.ceil((state.hintReadyAt - performance.now()) / 1000);
  if (state.mode === 'play' && cool > 0) { hintBtn.disabled = true; hintBtn.textContent = `Hint (${cool}s)`; }
  else { hintBtn.disabled = state.mode !== 'play' || left === 0; hintBtn.textContent = 'Hint (−15s)'; }
  $('loupeBtn').textContent = state.loupeOn ? 'Loupe on' : 'Loupe';
  $('pauseBtn').textContent = state.paused ? 'Resume' : 'Pause';
}

function startScene(index, keepScore = true) {
  state.sceneIndex = index;
  state.sceneId = SCENES[index].id;
  state.found = new Set(); state.foundAt = {}; state.sparkles = [];
  state.secondsLeft = SCENES[index].seconds;
  state.sceneScore = 0; state.streak = 0; state.clicks = 0; state.wrongs = 0;
  state.hints = 0; state.hintLevel = 0; state.hint = null; state.hintReadyAt = 0;
  state.paused = false; state.mode = 'play'; state.wrongMark = null;
  if (!keepScore) { state.score = 0; state.perScene = []; }
  $('card').className = ''; $('menu').className = '';
  syncHud();
}

function sceneSolved() {
  const timeBonus = Math.round(state.secondsLeft) * 4;
  state.sceneScore += timeBonus; state.score += timeBonus;
  const accuracy = state.clicks ? (state.clicks - state.wrongs) / state.clicks : 1;
  const stars = starsFor(accuracy, state.secondsLeft / SCENES[state.sceneIndex].seconds, state.hints);
  state.perScene[state.sceneIndex] = { name: SCENES[state.sceneIndex].name, stars, score: state.sceneScore };
  state.mode = 'card';
  sfx.complete();
  const card = $('card');
  card.innerHTML = sceneCardHtml({
    sceneName: SCENES[state.sceneIndex].name, stars,
    timeUsed: SCENES[state.sceneIndex].seconds - state.secondsLeft,
    accuracy, hints: state.hints, sceneScore: state.sceneScore,
    isLast: state.sceneIndex === SCENES.length - 1,
  });
  card.className = 'show';
  $('nextBtn').addEventListener('click', nextScene);
  syncHud();
}
function nextScene() {
  if (state.sceneIndex < SCENES.length - 1) startScene(state.sceneIndex + 1);
  else showEnd();
}
function showEnd() {
  state.mode = 'end';
  const max = SCENES.reduce((a, s, i) => a + differencesFor(s.id).length * s.base * 2 + s.seconds * 4, 0);
  const card = $('card');
  card.innerHTML = endCardHtml({ totalScore: state.score, grade: gradeFor(state.score, max), perScene: state.perScene });
  card.className = 'show';
  $('againBtn').addEventListener('click', () => startScene(0, false));
  syncHud();
}
function timeUp() {
  state.mode = 'card';
  sfx.timeUp();
  const left = remaining();
  const accuracy = state.clicks ? (state.clicks - state.wrongs) / state.clicks : 0;
  state.perScene[state.sceneIndex] = { name: SCENES[state.sceneIndex].name, stars: 1, score: state.sceneScore };
  const card = $('card');
  card.innerHTML = `<div class="cardInner"><h2>The clock strikes!</h2>
    <p>${left} difference${left === 1 ? '' : 's'} stayed hidden in ${SCENES[state.sceneIndex].name}.</p>
    <p>Accuracy <b>${Math.round(accuracy * 100)}%</b> · Scene score <b>${state.sceneScore}</b></p>
    <button id="nextBtn">${state.sceneIndex === SCENES.length - 1 ? 'See your grade' : 'Next scene →'}</button></div>`;
  card.className = 'show';
  $('nextBtn').addEventListener('click', nextScene);
  syncHud();
}

function markAt(panel, x, y) {
  if (state.mode !== 'play' || state.paused) return;
  state.clicks++;
  const hit = hitDifference(state.sceneId, x, y, state.found);
  const now = performance.now();
  if (hit) {
    state.found.add(hit.id);
    state.foundAt[hit.id] = now;
    state.streak++;
    const gained = SCENES[state.sceneIndex].base * streakMultiplier(state.streak);
    state.score += gained; state.sceneScore += gained;
    state.sparkles.push({ x: hit.x, y: hit.y, born: now, seed: rng() * 6.28 });
    if (state.hint && state.hint.diff.id === hit.id) state.hint = null;
    sfx.find(state.streak);
    toast(`Found — ${hit.label}! +${gained}`);
    if (remaining() === 0) { syncHud(); setTimeout(sceneSolved, 650); return; }
  } else {
    state.wrongs++;
    state.streak = 0;
    state.secondsLeft = Math.max(0, state.secondsLeft - WRONG_PENALTY_S);
    state.shakeUntil = now + 320; state.shakePanel = panel;
    state.wrongMark = { panel, x, y, until: now + 650 };
    sfx.wrong();
    toast(`Not there — −${WRONG_PENALTY_S}s`, 1100);
    if (state.secondsLeft <= 0) { syncHud(); timeUp(); return; }
  }
  syncHud();
}

function useHint() {
  if (state.mode !== 'play' || state.paused || remaining() === 0) return;
  const now = performance.now();
  if (now < state.hintReadyAt) return;
  const unfound = differencesFor(state.sceneId).filter((d) => !state.found.has(d.id));
  const diff = unfound[Math.floor(rng() * unfound.length)];
  state.hintLevel = state.hint && state.hint.diff.id === diff.id ? 2 : 1;
  state.hint = { diff, level: state.hintLevel, until: now + 4200 };
  state.hints++;
  state.secondsLeft = Math.max(1, state.secondsLeft - HINT_COST_S);
  state.hintReadyAt = now + HINT_COOLDOWN_S * 1000;
  sfx.hint();
  toast(state.hintLevel === 1 ? 'A quadrant glows…' : 'The halo tightens…', 1500);
  syncHud();
}

canvas.addEventListener('pointermove', (e) => { state.hover = canvasToPanel(canvas, e.clientX, e.clientY); });
canvas.addEventListener('pointerleave', () => { state.hover = null; });
canvas.addEventListener('click', (e) => {
  const p = canvasToPanel(canvas, e.clientX, e.clientY);
  if (p) markAt(p.panel, p.x, p.y);
});
$('hintBtn').addEventListener('click', useHint);
$('loupeBtn').addEventListener('click', () => { state.loupeOn = !state.loupeOn; syncHud(); });
$('pauseBtn').addEventListener('click', () => {
  if (state.mode === 'play') { state.paused = !state.paused; syncHud(); }
});
$('muteBtn').addEventListener('click', (e) => {
  e.target.textContent = sfx.toggleMute() ? 'Sound off' : 'Sound on';
});
window.addEventListener('keydown', (e) => {
  const action = KEY_ACTIONS[e.key];
  if (!action) return;
  if (action.startsWith('l') || action === 'up' || action === 'down' || action === 'right') e.preventDefault();
  const step = e.shiftKey ? 26 : 11;
  if (action === 'left') { state.crosshairOn = true; state.crosshair = clampCrosshair({ x: state.crosshair.x - step, y: state.crosshair.y }); }
  else if (action === 'right') { state.crosshairOn = true; state.crosshair = clampCrosshair({ x: state.crosshair.x + step, y: state.crosshair.y }); }
  else if (action === 'up') { state.crosshairOn = true; state.crosshair = clampCrosshair({ x: state.crosshair.x, y: state.crosshair.y - step }); }
  else if (action === 'down') { state.crosshairOn = true; state.crosshair = clampCrosshair({ x: state.crosshair.x, y: state.crosshair.y + step }); }
  else if (action === 'mark') { state.crosshairOn = true; markAt(0, state.crosshair.x, state.crosshair.y); }
  else if (action === 'hint') useHint();
  else if (action === 'loupe') { state.loupeOn = !state.loupeOn; syncHud(); }
  else if (action === 'pause' && state.mode === 'play') { state.paused = !state.paused; syncHud(); }
  else if (action === 'restart' && state.mode === 'play') startScene(state.sceneIndex);
  else if (action === 'next' && state.mode === 'card') nextScene();
});

// Clock + render loop.
let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (state.mode === 'play' && !state.paused && !state.frozen) {
    state.secondsLeft -= dt;
    const whole = Math.ceil(state.secondsLeft);
    if (whole !== state.lastTickSecond) {
      state.lastTickSecond = whole;
      if (whole <= 10 && whole > 0) sfx.tick();
      syncHud();
    }
    if (state.secondsLeft <= 0) { state.secondsLeft = 0; syncHud(); timeUp(); }
  }
  state.sparkles = state.sparkles.filter((s) => now - s.born < 700);
  renderBoard(canvas, state, now);
  requestAnimationFrame(frame);
}

// Boot: ?shot= freezes a deterministic screenshot state; else the menu.
const params = new URLSearchParams(location.search);
const shot = shotState(params.get('shot') || '');
if (shot) {
  startScene(shot.scene, false);
  state.found = shot.found;
  for (const id of shot.found) state.foundAt[id] = 0;
  state.secondsLeft = shot.secondsLeft;
  state.score = shot.score; state.sceneScore = shot.score;
  state.streak = shot.streak; state.clicks = shot.clicks;
  state.wrongs = shot.wrongs; state.hints = shot.hints;
  state.frozen = true; state.mode = 'play';
  if (shot.hintDiffId) {
    const diff = differencesFor(state.sceneId).find((d) => d.id === shot.hintDiffId);
    state.hint = { diff, level: shot.hintLevel || 1, until: performance.now() + 600000 };
  }
  if (shot.loupe) { state.loupeOn = true; state.hover = shot.loupe; }
  if (shot.showCard) {
    state.perScene = SCENES.map((s, i) => ({ name: s.name, stars: [3, 2, 3, 2][i], score: [1510, 1690, 1920, 1770][i] }));
    state.mode = 'card';
    const card = $('card');
    card.innerHTML = sceneCardHtml({
      sceneName: SCENES[3].name, stars: 3, timeUsed: 169, accuracy: 0.83,
      hints: 1, sceneScore: 1770, isLast: true,
    });
    card.className = 'show';
  }
  syncHud();
} else {
  const menu = $('menu');
  menu.innerHTML = menuHtml();
  menu.className = 'show';
  $('startBtn').addEventListener('click', () => startScene(0, false));
  syncHud();
}
requestAnimationFrame(frame);

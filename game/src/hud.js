// HUD text builders: counter, pips, timer, scene-complete and end cards.
export function fmtTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
export function pipsHtml(found, total) {
  let out = '';
  for (let i = 0; i < total; i++) out += i < found ? '<span class="on">●</span>' : '○';
  return out;
}
export function starsFor(accuracy, timeLeftRatio, hints) {
  let stars = 1;
  if (accuracy >= 0.7) stars++;
  if (accuracy >= 0.85 && hints <= 1 && timeLeftRatio > 0.12) stars++;
  return Math.min(3, stars);
}
export function starsHtml(stars) {
  let out = '';
  for (let i = 0; i < 3; i++) out += i < stars ? '★' : '<span class="off">★</span>';
  return out;
}
export function sceneCardHtml({ sceneName, stars, timeUsed, accuracy, hints, sceneScore, isLast }) {
  return `<div class="cardInner">
    <h2>${sceneName} — solved!</h2>
    <div class="stars">${starsHtml(stars)}</div>
    <p>Time <b>${fmtTime(timeUsed)}</b> &nbsp;·&nbsp; Accuracy <b>${Math.round(accuracy * 100)}%</b>
       &nbsp;·&nbsp; Hints <b>${hints}</b></p>
    <p>Scene score <b>${sceneScore}</b></p>
    <button id="nextBtn">${isLast ? 'See your grade' : 'Next scene →'}</button>
  </div>`;
}
export function endCardHtml({ totalScore, grade, perScene }) {
  const rows = perScene.map((s, i) =>
    `<p>Scene ${i + 1} · ${s.name} &nbsp;<b>${'★'.repeat(s.stars)}${'☆'.repeat(3 - s.stars)}</b> &nbsp;${s.score}</p>`).join('');
  return `<div class="cardInner">
    <h2>The arcade applauds you</h2>
    <div class="stars">${starsHtml(Math.max(1, Math.round(perScene.reduce((a, s) => a + s.stars, 0) / perScene.length)))}</div>
    ${rows}
    <p>Total score <b>${totalScore}</b></p>
    <p><b>${grade}</b></p>
    <button id="againBtn">Play again</button>
  </div>`;
}
export function menuHtml() {
  return `<div class="cardInner">
    <h2>Second Glance</h2>
    <p><b>The Clockmaker's Arcade</b> — four illustrated rooms, each shown twice.</p>
    <p>Find every difference before the clock runs out. Click either picture.
       Wrong clicks cost 5 seconds; a hint costs 15 and never marks the spot for you.</p>
    <p>Arrows + Enter mark by keyboard · M is the loupe · H hints · P pauses.</p>
    <button id="startBtn">Begin the hunt</button>
  </div>`;
}

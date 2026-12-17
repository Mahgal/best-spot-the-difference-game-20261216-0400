// The four scene painters. Each scene is ONE layered vector illustration
// drawn by code; panel B passes a mutation set (difference ids) and the
// painter applies those small changes, so the twins are identical except
// exactly at the differences — fair by construction.
import { PANEL_W, PANEL_H } from './config.js';
import { makeRng } from './random.js';

const TAU = Math.PI * 2;
function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function circ(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = fill; c.fill(); }
function ell(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fillStyle = fill; c.fill();
}
function line(c, x1, y1, x2, y2, stroke, w = 3) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
}
function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [o, col] of stops) g.addColorStop(o, col);
  return g;
}
function gear(c, x, y, r, teeth, fill, hole = '#3a1c22') {
  c.save(); c.translate(x, y); c.fillStyle = fill;
  for (let i = 0; i < teeth; i++) {
    c.save(); c.rotate((i / teeth) * TAU);
    c.fillRect(-r * 0.16, -r * 1.18, r * 0.32, r * 0.42); c.restore();
  }
  c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
  c.beginPath(); c.arc(0, 0, r * 0.42, 0, TAU); c.fillStyle = hole; c.fill();
  c.beginPath(); c.arc(0, 0, r * 0.16, 0, TAU); c.fillStyle = fill; c.fill();
  c.restore();
}
function clockFace(c, x, y, r, hourAngle, minAngle, ring = '#b98a3e') {
  circ(c, x, y, r + 5, ring); circ(c, x, y, r, '#fdf3d8');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    line(c, x + Math.sin(a) * r * 0.82, y - Math.cos(a) * r * 0.82,
            x + Math.sin(a) * r * 0.94, y - Math.cos(a) * r * 0.94, '#5a3a1e', i % 3 ? 2 : 4);
  }
  line(c, x, y, x + Math.sin(hourAngle) * r * 0.52, y - Math.cos(hourAngle) * r * 0.52, '#33121c', 6);
  line(c, x, y, x + Math.sin(minAngle) * r * 0.78, y - Math.cos(minAngle) * r * 0.78, '#33121c', 4);
  circ(c, x, y, 5, '#b98a3e');
}
function cat(c, x, y, s, bowColour, tailUp) {
  ell(c, x, y + 16 * s, 52 * s, 15 * s, '#7a2436');            // cushion
  ell(c, x, y + 12 * s, 46 * s, 12 * s, '#93304a');
  ell(c, x - 4 * s, y, 40 * s, 21 * s, '#e8913a');              // curled body
  ell(c, x - 10 * s, y - 4 * s, 30 * s, 15 * s, '#f2a54e');
  circ(c, x + 30 * s, y - 8 * s, 17 * s, '#f2a54e');            // head
  for (const dx of [-11, 9]) {                                  // ears
    c.beginPath(); c.fillStyle = '#e8913a';
    c.moveTo(x + (30 + dx - 7) * s, y - 20 * s); c.lineTo(x + (30 + dx) * s, y - 34 * s);
    c.lineTo(x + (30 + dx + 8) * s, y - 19 * s); c.closePath(); c.fill();
  }
  line(c, x + 22 * s, y - 8 * s, x + 28 * s, y - 8 * s, '#5a2c10', 2.5); // closed eyes
  line(c, x + 36 * s, y - 8 * s, x + 42 * s, y - 8 * s, '#5a2c10', 2.5);
  circ(c, x + 32 * s, y - 2 * s, 2.6 * s, '#a83a4e');
  for (let i = 0; i < 4; i++)                                   // back stripes
    line(c, x + (-26 + i * 13) * s, y - 16 * s, x + (-22 + i * 13) * s, y - 4 * s, '#c96f22', 4 * s);
  c.beginPath(); c.strokeStyle = '#e8913a'; c.lineWidth = 9 * s; c.lineCap = 'round';
  if (tailUp) { c.moveTo(x - 40 * s, y + 8 * s); c.quadraticCurveTo(x - 62 * s, y - 18 * s, x - 48 * s, y - 38 * s); }
  else { c.moveTo(x - 40 * s, y + 8 * s); c.quadraticCurveTo(x - 66 * s, y + 16 * s, x - 44 * s, y + 24 * s); }
  c.stroke();
  if (bowColour) {                                              // bow at the neck
    ell(c, x + 14 * s, y + 6 * s, 10 * s, 6 * s, bowColour, -0.5);
    ell(c, x + 30 * s, y + 6 * s, 10 * s, 6 * s, bowColour, 0.5);
    circ(c, x + 22 * s, y + 6 * s, 4.5 * s, bowColour);
  }
}
function fern(c, x, y, s, fronds, seed = 7) {
  const rng = makeRng(seed);
  for (let i = 0; i < fronds; i++) {
    const a = -Math.PI / 2 + (i / Math.max(1, fronds - 1) - 0.5) * 1.9;
    const len = (86 + rng() * 34) * s;
    const tx = x + Math.cos(a) * len, ty = y + Math.sin(a) * len;
    const mx = x + Math.cos(a) * len * 0.55, my = y + Math.sin(a) * len * 0.72 - 14 * s;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(mx, my, tx, ty);
    c.strokeStyle = i % 2 ? '#2e7d4f' : '#3da365'; c.lineWidth = 4.5 * s; c.lineCap = 'round'; c.stroke();
    for (let t = 0.25; t < 1; t += 0.16) {
      const px = (1 - t) * (1 - t) * x + 2 * (1 - t) * t * mx + t * t * tx;
      const py = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * my + t * t * ty;
      const ls = (1 - t) * 17 * s + 4;
      line(c, px, py, px - ls, py - ls * 0.45, '#46b06e', 2.4 * s);
      line(c, px, py, px + ls, py - ls * 0.45, '#35955c', 2.4 * s);
    }
  }
}
function pot(c, x, y, w, h, body, rim = '#a8542e') {
  c.beginPath(); c.fillStyle = body;
  c.moveTo(x - w / 2, y); c.lineTo(x + w / 2, y); c.lineTo(x + w * 0.36, y + h); c.lineTo(x - w * 0.36, y + h);
  c.closePath(); c.fill();
  rr(c, x - w / 2 - 4, y - 11, w + 8, 14, 4); c.fillStyle = rim; c.fill();
}
function bookRow(c, x, y, n, seed, spineMarks) {
  const rng = makeRng(seed);
  const cols = ['#8a2f3c', '#2e5e6e', '#c98f2e', '#4a6e3a', '#5a3a6e', '#a8542e', '#33506e', '#93304a'];
  let bx = x;
  for (let i = 0; i < n; i++) {
    const w = 17 + rng() * 11, h = 62 + rng() * 26;
    rr(c, bx, y - h, w, h, 2); c.fillStyle = cols[Math.floor(rng() * cols.length)]; c.fill();
    c.fillStyle = 'rgba(255,240,200,.75)'; c.fillRect(bx + 3, y - h + 9, w - 6, 3);
    if (spineMarks && i % 2 === 0) { circ(c, bx + w / 2, y - h + 30, 4.5, '#ffe9bb'); }
    else c.fillRect(bx + 3, y - 16, w - 6, 3);
    bx += w + 2.5;
  }
  return bx;
}
function bulbString(c, x0, x1, y, sag, count, litIndex = -1) {
  c.beginPath(); c.moveTo(x0, y);
  c.quadraticCurveTo((x0 + x1) / 2, y + sag * 2, x1, y);
  c.strokeStyle = '#2a1a12'; c.lineWidth = 3; c.stroke();
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    const px = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * ((x0 + x1) / 2) + t * t * x1;
    const py = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * (y + sag * 2) + t * t * y;
    line(c, px, py, px, py + 10, '#2a1a12', 2.5);
    const cols = ['#ffd968', '#ff9a5c', '#8fd0c2', '#f2a0b5'];
    circ(c, px, py + 19, 9, i === litIndex ? '#5a4a3a' : cols[i % 4]);
    if (i !== litIndex) circ(c, px - 3, py + 15, 3, 'rgba(255,255,255,.75)');
  }
}
function floorBoards(c, y, colourA, colourB) {
  c.fillStyle = colourA; c.fillRect(0, y, PANEL_W, PANEL_H - y);
  c.strokeStyle = colourB; c.lineWidth = 2;
  for (let x = -40; x < PANEL_W + 40; x += 64) line(c, x, PANEL_H, x + 26, y, colourB, 2);
  line(c, 0, y, PANEL_W, y, colourB, 3);
}

// ---- Scene 1: The Clockmaker's Window (7 differences) -------------------
function paintWindow(c, mut) {
  c.fillStyle = grad(c, 0, 0, 0, PANEL_H, [[0, '#6e2a38'], [0.65, '#54202c'], [1, '#3d1620']]);
  c.fillRect(0, 0, PANEL_W, PANEL_H);
  // arched shop window with evening panes
  rr(c, 168, 92, 224, 238, 26); c.fillStyle = '#2e4a5e'; c.fill();
  rr(c, 180, 104, 200, 214, 18); c.fillStyle = grad(c, 0, 104, 0, 318, [[0, '#7fb0c9'], [0.6, '#e8b06a'], [1, '#c97a4a']]); c.fill();
  circ(c, 330, 150, 26, '#ffe9a8');
  c.fillStyle = '#5e3a52';
  c.beginPath(); c.moveTo(180, 318); c.lineTo(180, 262); c.lineTo(238, 232); c.lineTo(292, 262);
  c.lineTo(340, 238); c.lineTo(380, 266); c.lineTo(380, 318); c.closePath(); c.fill();
  for (const wx of [212, 262, 318]) { rr(c, wx, 278, 15, 20, 2); c.fillStyle = '#ffd968'; c.fill(); }
  line(c, 280, 104, 280, 318, '#2e4a5e', 7); line(c, 180, 210, 380, 210, '#2e4a5e', 7);
  rr(c, 168, 92, 224, 238, 26); c.strokeStyle = '#b98a3e'; c.lineWidth = 6; c.stroke();
  // hanging sign (diff: glyph sun -> moon)
  line(c, 232, 8, 252, 34, '#2a1a12', 3); line(c, 328, 8, 308, 34, '#2a1a12', 3);
  rr(c, 214, 32, 132, 60, 12); c.fillStyle = '#fdf3d8'; c.fill();
  c.strokeStyle = '#b98a3e'; c.lineWidth = 4; c.stroke();
  if (mut.has('sign-glyph')) {
    circ(c, 280, 62, 19, '#33506e'); circ(c, 290, 55, 16, '#fdf3d8');
    circ(c, 252, 48, 3.5, '#c98f2e'); circ(c, 310, 74, 3.5, '#c98f2e');
  } else {
    circ(c, 280, 62, 15, '#e8a33a');
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      line(c, 280 + Math.cos(a) * 20, 62 + Math.sin(a) * 20, 280 + Math.cos(a) * 27, 62 + Math.sin(a) * 27, '#e8a33a', 4);
    }
  }
  // wall clock (diff: hands move)
  const hands = mut.has('wall-clock') ? [5.6, 0.6] : [2.6, 3.7];
  clockFace(c, 118, 150, 46, hands[0], hands[1]);
  // hanging lamp (diff: lit -> unlit)
  line(c, 452, 0, 452, 96, '#2a1a12', 3);
  c.beginPath(); c.fillStyle = '#2e6e5e';
  c.moveTo(418, 132); c.lineTo(486, 132); c.lineTo(466, 96); c.lineTo(438, 96); c.closePath(); c.fill();
  if (mut.has('lamp-lit')) circ(c, 452, 140, 11, '#6e5a4a');
  else {
    const g = c.createRadialGradient(452, 142, 4, 452, 142, 64);
    g.addColorStop(0, 'rgba(255,220,140,.85)'); g.addColorStop(1, 'rgba(255,220,140,0)');
    c.fillStyle = g; c.beginPath(); c.arc(452, 142, 64, 0, TAU); c.fill();
    circ(c, 452, 140, 11, '#ffe9a8');
  }
  // framed mini clocks + bunting
  rr(c, 44, 228, 66, 84, 6); c.fillStyle = '#fdf3d8'; c.fill(); c.strokeStyle = '#b98a3e'; c.lineWidth = 4; c.stroke();
  clockFace(c, 77, 262, 24, 1.2, 4.4, '#8a5f1e');
  c.fillStyle = '#5a3a1e'; c.fillRect(58, 294, 38, 5);
  bulbString(c, 24, 168, 96, 16, 5);
  bulbString(c, 396, 540, 60, 14, 5);
  // gear cluster on the wall (diff: one gear fewer)
  gear(c, 168, 268, 30, 9, '#c98f2e'); gear(c, 220, 300, 22, 8, '#a97c3f');
  gear(c, 178, 326, 18, 8, '#e3ac4e');
  if (!mut.has('gear-count')) gear(c, 228, 252, 15, 7, '#8a5f1e');
  gear(c, 128, 330, 13, 7, '#b98a3e');
  // counter with pocket watches (diff: middle watch removed)
  floorBoards(c, 470, '#4a2a1a', '#331a0e');
  rr(c, 236, 356, 250, 18, 5); c.fillStyle = '#7a4a26'; c.fill();
  rr(c, 248, 374, 226, 96, 4); c.fillStyle = '#5e3820'; c.fill();
  for (let i = 0; i < 3; i++) { rr(c, 262 + i * 72, 392, 58, 30, 4); c.fillStyle = '#6e4426'; c.fill(); circ(c, 291 + i * 72, 407, 5, '#e3ac4e'); }
  const watchAt = (x, col) => {
    line(c, x, 356, x, 336, '#8a5f1e', 4);
    circ(c, x, 318, 21, col); circ(c, x, 318, 16, '#fdf3d8');
    line(c, x, 318, x + 7, 308, '#33121c', 3); line(c, x, 318, x - 9, 314, '#33121c', 3);
    circ(c, x, 292, 6, 'none'); c.beginPath(); c.arc(x, 292, 6, 0, TAU); c.strokeStyle = col; c.lineWidth = 3.5; c.stroke();
  };
  watchAt(282, '#c98f2e');
  if (!mut.has('pocket-watch')) watchAt(356, '#b9c4cc');
  watchAt(430, '#a8542e');
  // jars of screws + tools on the counter
  for (const [jx, col] of [[252, '#8fd0c2'], [466, '#f2a0b5']]) {
    rr(c, jx - 13, 322, 26, 34, 5); c.fillStyle = 'rgba(220,240,245,.55)'; c.fill();
    circ(c, jx - 5, 342, 6, col); circ(c, jx + 6, 348, 5, col); circ(c, jx, 334, 5, '#e3ac4e');
    rr(c, jx - 14, 316, 28, 8, 3); c.fillStyle = '#8a5f1e'; c.fill();
  }
  // tall pendulum clock (diff: bob swings to the other side)
  rr(c, 494, 196, 52, 274, 8); c.fillStyle = '#4a2c16'; c.fill();
  c.strokeStyle = '#b98a3e'; c.lineWidth = 3; c.stroke();
  clockFace(c, 520, 238, 21, 0.8, 5.1, '#8a5f1e');
  rr(c, 504, 272, 32, 150, 6); c.fillStyle = '#2e1a0e'; c.fill();
  const bobX = mut.has('pendulum') ? 532 : 508;
  line(c, 520, 280, bobX, 386, '#c98f2e', 4); circ(c, bobX, 396, 13, '#e3ac4e'); circ(c, bobX - 4, 391, 4, '#ffe9a8');
  // sleeping cat (diff: bow colour)
  cat(c, 118, 436, 1.05, mut.has('cat-bow') ? '#2e8a9e' : '#d94e6e', false);
  // rug + scattered gears on the floor
  ell(c, 300, 492, 190, 20, '#7a2436'); ell(c, 300, 492, 150, 14, '#93304a');
  gear(c, 392, 486, 14, 8, '#a97c3f', '#4a2a1a'); gear(c, 428, 496, 10, 7, '#c98f2e', '#4a2a1a');
}

// ---- Scene 2: Greenhouse of Brass & Ferns (8 differences) ----------------
function paintGreenhouse(c, mut) {
  c.fillStyle = grad(c, 0, 0, 0, PANEL_H, [[0, '#bfe3d8'], [0.55, '#e6efc4'], [1, '#cfe0ae']]);
  c.fillRect(0, 0, PANEL_W, PANEL_H);
  // glass panes
  c.strokeStyle = 'rgba(70,110,100,.55)'; c.lineWidth = 5;
  for (let x = 0; x <= PANEL_W; x += 93) line(c, x, 0, x, 400, 'rgba(70,110,100,.5)', 5);
  for (let y = 66; y <= 400; y += 84) line(c, 0, y, PANEL_W, y, 'rgba(70,110,100,.45)', 5);
  c.beginPath(); c.arc(280, 400, 300, Math.PI, TAU); c.strokeStyle = 'rgba(70,110,100,.6)'; c.lineWidth = 7; c.stroke();
  circ(c, 486, 66, 30, '#fff3b0'); circ(c, 486, 66, 44, 'rgba(255,240,160,.35)');
  // cracked pane (diff: added)
  if (mut.has('pane-crack')) {
    const cx = 118, cy = 96;
    for (const [dx, dy] of [[-34, -20], [-8, -36], [26, -26], [36, 8], [14, 32], [-22, 28], [-38, 4]])
      line(c, cx, cy, cx + dx, cy + dy, 'rgba(255,255,255,.95)', 2.5);
    c.beginPath(); c.arc(cx, cy, 15, 0, TAU); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2; c.stroke();
  }
  // hanging lantern (diff: lit -> unlit) + hanging planters
  line(c, 448, 0, 448, 74, '#5a4632', 3);
  rr(c, 428, 74, 40, 56, 8); c.fillStyle = '#8a5f1e'; c.fill();
  rr(c, 434, 82, 28, 40, 6);
  c.fillStyle = mut.has('lantern-lit') ? '#7a6a52' : '#ffe9a8'; c.fill();
  if (!mut.has('lantern-lit')) {
    const g = c.createRadialGradient(448, 102, 4, 448, 102, 58);
    g.addColorStop(0, 'rgba(255,225,150,.8)'); g.addColorStop(1, 'rgba(255,225,150,0)');
    c.fillStyle = g; c.beginPath(); c.arc(448, 102, 58, 0, TAU); c.fill();
  }
  for (const hx of [88, 216, 348]) {
    line(c, hx, 0, hx, 52, '#5a4632', 2.5);
    pot(c, hx, 62, 52, 34, '#b9603a');
    fern(c, hx, 56, 0.55, 7, hx);
  }
  // butterfly (diff: wing colour)
  const wing = mut.has('butterfly') ? '#7a5ec9' : '#e87a2e';
  ell(c, 284, 158, 19, 12, wing, -0.6); ell(c, 316, 158, 19, 12, wing, 0.6);
  ell(c, 288, 180, 14, 9, wing, 0.5); ell(c, 312, 180, 14, 9, wing, -0.5);
  circ(c, 284, 156, 4.5, '#fff3d6'); circ(c, 316, 156, 4.5, '#fff3d6');
  ell(c, 300, 168, 5, 17, '#3a2a1a');
  line(c, 297, 152, 286, 140, '#3a2a1a', 2); line(c, 303, 152, 314, 140, '#3a2a1a', 2);
  // vine down the right side (diff: a flower appears)
  c.beginPath(); c.moveTo(516, 0);
  c.bezierCurveTo(492, 90, 528, 160, 500, 250); c.bezierCurveTo(484, 310, 510, 360, 496, 410);
  c.strokeStyle = '#2e7d4f'; c.lineWidth = 5; c.stroke();
  const rngV = makeRng(31);
  for (let i = 0; i < 12; i++) {
    const vy = 26 + i * 33, vx = 504 + Math.sin(i * 1.7) * 14;
    ell(c, vx + (i % 2 ? 16 : -16), vy, 15, 8, i % 2 ? '#3da365' : '#2e7d4f', i % 2 ? 0.6 : -0.6);
    if (rngV() > 0.6) circ(c, vx, vy + 8, 4, '#f2a0b5');
  }
  if (mut.has('vine-flower')) {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU;
      ell(c, 492 + Math.cos(a) * 13, 238 + Math.sin(a) * 13, 11, 7, '#e84e7e', a);
    }
    circ(c, 492, 238, 7, '#ffd968');
  }
  // benches
  floorBoards(c, 472, '#8a6a48', '#6e5236');
  rr(c, 30, 356, 500, 16, 4); c.fillStyle = '#7a5636'; c.fill();
  for (const lx of [52, 268, 484]) { c.fillStyle = '#5e4026'; c.fillRect(lx, 372, 16, 100); }
  rr(c, 30, 448, 500, 12, 4); c.fillStyle = '#6e4c2e'; c.fill();
  // tall fern in a big pot (diff: frond count)
  pot(c, 142, 306, 92, 54, '#b9603a');
  fern(c, 142, 300, 1.25, mut.has('fern-fronds') ? 6 : 9, 12);
  // mid plants on the bench
  pot(c, 262, 318, 62, 40, '#2e7d8a'); fern(c, 262, 312, 0.8, 8, 21);
  pot(c, 332, 326, 50, 32, '#c98f2e');
  for (let i = 0; i < 5; i++) ell(c, 332 + (i - 2) * 13, 306 - Math.abs(i - 2) * -4, 9, 20, '#46b06e', (i - 2) * 0.35);
  circ(c, 332, 282, 9, '#e84e7e'); circ(c, 314, 296, 7, '#f2a0b5'); circ(c, 350, 296, 7, '#f2a0b5');
  // watering can (diff: mirrored spout)
  const dir = mut.has('watering-can') ? -1 : 1;
  rr(c, 402, 300, 54, 44, 9); c.fillStyle = '#3f8a7a'; c.fill();
  c.beginPath(); c.strokeStyle = '#2e6e5e'; c.lineWidth = 9; c.lineCap = 'round';
  c.moveTo(428 + dir * 24, 330); c.lineTo(428 + dir * 58, 302); c.stroke();
  circ(c, 428 + dir * 62, 298, 10, '#2e6e5e');
  c.beginPath(); c.arc(428, 300, 22, Math.PI, TAU); c.strokeStyle = '#2e6e5e'; c.lineWidth = 6; c.stroke();
  circ(c, 428, 322, 9, '#ffd968');
  // lower shelf: striped pot (diff: stripes -> dots), small pot (diff: removed)
  pot(c, 238, 404, 76, 48, '#e8e0cc', '#b9603a');
  c.save(); c.beginPath();
  c.moveTo(200, 404); c.lineTo(276, 404); c.lineTo(265, 452); c.lineTo(211, 452); c.closePath(); c.clip();
  if (mut.has('pot-pattern')) {
    for (let ry = 414; ry < 452; ry += 13)
      for (let rx = 206; rx < 274; rx += 15) circ(c, rx + (ry % 26 ? 7 : 0), ry, 4.5, '#2e7d8a');
  } else {
    for (let rx = 204; rx < 278; rx += 15) { c.fillStyle = '#2e7d8a'; c.fillRect(rx, 404, 7, 48); }
  }
  c.restore();
  fern(c, 238, 398, 0.62, 7, 44);
  if (!mut.has('small-pot')) { pot(c, 356, 424, 44, 30, '#a8542e'); fern(c, 356, 418, 0.45, 6, 55); }
  pot(c, 118, 412, 58, 40, '#8a4a6e'); fern(c, 118, 406, 0.6, 7, 66);
  pot(c, 452, 414, 56, 38, '#4a6e3a');
  for (let i = 0; i < 6; i++) ell(c, 452 + (i - 2.5) * 11, 392, 8, 18, '#5cb85c', (i - 2.5) * 0.3);
  // seed packets + trowel on the bench
  rr(c, 196, 322, 30, 36, 3); c.fillStyle = '#fdf3d8'; c.fill(); circ(c, 211, 338, 8, '#e84e7e');
  line(c, 368, 348, 392, 330, '#8a5f1e', 6); ell(c, 398, 326, 12, 7, '#b9c4cc', -0.7);
}

// ---- Scene 3: The Map Library (9 differences) ------------------------------
function paintLibrary(c, mut) {
  c.fillStyle = grad(c, 0, 0, 0, PANEL_H, [[0, '#3d2c4a'], [0.7, '#32233e'], [1, '#241830']]);
  c.fillRect(0, 0, PANEL_W, PANEL_H);
  // bookshelves left and right
  for (const sx of [18, 420]) {
    rr(c, sx, 40, 122, 432, 6); c.fillStyle = '#4a2c16'; c.fill();
    for (let row = 0; row < 4; row++) {
      const sy = 148 + row * 108;
      bookRow(c, sx + 8, sy - 8, 5, sx + row * 13, false);
      c.fillStyle = '#5e3820'; c.fillRect(sx + 4, sy - 6, 114, 8);
    }
  }
  // framed coastline map (diff: coastline pattern gains an island)
  rr(c, 176, 52, 212, 152, 8); c.fillStyle = '#e8d9ae'; c.fill();
  c.strokeStyle = '#b98a3e'; c.lineWidth = 6; c.stroke();
  c.fillStyle = '#a8c8d8'; c.fillRect(186, 62, 192, 132);
  c.beginPath(); c.fillStyle = '#7aa85e';
  c.moveTo(186, 62); c.lineTo(282, 62);
  c.bezierCurveTo(258, 96, 306, 116, 282, 146);
  c.bezierCurveTo(262, 172, 292, 186, 276, 194);
  c.lineTo(186, 194); c.closePath(); c.fill();
  c.beginPath(); c.strokeStyle = '#c94e3a'; c.lineWidth = 3; c.setLineDash([7, 6]);
  c.moveTo(214, 176); c.bezierCurveTo(268, 140, 306, 158, 352, 104); c.stroke(); c.setLineDash([]);
  circ(c, 214, 176, 6, '#c94e3a'); line(c, 344, 96, 360, 112, '#c94e3a', 4); line(c, 360, 96, 344, 112, '#c94e3a', 4);
  if (mut.has('map-coast')) { ell(c, 336, 158, 24, 13, '#7aa85e'); ell(c, 336, 154, 14, 8, '#93bd74'); }
  gear(c, 356, 84, 13, 8, '#c98f2e', '#a8c8d8');
  c.fillStyle = '#5a3a1e'; c.font = 'bold 15px Georgia, serif'; c.textAlign = 'center';
  c.fillText('THE BRASS COAST', 282, 82);
  // globe (diff: tilted the other way)
  const tilt = mut.has('globe-tilt') ? -0.42 : 0.42;
  c.save(); c.translate(452, 178); c.rotate(tilt);
  circ(c, 0, 0, 44, '#7fb0c9');
  ell(c, -14, -12, 20, 13, '#5e9e52', 0.4); ell(c, 16, 14, 16, 11, '#7aa85e', -0.3);
  ell(c, 8, -26, 12, 8, '#93bd74', 0.2);
  c.beginPath(); c.arc(0, 0, 50, -0.4, Math.PI + 0.4); c.strokeStyle = '#b98a3e'; c.lineWidth = 5; c.stroke();
  c.restore();
  line(c, 452, 228, 452, 252, '#8a5f1e', 7); ell(c, 452, 258, 30, 8, '#5e3820');
  // reading lamp (diff: shade colour)
  line(c, 122, 262, 122, 216, '#8a5f1e', 6); ell(c, 122, 266, 26, 7, '#5e3820');
  c.beginPath(); c.fillStyle = mut.has('lamp-shade') ? '#2e7d8a' : '#2e6e4a';
  c.moveTo(88, 212); c.lineTo(156, 212); c.lineTo(138, 168); c.lineTo(106, 168); c.closePath(); c.fill();
  const lg = c.createRadialGradient(122, 218, 4, 122, 218, 66);
  lg.addColorStop(0, 'rgba(255,230,160,.75)'); lg.addColorStop(1, 'rgba(255,230,160,0)');
  c.fillStyle = lg; c.beginPath(); c.arc(122, 218, 66, 0, TAU); c.fill();
  circ(c, 122, 214, 9, '#ffe9a8');
  // middle shelf with books (diff: one book fewer) + scrolls (diff: one removed)
  rr(c, 150, 356, 260, 14, 4); c.fillStyle = '#5e3820'; c.fill();
  bookRow(c, 158, 356, mut.has('book-count') ? 4 : 5, 99, false);
  const scrollAt = (x, y) => {
    rr(c, x - 34, y - 11, 68, 22, 11); c.fillStyle = '#e8d9ae'; c.fill();
    ell(c, x + 34, y, 7, 11, '#c9b48a'); circ(c, x + 34, y, 3.5, '#8a6a48');
    c.fillStyle = '#a83a4e'; c.fillRect(x - 4, y - 11, 8, 22);
  };
  scrollAt(392, 318);
  if (!mut.has('scroll')) scrollAt(392, 344);
  scrollAt(330, 344);
  // ladder (diff: rung count)
  line(c, 292, 472, 330, 250, '#7a4a26', 9); line(c, 348, 472, 386, 250, '#7a4a26', 9);
  const rungs = mut.has('ladder-rung') ? 4 : 5;
  for (let i = 0; i < rungs; i++) {
    const t = 0.14 + (i / Math.max(1, rungs - 1)) * 0.72;
    line(c, 292 + 38 * t, 472 - 222 * t, 348 + 38 * t, 472 - 222 * t, '#a97c3f', 7);
  }
  // desk with open atlas, candle (diff: lit -> out), magnifier
  floorBoards(c, 474, '#3a2432', '#2a1824');
  rr(c, 400, 420, 140, 16, 4); c.fillStyle = '#5e3820'; c.fill();
  c.fillStyle = '#4a2c16'; c.fillRect(412, 436, 14, 38); c.fillRect(514, 436, 14, 38);
  c.save(); c.translate(448, 414); c.rotate(-0.06);
  rr(c, -46, -12, 92, 26, 4); c.fillStyle = '#fdf3d8'; c.fill();
  line(c, 0, -12, 0, 14, '#c9b48a', 3);
  c.strokeStyle = '#8a9ab0'; c.lineWidth = 2;
  for (let i = 0; i < 3; i++) { line(c, -38, -4 + i * 7, -8, -4 + i * 7, '#8a9ab0', 2); line(c, 8, -4 + i * 7, 38, -4 + i * 7, '#8a9ab0', 2); }
  c.restore();
  rr(c, 478, 392, 16, 28, 3); c.fillStyle = '#f3e5c8'; c.fill();
  if (!mut.has('candle')) {
    ell(c, 486, 382, 6, 11, '#ffb35c'); ell(c, 486, 386, 3, 6, '#ffe9a8');
    const cg = c.createRadialGradient(486, 384, 3, 486, 384, 44);
    cg.addColorStop(0, 'rgba(255,200,110,.8)'); cg.addColorStop(1, 'rgba(255,200,110,0)');
    c.fillStyle = cg; c.beginPath(); c.arc(486, 384, 44, 0, TAU); c.fill();
  } else line(c, 486, 392, 486, 384, '#3a2a1a', 2.5);
  c.beginPath(); c.arc(520, 404, 14, 0, TAU); c.strokeStyle = '#b98a3e'; c.lineWidth = 4; c.stroke();
  line(c, 530, 415, 544, 430, '#8a5f1e', 6);
  // low bookcase bottom-left (diff: spine marks become dots)
  rr(c, 30, 392, 128, 82, 5); c.fillStyle = '#4a2c16'; c.fill();
  bookRow(c, 38, 466, 5, 77, mut.has('spine-marks'));
  // cat on a rug (diff: tail up)
  ell(c, 238, 492, 130, 18, '#5a2c4a'); ell(c, 238, 492, 96, 12, '#6e3860');
  cat(c, 218, 464, 0.92, null, mut.has('cat-tail'));
  // armchair
  rr(c, 150, 392, 66, 62, 14); c.fillStyle = '#7a2436'; c.fill();
  rr(c, 142, 430, 82, 34, 12); c.fillStyle = '#93304a'; c.fill();
  circ(c, 183, 414, 7, '#c98f2e');
}

// ---- Scene 4: Rooftop Observatory Arcade (10 differences) -----------------
function paintObservatory(c, mut) {
  c.fillStyle = grad(c, 0, 0, 0, PANEL_H, [[0, '#141c3e'], [0.55, '#26305e'], [1, '#3a2c52']]);
  c.fillRect(0, 0, PANEL_W, PANEL_H);
  const rngS = makeRng(1234);
  for (let i = 0; i < 90; i++) {
    const sx = rngS() * PANEL_W, sy = rngS() * 330, r = rngS() * 1.9 + 0.6;
    circ(c, sx, sy, r, `rgba(255,246,220,${0.45 + rngS() * 0.55})`);
  }
  // moon (diff: crescent -> full)
  if (mut.has('moon-phase')) {
    circ(c, 104, 84, 34, '#fdf3d8');
    circ(c, 92, 74, 7, '#e3d3a8'); circ(c, 116, 96, 5.5, '#e3d3a8'); circ(c, 108, 66, 4, '#e3d3a8');
  } else {
    circ(c, 104, 84, 34, '#fdf3d8'); circ(c, 122, 74, 30, '#1b2450');
  }
  circ(c, 104, 84, 52, 'rgba(253,243,216,.14)');
  // distant rooftops + water tower (diff: tower window lit -> dark)
  c.fillStyle = '#1e2447';
  c.beginPath(); c.moveTo(0, 400); c.lineTo(0, 330); c.lineTo(70, 330); c.lineTo(70, 356);
  c.lineTo(150, 356); c.lineTo(150, 318); c.lineTo(230, 318); c.lineTo(230, 400); c.closePath(); c.fill();
  const rngW = makeRng(88);
  for (let i = 0; i < 16; i++) {
    rr(c, 12 + rngW() * 200, 336 + rngW() * 52, 9, 12, 1);
    c.fillStyle = rngW() > 0.35 ? '#ffd968' : '#2e3866'; c.fill();
  }
  c.fillStyle = '#232a52';
  c.beginPath(); c.moveTo(448, 210); c.lineTo(536, 210); c.lineTo(524, 140); c.lineTo(460, 140); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(452, 140); c.lineTo(492, 108); c.lineTo(532, 140); c.closePath(); c.fill();
  line(c, 464, 210, 456, 400, '#232a52', 10); line(c, 520, 210, 528, 400, '#232a52', 10);
  line(c, 460, 300, 524, 300, '#232a52', 7);
  rr(c, 482, 156, 20, 26, 3); c.fillStyle = mut.has('tower-window') ? '#2e3866' : '#ffd968'; c.fill();
  // string bulbs (diff: one bulb fewer)
  bulbString(c, 150, 452, 58, 30, mut.has('bulb-count') ? 6 : 7);
  bulbString(c, 24, 210, 150, 20, 5);
  // rooftop floor + parapet
  floorBoards(c, 404, '#4a3350', '#38263e');
  rr(c, 0, 388, PANEL_W, 18, 3); c.fillStyle = '#5e4066'; c.fill();
  // telescope (diff: aimed higher)
  const aim = mut.has('telescope') ? -0.98 : -0.62;
  line(c, 178, 330, 140, 404, '#8a5f1e', 8); line(c, 178, 330, 178, 404, '#8a5f1e', 8);
  line(c, 178, 330, 216, 404, '#8a5f1e', 8);
  c.save(); c.translate(178, 312); c.rotate(aim);
  rr(c, -16, -118, 34, 150, 12); c.fillStyle = '#b98a3e'; c.fill();
  rr(c, -16, -118, 34, 26, 10); c.fillStyle = '#8a5f1e'; c.fill();
  circ(c, 1, -118, 13, '#a8d8e8');
  rr(c, -8, 30, 18, 26, 5); c.fillStyle = '#5e3820'; c.fill();
  c.restore();
  circ(c, 178, 330, 13, '#e3ac4e');
  // orrery on a table (diff: planet colour)
  rr(c, 336, 330, 140, 14, 4); c.fillStyle = '#5e3820'; c.fill();
  c.fillStyle = '#4a2c16'; c.fillRect(348, 344, 13, 60); c.fillRect(450, 344, 13, 60);
  line(c, 404, 330, 404, 268, '#8a5f1e', 6);
  circ(c, 404, 252, 17, '#ffd968'); circ(c, 398, 246, 5, '#fff3b0');
  for (const [rx, ry] of [[58, 22], [86, 32]]) {
    c.beginPath(); c.ellipse(404, 252, rx, ry, -0.25, 0, TAU);
    c.strokeStyle = 'rgba(227,172,78,.75)'; c.lineWidth = 2.5; c.stroke();
  }
  circ(c, 404 + 52, 252 - 18, 10, mut.has('orrery-planet') ? '#e87a2e' : '#4a9ec9');
  circ(c, 404 - 78, 252 + 20, 8, '#c94e6e');
  circ(c, 404 + 20, 252 + 30, 6.5, '#7ac98a');
  // pigeons on the parapet rail (diff: one removed)
  const pigeon = (x, y, col) => {
    ell(c, x, y, 19, 13, col); circ(c, x + 17, y - 11, 9, col);
    circ(c, x + 20, y - 13, 2.4, '#1a1a22');
    c.beginPath(); c.fillStyle = '#e8a33a';
    c.moveTo(x + 25, y - 11); c.lineTo(x + 34, y - 8); c.lineTo(x + 25, y - 6); c.closePath(); c.fill();
    ell(c, x - 4, y - 3, 12, 7, 'rgba(255,255,255,.28)', -0.3);
    c.beginPath(); c.fillStyle = col;
    c.moveTo(x - 17, y - 2); c.lineTo(x - 34, y - 10); c.lineTo(x - 32, y + 4); c.closePath(); c.fill();
    line(c, x - 4, y + 12, x - 4, y + 20, '#c94e3a', 3); line(c, x + 6, y + 12, x + 6, y + 20, '#c94e3a', 3);
  };
  pigeon(448, 360, '#8a93b8');
  if (!mut.has('pigeon')) pigeon(500, 362, '#6e7aa8');
  pigeon(396, 364, '#a8b0cc');
  // star chart easel (diff: constellation glyph)
  line(c, 62, 404, 84, 300, '#7a4a26', 7); line(c, 132, 404, 112, 300, '#7a4a26', 7);
  rr(c, 52, 292, 92, 112, 6); c.fillStyle = '#1e2a52'; c.fill();
  c.strokeStyle = '#b98a3e'; c.lineWidth = 4; c.stroke();
  const pts = mut.has('star-chart')
    ? [[72, 322], [92, 310], [112, 324], [104, 348], [124, 362], [84, 366]]
    : [[70, 366], [86, 340], [104, 352], [112, 326], [128, 314], [96, 316]];
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (const [px, py] of pts.slice(1)) c.lineTo(px, py);
  c.strokeStyle = 'rgba(255,233,168,.85)'; c.lineWidth = 2.5; c.stroke();
  for (const [px, py] of pts) circ(c, px, py, 4.5, '#ffe9a8');
  c.fillStyle = '#f3e5c8'; c.font = 'bold 13px Georgia, serif'; c.textAlign = 'center';
  c.fillText('LYRA', 98, 392);
  // crate with stencil (diff: star -> gear), cocoa mug (diff: bigger),
  // scarf on a chair (diff: colour)
  rr(c, 252, 404, 96, 74, 5); c.fillStyle = '#7a5636'; c.fill();
  c.strokeStyle = '#5e4026'; c.lineWidth = 5; c.stroke();
  line(c, 252, 404, 348, 478, '#5e4026', 5); line(c, 348, 404, 252, 478, '#5e4026', 5);
  if (mut.has('crate-star')) gear(c, 300, 440, 17, 8, '#fdf3d8', '#7a5636');
  else {
    c.beginPath(); c.fillStyle = '#fdf3d8';
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i / 10) * TAU, r = i % 2 ? 9 : 21;
      const px = 300 + Math.cos(a) * r, py = 440 + Math.sin(a) * r;
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath(); c.fill();
  }
  rr(c, 160, 420, 70, 58, 8); c.fillStyle = '#5e2c3e'; c.fill();
  rr(c, 152, 462, 86, 16, 7); c.fillStyle = '#7a2436'; c.fill();
  const scarfCol = mut.has('scarf') ? '#2e8a9e' : '#d94e6e';
  c.beginPath(); c.strokeStyle = scarfCol; c.lineWidth = 15; c.lineCap = 'round';
  c.moveTo(168, 428); c.quadraticCurveTo(196, 452, 222, 430); c.stroke();
  c.beginPath(); c.strokeStyle = scarfCol; c.lineWidth = 13;
  c.moveTo(222, 430); c.quadraticCurveTo(230, 458, 220, 480); c.stroke();
  line(c, 182, 440, 190, 452, '#fdf3d8', 5); line(c, 204, 442, 212, 432, '#fdf3d8', 5);
  const mugS = mut.has('mug') ? 1.45 : 1.0;
  rr(c, 372, 448 - 26 * mugS, 44 * mugS, 34 * mugS, 7); c.fillStyle = '#c94e3a'; c.fill();
  c.beginPath(); c.arc(372 + 44 * mugS + 8, 448 - 10 * mugS, 11 * mugS, -1.2, 1.2);
  c.strokeStyle = '#c94e3a'; c.lineWidth = 6; c.stroke();
  ell(c, 372 + 22 * mugS, 448 - 26 * mugS, 20 * mugS, 5 * mugS, '#5e3820');
  c.beginPath(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3.5; c.lineCap = 'round';
  c.moveTo(386, 448 - 38 * mugS); c.quadraticCurveTo(380, 448 - 52 * mugS, 388, 448 - 64 * mugS); c.stroke();
  // lanterns on the floor
  for (const lx of [96, 512]) {
    rr(c, lx - 15, 448, 30, 40, 6); c.fillStyle = '#8a5f1e'; c.fill();
    rr(c, lx - 9, 456, 18, 24, 4); c.fillStyle = '#ffe9a8'; c.fill();
  }
}

export const PAINTERS = {
  window: paintWindow,
  greenhouse: paintGreenhouse,
  library: paintLibrary,
  observatory: paintObservatory,
};
export function paintScene(ctx, sceneId, mutations) {
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, PANEL_W, PANEL_H); ctx.clip();
  PAINTERS[sceneId](ctx, mutations);
  ctx.restore();
}

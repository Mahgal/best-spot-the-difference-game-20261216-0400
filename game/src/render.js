// Twin-panel rendering: both pictures, brass frames, found rings,
// hint quadrant/halo, loupe, keyboard crosshair, sparkle bursts.
import { PANEL_W, PANEL_H, PANEL_X, PANEL_Y, BOARD_W, BOARD_H } from './config.js';
import { paintScene } from './scenes.js';
import { differencesFor } from './differences.js';

const TAU = Math.PI * 2;
// Offscreen panel renders, repainted only when the scene changes.
const panelCache = [document.createElement('canvas'), document.createElement('canvas')];
let cacheKey = '';
function panelImage(sceneId, panel) {
  const key = sceneId;
  if (key !== cacheKey) {
    cacheKey = key;
    const muts = new Set(differencesFor(sceneId).map((d) => d.id));
    for (let p = 0; p < 2; p++) {
      panelCache[p].width = PANEL_W; panelCache[p].height = PANEL_H;
      paintScene(panelCache[p].getContext('2d'), sceneId, p === 1 ? muts : new Set());
    }
  }
  return panelCache[panel];
}

function foundRing(c, x, y, progress) {
  const r = 30 * (0.55 + 0.45 * Math.min(1, progress));
  c.beginPath(); c.arc(x, y, r + 5, 0, TAU);
  c.strokeStyle = 'rgba(40,14,20,.55)'; c.lineWidth = 11; c.stroke();
  c.beginPath(); c.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, progress * 1.6));
  c.strokeStyle = '#ffd968'; c.lineWidth = 7; c.lineCap = 'round'; c.stroke();
  c.beginPath(); c.arc(x, y, r, 0, TAU);
  c.strokeStyle = 'rgba(255,243,214,.9)'; c.lineWidth = 2; c.stroke();
  c.beginPath(); c.arc(x, y, 5, 0, TAU); c.fillStyle = '#fff3d6'; c.fill();
  c.beginPath(); c.arc(x, y, 5, 0, TAU); c.strokeStyle = '#a97c3f'; c.lineWidth = 2; c.stroke();
}

export function renderBoard(canvas, state, nowMs) {
  const c = canvas.getContext('2d');
  c.clearRect(0, 0, BOARD_W, BOARD_H);
  // backdrop + centre divider with gear medallion
  const bg = c.createLinearGradient(0, 0, 0, BOARD_H);
  bg.addColorStop(0, '#3d1620'); bg.addColorStop(1, '#241016');
  c.fillStyle = bg; c.fillRect(0, 0, BOARD_W, BOARD_H);
  const midX = BOARD_W / 2;
  c.fillStyle = '#a97c3f'; c.fillRect(midX - 2, PANEL_Y, 4, PANEL_H);
  c.save(); c.translate(midX, BOARD_H / 2);
  c.fillStyle = '#c98f2e';
  for (let i = 0; i < 9; i++) { c.save(); c.rotate((i / 9) * TAU); c.fillRect(-4, -26, 8, 12); c.restore(); }
  c.beginPath(); c.arc(0, 0, 19, 0, TAU); c.fill();
  c.beginPath(); c.arc(0, 0, 8, 0, TAU); c.fillStyle = '#3d1620'; c.fill();
  c.restore();

  const shakeX = state.shakeUntil > nowMs ? Math.sin(nowMs / 18) * 5 : 0;
  for (let panel = 0; panel < 2; panel++) {
    const ox = PANEL_X[panel] + (state.shakePanel === panel ? shakeX : 0);
    const oy = PANEL_Y;
    c.save();
    c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 18; c.shadowOffsetY = 6;
    c.drawImage(panelImage(state.sceneId, panel), ox, oy);
    c.restore();
    // brass frame + corner tag
    c.strokeStyle = '#c98f2e'; c.lineWidth = 4;
    c.strokeRect(ox + 2, oy + 2, PANEL_W - 4, PANEL_H - 4);
    c.strokeStyle = 'rgba(255,243,214,.5)'; c.lineWidth = 1.5;
    c.strokeRect(ox + 8, oy + 8, PANEL_W - 16, PANEL_H - 16);
    c.beginPath(); c.arc(ox + 30, oy + 30, 17, 0, TAU);
    c.fillStyle = 'rgba(40,14,20,.82)'; c.fill();
    c.strokeStyle = '#e3ac4e'; c.lineWidth = 2.5; c.stroke();
    c.fillStyle = '#ffe9bb'; c.font = 'bold 19px Georgia, serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(panel === 0 ? 'A' : 'B', ox + 30, oy + 31);

    // hint quadrant pulse / tight halo, mirrored on both panels
    if (state.hint && state.hint.until > nowMs) {
      const d = state.hint.diff;
      const pulse = 0.5 + 0.5 * Math.sin(nowMs / 160);
      if (state.hint.level === 1) {
        const qx = d.x < PANEL_W / 2 ? 0 : PANEL_W / 2;
        const qy = d.y < PANEL_H / 2 ? 0 : PANEL_H / 2;
        c.fillStyle = `rgba(255,190,60,${0.20 + pulse * 0.16})`;
        c.fillRect(ox + qx, oy + qy, PANEL_W / 2, PANEL_H / 2);
        c.strokeStyle = `rgba(232,140,30,${0.75 + pulse * 0.25})`; c.lineWidth = 6;
        c.strokeRect(ox + qx + 3, oy + qy + 3, PANEL_W / 2 - 6, PANEL_H / 2 - 6);
      } else {
        const g = c.createRadialGradient(ox + d.x, oy + d.y, 8, ox + d.x, oy + d.y, 96);
        g.addColorStop(0, `rgba(255,233,168,${0.34 + pulse * 0.2})`);
        g.addColorStop(1, 'rgba(255,233,168,0)');
        c.fillStyle = g; c.beginPath(); c.arc(ox + d.x, oy + d.y, 96, 0, TAU); c.fill();
        c.beginPath(); c.arc(ox + d.x, oy + d.y, 62 + pulse * 10, 0, TAU);
        c.strokeStyle = `rgba(255,217,104,${0.6 + pulse * 0.35})`; c.lineWidth = 4; c.stroke();
      }
    }

    // found rings, identical on both panels
    for (const d of differencesFor(state.sceneId)) {
      if (!state.found.has(d.id)) continue;
      const age = state.foundAt[d.id] ? (nowMs - state.foundAt[d.id]) / 420 : 1;
      foundRing(c, ox + d.x, oy + d.y, Math.max(0.15, age));
    }
    // sparkle bursts
    for (const s of state.sparkles) {
      const t = (nowMs - s.born) / 650;
      if (t < 0 || t > 1) continue;
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * TAU + s.seed;
        const dist = 14 + t * 46;
        const px = ox + s.x + Math.cos(a) * dist, py = oy + s.y + Math.sin(a) * dist;
        c.save(); c.translate(px, py); c.rotate(a + t * 2);
        c.fillStyle = `rgba(255,217,104,${1 - t})`;
        c.fillRect(-5, -2, 10, 4); c.fillRect(-2, -5, 4, 10);
        c.restore();
      }
    }
    // wrong-click X flash
    if (state.wrongMark && state.wrongMark.panel === panel && state.wrongMark.until > nowMs) {
      const { x, y } = state.wrongMark;
      c.strokeStyle = '#ff5c3a'; c.lineWidth = 7; c.lineCap = 'round';
      c.beginPath();
      c.moveTo(ox + x - 16, oy + y - 16); c.lineTo(ox + x + 16, oy + y + 16);
      c.moveTo(ox + x + 16, oy + y - 16); c.lineTo(ox + x - 16, oy + y + 16);
      c.stroke();
    }
    // keyboard crosshair, mirrored
    if (state.crosshairOn) {
      const { x, y } = state.crosshair;
      c.strokeStyle = 'rgba(255,243,214,.95)'; c.lineWidth = 2.5;
      c.beginPath(); c.arc(ox + x, oy + y, 20, 0, TAU); c.stroke();
      c.beginPath();
      c.moveTo(ox + x - 30, oy + y); c.lineTo(ox + x - 10, oy + y);
      c.moveTo(ox + x + 10, oy + y); c.lineTo(ox + x + 30, oy + y);
      c.moveTo(ox + x, oy + y - 30); c.lineTo(ox + x, oy + y - 10);
      c.moveTo(ox + x, oy + y + 10); c.lineTo(ox + x, oy + y + 30);
      c.stroke();
    }
  }

  // loupe: 2x circular magnifier over the hovered panel + twin sync dot
  if (state.loupeOn && state.hover) {
    const { panel, x, y } = state.hover;
    const ox = PANEL_X[panel], oy = PANEL_Y;
    const R = 104, zoom = 2;
    c.save();
    c.beginPath(); c.arc(ox + x, oy + y, R, 0, TAU); c.clip();
    c.drawImage(panelImage(state.sceneId, panel),
      x - R / zoom, y - R / zoom, (R * 2) / zoom, (R * 2) / zoom,
      ox + x - R, oy + y - R, R * 2, R * 2);
    c.restore();
    c.beginPath(); c.arc(ox + x, oy + y, R, 0, TAU);
    c.strokeStyle = '#e3ac4e'; c.lineWidth = 7; c.stroke();
    c.beginPath(); c.arc(ox + x, oy + y, R - 6, 0, TAU);
    c.strokeStyle = 'rgba(255,243,214,.7)'; c.lineWidth = 2; c.stroke();
    line2(c, ox + x + R * 0.72, oy + y + R * 0.72, ox + x + R * 0.72 + 44, oy + y + R * 0.72 + 44);
    const twinX = PANEL_X[1 - panel] + x, twinY = oy + y;
    c.beginPath(); c.arc(twinX, twinY, 13, 0, TAU);
    c.strokeStyle = '#ffd968'; c.lineWidth = 3.5; c.stroke();
    c.beginPath(); c.arc(twinX, twinY, 3.5, 0, TAU); c.fillStyle = '#ffd968'; c.fill();
  }
  if (state.paused) {
    c.fillStyle = 'rgba(24,6,12,.68)'; c.fillRect(0, 0, BOARD_W, BOARD_H);
    c.fillStyle = '#ffe9bb'; c.font = 'bold 54px Georgia, serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('Paused — the clock holds its breath', BOARD_W / 2, BOARD_H / 2);
  }
}
function line2(c, x1, y1, x2, y2) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = '#8a5f1e'; c.lineWidth = 15; c.lineCap = 'round'; c.stroke();
}

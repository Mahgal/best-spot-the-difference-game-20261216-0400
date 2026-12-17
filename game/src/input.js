// Pointer/keyboard geometry: canvas pixels -> panel coordinates.
import { PANEL_W, PANEL_H, PANEL_X, PANEL_Y } from './config.js';

// Returns { panel: 0|1, x, y } in panel-logical coordinates, or null
// when the point lands in the gutter / frame.
export function canvasToPanel(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const cx = ((clientX - rect.left) / rect.width) * canvas.width;
  const cy = ((clientY - rect.top) / rect.height) * canvas.height;
  for (let panel = 0; panel < 2; panel++) {
    const x = cx - PANEL_X[panel], y = cy - PANEL_Y;
    if (x >= 0 && x <= PANEL_W && y >= 0 && y <= PANEL_H) return { panel, x, y };
  }
  return null;
}
export function clampCrosshair(pos) {
  return {
    x: Math.max(14, Math.min(PANEL_W - 14, pos.x)),
    y: Math.max(14, Math.min(PANEL_H - 14, pos.y)),
  };
}
export const KEY_ACTIONS = {
  ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down',
  Enter: 'mark', ' ': 'mark', h: 'hint', H: 'hint', m: 'loupe', M: 'loupe',
  p: 'pause', P: 'pause', r: 'restart', R: 'restart', n: 'next', N: 'next',
};

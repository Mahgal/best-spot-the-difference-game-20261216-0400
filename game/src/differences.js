// Difference definitions per scene. Coordinates are panel-logical (560x520).
// Panel A is painted plain; panel B applies every mutation in this list.
// Types rotate — removed / added / colour / moved / resized / mirrored /
// count / pattern / lit / glyph — so no single trick solves a scene.
export const DIFFERENCES = {
  window: [
    { id: 'sign-glyph',   x: 280, y: 62,  r: 40, type: 'glyph',   label: 'the hanging sign' },
    { id: 'wall-clock',   x: 118, y: 150, r: 42, type: 'glyph',   label: 'the wall clock hands' },
    { id: 'lamp-lit',     x: 452, y: 138, r: 38, type: 'lit',     label: 'the hanging lamp' },
    { id: 'gear-count',   x: 196, y: 292, r: 40, type: 'count',   label: 'the gear cluster' },
    { id: 'pocket-watch', x: 356, y: 318, r: 38, type: 'removed', label: 'a pocket watch' },
    { id: 'cat-bow',      x: 128, y: 428, r: 40, type: 'colour',  label: "the cat's bow" },
    { id: 'pendulum',     x: 462, y: 352, r: 40, type: 'moved',   label: 'the pendulum bob' },
  ],
  greenhouse: [
    { id: 'pane-crack',   x: 118, y: 96,  r: 38, type: 'added',   label: 'a cracked pane' },
    { id: 'lantern-lit',  x: 448, y: 112, r: 38, type: 'lit',     label: 'the hanging lantern' },
    { id: 'butterfly',    x: 300, y: 168, r: 36, type: 'colour',  label: 'the butterfly' },
    { id: 'fern-fronds',  x: 142, y: 300, r: 40, type: 'count',   label: 'the tall fern' },
    { id: 'watering-can', x: 428, y: 322, r: 40, type: 'mirrored',label: 'the watering can' },
    { id: 'pot-pattern',  x: 238, y: 428, r: 38, type: 'pattern', label: 'the striped pot' },
    { id: 'small-pot',    x: 356, y: 442, r: 36, type: 'removed', label: 'a small pot' },
    { id: 'vine-flower',  x: 492, y: 238, r: 36, type: 'added',   label: 'a vine flower' },
  ],
  library: [
    { id: 'globe-tilt',   x: 452, y: 178, r: 40, type: 'moved',   label: 'the globe' },
    { id: 'lamp-shade',   x: 122, y: 196, r: 38, type: 'colour',  label: 'the reading lamp' },
    { id: 'map-coast',    x: 282, y: 128, r: 42, type: 'pattern', label: 'the framed coastline' },
    { id: 'book-count',   x: 168, y: 330, r: 38, type: 'count',   label: 'the middle shelf' },
    { id: 'scroll',       x: 392, y: 330, r: 38, type: 'removed', label: 'a rolled chart' },
    { id: 'ladder-rung',  x: 318, y: 392, r: 38, type: 'count',   label: 'the ladder' },
    { id: 'spine-marks',  x: 92,  y: 438, r: 36, type: 'glyph',   label: 'the book spines' },
    { id: 'candle',       x: 486, y: 392, r: 36, type: 'lit',     label: 'the candle' },
    { id: 'cat-tail',     x: 218, y: 462, r: 36, type: 'moved',   label: "the cat's tail" },
  ],
  observatory: [
    { id: 'moon-phase',   x: 104, y: 84,  r: 38, type: 'pattern', label: 'the moon' },
    { id: 'bulb-count',   x: 300, y: 96,  r: 40, type: 'count',   label: 'the string bulbs' },
    { id: 'telescope',    x: 178, y: 268, r: 42, type: 'moved',   label: 'the telescope' },
    { id: 'orrery-planet',x: 404, y: 252, r: 38, type: 'colour',  label: 'the orrery planet' },
    { id: 'pigeon',       x: 478, y: 336, r: 38, type: 'removed', label: 'a pigeon' },
    { id: 'star-chart',   x: 96,  y: 348, r: 38, type: 'glyph',   label: 'the star chart' },
    { id: 'tower-window', x: 492, y: 168, r: 36, type: 'lit',     label: 'the water-tower window' },
    { id: 'crate-star',   x: 300, y: 438, r: 38, type: 'pattern', label: 'the crate stencil' },
    { id: 'mug',          x: 398, y: 448, r: 36, type: 'resized', label: 'the cocoa mug' },
    { id: 'scarf',        x: 150, y: 448, r: 38, type: 'colour',  label: 'the striped scarf' },
  ],
};

export function differencesFor(sceneId) {
  return DIFFERENCES[sceneId] || [];
}
// Hit test in panel coordinates; returns the unfound difference or null.
export function hitDifference(sceneId, px, py, foundIds) {
  let best = null, bestD = Infinity;
  for (const d of differencesFor(sceneId)) {
    if (foundIds.has(d.id)) continue;
    const dist = Math.hypot(px - d.x, py - d.y);
    if (dist <= Math.max(d.r, 34) && dist < bestD) { best = d; bestD = dist; }
  }
  return best;
}

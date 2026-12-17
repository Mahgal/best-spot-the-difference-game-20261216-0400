// Second Glance — campaign tuning: scene order, timers, scoring, hint costs.
export const PANEL_W = 560;          // logical width of one picture
export const PANEL_H = 520;          // logical height of one picture
export const GUTTER = 24;            // brass divider between the twins
export const BOARD_W = PANEL_W * 2 + GUTTER + 100; // canvas logical width (1244)
export const BOARD_H = 560;
export const PANEL_X = [50, 50 + PANEL_W + GUTTER];
export const PANEL_Y = 20;

export const SCENES = [
  { id: 'window',     name: "The Clockmaker's Window",   seconds: 150, base: 100 },
  { id: 'greenhouse', name: 'Greenhouse of Brass & Ferns', seconds: 180, base: 120 },
  { id: 'library',    name: 'The Map Library',           seconds: 210, base: 150 },
  { id: 'observatory',name: 'Rooftop Observatory Arcade', seconds: 240, base: 180 },
];

export const WRONG_PENALTY_S = 5;    // seconds lost per wrong click
export const HINT_COST_S = 15;       // seconds a hint costs
export const HINT_COOLDOWN_S = 20;   // seconds before the next hint
export const LOW_TIME_S = 30;        // frame warms under this many seconds
export const HIT_RADIUS = 36;        // generous invisible hit circle, panel px

export function streakMultiplier(streak) {
  return Math.min(4, 1 + Math.floor(streak / 3));
}
export function gradeFor(totalScore, maxScore) {
  const r = maxScore > 0 ? totalScore / maxScore : 0;
  if (r >= 0.82) return 'S — Master of the Second Glance';
  if (r >= 0.66) return 'A — Sharp-eyed apprentice';
  if (r >= 0.48) return 'B — Steady observer';
  return 'C — The arcade keeps its secrets… for now';
}

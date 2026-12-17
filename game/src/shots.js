// Deterministic ?shot= states for screenshots — real renders of the
// game's own code, frozen mid-hunt with several differences unfound.
import { differencesFor } from './differences.js';

export function shotState(name) {
  const foundUpTo = (sceneId, n) => new Set(differencesFor(sceneId).slice(0, n).map((d) => d.id));
  switch (name) {
    case 'cover': // Scene 1 mid-hunt: 4 of 7 found, 3 to find, streak x3
      return { scene: 0, found: foundUpTo('window', 4), secondsLeft: 107,
               score: 1240, streak: 6, clicks: 5, wrongs: 1, hints: 0, frozen: true };
    case 'greenhouse': // Scene 2: 3 of 8, hint quadrant + loupe open
      return { scene: 1, found: foundUpTo('greenhouse', 3), secondsLeft: 132,
               score: 2380, streak: 3, clicks: 4, wrongs: 1, hints: 1, frozen: true,
               hintLevel: 1, hintDiffId: 'watering-can',
               loupe: { panel: 0, x: 238, y: 420 } };
    case 'library': // Scene 3: 6 of 9, timer under 30s — frame warms
      return { scene: 2, found: foundUpTo('library', 6), secondsLeft: 24,
               score: 4120, streak: 4, clicks: 8, wrongs: 2, hints: 1, frozen: true };
    case 'complete': // Scene 4 finished board behind the complete card
      return { scene: 3, found: foundUpTo('observatory', 10), secondsLeft: 71,
               score: 6890, streak: 9, clicks: 12, wrongs: 2, hints: 1, frozen: true,
               showCard: true };
    default:
      return null;
  }
}

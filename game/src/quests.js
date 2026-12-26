// Emberfall Vale — quest chain: talk, gather, relight the five beacons.

import { LANDMARKS, BEACONS } from './world.js';

export const QUEST_STAGES = [
  { id: 'talk',   title: 'Speak with Elder Mira in Lantern Village' },
  { id: 'gather', title: 'Gather 5 ember shards' },
  { id: 'light',  title: 'Relight the five beacons' },
  { id: 'return', title: 'Return to Elder Mira' },
  { id: 'done',   title: 'The Vale shines again' },
];

export function makeQuestState() {
  return { stage: 0, shardsHeld: 0, shardsGathered: 0, beaconsLit: new Set(),
           petals: 0, coins: 0, startedAt: 0, finishedAt: 0 };
}

export function questTarget(state, player) {
  const stage = QUEST_STAGES[state.stage].id;
  if (stage === 'talk' || stage === 'return') {
    const v = LANDMARKS[0];
    return { x: v.x + 40, y: v.y - 40, label: 'Elder Mira' };
  }
  if (stage === 'gather') {
    const mine = LANDMARKS.find(l => l.id === 'mine');
    return { x: mine.x, y: mine.y, label: 'Ember shards' };
  }
  if (stage === 'light') {
    let best = null, bestD = 1e18;
    for (const b of BEACONS) {
      if (state.beaconsLit.has(b.id)) continue;
      const d = (b.x - player.x) ** 2 + (b.y - player.y) ** 2;
      if (d < bestD) { bestD = d; best = b; }
    }
    if (best) return { x: best.x, y: best.y, label: best.name };
  }
  return null;
}

export function questProgressText(state) {
  const stage = QUEST_STAGES[state.stage].id;
  if (stage === 'gather') return `Shards ${Math.min(state.shardsGathered, 5)}/5`;
  if (stage === 'light') return `Beacons lit ${state.beaconsLit.size}/5 · shards held ${state.shardsHeld}`;
  if (stage === 'done') return 'All five beacons burn bright';
  return '';
}

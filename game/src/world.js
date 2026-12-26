// Emberfall Vale — world data: biomes, landmarks, roads, props, collectibles.
// One seamless open world, 3600x2600, crossed on foot or on horseback.

export const WORLD_W = 3600;
export const WORLD_H = 2600;

export function makeRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export const LANDMARKS = [
  { id: 'village', name: 'Lantern Village', x: 820, y: 1500, kind: 'village' },
  { id: 'windmill', name: 'Windmill Hill', x: 1500, y: 980, kind: 'windmill' },
  { id: 'mine', name: 'Ember Mine', x: 2620, y: 760, kind: 'mine' },
  { id: 'shrine', name: 'Frostpeak Shrine', x: 3150, y: 420, kind: 'shrine' },
  { id: 'lake', name: 'Sunken Bell Lake', x: 620, y: 2280, kind: 'lake' },
  { id: 'bridge', name: 'Skybridge', x: 2050, y: 1560, kind: 'bridge' },
  { id: 'dunes', name: 'Amber Dunes Camp', x: 2980, y: 2050, kind: 'camp' },
  { id: 'grove', name: 'Whisper Grove', x: 520, y: 560, kind: 'grove' },
];

export const BEACONS = [
  { id: 'b1', name: 'Village Beacon', x: 980, y: 1320 },
  { id: 'b2', name: 'Windmill Beacon', x: 1660, y: 840 },
  { id: 'b3', name: 'Mine Beacon', x: 2780, y: 620 },
  { id: 'b4', name: 'Lake Beacon', x: 860, y: 2140 },
  { id: 'b5', name: 'Dune Beacon', x: 3140, y: 1900 },
];

// Roads connect the landmarks: the route the courier actually travels.
export const ROADS = [
  ['village', 'windmill'], ['windmill', 'mine'], ['mine', 'shrine'],
  ['village', 'lake'], ['village', 'bridge'], ['bridge', 'dunes'],
  ['bridge', 'mine'], ['village', 'grove'], ['grove', 'windmill'],
  ['lake', 'bridge'],
];

export const NPCS = [
  { name: 'Elder Mira', role: 'elder', x: 860, y: 1460, color: '#e8b4d8',
    lines: ['The five beacons went dark last night, courier.',
            'Gather ember shards, then relight every beacon.',
            'Your horse, Cinder, waits by the well. Press F to ride.'] },
  { name: 'Bram the Miller', role: 'miller', x: 1470, y: 1030, color: '#f2d492',
    lines: ['Windmill Beacon is just up the hill.',
            'Mind the ember sprites — Space pulses your lantern.'] },
  { name: 'Sella', role: 'miner', x: 2580, y: 830, color: '#a8d8ea',
    lines: ['Shards glow in the mine yard. Take what you need.',
            'Frostpeak Shrine hides starpetals, if you climb.'] },
  { name: 'Old Fen', role: 'fisher', x: 700, y: 2200, color: '#b8e6b0',
    lines: ['The Sunken Bell rings when the lake is calm.',
            'Lake Beacon stands on the east shore.'] },
  { name: 'Zara', role: 'nomad', x: 2940, y: 2100, color: '#f4a582',
    lines: ['Dunes are wide. Ride, do not walk.',
            'Dune Beacon burns brightest at dusk.'] },
  { name: 'Pip', role: 'child', x: 760, y: 1580, color: '#ffe29a',
    lines: ['I hid starpetals all over the Vale!',
            'There are 24. Press M to see the whole map.'] },
];

function scatter(rng, n, test) {
  const out = [];
  let guard = 0;
  while (out.length < n && guard++ < n * 40) {
    const x = 80 + rng() * (WORLD_W - 160);
    const y = 80 + rng() * (WORLD_H - 160);
    if (test(x, y)) out.push({ x, y, s: 0.75 + rng() * 0.7, r: rng() * Math.PI * 2 });
  }
  return out;
}

export function buildWorld() {
  const rng = makeRng(20261226);
  const nearLandmark = (x, y, d) =>
    LANDMARKS.some(l => (l.x - x) ** 2 + (l.y - y) ** 2 < d * d) ||
    BEACONS.some(b => (b.x - x) ** 2 + (b.y - y) ** 2 < 130 * 130);
  const inLake = (x, y) => ((x - 620) / 430) ** 2 + ((y - 2280) / 260) ** 2 < 1;

  const pines = scatter(rng, 340, (x, y) =>
    !nearLandmark(x, y, 190) && !inLake(x, y) &&
    (x < 1500 && y < 1200 || rng() < 0.25));
  const oaks = scatter(rng, 190, (x, y) =>
    !nearLandmark(x, y, 200) && !inLake(x, y) && y > 700 && x < 2600);
  const rocks = scatter(rng, 130, (x, y) => !nearLandmark(x, y, 150) && !inLake(x, y));
  const flowers = scatter(rng, 420, (x, y) => !inLake(x, y) && y > 500);
  const cacti = scatter(rng, 60, (x, y) => x > 2500 && y > 1600 && !nearLandmark(x, y, 180));
  const snowPines = scatter(rng, 90, (x, y) => x > 2700 && y < 700 && !nearLandmark(x, y, 170));

  const houses = [];
  const houseSpots = [[700,1420],[930,1420],[700,1600],[950,1600],[820,1660],
                     [1430,900],[1560,1060],[2900,1980],[3060,2140]];
  for (const [x, y] of houseSpots) houses.push({ x, y, s: 0.9 + rng() * 0.35, hue: rng() });

  // Ember shards: clustered at the mine, grove and dunes so routes matter.
  const shards = [];
  const shardClusters = [[2620,760],[520,560],[2980,2050],[2050,1560],[1500,980]];
  for (const [cx, cy] of shardClusters)
    for (let i = 0; i < 4; i++)
      shards.push({ x: cx + (rng() - 0.5) * 420, y: cy + (rng() - 0.5) * 320, taken: false });

  const petals = scatter(rng, 24, (x, y) => !inLake(x, y))
    .map(p => ({ x: p.x, y: p.y, taken: false }));

  const chests = [[3150, 500], [430, 420], [3320, 2320], [1900, 420]]
    .map(([x, y]) => ({ x, y, opened: false }));

  const sprites = [];
  for (let i = 0; i < 14; i++) {
    const a = rng() * Math.PI * 2, d = 500 + rng() * 1300;
    sprites.push({ x: 1800 + Math.cos(a) * d, y: 1300 + Math.sin(a) * d * 0.7,
                   vx: 0, vy: 0, phase: rng() * 9, stun: 0 });
  }

  return { pines, oaks, rocks, flowers, cacti, snowPines, houses,
           shards, petals, chests, sprites };
}

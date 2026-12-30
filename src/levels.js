// 1,200 Progressive Match-3 Levels across 24 Original Worlds
// Original game branding & mechanics (copyright-free)

export const TOTAL_LEVELS = 1200;
export const LEVELS_PER_WORLD = 50;

export const WORLDS = [
  'Berry Meadow', 'Honey Hollow', 'Frosting Peaks', 'Citrus Cove',
  'Velvet Valley', 'Sprinkle Reef', 'Caramel Ridge', 'Mint Glacier',
  'Plum Orchard', 'Cocoa Canyon', 'Mango Lagoon', 'Crystal Dunes',
  'Vanilla Cloud', 'Cherry Grove', 'Peach Summit', 'Toffee Bridge',
  'Sorbet Falls', 'Nectar Isle', 'Praline Keep', 'Breeze Harbor',
  'Aurora Spire', 'Sunburst Bay', 'Starlight Arch', 'Crown Citadel'
];

export const CANDY_COLORS = [
  { id: 0, name: 'Ruby Berry',  hex: '#ff3b5c', light: '#ff8da1', dark: '#b31233', shape: 'heart' },
  { id: 1, name: 'Amber Pop',   hex: '#ff8c1a', light: '#ffc980', dark: '#b84d00', shape: 'lozenge' },
  { id: 2, name: 'Sunny Drop',  hex: '#ffd926', light: '#fff2a6', dark: '#b89200', shape: 'drop' },
  { id: 3, name: 'Mint Cube',   hex: '#2cd66b', light: '#8ef5b3', dark: '#107a37', shape: 'square' },
  { id: 4, name: 'Azure Orb',   hex: '#2f8dff', light: '#99c9ff', dark: '#0c4ab3', shape: 'circle' },
  { id: 5, name: 'Royal Gem',   hex: '#a84dff', light: '#dcb0ff', dark: '#5e14b3', shape: 'diamond' }
];

// Deterministic seeded pseudo-random generator so every level (1..1200) is always identical
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getWorldForLevel(levelId) {
  const idx = Math.min(WORLDS.length - 1, Math.floor((Math.max(1, levelId) - 1) / LEVELS_PER_WORLD));
  return { index: idx, name: WORLDS[idx], start: idx * LEVELS_PER_WORLD + 1, end: (idx + 1) * LEVELS_PER_WORLD };
}

export function getLevel(idRaw) {
  const id = Math.max(1, Math.min(TOTAL_LEVELS, Number(idRaw) || 1));
  const rand = mulberry32(id * 2654435761);
  const rows = 8;
  const cols = 8;
  const mask = Array.from({ length: rows }, () => Array(cols).fill(1));
  const jelly = Array.from({ length: rows }, () => Array(cols).fill(0));
  const frosting = Array.from({ length: rows }, () => Array(cols).fill(0));

  const tier = Math.floor((id - 1) / 50); // 0..23
  const colors = id <= 3 ? 4 : (id >= 12 ? 6 : 5);
  const isBoss = id % 50 === 0;

  // Board cutout shapes grow more creative with higher worlds
  const shapeType = id % 8;
  if (id > 4) {
    if (shapeType === 0) {
      mask[0][0] = 0; mask[0][cols - 1] = 0;
      mask[rows - 1][0] = 0; mask[rows - 1][cols - 1] = 0;
    } else if (shapeType === 3) {
      mask[0][0] = 0; mask[0][1] = 0; mask[1][0] = 0;
      mask[0][cols - 1] = 0; mask[0][cols - 2] = 0; mask[1][cols - 1] = 0;
    } else if (shapeType === 5 && id >= 25) {
      mask[3][0] = 0; mask[4][0] = 0;
      mask[3][cols - 1] = 0; mask[4][cols - 1] = 0;
    } else if (shapeType === 7 && id >= 60) {
      mask[0][3] = 0; mask[0][4] = 0;
      mask[rows - 1][3] = 0; mask[rows - 1][4] = 0;
    }
  }

  // Objective progression
  let type = 'score';
  let collect = null;
  if (id === 1) type = 'score';
  else if (id === 2) type = 'collect';
  else if (id === 3) type = 'jelly';
  else {
    const mode = id % 3;
    type = mode === 0 ? 'jelly' : mode === 1 ? 'collect' : 'score';
  }

  // Move budget scales cleanly across 1,200 levels
  const baseMoves = isBoss ? 30 : 20 + Math.floor(rand() * 10);
  const moves = Math.max(18, Math.min(35, baseMoves + (tier >= 5 ? 2 : 0)));
  const targetScore = Math.round((1500 + id * 140 + (isBoss ? 2500 : 0)) / 50) * 50;

  if (type === 'jelly') {
    const maxLayer = id >= 15 ? 2 : 1;
    const minR = id <= 10 ? 2 : 1;
    const maxR = id <= 10 ? 5 : 6;
    for (let r = minR; r <= maxR; r++) {
      for (let c = 1; c < cols - 1; c++) {
        if (!mask[r][c]) continue;
        if (rand() < 0.58 + Math.min(0.25, tier * 0.01)) {
          jelly[r][c] = (maxLayer === 2 && (r === 3 || r === 4 || rand() < 0.35 + tier * 0.01)) ? 2 : 1;
        }
      }
    }
    // Guarantee at least 6 jelly cells
    jelly[3][3] = Math.max(1, jelly[3][3]);
    jelly[3][4] = Math.max(1, jelly[3][4]);
    jelly[4][3] = Math.max(1, jelly[4][3]);
    jelly[4][4] = Math.max(1, jelly[4][4]);
  } else if (type === 'collect') {
    const countKinds = id >= 18 ? 3 : 2;
    collect = {};
    const used = new Set();
    for (let i = 0; i < countKinds; i++) {
      let cId = Math.floor(rand() * colors);
      while (used.has(cId)) cId = (cId + 1) % colors;
      used.add(cId);
      const qty = Math.min(48, 12 + Math.floor(id * 0.08) + Math.floor(rand() * 8));
      collect[cId] = qty;
    }
  }

  // Frosting obstacles unlock progressively from level 4+
  if (id >= 4) {
    const maxFrost = id >= 120 ? 2 : 1;
    const frostPairs = Math.min(4, 1 + Math.floor(tier / 2));
    for (let p = 0; p < frostPairs; p++) {
      const fr = 2 + Math.floor(rand() * 4);
      const fc = 1 + Math.floor(rand() * 3);
      if (mask[fr][fc] && !jelly[fr][fc]) frosting[fr][fc] = maxFrost;
      const mirrorC = cols - 1 - fc;
      if (mask[fr][mirrorC] && !jelly[fr][mirrorC]) frosting[fr][mirrorC] = maxFrost;
    }
  }

  return {
    id,
    world: getWorldForLevel(id),
    rows,
    cols,
    colors,
    moves,
    type,
    isBoss,
    targetScore,
    starThresholds: [
      targetScore,
      Math.round((targetScore * 1.4) / 50) * 50,
      Math.round((targetScore * 1.9) / 50) * 50
    ],
    collect,
    mask,
    jelly,
    frosting
  };
}

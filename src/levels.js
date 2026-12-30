// 50 Handcrafted & Balanced Match-3 Levels for Sugar Crush Pro
export const CANDY_COLORS = [
  { id: 0, name: 'Strawberry', hex: '#ff3b5c', light: '#ff8da1', dark: '#b31233', shape: 'heart' },
  { id: 1, name: 'Orange',     hex: '#ff8c1a', light: '#ffc980', dark: '#b84d00', shape: 'lozenge' },
  { id: 2, name: 'Lemon',      hex: '#ffd926', light: '#fff2a6', dark: '#b89200', shape: 'drop' },
  { id: 3, name: 'Lime',       hex: '#2cd66b', light: '#8ef5b3', dark: '#107a37', shape: 'square' },
  { id: 4, name: 'Blueberry',  hex: '#2f8dff', light: '#99c9ff', dark: '#0c4ab3', shape: 'circle' },
  { id: 5, name: 'Grape',      hex: '#a84dff', light: '#dcb0ff', dark: '#5e14b3', shape: 'diamond' }
];

function createEmptyGrid(rows, cols) {
  return Array.from({ length: rows }, () => Array(cols).fill(1));
}

function buildLevel(id) {
  const rows = 8;
  const cols = 8;
  const mask = createEmptyGrid(rows, cols);
  const jelly = Array.from({ length: rows }, () => Array(cols).fill(0));
  const frosting = Array.from({ length: rows }, () => Array(cols).fill(0));
  let type = 'score';
  let colors = 5;
  let moves = 20;
  let targetScore = 2500;
  let collect = null; // { [colorId]: count }

  // Board shapes for variety
  if (id % 5 === 0) {
    // Cut corners
    mask[0][0] = 0; mask[0][cols - 1] = 0;
    mask[rows - 1][0] = 0; mask[rows - 1][cols - 1] = 0;
  } else if (id % 7 === 0) {
    // Center diamonds holes
    mask[0][0] = 0; mask[0][1] = 0; mask[1][0] = 0;
    mask[0][cols - 1] = 0; mask[0][cols - 2] = 0; mask[1][cols - 1] = 0;
  }

  // Handcrafted intro levels (1-10)
  if (id === 1) {
    type = 'score'; colors = 4; moves = 18; targetScore = 1500;
  } else if (id === 2) {
    type = 'collect'; colors = 5; moves = 20; targetScore = 2500;
    collect = { 0: 14, 4: 14 };
  } else if (id === 3) {
    type = 'jelly'; colors = 5; moves = 22; targetScore = 3000;
    for (let r = 2; r <= 5; r++) for (let c = 2; c <= 5; c++) jelly[r][c] = 1;
  } else if (id === 4) {
    type = 'collect'; colors = 5; moves = 22; targetScore = 3200;
    collect = { 1: 16, 3: 16 };
    frosting[3][3] = 1; frosting[3][4] = 1; frosting[4][3] = 1; frosting[4][4] = 1;
  } else if (id === 5) {
    type = 'jelly'; colors = 5; moves = 24; targetScore = 4000;
    for (let r = 1; r <= 6; r++) for (let c = 2; c <= 5; c++) {
      if (mask[r][c]) jelly[r][c] = (r >= 3 && r <= 4) ? 2 : 1;
    }
  } else if (id === 6) {
    type = 'score'; colors = 6; moves = 22; targetScore = 4500;
    for (let c = 2; c <= 5; c++) frosting[3][c] = 1;
  } else if (id === 7) {
    type = 'collect'; colors = 5; moves = 24; targetScore = 4800;
    collect = { 2: 20, 5: 20 };
    jelly[2][2] = 1; jelly[2][5] = 1; jelly[5][2] = 1; jelly[5][5] = 1;
  } else if (id === 8) {
    type = 'jelly'; colors = 5; moves = 26; targetScore = 5200;
    for (let r = 1; r <= 6; r++) {
      for (let c = 1; c <= 6; c++) {
        if ((r + c) % 2 === 0 && mask[r][c]) jelly[r][c] = 2;
      }
    }
  } else if (id === 9) {
    type = 'collect'; colors = 6; moves = 25; targetScore = 5500;
    collect = { 0: 18, 3: 18, 4: 18 };
  } else if (id === 10) {
    type = 'jelly'; colors = 6; moves = 28; targetScore = 6500;
    for (let r = 2; r <= 5; r++) for (let c = 1; c <= 6; c++) {
      if (mask[r][c]) jelly[r][c] = (r === 3 || r === 4) ? 2 : 1;
    }
    frosting[2][3] = 2; frosting[2][4] = 2;
    frosting[5][3] = 2; frosting[5][4] = 2;
  } else {
    // Levels 11-50 progressive curve
    colors = id >= 18 ? 6 : 5;
    const mode = id % 3;
    moves = Math.max(20, Math.min(34, 22 + Math.floor((id % 10) * 1.1)));
    targetScore = 3500 + id * 320;
    if (mode === 0) {
      type = 'jelly';
      const depth = id >= 20 ? 2 : 1;
      for (let r = 1; r < rows - 1; r++) {
        for (let c = 1; c < cols - 1; c++) {
          if (mask[r][c] && ((r + c + id) % 2 === 0 || (r >= 2 && r <= 5 && c >= 2 && c <= 5))) {
            jelly[r][c] = ((r === 3 || r === 4) && id >= 14) ? 2 : depth;
          }
        }
      }
      if (id >= 15) {
        frosting[3][2] = 1; frosting[3][5] = 1;
        frosting[4][2] = 1; frosting[4][5] = 1;
      }
    } else if (mode === 1) {
      type = 'collect';
      const cA = id % colors;
      const cB = (id + 2) % colors;
      const qty = 16 + Math.min(24, Math.floor(id * 0.6));
      collect = { [cA]: qty, [cB]: qty };
      if (id >= 16) {
        frosting[2][3] = 2; frosting[2][4] = 2;
        frosting[5][3] = 2; frosting[5][4] = 2;
      }
    } else {
      type = 'score';
      for (let c = 1; c < cols - 1; c++) {
        if ((c + id) % 2 === 0) frosting[Math.floor(rows / 2)][c] = id >= 25 ? 2 : 1;
      }
    }
  }

  return {
    id,
    rows,
    cols,
    colors,
    moves,
    type,
    targetScore,
    starThresholds: [
      targetScore,
      Math.round(targetScore * 1.45),
      Math.round(targetScore * 2.0)
    ],
    collect,
    mask,
    jelly,
    frosting
  };
}

export const LEVELS = Array.from({ length: 50 }, (_, i) => buildLevel(i + 1));

export function getLevel(id) {
  return LEVELS.find((l) => l.id === id) || LEVELS[0];
}

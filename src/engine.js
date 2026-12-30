import { CANDY_COLORS } from './levels.js';
import { sound } from './audio.js';

let nextCandyId = 1;

function makeCandy(color, row, col, special = null) {
  return {
    id: nextCandyId++,
    color,
    special, // null | 'striped-h' | 'striped-v' | 'wrapped' | 'colorbomb'
    row,
    col,
    targetRow: row,
    targetCol: col,
    scale: 1
  };
}

const COMBO_WORDS = ['', '', 'SWEET!', 'TASTY!', 'DELICIOUS!', 'DIVINE!', 'SUGAR CRUSH!'];

export class Match3Engine {
  constructor(level, callbacks = {}) {
    this.level = level;
    this.callbacks = callbacks;
    this.rows = level.rows;
    this.cols = level.cols;
    this.numColors = level.colors;

    this.mask = level.mask.map((r) => [...r]);
    this.jelly = level.jelly.map((r) => [...r]);
    this.frosting = level.frosting.map((r) => [...r]);
    this.grid = Array.from({ length: this.rows }, () => Array(this.cols).fill(null));

    this.score = 0;
    this.movesLeft = level.moves;
    this.collectRemaining = level.collect ? { ...level.collect } : null;
    this.selected = null;
    this.activeBooster = null; // null | 'hammer' | 'swap' | 'bomb'
    this.busy = false;
    this.ended = false;
    this.combo = 0;

    this.particles = [];
    this.beams = [];
    this.popups = [];
    this.shakeTime = 0;
    this.shakePower = 0;

    this.hintTimer = 0;
    this.hintCells = null;

    this.initBoard();
  }

  initBoard() {
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (!this.mask[r][c] || this.frosting[r][c] > 0) continue;
        let color;
        let guard = 0;
        do {
          color = Math.floor(Math.random() * this.numColors);
          guard++;
        } while (guard < 40 && this.wouldMatchAt(r, c, color));
        this.grid[r][c] = makeCandy(color, r, c);
      }
    }
    if (!this.findValidMove()) this.shuffleBoard();
    this.emitHud();
  }

  wouldMatchAt(r, c, color) {
    if (c >= 2) {
      const a = this.grid[r][c - 1];
      const b = this.grid[r][c - 2];
      if (a && b && a.color === color && b.color === color) return true;
    }
    if (r >= 2) {
      const a = this.grid[r - 1][c];
      const b = this.grid[r - 2][c];
      if (a && b && a.color === color && b.color === color) return true;
    }
    return false;
  }

  update(dt) {
    // Animate candy positions smoothly
    const speed = 14;
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const candy = this.grid[r][c];
        if (!candy) continue;
        candy.row += (candy.targetRow - candy.row) * Math.min(1, dt * speed);
        candy.col += (candy.targetCol - candy.col) * Math.min(1, dt * speed);
        if (Math.abs(candy.targetRow - candy.row) < 0.005) candy.row = candy.targetRow;
        if (Math.abs(candy.targetCol - candy.col) < 0.005) candy.col = candy.targetCol;
        candy.scale += (1 - candy.scale) * Math.min(1, dt * 10);
      }
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 4.5 * dt;
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    // Update beams
    for (let i = this.beams.length - 1; i >= 0; i--) {
      this.beams[i].life -= dt;
      if (this.beams[i].life <= 0) this.beams.splice(i, 1);
    }

    // Update popups
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const t = this.popups[i];
      t.y -= 1.1 * dt;
      t.life -= dt;
      if (t.life <= 0) this.popups.splice(i, 1);
    }

    if (this.shakeTime > 0) this.shakeTime = Math.max(0, this.shakeTime - dt);

    // Idle hint timer
    if (!this.busy && !this.ended) {
      this.hintTimer += dt;
      if (this.hintTimer > 3.8 && !this.hintCells) {
        const move = this.findValidMove();
        if (move) this.hintCells = move;
      }
    }
  }

  getJellyRemaining() {
    let count = 0;
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (this.jelly[r][c] > 0) count++;
      }
    }
    return count;
  }

  isObjectiveComplete() {
    if (this.level.type === 'jelly') return this.getJellyRemaining() === 0;
    if (this.level.type === 'collect' && this.collectRemaining) {
      return Object.values(this.collectRemaining).every((v) => v <= 0);
    }
    return this.score >= this.level.targetScore;
  }

  emitHud() {
    this.callbacks.onHudUpdate?.({
      score: this.score,
      movesLeft: this.movesLeft,
      jellyLeft: this.getJellyRemaining(),
      collectRemaining: this.collectRemaining ? { ...this.collectRemaining } : null,
      targetScore: this.level.targetScore,
      starThresholds: this.level.starThresholds
    });
  }

  spawnParticles(r, c, color, count = 8) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.2 + Math.random() * 2.8;
      this.particles.push({
        x: c + 0.5,
        y: r + 0.5,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 1.2,
        size: 3 + Math.random() * 4,
        color,
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7
      });
    }
  }

  spawnPopup(r, c, text, color = '#fff494', size = 20) {
    this.popups.push({
      x: c + 0.5,
      y: r + 0.5,
      text,
      color,
      size,
      life: 0.85,
      maxLife: 0.85
    });
  }

  triggerShake(power = 6, duration = 0.22) {
    this.shakePower = Math.max(this.shakePower, power);
    this.shakeTime = Math.max(this.shakeTime, duration);
  }

  setBooster(name) {
    if (this.busy || this.ended) return;
    this.activeBooster = this.activeBooster === name ? null : name;
    this.selected = null;
  }

  async handleCellTap(row, col) {
    if (this.busy || this.ended) return;
    if (!this.mask[row][col]) return;

    this.hintTimer = 0;
    this.hintCells = null;

    // Lollipop Hammer booster: smash any cell immediately
    if (this.activeBooster === 'hammer') {
      if (this.frosting[row][col] > 0 || this.grid[row][col]) {
        const consumed = this.callbacks.onConsumeBooster?.('hammer');
        this.activeBooster = null;
        if (!consumed) return;
        this.busy = true;
        sound.booster();
        this.triggerShake(7, 0.22);
        this.clearSingleCell(row, col, true);
        await this.delay(140);
        await this.applyGravityAndResolve();
        this.busy = false;
        this.checkEndState();
      }
      return;
    }

    // Color Bomb booster: turn clicked candy into a Color Bomb
    if (this.activeBooster === 'bomb') {
      const candy = this.grid[row][col];
      if (candy) {
        const consumed = this.callbacks.onConsumeBooster?.('bomb');
        this.activeBooster = null;
        if (!consumed) return;
        sound.specialCreate();
        candy.special = 'colorbomb';
        candy.scale = 1.35;
        this.spawnParticles(row, col, '#ffffff', 14);
      }
      return;
    }

    // Striped Brush booster: turn clicked candy into Horizontal Striped
    if (this.activeBooster === 'striped') {
      const candy = this.grid[row][col];
      if (candy) {
        const consumed = this.callbacks.onConsumeBooster?.('striped');
        this.activeBooster = null;
        if (!consumed) return;
        sound.specialCreate();
        candy.special = 'striped-h';
        candy.scale = 1.35;
        this.spawnParticles(row, col, '#ffe66d', 12);
      }
      return;
    }

    // Wrapped Bomb booster: turn clicked candy into Wrapped 3x3 Bomb
    if (this.activeBooster === 'wrapped') {
      const candy = this.grid[row][col];
      if (candy) {
        const consumed = this.callbacks.onConsumeBooster?.('wrapped');
        this.activeBooster = null;
        if (!consumed) return;
        sound.specialCreate();
        candy.special = 'wrapped';
        candy.scale = 1.35;
        this.spawnParticles(row, col, '#ff9de2', 12);
      }
      return;
    }

    if (this.frosting[row][col] > 0 || !this.grid[row][col]) {
      this.selected = null;
      return;
    }

    if (!this.selected) {
      this.selected = { row, col };
      sound.click();
      return;
    }

    const dr = Math.abs(this.selected.row - row);
    const dc = Math.abs(this.selected.col - col);
    if (dr === 0 && dc === 0) {
      this.selected = null;
      return;
    }
    if (dr + dc === 1) {
      const from = this.selected;
      this.selected = null;
      await this.trySwap(from.row, from.col, row, col);
    } else {
      this.selected = { row, col };
      sound.click();
    }
  }

  async handleSwipe(r1, c1, r2, c2) {
    if (this.busy || this.ended) return;
    if (r2 < 0 || r2 >= this.rows || c2 < 0 || c2 >= this.cols) return;
    if (!this.mask[r1][c1] || !this.mask[r2][c2]) return;
    if (this.frosting[r1][c1] > 0 || this.frosting[r2][c2] > 0) return;
    if (!this.grid[r1][c1] || !this.grid[r2][c2]) return;
    this.hintTimer = 0;
    this.hintCells = null;
    this.selected = null;
    await this.trySwap(r1, c1, r2, c2);
  }

  swapCells(r1, c1, r2, c2) {
    const a = this.grid[r1][c1];
    const b = this.grid[r2][c2];
    this.grid[r1][c1] = b;
    this.grid[r2][c2] = a;
    if (a) { a.targetRow = r2; a.targetCol = c2; }
    if (b) { b.targetRow = r1; b.targetCol = c1; }
  }

  async trySwap(r1, c1, r2, c2) {
    this.busy = true;
    const isFreeSwap = this.activeBooster === 'swap';
    sound.swap();
    this.swapCells(r1, c1, r2, c2);
    await this.delay(150);

    const a = this.grid[r1][c1];
    const b = this.grid[r2][c2];

    // Special + Special or Color Bomb swap always activates
    const isSpecialCombo = a && b && (
      a.special === 'colorbomb' || b.special === 'colorbomb' ||
      (a.special && b.special)
    );

    if (isSpecialCombo) {
      if (isFreeSwap) {
        this.callbacks.onConsumeBooster?.('swap');
        this.activeBooster = null;
      } else {
        this.movesLeft = Math.max(0, this.movesLeft - 1);
      }
      this.combo = 1;
      await this.executeSpecialCombo(r1, c1, r2, c2);
      await this.delay(180);
      await this.applyGravityAndResolve();
      this.busy = false;
      this.checkEndState();
      return;
    }

    const matches = this.findMatches();
    if (matches.length === 0) {
      if (isFreeSwap) {
        this.callbacks.onConsumeBooster?.('swap');
        this.activeBooster = null;
        sound.booster();
        this.busy = false;
        this.emitHud();
        return;
      }
      sound.invalid();
      this.swapCells(r1, c1, r2, c2);
      await this.delay(150);
      this.busy = false;
      return;
    }

    if (isFreeSwap) {
      this.callbacks.onConsumeBooster?.('swap');
      this.activeBooster = null;
    } else {
      this.movesLeft = Math.max(0, this.movesLeft - 1);
    }

    this.combo = 0;
    await this.resolveMatchesLoop({ r1, c1, r2, c2 });
    this.busy = false;
    this.checkEndState();
  }

  async executeSpecialCombo(r1, c1, r2, c2) {
    const a = this.grid[r1][c1];
    const b = this.grid[r2][c2];
    if (!a || !b) return;

    const toClear = new Set();
    const key = (r, c) => `${r},${c}`;

    // Color Bomb + Color Bomb -> clear whole board!
    if (a.special === 'colorbomb' && b.special === 'colorbomb') {
      sound.colorBomb();
      sound.wrappedBlast();
      this.triggerShake(14, 0.35);
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          if (this.mask[r][c]) toClear.add(key(r, c));
        }
      }
      this.spawnPopup(r2, c2, 'MEGA CRUSH!', '#ffffff', 28);
    } else if (a.special === 'colorbomb' || b.special === 'colorbomb') {
      sound.colorBomb();
      this.triggerShake(9, 0.25);
      const bomb = a.special === 'colorbomb' ? a : b;
      const other = a.special === 'colorbomb' ? b : a;
      const targetColor = other.color;
      toClear.add(key(bomb.targetRow, bomb.targetCol));
      toClear.add(key(other.targetRow, other.targetCol));

      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const item = this.grid[r][c];
          if (item && item.color === targetColor) {
            this.beams.push({
              x1: bomb.targetCol + 0.5, y1: bomb.targetRow + 0.5,
              x2: c + 0.5, y2: r + 0.5,
              color: CANDY_COLORS[targetColor].light, width: 7,
              life: 0.32, maxLife: 0.32
            });
            toClear.add(key(r, c));
          }
        }
      }
      this.spawnPopup(r2, c2, 'COLOR BLAST!', '#ffe66d', 24);
    } else if (a.special === 'wrapped' && b.special === 'wrapped') {
      // 5x5 explosion
      sound.wrappedBlast();
      this.triggerShake(12, 0.3);
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const rr = r2 + dr; const cc = c2 + dc;
          if (rr >= 0 && rr < this.rows && cc >= 0 && cc < this.cols) toClear.add(key(rr, cc));
        }
      }
      this.spawnPopup(r2, c2, 'KABOOM!', '#ff9d5c', 26);
    } else if ((a.special === 'wrapped' && b.special?.startsWith('striped')) ||
               (b.special === 'wrapped' && a.special?.startsWith('striped'))) {
      // Giant 3-row + 3-col cross blast
      sound.stripedBlast();
      sound.wrappedBlast();
      this.triggerShake(12, 0.32);
      for (let d = -1; d <= 1; d++) {
        const rr = r2 + d; const cc = c2 + d;
        if (rr >= 0 && rr < this.rows) {
          this.beams.push({ x1: 0, y1: rr + 0.5, x2: this.cols, y2: rr + 0.5, color: '#fff', width: 12, life: 0.3, maxLife: 0.3 });
          for (let c = 0; c < this.cols; c++) toClear.add(key(rr, c));
        }
        if (cc >= 0 && cc < this.cols) {
          this.beams.push({ x1: cc + 0.5, y1: 0, x2: cc + 0.5, y2: this.rows, color: '#fff', width: 12, life: 0.3, maxLife: 0.3 });
          for (let r = 0; r < this.rows; r++) toClear.add(key(r, cc));
        }
      }
      this.spawnPopup(r2, c2, 'SUPER CROSS!', '#ffffff', 25);
    } else {
      // Striped + Striped cross blast
      sound.stripedBlast();
      this.triggerShake(9, 0.25);
      this.beams.push({ x1: 0, y1: r2 + 0.5, x2: this.cols, y2: r2 + 0.5, color: '#ffe66d', width: 12, life: 0.28, maxLife: 0.28 });
      this.beams.push({ x1: c2 + 0.5, y1: 0, x2: c2 + 0.5, y2: this.rows, color: '#ffe66d', width: 12, life: 0.28, maxLife: 0.28 });
      for (let c = 0; c < this.cols; c++) toClear.add(key(r2, c));
      for (let r = 0; r < this.rows; r++) toClear.add(key(r, c2));
    }

    // Clear with chain reaction
    for (const k of toClear) {
      const [rr, cc] = k.split(',').map(Number);
      this.clearSingleCell(rr, cc, false);
    }
    this.score += toClear.size * 90;
    this.emitHud();
  }

  findMatches() {
    const groups = [];
    // Horizontal runs
    for (let r = 0; r < this.rows; r++) {
      let c = 0;
      while (c < this.cols) {
        const start = this.grid[r][c];
        if (!start || start.special === 'colorbomb' || !this.mask[r][c] || this.frosting[r][c] > 0) {
          c++; continue;
        }
        let end = c + 1;
        while (end < this.cols) {
          const next = this.grid[r][end];
          if (!next || next.special === 'colorbomb' || next.color !== start.color || this.frosting[r][end] > 0) break;
          end++;
        }
        if (end - c >= 3) {
          const cells = [];
          for (let k = c; k < end; k++) cells.push({ r, c: k });
          groups.push({ dir: 'h', color: start.color, cells });
        }
        c = end;
      }
    }
    // Vertical runs
    for (let c = 0; c < this.cols; c++) {
      let r = 0;
      while (r < this.rows) {
        const start = this.grid[r][c];
        if (!start || start.special === 'colorbomb' || !this.mask[r][c] || this.frosting[r][c] > 0) {
          r++; continue;
        }
        let end = r + 1;
        while (end < this.rows) {
          const next = this.grid[end][c];
          if (!next || next.special === 'colorbomb' || next.color !== start.color || this.frosting[end][c] > 0) break;
          end++;
        }
        if (end - r >= 3) {
          const cells = [];
          for (let k = r; k < end; k++) cells.push({ r: k, c });
          groups.push({ dir: 'v', color: start.color, cells });
        }
        r = end;
      }
    }
    return groups;
  }

  async resolveMatchesLoop(swapHint = null) {
    while (true) {
      const groups = this.findMatches();
      if (groups.length === 0) break;
      this.combo++;
      sound.match(this.combo);

      const toClear = new Set();
      const specialsToCreate = [];
      const key = (r, c) => `${r},${c}`;

      // Track intersections for L/T Wrapped Bombs
      const cellCount = new Map();
      for (const g of groups) {
        for (const cell of g.cells) {
          const k = key(cell.r, cell.c);
          cellCount.set(k, (cellCount.get(k) || 0) + 1);
          toClear.add(k);
        }
      }

      for (const g of groups) {
        let anchor = g.cells[Math.floor(g.cells.length / 2)];
        if (swapHint) {
          const hit = g.cells.find((x) => (x.r === swapHint.r1 && x.c === swapHint.c1) || (x.r === swapHint.r2 && x.c === swapHint.c2));
          if (hit) anchor = hit;
        }
        const intersection = g.cells.find((x) => cellCount.get(key(x.r, x.c)) >= 2);
        if (g.cells.length >= 5) {
          specialsToCreate.push({ r: anchor.r, c: anchor.c, color: g.color, special: 'colorbomb' });
        } else if (intersection) {
          specialsToCreate.push({ r: intersection.r, c: intersection.c, color: g.color, special: 'wrapped' });
        } else if (g.cells.length === 4) {
          specialsToCreate.push({
            r: anchor.r, c: anchor.c, color: g.color,
            special: g.dir === 'h' ? 'striped-v' : 'striped-h'
          });
        }
      }

      swapHint = null;

      // Clear all matched cells (including adjacent frosting hits)
      const frostingHit = new Set();
      for (const k of toClear) {
        const [r, c] = k.split(',').map(Number);
        this.clearSingleCell(r, c, true);
        for (const [dr, dc] of [[1,0],[-1,0],[0,1],[0,-1]]) {
          const rr = r + dr; const cc = c + dc;
          if (rr >= 0 && rr < this.rows && cc >= 0 && cc < this.cols && this.frosting[rr][cc] > 0) {
            frostingHit.add(key(rr, cc));
          }
        }
      }
      for (const fk of frostingHit) {
        const [fr, fc] = fk.split(',').map(Number);
        this.frosting[fr][fc] = Math.max(0, this.frosting[fr][fc] - 1);
        this.spawnParticles(fr, fc, '#ffffff', 6);
        this.score += 50;
      }

      // Spawn earned special candies
      const seenSpecial = new Set();
      for (const sp of specialsToCreate) {
        const k = key(sp.r, sp.c);
        if (seenSpecial.has(k)) continue;
        seenSpecial.add(k);
        const created = makeCandy(sp.color, sp.r, sp.c, sp.special);
        created.scale = 1.35;
        this.grid[sp.r][sp.c] = created;
        sound.specialCreate();
      }

      const pts = toClear.size * 60 * this.combo;
      this.score += pts;

      // Show combo popup near first cleared cell
      const firstKey = [...toClear][0];
      if (firstKey) {
        const [pr, pc] = firstKey.split(',').map(Number);
        this.spawnPopup(pr, pc, `+${pts}`, '#fff494', 18);
        if (this.combo >= 2) {
          const word = COMBO_WORDS[Math.min(COMBO_WORDS.length - 1, this.combo)];
          this.spawnPopup(Math.max(1, pr - 0.8), pc, word, '#ff9de2', 22);
        }
      }

      this.emitHud();
      await this.delay(175);
      this.dropAndRefill();
      await this.delay(200);
    }

    if (!this.findValidMove()) {
      this.shuffleBoard();
      this.spawnPopup(Math.floor(this.rows / 2), Math.floor(this.cols / 2), 'SHUFFLE!', '#ffffff', 26);
    }
  }

  async applyGravityAndResolve() {
    this.dropAndRefill();
    await this.delay(200);
    await this.resolveMatchesLoop();
  }

  clearSingleCell(r, c, triggerSpecial = true) {
    if (!this.mask[r][c]) return;
    if (this.frosting[r][c] > 0) {
      this.frosting[r][c]--;
      this.spawnParticles(r, c, '#e8f4ff', 8);
      return;
    }
    const candy = this.grid[r][c];
    if (!candy) return;

    this.grid[r][c] = null;
    if (this.jelly[r][c] > 0) {
      this.jelly[r][c]--;
      this.spawnParticles(r, c, '#80e5ff', 6);
    }

    const colorHex = (CANDY_COLORS[candy.color] || CANDY_COLORS[0]).hex;
    this.spawnParticles(r, c, colorHex, 7);

    if (this.collectRemaining && this.collectRemaining[candy.color] > 0) {
      this.collectRemaining[candy.color]--;
    }

    if (triggerSpecial && candy.special) {
      if (candy.special === 'striped-h') {
        sound.stripedBlast();
        this.triggerShake(6, 0.18);
        this.beams.push({ x1: 0, y1: r + 0.5, x2: this.cols, y2: r + 0.5, color: '#fff', width: 10, life: 0.25, maxLife: 0.25 });
        for (let cc = 0; cc < this.cols; cc++) this.clearSingleCell(r, cc, true);
      } else if (candy.special === 'striped-v') {
        sound.stripedBlast();
        this.triggerShake(6, 0.18);
        this.beams.push({ x1: c + 0.5, y1: 0, x2: c + 0.5, y2: this.rows, color: '#fff', width: 10, life: 0.25, maxLife: 0.25 });
        for (let rr = 0; rr < this.rows; rr++) this.clearSingleCell(rr, c, true);
      } else if (candy.special === 'wrapped') {
        sound.wrappedBlast();
        this.triggerShake(9, 0.24);
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const rr = r + dr; const cc = c + dc;
            if (rr >= 0 && rr < this.rows && cc >= 0 && cc < this.cols) {
              this.clearSingleCell(rr, cc, true);
            }
          }
        }
      }
    }
  }

  dropAndRefill() {
    for (let c = 0; c < this.cols; c++) {
      let writeR = this.rows - 1;
      for (let r = this.rows - 1; r >= 0; r--) {
        if (!this.mask[r][c] || this.frosting[r][c] > 0) {
          writeR = r - 1;
          continue;
        }
        if (this.grid[r][c]) {
          while (writeR > r && (!this.mask[writeR][c] || this.frosting[writeR][c] > 0)) {
            writeR--;
          }
          if (writeR !== r && !this.grid[writeR][c]) {
            const candy = this.grid[r][c];
            this.grid[writeR][c] = candy;
            this.grid[r][c] = null;
            candy.targetRow = writeR;
            candy.targetCol = c;
          }
          writeR--;
        }
      }
      // Refill empty slots from above
      let spawnOffset = 1;
      for (let r = this.rows - 1; r >= 0; r--) {
        if (!this.mask[r][c] || this.frosting[r][c] > 0) continue;
        if (!this.grid[r][c]) {
          const color = Math.floor(Math.random() * this.numColors);
          const nc = makeCandy(color, -spawnOffset * 0.9, c);
          nc.targetRow = r;
          nc.targetCol = c;
          this.grid[r][c] = nc;
          spawnOffset++;
        }
      }
    }
  }

  findValidMove() {
    const dirs = [[0, 1], [1, 0]];
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (!this.mask[r][c] || this.frosting[r][c] > 0 || !this.grid[r][c]) continue;
        for (const [dr, dc] of dirs) {
          const rr = r + dr; const cc = c + dc;
          if (rr >= this.rows || cc >= this.cols) continue;
          if (!this.mask[rr][cc] || this.frosting[rr][cc] > 0 || !this.grid[rr][cc]) continue;
          const a = this.grid[r][c];
          const b = this.grid[rr][cc];
          if (a.special === 'colorbomb' || b.special === 'colorbomb' || (a.special && b.special)) {
            return [{ row: r, col: c }, { row: rr, col: cc }];
          }
          this.grid[r][c] = b; this.grid[rr][cc] = a;
          const hasMatch = this.findMatches().length > 0;
          this.grid[r][c] = a; this.grid[rr][cc] = b;
          if (hasMatch) return [{ row: r, col: c }, { row: rr, col: cc }];
        }
      }
    }
    return null;
  }

  shuffleBoard() {
    const candies = [];
    const positions = [];
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (this.mask[r][c] && this.frosting[r][c] === 0 && this.grid[r][c]) {
          candies.push(this.grid[r][c]);
          positions.push({ r, c });
        }
      }
    }
    for (let i = candies.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [candies[i], candies[j]] = [candies[j], candies[i]];
    }
    positions.forEach((pos, idx) => {
      const candy = candies[idx];
      candy.targetRow = pos.r;
      candy.targetCol = pos.c;
      candy.scale = 1.15;
      this.grid[pos.r][pos.c] = candy;
    });
  }

  checkEndState() {
    if (this.ended) return;
    if (this.isObjectiveComplete()) {
      this.ended = true;
      // Bonus points for remaining moves (Sugar Crush!)
      const bonus = this.movesLeft * 250;
      if (bonus > 0) {
        this.score += bonus;
        this.spawnPopup(Math.floor(this.rows / 2), Math.floor(this.cols / 2), `SUGAR CRUSH +${bonus}!`, '#ffffff', 24);
      }
      this.emitHud();
      const [s1, s2, s3] = this.level.starThresholds;
      const stars = this.score >= s3 ? 3 : this.score >= s2 ? 2 : this.score >= s1 ? 1 : 1;
      sound.win();
      this.callbacks.onWin?.({ score: this.score, stars, bonus });
    } else if (this.movesLeft <= 0) {
      this.ended = true;
      sound.lose();
      this.callbacks.onLose?.({ score: this.score });
    }
  }

  delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

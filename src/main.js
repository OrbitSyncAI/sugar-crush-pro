import './styles.css';
import confetti from 'canvas-confetti';
import { TOTAL_LEVELS, LEVELS_PER_WORLD, WORLDS, CANDY_COLORS, getLevel, getWorldForLevel } from './levels.js';
import { Match3Engine } from './engine.js';
import { CandyRenderer } from './renderer.js';
import { sound } from './audio.js';
import { loadSave, persistSave, refreshLives, formatTimeMs, canClaimDaily, MAX_LIVES } from './storage.js';

const save = loadSave();
sound.setEnabled(save.soundEnabled);

let viewedWorldIdx = getWorldForLevel(save.unlockedLevel).index;

const app = document.getElementById('app');
app.innerHTML = `
  <!-- HOME SCREEN -->
  <section id="home-screen" class="screen home-screen">
    <img src="./icon.svg" alt="Sugar Crush Pro Icon" class="home-icon" />
    <div class="logo-badge">
      <h1 class="logo-title">Sugar Crush</h1>
      <p class="logo-sub">PRO SAGA • ${TOTAL_LEVELS} LEVELS</p>
    </div>
    <div class="status-pills">
      <div class="pill">❤️ <span id="home-lives">5</span>/<span id="home-max-lives">${MAX_LIVES}</span> <small id="home-life-timer"></small></div>
      <div class="pill">🪙 <span id="home-coins">250</span></div>
      <div class="pill">⭐ <span id="home-stars">0</span></div>
    </div>
    <button id="btn-play" class="btn btn-primary">PLAY LEVEL <span id="play-level-num">1</span></button>
    <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;">
      <button id="btn-levels" class="btn btn-secondary">🌍 WORLDS (${TOTAL_LEVELS})</button>
      <button id="btn-shop" class="btn btn-gold">🛒 SHOP</button>
    </div>
    <button id="btn-daily" class="btn btn-gold hidden">🎁 CLAIM DAILY REWARD</button>
    <button id="btn-home-sound" class="btn btn-icon" title="Toggle Sound">🔊</button>
  </section>

  <!-- LEVEL MAP SCREEN -->
  <section id="map-screen" class="screen hidden">
    <div class="topbar">
      <button id="btn-map-back" class="btn btn-icon">⬅️</button>
      <div class="topbar-title">Worlds & Levels</div>
      <div class="pill" style="padding:5px 10px;font-size:13px;">❤️ <span id="map-lives">5</span></div>
    </div>
    <div class="world-bar">
      <button id="btn-world-prev" class="btn btn-icon">◀</button>
      <div class="world-info">
        <div id="world-name" class="world-name">World 1: Berry Meadow</div>
        <div id="world-range" class="world-range">Levels 1 – 50</div>
      </div>
      <button id="btn-world-next" class="btn btn-icon">▶</button>
    </div>
    <div class="level-grid-wrap">
      <div id="level-grid" class="level-grid"></div>
    </div>
  </section>

  <!-- GAME SCREEN -->
  <section id="game-screen" class="screen hidden">
    <div class="game-hud">
      <button id="btn-game-back" class="btn btn-icon">⬅️</button>
      <div class="hud-box">
        <div class="hud-label">Level</div>
        <div id="hud-level" class="hud-value">1</div>
      </div>
      <div class="hud-box">
        <div class="hud-label">Moves</div>
        <div id="hud-moves" class="hud-value">20</div>
      </div>
      <div class="hud-box">
        <div class="hud-label">Score</div>
        <div id="hud-score" class="hud-value">0</div>
      </div>
      <button id="btn-game-sound" class="btn btn-icon">🔊</button>
    </div>
    <div class="progress-strip">
      <div class="progress-bar"><div id="progress-fill" class="progress-fill"></div></div>
      <div id="obj-badges" class="obj-badges"></div>
    </div>
    <div id="canvas-wrap" class="canvas-wrap">
      <canvas id="game-canvas"></canvas>
    </div>
    <div class="booster-bar">
      <button class="booster-btn" data-booster="hammer">
        <span class="b-icon">🔨</span>
        <span>Hammer</span>
        <span id="cnt-hammer" class="booster-count">3</span>
      </button>
      <button class="booster-btn" data-booster="swap">
        <span class="b-icon">🔄</span>
        <span>Free Swap</span>
        <span id="cnt-swap" class="booster-count">2</span>
      </button>
      <button class="booster-btn" data-booster="bomb">
        <span class="b-icon">💣</span>
        <span>Color Bomb</span>
        <span id="cnt-bomb" class="booster-count">1</span>
      </button>
    </div>
  </section>

  <!-- SHOP MODAL -->
  <div id="shop-modal" class="modal-backdrop hidden">
    <div class="modal-card">
      <h2 class="modal-title">Candy Shop</h2>
      <div class="pill" style="margin:0 auto 10px;">🪙 <span id="shop-coins">250</span> Coins</div>
      <div class="shop-list">
        <div class="shop-item">
          <div class="shop-item-left"><span style="font-size:24px;">🔨</span><div><div class="shop-item-title">Hammer x2</div><div class="shop-item-sub">Smash any candy or frosting</div></div></div>
          <button class="btn btn-gold" data-buy="hammer" style="padding:8px 14px;font-size:13px;">100 🪙</button>
        </div>
        <div class="shop-item">
          <div class="shop-item-left"><span style="font-size:24px;">🔄</span><div><div class="shop-item-title">Free Swap x2</div><div class="shop-item-sub">Swap any two candies</div></div></div>
          <button class="btn btn-gold" data-buy="swap" style="padding:8px 14px;font-size:13px;">120 🪙</button>
        </div>
        <div class="shop-item">
          <div class="shop-item-left"><span style="font-size:24px;">💣</span><div><div class="shop-item-title">Color Bomb x1</div><div class="shop-item-sub">Turn a candy into Color Bomb</div></div></div>
          <button class="btn btn-gold" data-buy="bomb" style="padding:8px 14px;font-size:13px;">150 🪙</button>
        </div>
        <div class="shop-item">
          <div class="shop-item-left"><span style="font-size:24px;">❤️</span><div><div class="shop-item-title">Full Lives</div><div class="shop-item-sub">Refill all ${MAX_LIVES} lives instantly</div></div></div>
          <button class="btn btn-gold" data-buy="lives" style="padding:8px 14px;font-size:13px;">80 🪙</button>
        </div>
      </div>
      <div class="modal-actions">
        <button id="btn-shop-ad" class="btn btn-secondary">🎬 FREE +50 COINS</button>
        <button id="btn-shop-close" class="btn btn-primary" style="padding:11px 24px;font-size:16px;">DONE</button>
      </div>
    </div>
  </div>

  <!-- RESULT MODAL -->
  <div id="result-modal" class="modal-backdrop hidden">
    <div class="modal-card">
      <h2 id="modal-title" class="modal-title">Sweet Victory!</h2>
      <div id="modal-stars" class="modal-stars">⭐⭐⭐</div>
      <div id="modal-score" class="modal-score">Score: 0</div>
      <div class="modal-actions">
        <button id="btn-modal-primary" class="btn btn-primary" style="padding:13px 28px;font-size:18px;">NEXT LEVEL</button>
        <button id="btn-modal-map" class="btn btn-secondary">LEVEL MAP</button>
      </div>
    </div>
  </div>
`;

// DOM refs
const screens = {
  home: document.getElementById('home-screen'),
  map: document.getElementById('map-screen'),
  game: document.getElementById('game-screen')
};
const canvasWrap = document.getElementById('canvas-wrap');
const canvas = document.getElementById('game-canvas');
const renderer = new CandyRenderer(canvas);

let engine = null;
let currentLevelId = 1;
let lastFrame = performance.now();
let dragStart = null;

function showScreen(name) {
  Object.entries(screens).forEach(([k, el]) => el.classList.toggle('hidden', k !== name));
  if (name === 'home') updateHomeUI();
  if (name === 'map') renderLevelMap();
  if (name === 'game') resizeCanvas();
}

function totalStars() {
  return Object.values(save.stars).reduce((a, b) => a + b, 0);
}

function updateHomeUI() {
  const { lives, nextLifeInMs } = refreshLives(save);
  document.getElementById('home-lives').textContent = String(lives);
  document.getElementById('map-lives').textContent = String(lives);
  document.getElementById('home-life-timer').textContent = nextLifeInMs > 0 ? `(${formatTimeMs(nextLifeInMs)})` : '';
  document.getElementById('home-coins').textContent = String(save.coins);
  document.getElementById('shop-coins').textContent = String(save.coins);
  document.getElementById('home-stars').textContent = String(totalStars());
  document.getElementById('play-level-num').textContent = String(save.unlockedLevel);
  document.getElementById('btn-daily').classList.toggle('hidden', !canClaimDaily(save));
  const icon = save.soundEnabled ? '🔊' : '🔇';
  document.getElementById('btn-home-sound').textContent = icon;
  document.getElementById('btn-game-sound').textContent = icon;
}

function renderLevelMap() {
  updateHomeUI();
  const start = viewedWorldIdx * LEVELS_PER_WORLD + 1;
  const end = Math.min(TOTAL_LEVELS, start + LEVELS_PER_WORLD - 1);
  document.getElementById('world-name').textContent = `World ${viewedWorldIdx + 1}: ${WORLDS[viewedWorldIdx]}`;
  document.getElementById('world-range').textContent = `Levels ${start} – ${end}`;

  const grid = document.getElementById('level-grid');
  grid.innerHTML = '';
  for (let id = start; id <= end; id++) {
    const unlocked = id <= save.unlockedLevel;
    const isCurrent = id === save.unlockedLevel;
    const isBoss = id % 50 === 0;
    const stars = save.stars[id] || 0;
    const btn = document.createElement('button');
    btn.className = `level-node ${isCurrent ? 'current' : ''} ${!unlocked ? 'locked' : ''} ${isBoss ? 'boss' : ''}`;
    btn.innerHTML = unlocked
      ? `<span>${isBoss ? '👑 ' : ''}${id}</span><span class="node-stars">${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}</span>`
      : `<span>${isBoss ? '👑' : '🔒'}</span><span class="node-stars">${id}</span>`;
    if (unlocked) {
      btn.addEventListener('click', () => {
        sound.click();
        startLevel(id);
      });
    }
    grid.appendChild(btn);
  }
}

function updateBoosterUI() {
  for (const key of ['hammer', 'swap', 'bomb']) {
    document.getElementById(`cnt-${key}`).textContent = String(save.boosters[key] || 0);
    const el = document.querySelector(`.booster-btn[data-booster="${key}"]`);
    el?.classList.toggle('active', engine?.activeBooster === key);
  }
}

function startLevel(id) {
  const { lives } = refreshLives(save);
  if (lives <= 0) {
    alert('Out of lives! Refill in Shop or wait for recharge.');
    return;
  }
  currentLevelId = id;
  const level = getLevel(id);
  document.getElementById('hud-level').textContent = String(id);
  document.getElementById('result-modal').classList.add('hidden');

  engine = new Match3Engine(level, {
    onHudUpdate: (hud) => {
      document.getElementById('hud-score').textContent = String(hud.score);
      const movesEl = document.getElementById('hud-moves');
      movesEl.textContent = String(hud.movesLeft);
      movesEl.classList.toggle('low', hud.movesLeft <= 5);

      const maxTarget = hud.starThresholds[2] || hud.targetScore;
      const pct = Math.min(100, Math.round((hud.score / maxTarget) * 100));
      document.getElementById('progress-fill').style.width = `${pct}%`;

      const badges = document.getElementById('obj-badges');
      badges.innerHTML = '';
      if (level.type === 'jelly') {
        const chip = document.createElement('div');
        chip.className = 'obj-chip';
        chip.textContent = `🧊 ${hud.jellyLeft}`;
        badges.appendChild(chip);
      } else if (level.type === 'collect' && hud.collectRemaining) {
        for (const [colorId, left] of Object.entries(hud.collectRemaining)) {
          const c = CANDY_COLORS[Number(colorId)];
          const chip = document.createElement('div');
          chip.className = 'obj-chip';
          chip.innerHTML = `<span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${c.hex};border:1px solid #fff;"></span> ${Math.max(0, left)}`;
          badges.appendChild(chip);
        }
      } else {
        const chip = document.createElement('div');
        chip.className = 'obj-chip';
        chip.textContent = `🎯 ${hud.targetScore}`;
        badges.appendChild(chip);
      }
      updateBoosterUI();
    },
    onConsumeBooster: (name) => {
      if ((save.boosters[name] || 0) <= 0) return false;
      save.boosters[name]--;
      persistSave(save);
      updateBoosterUI();
      return true;
    },
    onWin: ({ score, stars }) => {
      const prev = save.stars[id] || 0;
      if (stars > prev) save.stars[id] = stars;
      if (score > (save.highScores[id] || 0)) save.highScores[id] = score;
      if (id >= save.unlockedLevel && id < TOTAL_LEVELS) {
        save.unlockedLevel = id + 1;
      }
      save.coins += (level.isBoss ? 120 : 40) + stars * 20;
      persistSave(save);
      confetti({ particleCount: 90, spread: 75, origin: { y: 0.6 } });
      showResultModal(true, score, stars);
    },
    onLose: ({ score }) => {
      save.lives = Math.max(0, save.lives - 1);
      if (save.lives < MAX_LIVES && !save.lastLifeTime) save.lastLifeTime = Date.now();
      persistSave(save);
      showResultModal(false, score, 0);
    }
  });

  showScreen('game');
  updateBoosterUI();
}

function showResultModal(won, score, stars) {
  const modal = document.getElementById('result-modal');
  document.getElementById('modal-title').textContent = won ? 'Sweet Victory!' : 'Out of Moves';
  document.getElementById('modal-stars').textContent = won
    ? `${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}`
    : '💔';
  document.getElementById('modal-score').textContent = `Score: ${score}`;
  const btn = document.getElementById('btn-modal-primary');
  btn.textContent = won ? (currentLevelId < TOTAL_LEVELS ? 'NEXT LEVEL' : 'REPLAY') : 'RETRY';
  btn.onclick = () => {
    sound.click();
    modal.classList.add('hidden');
    if (won && currentLevelId < TOTAL_LEVELS) startLevel(currentLevelId + 1);
    else startLevel(currentLevelId);
  };
  modal.classList.remove('hidden');
}

function resizeCanvas() {
  if (!canvasWrap || !engine) return;
  const rect = canvasWrap.getBoundingClientRect();
  if (rect.width > 0 && rect.height > 0) {
    renderer.resize(rect.width, rect.height, engine.rows, engine.cols);
  }
}

window.addEventListener('resize', resizeCanvas);

// Pointer / Touch swipe controls
canvas.addEventListener('pointerdown', (e) => {
  if (!engine) return;
  sound.ensureContext();
  const cell = renderer.screenToCell(e.clientX, e.clientY);
  if (!cell) return;
  dragStart = { row: cell.row, col: cell.col, x: e.clientX, y: e.clientY, swiped: false };
});

canvas.addEventListener('pointermove', (e) => {
  if (!engine || !dragStart || dragStart.swiped) return;
  const dx = e.clientX - dragStart.x;
  const dy = e.clientY - dragStart.y;
  const threshold = Math.max(18, renderer.cellSize * 0.35);
  if (Math.hypot(dx, dy) >= threshold) {
    dragStart.swiped = true;
    let r2 = dragStart.row;
    let c2 = dragStart.col;
    if (Math.abs(dx) > Math.abs(dy)) c2 += dx > 0 ? 1 : -1;
    else r2 += dy > 0 ? 1 : -1;
    engine.handleSwipe(dragStart.row, dragStart.col, r2, c2);
  }
});

canvas.addEventListener('pointerup', () => {
  if (engine && dragStart && !dragStart.swiped) {
    engine.handleCellTap(dragStart.row, dragStart.col);
    updateBoosterUI();
  }
  dragStart = null;
});

canvas.addEventListener('pointercancel', () => { dragStart = null; });

// Navigation buttons
document.getElementById('btn-play').addEventListener('click', () => { sound.click(); startLevel(save.unlockedLevel); });
document.getElementById('btn-levels').addEventListener('click', () => {
  sound.click();
  viewedWorldIdx = getWorldForLevel(save.unlockedLevel).index;
  showScreen('map');
});
document.getElementById('btn-world-prev').addEventListener('click', () => {
  sound.click();
  viewedWorldIdx = Math.max(0, viewedWorldIdx - 1);
  renderLevelMap();
});
document.getElementById('btn-world-next').addEventListener('click', () => {
  sound.click();
  viewedWorldIdx = Math.min(WORLDS.length - 1, viewedWorldIdx + 1);
  renderLevelMap();
});
document.getElementById('btn-map-back').addEventListener('click', () => { sound.click(); showScreen('home'); });
document.getElementById('btn-game-back').addEventListener('click', () => { sound.click(); showScreen('map'); });
document.getElementById('btn-modal-map').addEventListener('click', () => {
  sound.click();
  document.getElementById('result-modal').classList.add('hidden');
  showScreen('map');
});

// Shop wiring
document.getElementById('btn-shop').addEventListener('click', () => {
  sound.click();
  updateHomeUI();
  document.getElementById('shop-modal').classList.remove('hidden');
});
document.getElementById('btn-shop-close').addEventListener('click', () => {
  sound.click();
  document.getElementById('shop-modal').classList.add('hidden');
});
document.getElementById('btn-shop-ad').addEventListener('click', () => {
  sound.booster();
  save.coins += 50;
  persistSave(save);
  updateHomeUI();
});
const SHOP_PRICES = { hammer: { cost: 100, qty: 2 }, swap: { cost: 120, qty: 2 }, bomb: { cost: 150, qty: 1 }, lives: { cost: 80, qty: 0 } };
document.querySelectorAll('[data-buy]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.buy;
    const item = SHOP_PRICES[key];
    if (!item || save.coins < item.cost) { sound.invalid(); return; }
    save.coins -= item.cost;
    if (key === 'lives') save.lives = MAX_LIVES;
    else save.boosters[key] = (save.boosters[key] || 0) + item.qty;
    sound.booster();
    persistSave(save);
    updateHomeUI();
    updateBoosterUI();
  });
});

// Daily reward
document.getElementById('btn-daily').addEventListener('click', () => {
  if (!canClaimDaily(save)) return;
  sound.win();
  save.coins += 100;
  save.boosters.hammer += 1;
  save.lives = MAX_LIVES;
  save.lastDailyClaim = new Date().toISOString();
  persistSave(save);
  confetti({ particleCount: 60, spread: 60, origin: { y: 0.5 } });
  updateHomeUI();
});

function toggleSound() {
  save.soundEnabled = !save.soundEnabled;
  sound.setEnabled(save.soundEnabled);
  persistSave(save);
  updateHomeUI();
}
document.getElementById('btn-home-sound').addEventListener('click', toggleSound);
document.getElementById('btn-game-sound').addEventListener('click', toggleSound);

document.querySelectorAll('.booster-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (!engine) return;
    const key = btn.dataset.booster;
    if ((save.boosters[key] || 0) <= 0) return;
    sound.click();
    engine.setBooster(key);
    updateBoosterUI();
  });
});

function loop(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  if (engine && !screens.game.classList.contains('hidden')) {
    engine.update(dt);
    renderer.render(engine, now / 1000);
  }
  requestAnimationFrame(loop);
}

updateHomeUI();
setInterval(updateHomeUI, 1000);
requestAnimationFrame(loop);

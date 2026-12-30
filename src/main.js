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
let wheelDeg = 0;

const app = document.getElementById('app');
app.innerHTML = `
  <!-- AMBIENT GLOW BACKGROUND -->
  <div class="bg-fx">
    <div class="orb orb-1"></div>
    <div class="orb orb-2"></div>
    <div class="orb orb-3"></div>
  </div>

  <!-- APP OPEN PRELOADER -->
  <div id="preloader" class="preloader">
    <img src="./icon.svg" alt="Sugar Crush Pro" class="preload-icon" />
    <div class="preload-bar"><div id="preload-fill" class="preload-fill"></div></div>
    <div id="preload-text" class="preload-text">Loading Sweet World...</div>
  </div>

  <!-- HOME SCREEN (DEFAULT) -->
  <section id="home-screen" class="screen home-screen">
    <img src="./icon.svg" alt="Sugar Crush Pro Icon" class="home-icon" />
    <div class="logo-badge">
      <h1 class="logo-title">Sugar Crush</h1>
      <p class="logo-sub">PRO SAGA • ${TOTAL_LEVELS} LEVELS</p>
    </div>
    <div class="status-pills">
      <div class="pill">❤️ <span id="home-lives">5</span>/${MAX_LIVES} <small id="home-life-timer"></small></div>
      <div class="pill">🪙 <span id="home-coins">250</span></div>
      <div class="pill">⭐ <span id="home-stars">0</span></div>
    </div>
    <button id="btn-play" class="btn btn-primary">PLAY LEVEL <span id="play-level-num">1</span></button>
    <button id="btn-daily" class="btn btn-gold hidden">🎁 CLAIM DAILY REWARD</button>
    <div style="font-size:11px;color:rgba(255,255,255,0.65);font-weight:700;margin-top:6px;">© 2026–2027 Sohel • All Rights Reserved</div>
  </section>

  <!-- WORLDS / LEVEL MAP SCREEN -->
  <section id="map-screen" class="screen hidden">
    <div class="topbar">
      <div class="topbar-title">🌍 Worlds & Levels</div>
      <div class="pill" style="padding:5px 10px;font-size:12px;">❤️ <span id="map-lives">5</span></div>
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

  <!-- EVENTS SCREEN -->
  <section id="events-screen" class="screen hidden">
    <div class="topbar">
      <div class="topbar-title">Events & Rewards</div>
      <div class="pill" style="padding:5px 10px;font-size:12px;">Coins: <span id="events-coins">250</span></div>
    </div>
    <div class="scroll-body">
      <div class="card-box" style="border-color:rgba(255,224,85,0.65);background:linear-gradient(135deg,rgba(104,28,128,0.88),rgba(50,12,84,0.92));">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <h3 style="margin:0;">New Year 2027 Festival</h3>
          <span style="font-size:10px;font-weight:900;padding:3px 8px;border-radius:999px;background:#ffe055;color:#4a2200;letter-spacing:0.6px;">LIMITED</span>
        </div>
        <p>Celebrate the New Year season with a bonus bundle containing 200 coins and starter power-ups.</p>
        <button id="btn-ny-event" class="btn btn-gold" style="width:100%;">CLAIM FESTIVAL PACK</button>
      </div>
      <div class="card-box" style="border-color:rgba(77,224,255,0.5);background:linear-gradient(135deg,rgba(32,58,122,0.85),rgba(34,12,72,0.92));">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <h3 style="margin:0;color:#8ae8ff;">Weekend Star Rush</h3>
          <span style="font-size:10px;font-weight:900;padding:3px 8px;border-radius:999px;background:#4de0ff;color:#052940;letter-spacing:0.6px;">CHALLENGE</span>
        </div>
        <p>Earn 3 stars across any levels to unlock a 75-coin bonus reward.</p>
        <button id="btn-star-rush" class="btn btn-secondary" style="width:100%;">CHECK STARS & CLAIM</button>
      </div>
      <div class="card-box" style="border-color:rgba(255,92,168,0.55);background:linear-gradient(135deg,rgba(116,24,88,0.85),rgba(42,10,68,0.92));">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <h3 style="margin:0;color:#ffb0d8;">Power Surge Drop</h3>
          <span style="font-size:10px;font-weight:900;padding:3px 8px;border-radius:999px;background:#ff5ca8;color:#fff;letter-spacing:0.6px;">FREE DROP</span>
        </div>
        <p>Claim a complimentary Hammer and Striped Brush combo to clear tough stages.</p>
        <button id="btn-surge-event" class="btn btn-primary" style="width:100%;padding:11px 20px;font-size:15px;">CLAIM POWER SURGE</button>
      </div>
      <div class="card-box wheel-wrap">
        <div style="display:flex;justify-content:space-between;align-items:center;width:100%;margin-bottom:4px;">
          <h3 style="margin:0;">Daily Booster Spin</h3>
          <span style="font-size:10px;font-weight:900;padding:3px 8px;border-radius:999px;background:#2cd66b;color:#063619;letter-spacing:0.6px;">DAILY</span>
        </div>
        <p style="margin:0;width:100%;text-align:left;">One free spin every day. Extra spins cost 50 coins.</p>
        <div class="wheel-pointer">🔻</div>
        <div class="wheel-stage">
          <div id="spin-wheel" class="spin-wheel">
            <span class="wheel-label" style="transform:translate(-50%,-50%) rotate(30deg) translateY(-68px);">🪙 100</span>
            <span class="wheel-label" style="transform:translate(-50%,-50%) rotate(90deg) translateY(-68px);">🔨 x1</span>
            <span class="wheel-label" style="transform:translate(-50%,-50%) rotate(150deg) translateY(-68px);">🔄 x1</span>
            <span class="wheel-label" style="transform:translate(-50%,-50%) rotate(210deg) translateY(-68px);">⚡ x1</span>
            <span class="wheel-label" style="transform:translate(-50%,-50%) rotate(270deg) translateY(-68px);">💥 x1</span>
            <span class="wheel-label" style="transform:translate(-50%,-50%) rotate(330deg) translateY(-68px);">💣 x1</span>
          </div>
          <div class="wheel-center">SPIN</div>
        </div>
        <button id="btn-spin" class="btn btn-primary" style="padding:11px 28px;font-size:16px;">FREE SPIN</button>
        <div id="spin-result" style="font-size:14px;font-weight:900;color:#ffe97d;min-height:20px;"></div>
      </div>
    </div>
  </section>

  <!-- SHOP SCREEN -->
  <section id="shop-screen" class="screen hidden">
    <div class="topbar">
      <div class="topbar-title">🛒 Candy Shop</div>
      <div class="pill" style="padding:5px 10px;font-size:12px;">🪙 <span id="shop-coins">250</span></div>
    </div>
    <div class="scroll-body">
      <div class="card-box">
        <h3>Top 5 Power Boosters</h3>
        <p>Use coins earned from levels & events to stock up on powers.</p>
        <div class="shop-list" style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <div class="shop-item" style="flex-direction:column;text-align:center;padding:12px 10px;">
            <span style="font-size:28px;">🔨</span>
            <div class="shop-item-title" style="justify-content:center;margin-top:4px;">Hammer x2</div>
            <div class="shop-item-sub">Smash any tile</div>
            <div style="font-size:11px;font-weight:800;color:#4de0ff;margin:4px 0 8px;">In Bag: <span id="own-hammer">3</span></div>
            <button class="btn btn-gold" data-buy="hammer" style="width:100%;padding:7px 8px;font-size:13px;">100 🪙</button>
          </div>
          <div class="shop-item" style="flex-direction:column;text-align:center;padding:12px 10px;">
            <span style="font-size:28px;">🔄</span>
            <div class="shop-item-title" style="justify-content:center;margin-top:4px;">Free Swap x2</div>
            <div class="shop-item-sub">Swap any 2 candies</div>
            <div style="font-size:11px;font-weight:800;color:#4de0ff;margin:4px 0 8px;">In Bag: <span id="own-swap">2</span></div>
            <button class="btn btn-gold" data-buy="swap" style="width:100%;padding:7px 8px;font-size:13px;">120 🪙</button>
          </div>
          <div class="shop-item" style="flex-direction:column;text-align:center;padding:12px 10px;">
            <span style="font-size:28px;">⚡</span>
            <div class="shop-item-title" style="justify-content:center;margin-top:4px;">Striped x2</div>
            <div class="shop-item-sub">Row blaster power</div>
            <div style="font-size:11px;font-weight:800;color:#4de0ff;margin:4px 0 8px;">In Bag: <span id="own-striped">2</span></div>
            <button class="btn btn-gold" data-buy="striped" style="width:100%;padding:7px 8px;font-size:13px;">130 🪙</button>
          </div>
          <div class="shop-item" style="flex-direction:column;text-align:center;padding:12px 10px;">
            <span style="font-size:28px;">💥</span>
            <div class="shop-item-title" style="justify-content:center;margin-top:4px;">Wrapped x2</div>
            <div class="shop-item-sub">3×3 explosion bomb</div>
            <div style="font-size:11px;font-weight:800;color:#4de0ff;margin:4px 0 8px;">In Bag: <span id="own-wrapped">2</span></div>
            <button class="btn btn-gold" data-buy="wrapped" style="width:100%;padding:7px 8px;font-size:13px;">140 🪙</button>
          </div>
          <div class="shop-item" style="grid-column:span 2;flex-direction:row;padding:12px;">
            <div class="shop-item-left"><span style="font-size:26px;">💣</span><div><div class="shop-item-title">Color Bomb x1</div><div class="shop-item-sub">Clears all candies of one color • <span style="color:#4de0ff;font-weight:800;">In Bag: <span id="own-bomb">1</span></span></div></div></div>
            <button class="btn btn-gold" data-buy="bomb" style="padding:8px 14px;font-size:13px;">150 🪙</button>
          </div>
          <div id="shop-lives-row" class="shop-item hidden" style="grid-column:span 2;">
            <div class="shop-item-left"><span style="font-size:22px;">❤️</span><div><div class="shop-item-title">Full Lives</div><div class="shop-item-sub">Refill all ${MAX_LIVES} lives instantly</div></div></div>
            <button class="btn btn-gold" data-buy="lives" style="padding:7px 13px;font-size:13px;">80 🪙</button>
          </div>
        </div>
        <button id="btn-shop-ad" class="btn btn-secondary" style="width:100%;margin-top:12px;">🎬 WATCH AD FOR +50 COINS</button>
      </div>
    </div>
  </section>

  <!-- MENU / SETTINGS SCREEN -->
  <section id="menu-screen" class="screen hidden">
    <div class="topbar">
      <div class="topbar-title">⚙️ Menu & Settings</div>
    </div>
    <div class="scroll-body">
      <div class="card-box">
        <h3>Audio & Controls</h3>
        <div class="shop-item">
          <div class="shop-item-left"><span style="font-size:22px;">🔊</span><div><div class="shop-item-title">Sound Effects</div><div class="shop-item-sub">Toggle pops, blasts & fanfare</div></div></div>
          <button id="btn-menu-sound" class="btn btn-secondary" style="padding:7px 16px;font-size:13px;">ON</button>
        </div>
      </div>
      <div class="card-box">
        <h3>Follow Creator</h3>
        <p>Support us & watch latest videos on our official channels!</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <a href="https://www.youtube.com/@msohelkhan001" target="_blank" rel="noopener" class="btn btn-secondary" style="flex:1;text-align:center;text-decoration:none;padding:9px 10px;font-size:12px;">▶ YouTube</a>
          <a href="https://www.instagram.com/msohelkhan001/?hl=en" target="_blank" rel="noopener" class="btn btn-primary" style="flex:1;text-align:center;text-decoration:none;padding:9px 10px;font-size:12px;border-width:2px;box-shadow:none;">📸 Instagram</a>
          <a href="https://www.facebook.com/profile.php?id=61597565542541" target="_blank" rel="noopener" class="btn btn-secondary" style="flex:1;text-align:center;text-decoration:none;padding:9px 10px;font-size:12px;">👍 Facebook</a>
        </div>
      </div>
      <div class="card-box">
        <h3>Visual Guide (Powers & Combos)</h3>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;text-align:center;">
          <div class="shop-item" style="flex-direction:column;gap:4px;"><span style="font-size:22px;">🔴🔴🔴</span><div class="shop-item-sub">Match 3 → Clear</div></div>
          <div class="shop-item" style="flex-direction:column;gap:4px;"><span style="font-size:22px;">⚡</span><div class="shop-item-sub">Match 4 → Striped</div></div>
          <div class="shop-item" style="flex-direction:column;gap:4px;"><span style="font-size:22px;">💥</span><div class="shop-item-sub">L / T → Wrapped 3×3</div></div>
          <div class="shop-item" style="flex-direction:column;gap:4px;"><span style="font-size:22px;">💣</span><div class="shop-item-sub">Match 5 → Color Bomb</div></div>
          <div class="shop-item" style="flex-direction:column;gap:4px;"><span style="font-size:22px;">🔨</span><div class="shop-item-sub">Hammer → Smash 1</div></div>
          <div class="shop-item" style="flex-direction:column;gap:4px;"><span style="font-size:22px;">🔄</span><div class="shop-item-sub">Free Swap → Any 2</div></div>
        </div>
      </div>
      <div class="card-box">
        <h3>App Info & Legal</h3>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px;">
          <button class="btn btn-secondary" data-info="about" style="padding:10px 8px;font-size:12px;">ℹ️ About</button>
          <button class="btn btn-secondary" data-info="contact" style="padding:10px 8px;font-size:12px;">📧 Contact</button>
          <button class="btn btn-secondary" data-info="privacy" style="padding:10px 8px;font-size:12px;">🔒 Privacy Policy</button>
          <button class="btn btn-secondary" data-info="terms" style="padding:10px 8px;font-size:12px;">📜 Terms</button>
        </div>
        <button id="btn-check-update" class="btn btn-gold" style="width:100%;margin-top:10px;padding:10px;font-size:13px;">🔄 CHECK FOR UPDATES (v1.0.0)</button>
        <div id="update-status" style="font-size:12px;color:#ffe97d;margin-top:8px;text-align:center;"></div>
        <div style="font-size:11px;color:rgba(255,255,255,0.6);text-align:center;margin-top:12px;">© 2026–2027 Sohel (Bathuwa Khas, Raebareli, UP) • All Rights Reserved</div>
      </div>
    </div>
  </section>

  <!-- GAME SCREEN -->
  <section id="game-screen" class="screen hidden">
    <div class="game-hud">
      <button id="btn-game-pause" class="btn btn-icon" title="Pause">⏸️</button>
      <div class="hud-box"><div class="hud-label">Level</div><div id="hud-level" class="hud-value">1</div></div>
      <div class="hud-box"><div class="hud-label">Moves</div><div id="hud-moves" class="hud-value">20</div></div>
      <div class="hud-box"><div class="hud-label">Score</div><div id="hud-score" class="hud-value">0</div></div>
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
      <button class="booster-btn" data-booster="hammer"><span class="b-icon">🔨</span><span>Hammer</span><span id="cnt-hammer" class="booster-count">3</span></button>
      <button class="booster-btn" data-booster="swap"><span class="b-icon">🔄</span><span>Swap</span><span id="cnt-swap" class="booster-count">2</span></button>
      <button class="booster-btn" data-booster="striped"><span class="b-icon">⚡</span><span>Stripe</span><span id="cnt-striped" class="booster-count">2</span></button>
      <button class="booster-btn" data-booster="wrapped"><span class="b-icon">💥</span><span>Wrap</span><span id="cnt-wrapped" class="booster-count">2</span></button>
      <button class="booster-btn" data-booster="bomb"><span class="b-icon">💣</span><span>Bomb</span><span id="cnt-bomb" class="booster-count">1</span></button>
    </div>
  </section>

  <!-- BOTTOM NAV (Shown on Home/Worlds/Events/Shop/Menu) -->
  <nav id="bottom-nav" class="bottom-nav">
    <button class="nav-item active" data-tab="home"><span class="n-icon">🏠</span><span>Home</span></button>
    <button class="nav-item" data-tab="map"><span class="n-icon">🌍</span><span>Worlds</span></button>
    <button class="nav-item" data-tab="events"><span class="n-icon">🎉</span><span>Events</span></button>
    <button class="nav-item" data-tab="shop"><span class="n-icon">🛒</span><span>Shop</span></button>
    <button class="nav-item" data-tab="menu"><span class="n-icon">⚙️</span><span>Menu</span></button>
  </nav>

  <!-- SOCIAL AD PROMO MODAL -->
  <div id="ad-modal" class="modal-backdrop hidden">
    <div class="modal-card">
      <h2 id="ad-platform" class="modal-title" style="font-size:22px;">▶ YouTube Spotlight</h2>
      <p id="ad-desc" style="font-size:13px;color:#e6cfff;margin:0 0 14px;">Check out our latest video to support the game & earn +50 Coins!</p>
      <a id="ad-link" href="https://www.youtube.com/@msohelkhan001" target="_blank" rel="noopener" class="btn btn-secondary" style="display:inline-block;text-decoration:none;margin-bottom:14px;">OPEN CHANNEL / VIDEO</a>
      <div class="modal-actions">
        <button id="btn-ad-claim" class="btn btn-gold" disabled>WAIT 5s...</button>
        <button id="btn-ad-close" class="btn btn-icon" style="width:auto;padding:8px 16px;font-size:13px;margin:0 auto;">Close</button>
      </div>
    </div>
  </div>

  <!-- PAUSE MODAL (Resume / Restart / Home) -->
  <div id="pause-modal" class="modal-backdrop hidden">
    <div class="modal-card">
      <h2 class="modal-title">Game Paused</h2>
      <div class="modal-actions" style="margin-top:14px;">
        <button id="btn-pause-resume" class="btn btn-primary" style="padding:12px 24px;font-size:17px;">▶ RESUME</button>
        <button id="btn-pause-restart" class="btn btn-gold">🔄 RESTART LEVEL</button>
        <button id="btn-pause-home" class="btn btn-secondary">🏠 HOME</button>
      </div>
    </div>
  </div>

  <!-- INFO MODAL (About / Contact / Privacy / Terms) -->
  <div id="info-modal" class="modal-backdrop hidden">
    <div class="modal-card" style="text-align:left;max-height:80vh;overflow-y:auto;">
      <h2 id="info-title" class="modal-title" style="font-size:22px;text-align:center;">About</h2>
      <div id="info-body" style="font-size:13px;line-height:1.55;color:#f0e0ff;margin:10px 0 18px;"></div>
      <div class="modal-actions">
        <button id="btn-info-close" class="btn btn-primary" style="padding:10px 20px;font-size:15px;">CLOSE</button>
      </div>
    </div>
  </div>

  <!-- ANIMATED TOAST POPUP -->
  <div id="toast-popup" class="toast-popup"></div>

  <!-- RESULT MODAL -->
  <div id="result-modal" class="modal-backdrop hidden">
    <div class="modal-card">
      <h2 id="modal-title" class="modal-title">Sweet Victory!</h2>
      <div id="modal-stars" class="modal-stars">⭐⭐⭐</div>
      <div id="modal-score" class="modal-score">Score: 0</div>
      <div class="modal-actions">
        <button id="btn-modal-primary" class="btn btn-primary" style="padding:13px 28px;font-size:18px;">NEXT LEVEL</button>
        <button id="btn-modal-map" class="btn btn-secondary">WORLDS</button>
      </div>
    </div>
  </div>
`;

const screens = {
  home: document.getElementById('home-screen'),
  map: document.getElementById('map-screen'),
  events: document.getElementById('events-screen'),
  shop: document.getElementById('shop-screen'),
  menu: document.getElementById('menu-screen'),
  game: document.getElementById('game-screen')
};
const bottomNav = document.getElementById('bottom-nav');
const canvasWrap = document.getElementById('canvas-wrap');
const canvas = document.getElementById('game-canvas');
const renderer = new CandyRenderer(canvas);

let engine = null;
let currentLevelId = 1;
let lastFrame = performance.now();
let dragStart = null;

// App open preloader animation
(function runPreloader() {
  const fill = document.getElementById('preload-fill');
  const txt = document.getElementById('preload-text');
  let p = 0;
  const iv = setInterval(() => {
    p += Math.random() * 28 + 16;
    if (p >= 100) {
      p = 100;
      fill.style.width = '100%';
      txt.textContent = 'Ready!';
      clearInterval(iv);
      setTimeout(() => {
        document.getElementById('preloader').classList.add('fade-out');
      }, 220);
    } else {
      fill.style.width = `${Math.round(p)}%`;
      txt.textContent = p > 60 ? 'Polishing Gems...' : 'Loading Sweet World...';
    }
  }, 160);
})();

function showScreen(name) {
  Object.entries(screens).forEach(([k, el]) => el.classList.toggle('hidden', k !== name));
  bottomNav.classList.toggle('hidden', name === 'game');
  document.querySelectorAll('.nav-item').forEach((n) => n.classList.toggle('active', n.dataset.tab === name));
  updateHomeUI();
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
  document.getElementById('events-coins').textContent = String(save.coins);
  document.getElementById('shop-coins').textContent = String(save.coins);
  document.getElementById('home-stars').textContent = String(totalStars());
  document.getElementById('play-level-num').textContent = String(save.unlockedLevel);
  document.getElementById('btn-daily').classList.toggle('hidden', !canClaimDaily(save));

  const nyBtn = document.getElementById('btn-ny-event');
  if (save.nyEventClaimed) {
    nyBtn.textContent = 'CLAIMED';
    nyBtn.disabled = true;
    nyBtn.style.opacity = '0.55';
  }
  const starBtn = document.getElementById('btn-star-rush');
  if (save.starRushClaimed && starBtn) {
    starBtn.textContent = 'CLAIMED';
    starBtn.disabled = true;
    starBtn.style.opacity = '0.55';
  }
  const surgeBtn = document.getElementById('btn-surge-event');
  if (save.surgeClaimed && surgeBtn) {
    surgeBtn.textContent = 'CLAIMED';
    surgeBtn.disabled = true;
    surgeBtn.style.opacity = '0.55';
  }
  const livesRow = document.getElementById('shop-lives-row');
  if (livesRow) livesRow.classList.toggle('hidden', lives > 0);

  const icon = save.soundEnabled ? '🔊' : '🔇';
  document.getElementById('btn-game-sound').textContent = icon;
  document.getElementById('btn-menu-sound').textContent = save.soundEnabled ? 'ON' : 'OFF';

  const spinBtn = document.getElementById('btn-spin');
  if (spinBtn) {
    const today = new Date().toDateString();
    spinBtn.textContent = save.lastSpinDate === today ? 'SPIN AGAIN (50 🪙)' : 'FREE SPIN';
  }
}

function renderLevelMap() {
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
    if (unlocked) btn.addEventListener('click', () => { sound.click(); startLevel(id); });
    grid.appendChild(btn);
  }
}

function updateBoosterUI() {
  for (const key of ['hammer', 'swap', 'striped', 'wrapped', 'bomb']) {
    const val = String(save.boosters[key] || 0);
    const cnt = document.getElementById(`cnt-${key}`);
    if (cnt) cnt.textContent = val;
    const own = document.getElementById(`own-${key}`);
    if (own) own.textContent = val;
    const el = document.querySelector(`.booster-btn[data-booster="${key}"]`);
    el?.classList.toggle('active', engine?.activeBooster === key);
  }
}

function startLevel(id) {
  const { lives } = refreshLives(save);
  if (lives <= 0) { alert('Out of lives! Refill in Shop or wait for recharge.'); return; }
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
      const pct = Math.min(100, Math.round((hud.score / (hud.starThresholds[2] || hud.targetScore)) * 100));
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
          chip.innerHTML = `<span style="display:inline-block;width:11px;height:11px;border-radius:50%;background:${c.hex};border:1px solid #fff;"></span> ${Math.max(0, left)}`;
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
      if (stars > (save.stars[id] || 0)) save.stars[id] = stars;
      if (score > (save.highScores[id] || 0)) save.highScores[id] = score;
      if (id >= save.unlockedLevel && id < TOTAL_LEVELS) save.unlockedLevel = id + 1;
      save.coins += (level.isBoss ? 120 : 40) + stars * 20;
      persistSave(save);
      confetti({ particleCount: 95, spread: 75, origin: { y: 0.6 } });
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
  document.getElementById('modal-stars').textContent = won ? `${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}` : '💔';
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
  if (rect.width > 0 && rect.height > 0) renderer.resize(rect.width, rect.height, engine.rows, engine.cols);
}
window.addEventListener('resize', resizeCanvas);

// Canvas swipe & tap
canvas.addEventListener('pointerdown', (e) => {
  if (!engine) return;
  sound.ensureContext();
  const cell = renderer.screenToCell(e.clientX, e.clientY);
  if (cell) dragStart = { row: cell.row, col: cell.col, x: e.clientX, y: e.clientY, swiped: false };
});
canvas.addEventListener('pointermove', (e) => {
  if (!engine || !dragStart || dragStart.swiped) return;
  const dx = e.clientX - dragStart.x;
  const dy = e.clientY - dragStart.y;
  if (Math.hypot(dx, dy) >= Math.max(18, renderer.cellSize * 0.35)) {
    dragStart.swiped = true;
    let r2 = dragStart.row; let c2 = dragStart.col;
    if (Math.abs(dx) > Math.abs(dy)) c2 += dx > 0 ? 1 : -1;
    else r2 += dy > 0 ? 1 : -1;
    engine.handleSwipe(dragStart.row, dragStart.col, r2, c2);
  }
});
canvas.addEventListener('pointerup', () => {
  if (engine && dragStart && !dragStart.swiped) { engine.handleCellTap(dragStart.row, dragStart.col); updateBoosterUI(); }
  dragStart = null;
});
canvas.addEventListener('pointercancel', () => { dragStart = null; });

// Navigation & buttons
document.querySelectorAll('.nav-item').forEach((n) => {
  n.addEventListener('click', () => { sound.click(); showScreen(n.dataset.tab); });
});
document.getElementById('btn-play').addEventListener('click', () => { sound.click(); startLevel(save.unlockedLevel); });
document.getElementById('btn-world-prev').addEventListener('click', () => { sound.click(); viewedWorldIdx = Math.max(0, viewedWorldIdx - 1); renderLevelMap(); });
document.getElementById('btn-world-next').addEventListener('click', () => { sound.click(); viewedWorldIdx = Math.min(WORLDS.length - 1, viewedWorldIdx + 1); renderLevelMap(); });
document.getElementById('btn-game-pause').addEventListener('click', () => {
  sound.click();
  document.getElementById('pause-modal').classList.remove('hidden');
});
document.getElementById('btn-pause-resume').addEventListener('click', () => {
  sound.click();
  document.getElementById('pause-modal').classList.add('hidden');
});
document.getElementById('btn-pause-restart').addEventListener('click', () => {
  sound.click();
  document.getElementById('pause-modal').classList.add('hidden');
  startLevel(currentLevelId);
});
document.getElementById('btn-pause-home').addEventListener('click', () => {
  sound.click();
  document.getElementById('pause-modal').classList.add('hidden');
  showScreen('home');
});
document.getElementById('btn-modal-map').addEventListener('click', () => { sound.click(); document.getElementById('result-modal').classList.add('hidden'); showScreen('map'); });

// Daily reward
document.getElementById('btn-daily').addEventListener('click', () => {
  if (!canClaimDaily(save)) return;
  sound.win();
  save.coins += 100; save.boosters.hammer += 1; save.lives = MAX_LIVES;
  save.lastDailyClaim = new Date().toISOString();
  persistSave(save); confetti({ particleCount: 60, spread: 60, origin: { y: 0.5 } }); updateHomeUI();
});

// New Year 2027 Event
document.getElementById('btn-ny-event').addEventListener('click', () => {
  if (save.nyEventClaimed) return;
  save.nyEventClaimed = true; save.coins += 200;
  save.boosters.striped += 1; save.boosters.wrapped += 1; save.boosters.bomb += 1;
  persistSave(save); sound.win(); confetti({ particleCount: 100, spread: 80 });
  showToast('🎉 Festival Pack Claimed! (+200 🪙)');
  updateHomeUI(); updateBoosterUI();
});

// Weekend Star Rush Event
document.getElementById('btn-star-rush').addEventListener('click', () => {
  if (save.starRushClaimed) { showToast('Already claimed Star Rush!', true); sound.invalid(); return; }
  if (totalStars() < 3) { showToast('Earn at least 3 ⭐ to claim!', true); sound.invalid(); return; }
  save.starRushClaimed = true; save.coins += 75;
  persistSave(save); sound.win(); confetti({ particleCount: 70, spread: 65 });
  showToast('🏆 Star Rush Bonus! (+75 🪙)');
  updateHomeUI();
});

// Power Surge Event
document.getElementById('btn-surge-event').addEventListener('click', () => {
  if (save.surgeClaimed) { showToast('Already claimed Power Surge!', true); sound.invalid(); return; }
  save.surgeClaimed = true;
  save.boosters.hammer = (save.boosters.hammer || 0) + 1;
  save.boosters.striped = (save.boosters.striped || 0) + 1;
  persistSave(save); sound.booster(); confetti({ particleCount: 70, spread: 65 });
  showToast('⚡ Power Surge! (+1 Hammer, +1 Striped)');
  updateHomeUI(); updateBoosterUI();
});

// Daily Spin Wheel
const SPIN_PRIZES = [
  { label: '+100 Coins 🪙', apply: () => { save.coins += 100; } },
  { label: '+1 Hammer 🔨', apply: () => { save.boosters.hammer += 1; } },
  { label: '+1 Free Swap 🔄', apply: () => { save.boosters.swap += 1; } },
  { label: '+1 Striped ⚡', apply: () => { save.boosters.striped += 1; } },
  { label: '+1 Wrapped 💥', apply: () => { save.boosters.wrapped += 1; } },
  { label: '+1 Color Bomb 💣', apply: () => { save.boosters.bomb += 1; } }
];
let spinning = false;
document.getElementById('btn-spin').addEventListener('click', () => {
  if (spinning) return;
  const today = new Date().toDateString();
  const isFree = save.lastSpinDate !== today;
  const SPIN_COST = 50;
  if (!isFree) {
    if (save.coins < SPIN_COST) {
      document.getElementById('spin-result').textContent = `Need ${SPIN_COST} coins to spin again!`;
      sound.invalid(); return;
    }
    save.coins -= SPIN_COST;
    persistSave(save);
    updateHomeUI();
  } else {
    save.lastSpinDate = today;
  }
  spinning = true;
  const idx = Math.floor(Math.random() * SPIN_PRIZES.length);
  const targetOffset = (360 - (idx * 60 + 30)) % 360;
  wheelDeg = wheelDeg - (wheelDeg % 360) + 1440 + targetOffset;
  document.getElementById('spin-wheel').style.transform = `rotate(${wheelDeg}deg)`;
  document.getElementById('spin-result').textContent = isFree ? 'Spinning...' : 'Spinning... (-50 🪙)';
  sound.click();
  setTimeout(() => {
    SPIN_PRIZES[idx].apply();
    persistSave(save);
    sound.win();
    confetti({ particleCount: 70, spread: 70 });
    document.getElementById('spin-result').textContent = `Won ${SPIN_PRIZES[idx].label}! Added to inventory.`;
    spinning = false;
    updateHomeUI();
    updateBoosterUI();
  }, 3250);
});

// Shop — Random Creator Profile Ad Modal (+50 Coins)
const SOCIAL_PROMOS = [
  { name: '▶ YouTube Spotlight', desc: 'Watch our latest videos on @msohelkhan001 & earn +50 Coins!', url: 'https://www.youtube.com/@msohelkhan001' },
  { name: '📸 Instagram Reels', desc: 'Check out latest reels on @msohelkhan001 & earn +50 Coins!', url: 'https://www.instagram.com/msohelkhan001/?hl=en' },
  { name: '👍 Facebook Page', desc: 'Follow our official Facebook page & earn +50 Coins!', url: 'https://www.facebook.com/profile.php?id=61597565542541' }
];
let adTimer = null;
let adOpened = false;
document.getElementById('btn-shop-ad').addEventListener('click', () => {
  const pick = SOCIAL_PROMOS[Math.floor(Math.random() * SOCIAL_PROMOS.length)];
  adOpened = false;
  document.getElementById('ad-platform').textContent = pick.name;
  document.getElementById('ad-desc').textContent = pick.desc;
  document.getElementById('ad-link').href = pick.url;
  const claimBtn = document.getElementById('btn-ad-claim');
  claimBtn.disabled = true;
  claimBtn.textContent = 'OPEN CHANNEL FIRST';
  clearInterval(adTimer);
  document.getElementById('ad-modal').classList.remove('hidden');
});
document.getElementById('ad-link').addEventListener('click', () => {
  if (adOpened) return;
  adOpened = true;
  const claimBtn = document.getElementById('btn-ad-claim');
  let left = 5;
  claimBtn.disabled = true;
  claimBtn.textContent = `WAIT ${left}s...`;
  clearInterval(adTimer);
  adTimer = setInterval(() => {
    left--;
    if (left <= 0) {
      clearInterval(adTimer);
      claimBtn.disabled = false;
      claimBtn.textContent = 'CLAIM +50 🪙';
    } else {
      claimBtn.textContent = `WAIT ${left}s...`;
    }
  }, 1000);
});
document.getElementById('btn-ad-claim').addEventListener('click', () => {
  const claimBtn = document.getElementById('btn-ad-claim');
  if (claimBtn.disabled) return;
  save.coins += 50; persistSave(save); sound.booster();
  confetti({ particleCount: 55, spread: 60 });
  document.getElementById('ad-modal').classList.add('hidden');
  updateHomeUI();
});
document.getElementById('btn-ad-close').addEventListener('click', () => {
  clearInterval(adTimer);
  document.getElementById('ad-modal').classList.add('hidden');
});
const SHOP_PRICES = {
  hammer: { cost: 100, qty: 2 }, swap: { cost: 120, qty: 2 },
  striped: { cost: 130, qty: 2 }, wrapped: { cost: 140, qty: 2 },
  bomb: { cost: 150, qty: 1 }, moves: { cost: 110, qty: 1 },
  lives: { cost: 80, qty: 0 }
};
let toastTimer = null;
function showToast(msg, isError = false) {
  const el = document.getElementById('toast-popup');
  if (!el) return;
  el.textContent = msg;
  el.classList.toggle('error', isError);
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2100);
}

document.querySelectorAll('[data-buy]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.buy; const item = SHOP_PRICES[key];
    if (!item || save.coins < item.cost) {
      sound.invalid();
      showToast('Not enough coins!', true);
      return;
    }
    save.coins -= item.cost;
    if (key === 'lives') {
      save.lives = MAX_LIVES;
      showToast(`❤️ Lives Refilled! (-${item.cost} 🪙)`);
    } else {
      save.boosters[key] = (save.boosters[key] || 0) + item.qty;
      showToast(`✅ Purchased ${key.toUpperCase()} x${item.qty}! (-${item.cost} 🪙)`);
    }
    sound.booster(); persistSave(save); updateHomeUI(); updateBoosterUI();
  });
});

// Sound & Reset
function toggleSound() {
  save.soundEnabled = !save.soundEnabled;
  sound.setEnabled(save.soundEnabled);
  persistSave(save); updateHomeUI();
}
document.getElementById('btn-game-sound').addEventListener('click', toggleSound);
document.getElementById('btn-menu-sound').addEventListener('click', toggleSound);

// Legal & App Info pages (About / Contact / Privacy / Terms)
const INFO_PAGES = {
  about: {
    title: 'ℹ️ About Sugar Crush Pro',
    body: `<p><strong>Sugar Crush Pro (v1.0.0)</strong> is a proudly made-in-India, 100% original Match-3 puzzle game created by <strong>Sohel</strong>.</p>
    <p><strong>Creator Profile:</strong><br>
    • <strong>Name:</strong> Sohel<br>
    • <strong>Village / Area:</strong> Bathuwa Khas<br>
    • <strong>District:</strong> Raebareli<br>
    • <strong>State:</strong> Uttar Pradesh<br>
    • <strong>PIN Code:</strong> 229001<br>
    • <strong>Country:</strong> India 🇮🇳</p>
    <p><strong>About the Game:</strong><br>
    Designed for smooth, joyful play on Android, iOS, and Web, Sugar Crush Pro features <strong>1,200 progressive levels across 24 unique Worlds</strong>, Top 5 Power Boosters with first-attempt guides, a Daily Booster Spin Wheel, seasonal Festival Events, Coin Shop, eco-friendly soothing background music, and permanent offline progress saving.</p>
    <p>Every star, coin, booster, and level you unlock stays safely stored on your device until you uninstall the app.</p>`
  },
  contact: {
    title: '📧 Contact & Support',
    body: `<p>We love hearing from players! For support, business inquiries, feedback, or bug reports, contact us directly:</p>
    <p>• <strong>Creator:</strong> Sohel<br>
    • <strong>Mobile / WhatsApp:</strong> <a href="tel:9026053036" style="color:#ffe97d;">+91 9026053036</a><br>
    • <strong>Email:</strong> <a href="mailto:sk9026053036@gmail.com" style="color:#ffe97d;">sk9026053036@gmail.com</a><br>
    • <strong>Address:</strong> Bathuwa Khas, District Raebareli, Uttar Pradesh – 229001, India</p>
    <p>• <strong>YouTube:</strong> @msohelkhan001<br>• <strong>Instagram:</strong> @msohelkhan001<br>• <strong>Facebook:</strong> Official Sugar Crush Pro Page</p>`
  },
  privacy: {
    title: '🔒 Privacy Policy',
    body: `<p>We respect your privacy. <strong>Sugar Crush Pro</strong> stores your game progress (unlocked levels, stars, coins, and boosters) locally on your device using browser/app storage.</p><p>We do not sell, share, or collect personal contact information inside the app.</p>`
  },
  terms: {
    title: '📜 Terms of Service',
    body: `<p>By playing Sugar Crush Pro, you agree to use the game fairly for personal entertainment. Virtual coins, lives, and boosters have no real-world monetary value.</p><p>All branding, icons, music, and code are original works.</p>`
  }
};
document.querySelectorAll('[data-info]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const page = INFO_PAGES[btn.dataset.info];
    if (!page) return;
    sound.click();
    document.getElementById('info-title').textContent = page.title;
    document.getElementById('info-body').innerHTML = page.body;
    document.getElementById('info-modal').classList.remove('hidden');
  });
});
document.getElementById('btn-info-close').addEventListener('click', () => {
  sound.click();
  document.getElementById('info-modal').classList.add('hidden');
});

// GitHub Release Update Checker (shows current vs latest release version)
const CURRENT_VERSION = 'v1.0.0';
document.getElementById('btn-check-update').addEventListener('click', async () => {
  const statusEl = document.getElementById('update-status');
  statusEl.textContent = 'Checking GitHub releases...';
  sound.click();
  try {
    const res = await fetch('https://api.github.com/repos/OrbitSyncAI/sugar-crush-pro/releases/latest');
    if (!res.ok) {
      statusEl.textContent = `Current: ${CURRENT_VERSION} • You are up to date! (No newer release published yet)`;
      return;
    }
    const data = await res.json();
    const latest = data.tag_name || CURRENT_VERSION;
    if (latest !== CURRENT_VERSION) {
      statusEl.innerHTML = `🎉 New Version <strong>${latest}</strong> available! (Installed: ${CURRENT_VERSION})<br><a href="${data.html_url}" target="_blank" rel="noopener" style="color:#4de0ff;">Download Update</a>`;
      showToast(`New update ${latest} available!`);
    } else {
      statusEl.textContent = `✅ Up to date! Current Version: ${CURRENT_VERSION}`;
      showToast('You have the latest version!');
    }
  } catch {
    statusEl.textContent = `Current: ${CURRENT_VERSION} • Connect to internet to check updates.`;
  }
});

// In-game Top 5 Boosters with first-attempt guide
const POWER_GUIDES = {
  hammer: 'Hammer: Tap any candy or frosting to smash it!',
  swap: 'Free Swap: Swap any two adjacent candies freely!',
  striped: 'Striped Brush: Tap a candy to turn it into a row blaster!',
  wrapped: 'Wrapped Bomb: Tap a candy to turn it into a 3×3 bomb!',
  bomb: 'Color Bomb: Tap a candy to turn it into a Color Bomb!'
};
save.seenGuides = save.seenGuides || {};
document.querySelectorAll('.booster-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (!engine || engine.busy || engine.ended) return;
    const key = btn.dataset.booster;
    if ((save.boosters[key] || 0) <= 0) { sound.invalid(); return; }
    if (!save.seenGuides[key] && POWER_GUIDES[key]) {
      save.seenGuides[key] = true;
      persistSave(save);
      engine.spawnPopup(Math.floor(engine.rows / 2), Math.floor(engine.cols / 2), POWER_GUIDES[key], '#ffe97d', 15);
    }
    sound.click(); engine.setBooster(key); updateBoosterUI();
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

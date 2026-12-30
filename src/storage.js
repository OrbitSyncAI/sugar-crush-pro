// Persistent local storage for Sugar Crush Pro
const STORAGE_KEY = 'sugar_crush_pro_save_v1';
const MAX_LIVES = 5;
const LIFE_RECHARGE_MS = 20 * 60 * 1000; // 20 minutes per life

const defaultSave = () => ({
  unlockedLevel: 1,
  stars: {},      // { [levelId]: 1|2|3 }
  highScores: {}, // { [levelId]: number }
  coins: 250,
  lives: MAX_LIVES,
  lastLifeTime: Date.now(),
  boosters: {
    hammer: 3,
    swap: 2,
    striped: 2,
    wrapped: 2,
    bomb: 1,
    moves: 2
  },
  soundEnabled: true,
  hapticsEnabled: true,
  lastDailyClaim: null,
  lastSpinDate: null,
  nyEventClaimed: false
});

export function loadSave() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultSave();
    const parsed = JSON.parse(raw);
    const base = defaultSave();
    return {
      ...base,
      ...parsed,
      boosters: { ...base.boosters, ...(parsed.boosters || {}) },
      stars: parsed.stars || {},
      highScores: parsed.highScores || {}
    };
  } catch {
    return defaultSave();
  }
}

export function persistSave(save) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
  } catch {
    // ignore quota errors
  }
}

export function refreshLives(save) {
  if (save.lives >= MAX_LIVES) {
    save.lives = MAX_LIVES;
    save.lastLifeTime = Date.now();
    return { lives: save.lives, nextLifeInMs: 0 };
  }
  const now = Date.now();
  const elapsed = Math.max(0, now - (save.lastLifeTime || now));
  const gained = Math.floor(elapsed / LIFE_RECHARGE_MS);
  if (gained > 0) {
    save.lives = Math.min(MAX_LIVES, save.lives + gained);
    save.lastLifeTime = save.lives >= MAX_LIVES ? now : save.lastLifeTime + gained * LIFE_RECHARGE_MS;
    persistSave(save);
  }
  const nextLifeInMs = save.lives >= MAX_LIVES
    ? 0
    : Math.max(0, LIFE_RECHARGE_MS - (Date.now() - save.lastLifeTime));
  return { lives: save.lives, nextLifeInMs };
}

export function formatTimeMs(ms) {
  const totalSec = Math.ceil(ms / 1000);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function canClaimDaily(save) {
  if (!save.lastDailyClaim) return true;
  const last = new Date(save.lastDailyClaim);
  const now = new Date();
  return last.toDateString() !== now.toDateString();
}

export { MAX_LIVES };

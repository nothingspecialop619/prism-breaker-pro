const KEY = 'prism_breaker_save_v1';

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

const DEFAULT_SAVE = {
  gems: 120,
  highestLevel: 1,
  starsByLevel: {},
  bestScore: 0,
  endlessBest: 0,
  bricksBroken: 0,
  bossesBeaten: 0,
  selectedPaddle: 'prism_mk1',
  unlockedPaddles: ['prism_mk1'],
  selectedTrail: 'ice_spark',
  unlockedTrails: ['ice_spark'],
  upgrades: { laser: 1, shield: 1, magnet: 1, gems: 1 },
  dailyDate: todayStr(),
  dailyBricks: 0,
  dailyLevels: 0,
  dailyBosses: 0,
  claimedMissions: [],
};

export function loadSave() {
  try {
    const raw = { ...DEFAULT_SAVE, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
    if (raw.dailyDate !== todayStr()) {
      raw.dailyDate = todayStr();
      raw.dailyBricks = 0;
      raw.dailyLevels = 0;
      raw.dailyBosses = 0;
      raw.claimedMissions = [];
    }
    return raw;
  } catch {
    return DEFAULT_SAVE;
  }
}

export function writeSave(next) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  return next;
}

export function upgradeCost(base, level) {
  return Math.round(base * Math.pow(1.62, level - 1));
}

export function totalStars(save) {
  return Object.values(save.starsByLevel || {}).reduce((acc, v) => acc + (v || 0), 0);
}

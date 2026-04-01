/**
 * ProgressManager — manages game progress via LocalStorage.
 * Singleton: import the default export to use the shared instance.
 */

const STORAGE_KEY = 'numberblocks_progress';

/** Total‑star thresholds for unlocking numbers 6‑10.  Number N unlocks at (N-5)*5 stars. */
const UNLOCK_THRESHOLDS = {
  6: 5,
  7: 10,
  8: 15,
  9: 20,
  10: 25,
};

const BADGE_DEFS = [
  { id: 'first_perfect', check: (d) => d.modes && Object.values(d.modes).some((mode) => Object.values(mode).some((lv) => lv.bestStars >= 3)) },
  { id: 'addition_master', check: (d) => sumCompleted(d, 'addition') >= 20 },
  { id: 'subtraction_master', check: (d) => sumCompleted(d, 'subtraction') >= 20 },
  { id: 'multiplication_master', check: (d) => sumCompleted(d, 'multiplication') >= 20 },
  { id: 'streak_5', check: (d) => d.bestStreak >= 5 },
  { id: 'streak_10', check: (d) => d.bestStreak >= 10 },
  { id: 'streak_25', check: (d) => d.bestStreak >= 25 },
  { id: 'all_numbers', check: (d) => d.unlockedNumbers.length >= 10 },
  { id: 'century', check: (d) => d.totalProblemsCompleted >= 100 },
];

function sumCompleted(data, mode) {
  const modeData = data.modes[mode];
  if (!modeData) return 0;
  return Object.values(modeData).reduce((sum, lv) => sum + lv.completed, 0);
}

function totalStarsEarned(data) {
  let total = 0;
  for (const mode of Object.values(data.modes)) {
    for (const lv of Object.values(mode)) {
      total += lv.totalStars;
    }
  }
  return total;
}

function createDefaults() {
  return {
    unlockedNumbers: [1, 2, 3, 4, 5],
    modes: {},
    badges: [],
    settings: {
      musicOn: true,
      soundOn: true,
      timerOn: false,
    },
    totalProblemsCompleted: 0,
    currentStreak: 0,
    bestStreak: 0,
  };
}

class ProgressManager {
  constructor() {
    this.data = null;
  }

  // ── persistence ──────────────────────────────────────────────

  /** Load progress from LocalStorage. Returns the parsed data object. */
  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        this.data = JSON.parse(raw);
      } else {
        this.data = createDefaults();
      }
    } catch {
      this.data = createDefaults();
    }
    return this.data;
  }

  /** Persist current state to LocalStorage. */
  save() {
    if (!this.data) this.data = createDefaults();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
  }

  // ── queries ──────────────────────────────────────────────────

  /**
   * Return progress for a specific mode + difficulty level.
   * Creates a blank entry if none exists yet.
   */
  getProgress(mode, level) {
    this._ensureLoaded();
    if (!this.data.modes[mode]) {
      this.data.modes[mode] = {};
    }
    const key = String(level);
    if (!this.data.modes[mode][key]) {
      this.data.modes[mode][key] = { completed: 0, bestStars: 0, totalStars: 0 };
    }
    return this.data.modes[mode][key];
  }

  /** Return the array of unlocked number IDs. */
  getUnlockedNumbers() {
    this._ensureLoaded();
    return this.data.unlockedNumbers;
  }

  /** Return the array of earned badge IDs. */
  getBadges() {
    this._ensureLoaded();
    return this.data.badges;
  }

  /** Return the settings object. */
  getSettings() {
    this._ensureLoaded();
    return this.data.settings;
  }

  // ── mutations ────────────────────────────────────────────────

  /**
   * Record the result of a completed problem.
   * @param {string}  mode  — e.g. 'addition'
   * @param {number|string} level — difficulty index
   * @param {number}  stars — 0‑3 stars earned this attempt
   * @returns {{ newBadges: string[], newUnlocks: number[] }}
   */
  recordResult(mode, level, stars) {
    this._ensureLoaded();
    const progress = this.getProgress(mode, level);
    progress.completed += 1;
    if (stars > progress.bestStars) {
      progress.bestStars = stars;
    }
    progress.totalStars += stars;
    this.data.totalProblemsCompleted += 1;

    const newUnlocks = this.checkUnlocks();
    const newBadges = this.checkBadges();

    this.save();
    return { newBadges, newUnlocks };
  }

  /**
   * Update the current streak.
   * @param {boolean} correct — whether the answer was correct
   */
  updateStreak(correct) {
    this._ensureLoaded();
    if (correct) {
      this.data.currentStreak += 1;
      if (this.data.currentStreak > this.data.bestStreak) {
        this.data.bestStreak = this.data.currentStreak;
      }
    } else {
      this.data.currentStreak = 0;
    }
    this.save();
  }

  /**
   * Unlock next number(s) if enough total stars have been earned.
   * @returns {number[]} array of newly unlocked number IDs
   */
  checkUnlocks() {
    this._ensureLoaded();
    const stars = totalStarsEarned(this.data);
    const newlyUnlocked = [];

    for (const [numStr, threshold] of Object.entries(UNLOCK_THRESHOLDS)) {
      const num = Number(numStr);
      if (stars >= threshold && !this.data.unlockedNumbers.includes(num)) {
        this.data.unlockedNumbers.push(num);
        newlyUnlocked.push(num);
      }
    }

    // Keep sorted
    if (newlyUnlocked.length) {
      this.data.unlockedNumbers.sort((a, b) => a - b);
    }

    return newlyUnlocked;
  }

  /**
   * Check for newly earned badge milestones.
   * @returns {string[]} array of newly earned badge IDs
   */
  checkBadges() {
    this._ensureLoaded();
    const newBadges = [];

    for (const badge of BADGE_DEFS) {
      if (!this.data.badges.includes(badge.id) && badge.check(this.data)) {
        this.data.badges.push(badge.id);
        newBadges.push(badge.id);
      }
    }

    return newBadges;
  }

  /**
   * Update a single setting and persist.
   * @param {string} key   — setting name (e.g. 'musicOn')
   * @param {*}      value — new value
   */
  updateSettings(key, value) {
    this._ensureLoaded();
    this.data.settings[key] = value;
    this.save();
  }

  /** Clear all progress and reset to defaults. */
  resetProgress() {
    this.data = createDefaults();
    this.save();
  }

  // ── internal ─────────────────────────────────────────────────

  _ensureLoaded() {
    if (!this.data) {
      this.load();
    }
  }
}

const progressManager = new ProgressManager();
export default progressManager;

/**
 * ProblemGenerator — generates math problems for each game mode and difficulty.
 * Instantiate per game session (not a singleton).
 */

import { LEVELS } from '../data/levelConfig.js';

export class ProblemGenerator {
  /**
   * @param {string} mode       — 'addition' | 'subtraction' | 'multiplication' | 'division' | 'mixed'
   * @param {number} levelIndex — index into the LEVELS array
   */
  constructor(mode, levelIndex) {
    this.mode = mode;
    this.level = LEVELS[levelIndex];
    /** @type {Array<{ type: string, a: number, b: number }>} */
    this.history = [];
  }

  // ── public API ───────────────────────────────────────────────

  /**
   * Generate a new problem appropriate for the current mode and level.
   * @returns {{ type: string, a: number, b: number, answer: number, choices: number[] }}
   */
  generate() {
    let problem;
    const mode = this.mode === 'mixed' ? this._randomOperation() : this.mode;

    switch (mode) {
      case 'addition':
        problem = this._generateAddition();
        break;
      case 'subtraction':
        problem = this._generateSubtraction();
        break;
      case 'multiplication':
        problem = this._generateMultiplication();
        break;
      default:
        problem = this._generateAddition();
    }

    // Avoid repeating the exact same problem from the last 3 (bounded retry)
    let retries = 0;
    while (this._isRepeat(problem) && retries < 10) {
      const retryMode = this.mode === 'mixed' ? this._randomOperation() : this.mode;
      switch (retryMode) {
        case 'addition': problem = this._generateAddition(); break;
        case 'subtraction': problem = this._generateSubtraction(); break;
        case 'multiplication': problem = this._generateMultiplication(); break;
        default: problem = this._generateAddition();
      }
      retries++;
    }

    this._recordHistory(problem);
    problem.choices = this.generateChoices(problem.answer);
    return problem;
  }

  /**
   * Generate an array of `count` choices that includes the correct answer plus
   * plausible wrong answers.  Shuffled before returning.
   * @param {number} answer
   * @param {number} count
   * @returns {number[]}
   */
  generateChoices(answer, count = 3) {
    const max = this.level.maxNumber;
    const choices = new Set([answer]);

    // Keep trying until we have enough unique valid choices
    let attempts = 0;
    while (choices.size < count && attempts < 50) {
      const offset = this._randInt(1, 3);
      const sign = Math.random() < 0.5 ? 1 : -1;
      const wrong = answer + offset * sign;
      if (wrong >= 1 && wrong <= max && !choices.has(wrong)) {
        choices.add(wrong);
      }
      attempts++;
    }

    // Fallback: fill with any valid number in range
    for (let n = 1; n <= max && choices.size < count; n++) {
      choices.add(n);
    }

    return this._shuffle([...choices]);
  }

  // ── problem generators (private) ────────────────────────────

  _generateAddition() {
    const max = this.level.maxNumber;
    const min = this.level.minNumber;
    let a, b;

    let attempts = 0;
    do {
      a = this._randInt(min, max);
      b = this._randInt(min, max);
      attempts++;
    } while (a + b > max && attempts < 100);

    // Ensure valid even if unlucky
    if (a + b > max) {
      a = 1;
      b = 1;
    }

    return { type: 'addition', a, b, answer: a + b };
  }

  _generateSubtraction() {
    const max = this.level.maxNumber;
    const min = this.level.minNumber;
    let a, b;

    let attempts = 0;
    do {
      a = this._randInt(Math.max(min, 2), max);
      b = this._randInt(1, a - 1 || 1);
      attempts++;
    } while ((a - b < 1 || a > max) && attempts < 100);

    if (a - b < 1) {
      a = 3;
      b = 1;
    }

    return { type: 'subtraction', a, b, answer: a - b };
  }

  _generateMultiplication() {
    const max = this.level.maxNumber;
    const maxMultiplier = this.level.maxMultiplier || 5;
    let a, b;

    let attempts = 0;
    do {
      a = this._randInt(1, maxMultiplier);
      b = this._randInt(1, maxMultiplier);
      attempts++;
    } while (a * b > max && attempts < 100);

    if (a * b > max) {
      a = 1;
      b = 1;
    }

    return { type: 'multiplication', a, b, answer: a * b };
  }

  // ── mixed mode helper ───────────────────────────────────────

  /** Pick a random operation from the level's enabled operations (excluding 'builder'). */
  _randomOperation() {
    const ops = (this.level.operations || ['addition', 'subtraction']).filter(
      (op) => op !== 'builder'
    );
    return ops[Math.floor(Math.random() * ops.length)];
  }

  // ── repeat avoidance ────────────────────────────────────────

  /**
   * Check if this exact problem (same a, b, type) appeared in the last 3.
   * @param {{ type: string, a: number, b: number }} problem
   * @returns {boolean}
   */
  _isRepeat(problem) {
    const recent = this.history.slice(-3);
    return recent.some(
      (p) => p.type === problem.type && p.a === problem.a && p.b === problem.b
    );
  }

  _recordHistory(problem) {
    this.history.push({ type: problem.type, a: problem.a, b: problem.b });
    // Only keep last 10 to avoid unbounded growth
    if (this.history.length > 10) {
      this.history.shift();
    }
  }

  // ── utilities ───────────────────────────────────────────────

  /** Inclusive random integer in [min, max]. */
  _randInt(min, max) {
    min = Math.ceil(min);
    max = Math.floor(max);
    if (max < min) return min;
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  /** Fisher–Yates shuffle (returns a new array). */
  _shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
}

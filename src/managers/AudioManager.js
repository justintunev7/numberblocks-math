/**
 * AudioManager — synthesises sound effects and music using the Web Audio API.
 * Singleton: import the default export to use the shared instance.
 */

class AudioManager {
  constructor() {
    /** @type {AudioContext|null} */
    this.audioContext = null;
    this.musicOn = true;
    this.soundOn = true;
    /** @type {GainNode|null} */
    this.musicGain = null;
    /** @type {GainNode|null} */
    this.sfxGain = null;
    /** @type {{ stop: Function }|null} */
    this.currentMusic = null;
  }

  // ── lifecycle ────────────────────────────────────────────────

  /** Create (or resume) the AudioContext and master gain nodes. */
  init() {
    this.ensureContext();
  }

  /**
   * Lazily create the AudioContext (or resume if suspended).
   * Safe to call many times — only creates once.
   */
  ensureContext() {
    if (!this.audioContext) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      this.audioContext = new Ctx();

      this.musicGain = this.audioContext.createGain();
      this.musicGain.gain.value = this.musicOn ? 0.15 : 0;
      this.musicGain.connect(this.audioContext.destination);

      this.sfxGain = this.audioContext.createGain();
      this.sfxGain.gain.value = this.soundOn ? 0.5 : 0;
      this.sfxGain.connect(this.audioContext.destination);
    }

    if (this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }
  }

  /** Close the AudioContext and clean up. */
  dispose() {
    this.stopMusic();
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
      this.musicGain = null;
      this.sfxGain = null;
    }
  }

  // ── SFX helpers ──────────────────────────────────────────────

  /**
   * Play a short "pop" tone when stacking a block.
   * @param {number} pitch — multiplier (higher blocks → higher pitch)
   */
  playBlockStack(pitch = 1) {
    if (!this.soundOn) return;
    this.ensureContext();
    const ctx = this.audioContext;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.value = 440 * pitch;

    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.4, now + 0.01);   // attack
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11); // decay

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.12);
  }

  /** Triumphant ascending chime — three quick tones (C5 → E5 → G5). */
  playCorrect() {
    if (!this.soundOn) return;
    this.ensureContext();
    const ctx = this.audioContext;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5

    notes.forEach((freq, i) => {
      const offset = i * 0.1;

      // Primary tone
      this._shortTone(freq, now + offset, 0.15, 0.35);

      // Slight echo
      this._shortTone(freq, now + offset + 0.08, 0.15, 0.1);
    });
  }

  /** Soft "bonk" — low frequency, quick decay, non‑punishing. */
  playWrong() {
    if (!this.soundOn) return;
    this.ensureContext();
    const ctx = this.audioContext;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(200, now);
    osc.frequency.linearRampToValueAtTime(180, now + 0.15); // slight detune

    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.25);
  }

  /** Very short high‑frequency UI click. */
  playClick() {
    if (!this.soundOn) return;
    this.ensureContext();
    const ctx = this.audioContext;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.value = 800;

    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.04);
  }

  /** Sparkle sound — quick descending arpeggio (1200 → 800 Hz). */
  playStar() {
    if (!this.soundOn) return;
    this.ensureContext();
    const ctx = this.audioContext;
    const now = ctx.currentTime;
    const freqs = [1200, 1100, 1000, 900, 800];

    freqs.forEach((freq, i) => {
      this._shortTone(freq, now + i * 0.05, 0.07, 0.25);
    });
  }

  /** Fanfare for unlocking a new character — ascending major chord arpeggio. */
  playUnlock() {
    if (!this.soundOn) return;
    this.ensureContext();
    const ctx = this.audioContext;
    const now = ctx.currentTime;
    const notes = [261.63, 329.63, 392.0, 523.25]; // C4, E4, G4, C5

    notes.forEach((freq, i) => {
      const offset = i * 0.15;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.value = freq;

      gain.gain.setValueAtTime(0, now + offset);
      gain.gain.linearRampToValueAtTime(0.5, now + offset + 0.02);
      gain.gain.linearRampToValueAtTime(0.3, now + offset + 0.15);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.4);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(now + offset);
      osc.stop(now + offset + 0.45);
    });
  }

  // ── music ────────────────────────────────────────────────────

  /**
   * Generate and play a simple cheerful looping melody in C major.
   * Pattern: C4 E4 G4 E4 F4 D4 E4 C4 — eighth notes at ~140 BPM.
   */
  playMusic() {
    if (!this.musicOn) return;
    this.ensureContext();

    // Stop existing music before starting new
    if (this.currentMusic) {
      this.stopMusic();
    }

    const ctx = this.audioContext;
    const notes = [261.63, 329.63, 392.0, 329.63, 349.23, 293.66, 329.63, 261.63]; // C4 E4 G4 E4 F4 D4 E4 C4
    const eighthNote = 60 / 140 / 2; // ~0.214 s per eighth note at 140 BPM
    const loopDuration = notes.length * eighthNote;

    let stopped = false;
    let scheduledOscillators = [];
    let nextLoopStart = ctx.currentTime;

    const scheduleLoop = () => {
      if (stopped) return;
      const start = nextLoopStart;

      notes.forEach((freq, i) => {
        const t = start + i * eighthNote;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.value = freq;

        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(0.15, t + 0.01);
        gain.gain.setValueAtTime(0.15, t + eighthNote * 0.7);
        gain.gain.linearRampToValueAtTime(0, t + eighthNote * 0.95);

        osc.connect(gain);
        gain.connect(this.musicGain);

        osc.start(t);
        osc.stop(t + eighthNote);
        scheduledOscillators.push(osc);
      });

      nextLoopStart = start + loopDuration;

      // Schedule next loop slightly before this one ends
      const delay = (loopDuration - 0.1) * 1000;
      if (delay > 0) {
        timerId = setTimeout(scheduleLoop, delay);
      }
    };

    let timerId = null;
    scheduleLoop();

    this.currentMusic = {
      stop: () => {
        stopped = true;
        if (timerId !== null) clearTimeout(timerId);
        scheduledOscillators.forEach((osc) => {
          try { osc.stop(); } catch { /* already stopped */ }
        });
        scheduledOscillators = [];
      },
    };
  }

  /** Stop the current music loop. */
  stopMusic() {
    if (this.currentMusic) {
      this.currentMusic.stop();
      this.currentMusic = null;
    }
  }

  // ── toggles ──────────────────────────────────────────────────

  /** Enable / disable music. Stops playback when disabling. */
  setMusicEnabled(on) {
    this.musicOn = on;
    if (this.musicGain) {
      this.musicGain.gain.value = on ? 0.15 : 0;
    }
    if (!on) {
      this.stopMusic();
    }
  }

  /** Enable / disable sound effects. */
  setSoundEnabled(on) {
    this.soundOn = on;
    if (this.sfxGain) {
      this.sfxGain.gain.value = on ? 0.5 : 0;
    }
  }

  // ── internal ─────────────────────────────────────────────────

  /**
   * Play a single short sine tone through the SFX bus.
   * @param {number} freq      — frequency in Hz
   * @param {number} startTime — AudioContext time to begin
   * @param {number} duration  — total duration in seconds
   * @param {number} volume    — peak gain (0‑1)
   */
  _shortTone(freq, startTime, duration, volume) {
    const ctx = this.audioContext;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.value = freq;

    gain.gain.setValueAtTime(0, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.01);
  }
}

const audioManager = new AudioManager();
export default audioManager;

/**
 * Web Audio sound effects & cheerful procedural instrumental background music
 * for Cristal Boom. Zero external audio files, zero API calls, instant start.
 */

// MIDI note helper (A4 = 69 = 440 Hz)
function mtof(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// 126 BPM -> 8th note duration (~0.238s). Two 8-bar sections = 64 eighth notes (~15.2s loop).
const EIGHTH_SEC = 60 / 126 / 2;
const TOTAL_STEPS = 64;

// Progression (8 chords x 8 eighth-notes each = 64 steps):
// C - G - Am - F  |  C - G - F - G7  (classic sunny, upbeat Match-3 harmony)
const CHORD_ROOTS = [48, 43, 45, 41, 48, 43, 41, 43]; // C3, G2, A2, F2, C3, G2, F2, G2
const CHORD_VOICINGS: number[][] = [
  [60, 64, 67], // C
  [59, 62, 67], // G
  [60, 64, 69], // Am
  [60, 65, 69], // F
  [60, 64, 67], // C
  [59, 62, 67], // G
  [60, 65, 69], // F
  [59, 62, 65, 67], // G7
];

// Upbeat marimba/kalimba melody (0 = rest). Phrase A (steps 0-31) + Phrase B (steps 32-63)
const MELODY: number[] = [
  // Bar 1 (C): bouncy rising hook
  72, 0, 76, 79, 76, 0, 74, 72,
  // Bar 2 (G): playful answer
  74, 0, 79, 0, 76, 74, 71, 0,
  // Bar 3 (Am): cheerful skip
  76, 0, 72, 76, 81, 0, 79, 76,
  // Bar 4 (F): sunny landing
  77, 0, 72, 0, 74, 0, 76, 74,
  // Bar 5 (C): variation lifting higher
  72, 76, 79, 0, 84, 0, 79, 76,
  // Bar 6 (G): sparkly turn
  79, 0, 74, 79, 83, 0, 79, 74,
  // Bar 7 (F): joyful climb
  81, 0, 77, 76, 77, 79, 81, 0,
  // Bar 8 (G7): turnaround back to C
  79, 0, 77, 74, 72, 74, 71, 0,
];

// Twinkling glockenspiel accents (0 = rest)
const SPARKLES: number[] = [
  84, 0, 0, 0, 0, 0, 88, 0,
  86, 0, 0, 0, 0, 0, 0, 0,
  88, 0, 0, 0, 93, 0, 0, 0,
  89, 0, 0, 0, 0, 0, 84, 0,
  84, 0, 0, 88, 91, 0, 0, 0,
  91, 0, 0, 0, 95, 0, 0, 0,
  93, 0, 0, 0, 89, 0, 84, 0,
  91, 0, 86, 0, 83, 0, 0, 0,
];

// Bouncy bass offset in semitones relative to chord root per 8 steps (rest = null)
const BASS_PATTERN: Array<number | null> = [0, null, null, 7, 0, null, 12, null];

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private musicEnabled = true;
  private volume = 0.8;

  // Background music bus & scheduler state
  private musicGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private schedulerId: number | null = null;
  private nextStepTime = 0;
  private currentStep = 0;
  private musicWanted = false;
  private tabHidden = false;

  setMuted(muted: boolean) {
    this.muted = muted;
    this.updateMusicGain();
  }

  setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    this.updateMusicGain();
    if (enabled && this.musicWanted) {
      this.ensureScheduler();
    } else if (!enabled) {
      this.stopScheduler();
    }
  }

  setVolume(volume: number) {
    this.volume = Math.max(0, Math.min(1, volume));
    this.updateMusicGain();
  }

  setTabHidden(hidden: boolean) {
    this.tabHidden = hidden;
    this.updateMusicGain();
    if (hidden) {
      this.stopScheduler();
    } else if (this.musicWanted && this.musicEnabled) {
      this.ensureScheduler();
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  isMusicEnabled(): boolean {
    return this.musicEnabled;
  }

  getVolume(): number {
    return this.volume;
  }

  unlock() {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx) {
      if (!this.musicGain) {
        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = 0.0001;
        this.musicGain.connect(this.ctx.destination);
      }
      if (!this.noiseBuffer) {
        this.noiseBuffer = this.createNoiseBuffer(this.ctx);
      }
      if (this.ctx.state === 'suspended') {
        this.ctx
          .resume()
          .then(() => {
            this.updateMusicGain();
            if (this.musicWanted && this.musicEnabled && !this.tabHidden) {
              this.ensureScheduler();
            }
          })
          .catch(() => {});
      } else {
        this.updateMusicGain();
        if (this.musicWanted && this.musicEnabled && !this.tabHidden) {
          this.ensureScheduler();
        }
      }
    }
  }

  startMusic() {
    this.musicWanted = true;
    this.unlock();
    if (this.musicEnabled && !this.tabHidden) {
      this.ensureScheduler();
    }
  }

  stopMusic() {
    this.musicWanted = false;
    this.stopScheduler();
    this.updateMusicGain();
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * 0.12);
    const buf = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buf;
  }

  private updateMusicGain() {
    if (!this.ctx || !this.musicGain) return;
    const active =
      this.musicWanted &&
      this.musicEnabled &&
      !this.muted &&
      !this.tabHidden &&
      this.volume > 0.001;
    // Keep background bed comfortably balanced below gameplay chimes
    const target = active ? Math.max(0.0001, this.volume * 0.28) : 0.0001;
    try {
      this.musicGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.08);
    } catch {
      this.musicGain.gain.value = target;
    }
  }

  private ensureScheduler() {
    if (typeof window === 'undefined') return;
    if (!this.ctx || this.ctx.state !== 'running') return;
    if (this.schedulerId !== null) return;
    this.nextStepTime = Math.max(this.ctx.currentTime + 0.05, this.nextStepTime);
    this.schedulerId = window.setInterval(() => this.tickScheduler(), 45);
  }

  private stopScheduler() {
    if (this.schedulerId !== null) {
      window.clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
  }

  private tickScheduler() {
    if (
      !this.ctx ||
      !this.musicGain ||
      this.ctx.state !== 'running' ||
      !this.musicWanted ||
      !this.musicEnabled ||
      this.tabHidden
    ) {
      return;
    }
    if (this.muted || this.volume <= 0.001) {
      // Keep step clock advancing quietly without generating unused oscillator nodes
      if (this.ctx.currentTime > this.nextStepTime) {
        this.nextStepTime = this.ctx.currentTime + 0.05;
      }
      return;
    }
    const lookahead = 0.2;
    if (this.nextStepTime < this.ctx.currentTime - 0.1) {
      // Recover cleanly after tab backgrounding/throttling
      this.nextStepTime = this.ctx.currentTime + 0.04;
    }
    while (this.nextStepTime < this.ctx.currentTime + lookahead) {
      this.scheduleStep(this.currentStep, this.nextStepTime);
      this.nextStepTime += EIGHTH_SEC;
      this.currentStep = (this.currentStep + 1) % TOTAL_STEPS;
    }
  }

  private scheduleStep(step: number, time: number) {
    if (!this.ctx || !this.musicGain) return;
    const bar = Math.floor(step / 8);
    const beatInBar = step % 8;

    // 1. Marimba / Kalimba lead
    const mel = MELODY[step];
    if (mel > 0) {
      this.playMarimba(mtof(mel), time, beatInBar % 2 === 0 ? 0.34 : 0.26);
    }

    // 2. Twinkling glockenspiel accents
    const sp = SPARKLES[step];
    if (sp > 0) {
      this.playBell(mtof(sp), time, 0.14);
    }

    // 3. Bouncy bassline
    const bassOffset = BASS_PATTERN[beatInBar];
    if (bassOffset !== null) {
      const root = CHORD_ROOTS[bar];
      this.playBass(mtof(root + bassOffset), time, beatInBar === 0 ? 0.36 : 0.24);
    }

    // 4. Sunny off-beat ukulele/pluck chords (beats &, 2&, 3&, 4&)
    if (beatInBar === 1 || beatInBar === 3 || beatInBar === 5 || beatInBar === 7) {
      const chord = CHORD_VOICINGS[bar];
      chord.forEach((midi, idx) => {
        this.playChordPluck(mtof(midi), time + idx * 0.011, 0.095);
      });
    }

    // 5. Gentle cheerful percussion
    if (beatInBar === 0 || beatInBar === 4) {
      this.playSoftKick(time, 0.28);
    }
    if (beatInBar === 2 || beatInBar === 6) {
      this.playSoftSnap(time, 0.12);
    }
    this.playShaker(time, beatInBar % 2 === 1 ? 0.09 : 0.045);
  }

  private playMarimba(freq: number, time: number, vol: number) {
    if (!this.ctx || !this.musicGain) return;
    // Fundamental warm woody sine
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(vol, time + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.24);
    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(time);
    osc.stop(time + 0.26);

    // Bright overtone attack (triangle 2x) for cheerful marimba sparkle
    const harm = this.ctx.createOscillator();
    const hGain = this.ctx.createGain();
    harm.type = 'triangle';
    harm.frequency.setValueAtTime(freq * 2, time);
    hGain.gain.setValueAtTime(0.0001, time);
    hGain.gain.linearRampToValueAtTime(vol * 0.24, time + 0.005);
    hGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.085);
    harm.connect(hGain);
    hGain.connect(this.musicGain);
    harm.start(time);
    harm.stop(time + 0.1);
  }

  private playBell(freq: number, time: number, vol: number) {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(vol, time + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.42);
    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(time);
    osc.stop(time + 0.44);
  }

  private playBass(freq: number, time: number, vol: number) {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, time);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(vol, time + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.2);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    osc.start(time);
    osc.stop(time + 0.22);
  }

  private playChordPluck(freq: number, time: number, vol: number) {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(vol, time + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.14);
    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(time);
    osc.stop(time + 0.16);
  }

  private playSoftKick(time: number, vol: number) {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, time);
    osc.frequency.exponentialRampToValueAtTime(52, time + 0.09);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(vol, time + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.12);
    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(time);
    osc.stop(time + 0.13);
  }

  private playSoftSnap(time: number, vol: number) {
    if (!this.ctx || !this.musicGain || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1800, time);
    filter.Q.setValueAtTime(1.4, time);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(vol, time + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.065);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    src.start(time);
    src.stop(time + 0.08);
  }

  private playShaker(time: number, vol: number) {
    if (!this.ctx || !this.musicGain || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(5200, time);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(vol, time + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.05);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    src.start(time);
    src.stop(time + 0.06);
  }

  private getContext(): AudioContext | null {
    if (this.muted || this.volume <= 0.001) return null;
    if (!this.ctx) this.unlock();
    if (!this.ctx || this.ctx.state !== 'running') return null;
    return this.ctx;
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0,
    endFreq?: number,
  ) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const scaledVol = Math.max(0.0001, volume * this.volume * 1.15);
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, endFreq),
        now + duration,
      );
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(scaledVol, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playSelect() {
    this.tone(760, 0.07, 'triangle', 0.045, 0, 920);
  }

  playSwap() {
    this.tone(310, 0.09, 'sine', 0.05, 0, 440);
  }

  playInvalid() {
    this.tone(195, 0.11, 'triangle', 0.06, 0, 155);
    this.tone(150, 0.13, 'triangle', 0.05, 0.09, 120);
  }

  playMatch(combo: number) {
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];
    const idx = Math.min(scale.length - 1, Math.max(0, combo - 1));
    const base = scale[idx];
    this.tone(base, 0.22, 'sine', 0.085, 0);
    this.tone(base * 1.5, 0.16, 'triangle', 0.032, 0.03);
    if (combo >= 3) {
      this.tone(base * 2, 0.26, 'sine', 0.03, 0.055);
    }
  }

  playSpecialCreate() {
    this.tone(587.33, 0.18, 'triangle', 0.06, 0);
    this.tone(880.0, 0.22, 'sine', 0.07, 0.06);
    this.tone(1174.66, 0.3, 'sine', 0.055, 0.12);
  }

  playLaser() {
    this.tone(1400, 0.22, 'sawtooth', 0.032, 0, 320);
    this.tone(720, 0.18, 'triangle', 0.05, 0.02, 180);
  }

  playBomb() {
    this.tone(145, 0.32, 'sine', 0.12, 0, 42);
    this.tone(90, 0.26, 'triangle', 0.075, 0.02, 34);
  }

  playPrisma() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
    notes.forEach((n, i) => {
      this.tone(n, 0.26, 'sine', 0.05, i * 0.042);
    });
  }

  playIceBreak() {
    this.tone(1950, 0.08, 'triangle', 0.04, 0, 2600);
    this.tone(2420, 0.06, 'sine', 0.025, 0.02, 1800);
  }

  playHammer() {
    this.tone(420, 0.09, 'square', 0.03, 0, 140);
    this.tone(1200, 0.12, 'triangle', 0.04, 0.02, 680);
  }

  playShuffle() {
    [320, 390, 470, 560].forEach((f, i) => {
      this.tone(f, 0.07, 'triangle', 0.035, i * 0.045);
    });
  }

  playVictory() {
    const chord = [523.25, 659.25, 783.99, 987.77, 1046.5];
    chord.forEach((f, i) => {
      this.tone(f, 0.48, 'sine', 0.075, i * 0.075);
      this.tone(f * 0.5, 0.42, 'triangle', 0.03, i * 0.075);
    });
  }

  playGameOver() {
    const notes = [440, 392, 349.23, 293.66];
    notes.forEach((f, i) => {
      this.tone(f, 0.34, 'sine', 0.06, i * 0.11);
    });
  }
}

export const sound = new SoundEngine();

// 100% Procedural Web Audio API Sound Effects & Ambient Sky Music Engine

class SoundEngine {
  private ctx: AudioContext | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private musicVolume = 0.45;
  private sfxVolume = 0.75;
  private musicTimer: number | null = null;
  private stepIndex = 0;
  private isPlayingMusic = false;
  private coinCombo = 0;
  private lastCoinTime = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicVolume * 0.25;
      this.sfxGain.gain.value = this.sfxVolume * 0.65;
      this.musicGain.connect(this.ctx.destination);
      this.sfxGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public unlock(): void {
    const ctx = this.ensureContext();
    if (ctx && !this.isPlayingMusic) {
      this.startMusic();
    }
  }

  public setVolumes(music: number, sfx: number): void {
    this.musicVolume = Math.max(0, Math.min(1, music));
    this.sfxVolume = Math.max(0, Math.min(1, sfx));
    if (this.ctx && this.musicGain && this.sfxGain) {
      const now = this.ctx.currentTime;
      this.musicGain.gain.setTargetAtTime(this.musicVolume * 0.25, now, 0.05);
      this.sfxGain.gain.setTargetAtTime(this.sfxVolume * 0.65, now, 0.05);
    }
  }

  public startMusic(): void {
    if (this.isPlayingMusic) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.isPlayingMusic = true;

    // Gentle relaxing C major pentatonic / Lydian sky progression
    const chords = [
      [261.63, 329.63, 392.0, 493.88], // Cmaj7
      [220.0, 261.63, 329.63, 392.0], // Am7
      [174.61, 220.0, 261.63, 349.23], // Fmaj7
      [196.0, 246.94, 293.66, 392.0], // G6
    ];
    const melody = [523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 493.88];

    const scheduleStep = () => {
      if (!this.isPlayingMusic) return;
      if (this.ctx && this.musicGain && this.musicVolume > 0.01 && this.ctx.state === 'running') {
        const now = this.ctx.currentTime;
        const bar = Math.floor(this.stepIndex / 4) % chords.length;
        const beat = this.stepIndex % 4;
        const chord = chords[bar];

        // Soft warm harp arpeggio note
        const arpFreq = chord[beat];
        this.playTone(arpFreq, now, 0.65, 'sine', 0.18, this.musicGain);

        // Occasional upper celesta shimmer on off-beats
        if (this.stepIndex % 2 === 0) {
          const melFreq = melody[(this.stepIndex / 2) % melody.length];
          this.playTone(melFreq, now + 0.08, 0.45, 'triangle', 0.08, this.musicGain);
        }

        // Deep gentle pad root on bar start
        if (beat === 0) {
          this.playTone(chord[0] * 0.5, now, 1.8, 'sine', 0.14, this.musicGain);
        }
      }
      this.stepIndex++;
      this.musicTimer = window.setTimeout(scheduleStep, 520);
    };

    scheduleStep();
  }

  public stopMusic(): void {
    this.isPlayingMusic = false;
    if (this.musicTimer !== null) {
      window.clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private playTone(
    freq: number,
    startTime: number,
    duration: number,
    type: OscillatorType,
    peakGain: number,
    dest: AudioNode,
    endFreq?: number,
  ): void {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + duration);
    }

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  public playClick(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.sfxVolume <= 0.01) return;
    const now = ctx.currentTime;
    this.playTone(680, now, 0.07, 'sine', 0.22, this.sfxGain, 920);
  }

  public playJump(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.sfxVolume <= 0.01) return;
    const now = ctx.currentTime;
    this.playTone(210, now, 0.16, 'sine', 0.25, this.sfxGain, 470);
  }

  public playLand(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.sfxVolume <= 0.01) return;
    const now = ctx.currentTime;
    this.playTone(130, now, 0.08, 'triangle', 0.18, this.sfxGain, 65);
  }

  public playGather(kind: 'wood' | 'stone' | 'crystal'): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.sfxVolume <= 0.01) return;
    const now = ctx.currentTime;
    if (kind === 'wood') {
      // Crisp wooden thunk + pop
      this.playTone(190, now, 0.09, 'triangle', 0.35, this.sfxGain, 95);
      this.playTone(420, now + 0.02, 0.07, 'sine', 0.15, this.sfxGain, 540);
    } else if (kind === 'stone') {
      // Metallic pick clink
      this.playTone(640, now, 0.08, 'square', 0.14, this.sfxGain, 420);
      this.playTone(1120, now, 0.11, 'triangle', 0.22, this.sfxGain, 880);
    } else {
      // Shimmering crystal chime
      this.playTone(880, now, 0.24, 'sine', 0.24, this.sfxGain, 1320);
      this.playTone(1320, now + 0.04, 0.28, 'triangle', 0.18, this.sfxGain, 1760);
    }
  }

  public playCoin(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.sfxVolume <= 0.01) return;
    const now = ctx.currentTime;
    if (now - this.lastCoinTime < 1.5) {
      this.coinCombo = Math.min(8, this.coinCombo + 1);
    } else {
      this.coinCombo = 0;
    }
    this.lastCoinTime = now;
    const base = 784 * Math.pow(1.06, this.coinCombo);
    this.playTone(base, now, 0.09, 'sine', 0.24, this.sfxGain);
    this.playTone(base * 1.5, now + 0.06, 0.18, 'sine', 0.26, this.sfxGain);
  }

  public playChest(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.sfxVolume <= 0.01) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, now + idx * 0.075, 0.28, 'triangle', 0.25, this.sfxGain!);
    });
  }

  public playUpgrade(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.sfxVolume <= 0.01) return;
    const now = ctx.currentTime;
    const notes = [392.0, 493.88, 587.33, 783.99];
    notes.forEach((n, idx) => {
      this.playTone(n, now + idx * 0.06, 0.32, 'sine', 0.25, this.sfxGain!);
    });
  }

  public playUnlockIsland(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.sfxVolume <= 0.01) return;
    const now = ctx.currentTime;
    const notes = [392.0, 523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, now + idx * 0.085, 0.45, 'triangle', 0.28, this.sfxGain!);
    });
  }

  public playLevelUp(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.sfxVolume <= 0.01) return;
    const now = ctx.currentTime;
    const notes = [587.33, 739.99, 880.0, 1174.66];
    notes.forEach((n, idx) => {
      this.playTone(n, now + idx * 0.08, 0.38, 'sine', 0.28, this.sfxGain!);
    });
  }

  public playTalk(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.sfxVolume <= 0.01) return;
    const now = ctx.currentTime;
    this.playTone(440, now, 0.06, 'sine', 0.18, this.sfxGain, 520);
    this.playTone(540, now + 0.06, 0.07, 'sine', 0.16, this.sfxGain, 620);
  }

  public dispose(): void {
    this.stopMusic();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}

export const soundEngine = new SoundEngine();

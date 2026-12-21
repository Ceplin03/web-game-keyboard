/**
 * Procedural Web Audio API sound engine — 0 KB external audio assets.
 * Features 5 authentic mechanical switch acoustic profiles (Thock, Creamy, Blue Clicky,
 * Brown Tactile, Red Linear) with spacebar stabilizer resonance, plus shatter/slice/crush/orbital FX.
 */

export type SwitchProfile = 'thock' | 'creamy' | 'blue' | 'brown' | 'red';

export const SWITCH_PROFILES: Array<{ id: SwitchProfile; name: string; desc: string }> = [
  { id: 'creamy', name: 'CREAMY', desc: 'Poppy marbly custom 60% + PE foam' },
  { id: 'thock', name: 'THOCK', desc: 'Empuk & dalam (PBT Oil King)' },
  { id: 'blue', name: 'CLICKY', desc: 'Klik tajam renyah (MX Blue)' },
  { id: 'brown', name: 'TACTILE', desc: 'Bump taktil seimbang (MX Brown)' },
  { id: 'red', name: 'LINEAR', desc: 'Halus & tenang (MX Red)' },
];

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted = false;
  private switchProfile: SwitchProfile = 'creamy';

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    return this.muted;
  }

  public getSwitchProfile(): SwitchProfile {
    return this.switchProfile;
  }

  public setSwitchProfile(profile: SwitchProfile): void {
    this.switchProfile = profile;
  }

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.noiseBuffer = this.createNoiseBuffer(this.ctx);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = ctx.sampleRate * 0.4;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  /** Play a standalone mechanical switch click (for previewing in settings or typing) */
  public playSwitchPreview(isSpace = false): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.synthesizeSwitch(ctx, ctx.currentTime, 1, isSpace);
  }

  /** Authentic mechanical switch sound + subtle combo harmonic */
  public playKeyHit(combo: number, keyHash = 0): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const isSpace = keyHash === 32;
    const pitchJitter = 1 + ((keyHash % 9) - 4) * 0.02;

    // 1. Mechanical switch acoustic profile
    this.synthesizeSwitch(ctx, now, pitchJitter, isSpace);

    // 2. Subtle pentatonic combo ping when combo >= 6
    if (combo >= 6) {
      const ping = ctx.createOscillator();
      const pingGain = ctx.createGain();
      const scale = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
      const step = scale[combo % scale.length];
      const freq = 440 * Math.pow(2, step / 12);
      ping.type = 'sine';
      ping.frequency.setValueAtTime(freq, now);

      pingGain.gain.setValueAtTime(0.055, now);
      pingGain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

      ping.connect(pingGain);
      pingGain.connect(ctx.destination);
      ping.start(now);
      ping.stop(now + 0.14);
    }
  }

  private synthesizeSwitch(
    ctx: AudioContext,
    now: number,
    jitter: number,
    isSpace: boolean
  ): void {
    const spaceMult = isSpace ? 0.72 : 1.0;
    const profile = this.switchProfile;

    if (profile === 'creamy') {
      // Marbly / Poppy PE-foam custom 60% sound: resonant woody pop + soft low thock
      const pop = ctx.createOscillator();
      const popGain = ctx.createGain();
      pop.type = 'sine';
      pop.frequency.setValueAtTime(980 * jitter * spaceMult, now);
      pop.frequency.exponentialRampToValueAtTime(240 * jitter * spaceMult, now + 0.028);
      popGain.gain.setValueAtTime(0.24, now);
      popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.036);
      pop.connect(popGain);
      popGain.connect(ctx.destination);
      pop.start(now);
      pop.stop(now + 0.04);

      // Warm foam body
      const body = ctx.createOscillator();
      const bodyGain = ctx.createGain();
      body.type = 'triangle';
      body.frequency.setValueAtTime(260 * jitter * spaceMult, now + 0.004);
      body.frequency.exponentialRampToValueAtTime(75 * spaceMult, now + 0.055);
      bodyGain.gain.setValueAtTime(0.28, now + 0.004);
      bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.062);
      body.connect(bodyGain);
      bodyGain.connect(ctx.destination);
      body.start(now + 0.004);
      body.stop(now + 0.068);

      this.playFilteredBurst(ctx, now, 1650 * jitter, 3.2, 0.18, 0.028);
    } else if (profile === 'thock') {
      // Deep PBT thock bottom-out
      const body = ctx.createOscillator();
      const bodyGain = ctx.createGain();
      body.type = 'triangle';
      body.frequency.setValueAtTime(215 * jitter * spaceMult, now);
      body.frequency.exponentialRampToValueAtTime(52 * spaceMult, now + 0.065);
      bodyGain.gain.setValueAtTime(0.36, now);
      bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
      body.connect(bodyGain);
      bodyGain.connect(ctx.destination);
      body.start(now);
      body.stop(now + 0.08);

      this.playFilteredBurst(ctx, now, 1100 * jitter, 1.8, 0.22, 0.038);
    } else if (profile === 'blue') {
      // Cherry MX Blue: sharp metallic click-jacket snap + high-pitched clack
      this.playFilteredBurst(ctx, now, 4600 * jitter, 4.5, 0.32, 0.018);
      this.playFilteredBurst(ctx, now + 0.012, 3100 * jitter, 3.0, 0.24, 0.025);

      const clack = ctx.createOscillator();
      const clackGain = ctx.createGain();
      clack.type = 'square';
      clack.frequency.setValueAtTime(1450 * jitter * spaceMult, now);
      clack.frequency.exponentialRampToValueAtTime(280 * spaceMult, now + 0.022);
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(900, now);
      clackGain.gain.setValueAtTime(0.12, now);
      clackGain.gain.exponentialRampToValueAtTime(0.001, now + 0.026);
      clack.connect(hp);
      hp.connect(clackGain);
      clackGain.connect(ctx.destination);
      clack.start(now);
      clack.stop(now + 0.03);
    } else if (profile === 'brown') {
      // Tactile Brown: crisp mid tactile bump followed by clean bottom-out
      this.playFilteredBurst(ctx, now, 2200 * jitter, 2.8, 0.16, 0.015);
      this.playFilteredBurst(ctx, now + 0.014, 1550 * jitter, 2.2, 0.22, 0.032);

      const body = ctx.createOscillator();
      const bodyGain = ctx.createGain();
      body.type = 'triangle';
      body.frequency.setValueAtTime(240 * jitter * spaceMult, now + 0.01);
      body.frequency.exponentialRampToValueAtTime(72 * spaceMult, now + 0.052);
      bodyGain.gain.setValueAtTime(0.24, now + 0.01);
      bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.058);
      body.connect(bodyGain);
      bodyGain.connect(ctx.destination);
      body.start(now + 0.01);
      body.stop(now + 0.062);
    } else {
      // Smooth Red Linear: soft, clean, low-noise bottom-out
      const body = ctx.createOscillator();
      const bodyGain = ctx.createGain();
      body.type = 'sine';
      body.frequency.setValueAtTime(195 * jitter * spaceMult, now);
      body.frequency.exponentialRampToValueAtTime(64 * spaceMult, now + 0.048);
      bodyGain.gain.setValueAtTime(0.24, now);
      bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.052);
      body.connect(bodyGain);
      bodyGain.connect(ctx.destination);
      body.start(now);
      body.stop(now + 0.056);

      this.playFilteredBurst(ctx, now, 1300 * jitter, 1.4, 0.1, 0.022);
    }
  }

  private playFilteredBurst(
    ctx: AudioContext,
    startTime: number,
    freq: number,
    q: number,
    gainVal: number,
    duration: number
  ): void {
    if (!this.noiseBuffer) return;
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq, startTime);
    filter.Q.setValueAtTime(q, startTime);

    const g = ctx.createGain();
    g.gain.setValueAtTime(gainVal, startTime);
    g.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    noise.connect(filter);
    filter.connect(g);
    g.connect(ctx.destination);
    noise.start(startTime);
    noise.stop(startTime + duration + 0.006);
  }

  /** Heavy word-clear SLAM + shatter burst + celebratory chime */
  public playWordClear(combo: number, isImpactFrame: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(isImpactFrame ? 170 : 135, now);
    sub.frequency.exponentialRampToValueAtTime(34, now + 0.18);

    subGain.gain.setValueAtTime(isImpactFrame ? 0.38 : 0.26, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    sub.connect(subGain);
    subGain.connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 0.23);

    if (this.noiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;

      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(1100, now);

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(isImpactFrame ? 0.26 : 0.17, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

      noise.connect(hp);
      hp.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(now);
      noise.stop(now + 0.18);
    }

    const baseFreq = 523.25 * Math.pow(1.03, Math.min(combo, 24));
    [1, 1.25].forEach((mult, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.045;
      osc.frequency.setValueAtTime(baseFreq * mult, t);
      g.gain.setValueAtTime(0.1, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.23);
    });
  }

  /** Crisp diagonal katana/laser slice accent */
  public playSlice(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1650, now);
    osc.frequency.exponentialRampToValueAtTime(310, now + 0.09);

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(900, now);

    g.gain.setValueAtTime(0.1, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.095);

    osc.connect(hp);
    hp.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  /** Heavy gravity crush stomp accent */
  public playCrush(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.12);

    g.gain.setValueAtTime(0.24, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  /** Mistake / wrong key dull error thud */
  public playError(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.linearRampToValueAtTime(82, now + 0.14);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(520, now);

    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    osc.connect(lp);
    lp.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  /** Level cleared celebratory arpeggio */
  public playLevelClear(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      const t = now + i * 0.075;
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.14, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.46);
    });
  }

  /** Playful laser zap when shooting a monster letter in Adventure Mode */
  public playLaserZap(combo: number): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    const base = 520 + Math.min(combo, 20) * 18;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.65, now + 0.065);

    g.gain.setValueAtTime(0.09, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  /** Cheerful chime when earning stars / defeating a monster */
  public playStarCollect(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const freqs = [880, 1174.66];

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      const t = now + idx * 0.045;
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.11, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.23);
    });
  }

  /** Gentle cartoon boing for kid-friendly mistake feedback */
  public playFriendlyBoing(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.07);
    osc.frequency.exponentialRampToValueAtTime(175, now + 0.16);

    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  /** Soft shield bump when a monster touches the defense barrier */
  public playShieldHit(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(85, now + 0.22);

    g.gain.setValueAtTime(0.2, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  /** Joyful fanfare on Boss defeat */
  public playBossDefeat(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      const t = now + i * 0.065;
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.15, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.52);
    });
  }
}

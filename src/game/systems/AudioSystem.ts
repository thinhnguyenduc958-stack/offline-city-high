import type { GameSettings, WeatherType } from '../types/gameTypes';

/**
 * Self-contained Web Audio API procedural sound engine.
 * Requires zero external audio assets and degrades safely in restricted environments.
 */
class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private envGain: GainNode | null = null;

  private musicStarted = false;
  private rainNoiseNode: AudioBufferSourceNode | null = null;
  private rainFilter: BiquadFilterNode | null = null;
  private engineOsc: OscillatorNode | null = null;
  private engineGain: GainNode | null = null;
  private volumes = {
    master: 0.7,
    music: 0.35,
    sfx: 0.65,
    environment: 0.45,
  };
  private weather: WeatherType = 'clear';
  private chordTimer: number | null = null;

  public unlock(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      try {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.musicGain = this.ctx.createGain();
        this.sfxGain = this.ctx.createGain();
        this.envGain = this.ctx.createGain();

        this.musicGain.connect(this.masterGain);
        this.sfxGain.connect(this.masterGain);
        this.envGain.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);

        this.applyGains();
      } catch {
        this.ctx = null;
        return;
      }
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    if (!this.musicStarted) {
      this.startAmbientMusic();
      this.startEnvironmentBed();
      this.musicStarted = true;
    }
  }

  public syncSettings(settings: Pick<GameSettings, 'masterVolume' | 'musicVolume' | 'sfxVolume' | 'environmentVolume'>): void {
    this.volumes.master = settings.masterVolume;
    this.volumes.music = settings.musicVolume;
    this.volumes.sfx = settings.sfxVolume;
    this.volumes.environment = settings.environmentVolume;
    this.applyGains();
  }

  public setWeather(weather: WeatherType): void {
    this.weather = weather;
    if (this.rainFilter && this.ctx) {
      const targetFreq = weather === 'rain' ? 1450 : weather === 'cloudy' ? 420 : 280;
      const targetQ = weather === 'rain' ? 0.55 : 0.9;
      this.rainFilter.frequency.setTargetAtTime(targetFreq, this.ctx.currentTime, 0.8);
      this.rainFilter.Q.setTargetAtTime(targetQ, this.ctx.currentTime, 0.8);
    }
  }

  private applyGains(): void {
    if (!this.ctx || !this.masterGain || !this.musicGain || !this.sfxGain || !this.envGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(this.volumes.master, now, 0.08);
    this.musicGain.gain.setTargetAtTime(this.volumes.music * 0.14, now, 0.12);
    this.sfxGain.gain.setTargetAtTime(this.volumes.sfx * 0.25, now, 0.06);
    this.envGain.gain.setTargetAtTime(
      this.volumes.environment * (this.weather === 'rain' ? 0.2 : 0.045),
      now,
      0.3,
    );
  }

  private startAmbientMusic(): void {
    if (!this.ctx || !this.musicGain) return;
    const chords = [
      [261.63, 329.63, 392.0, 493.88], // Cmaj7
      [220.0, 261.63, 329.63, 392.0],  // Am7
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [196.0, 246.94, 293.66, 392.0],  // G6
    ];
    let idx = 0;

    const playChord = () => {
      if (!this.ctx || !this.musicGain || this.ctx.state !== 'running') return;
      const chord = chords[idx % chords.length];
      idx += 1;
      const now = this.ctx.currentTime;
      for (const freq of chord) {
        const osc = this.ctx.createOscillator();
        const env = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(0.18, now + 1.4);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 6.4);
        osc.connect(env);
        env.connect(this.musicGain);
        osc.start(now);
        osc.stop(now + 6.6);
      }
    };

    playChord();
    this.chordTimer = window.setInterval(playChord, 6800);
  }

  private startEnvironmentBed(): void {
    if (!this.ctx || !this.envGain) return;
    const bufferSize = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = this.weather === 'rain' ? 1450 : 280;
    filter.Q.value = 0.7;

    noise.connect(filter);
    filter.connect(this.envGain);
    noise.start();
    this.rainNoiseNode = noise;
    this.rainFilter = filter;
  }

  public setEngineRunning(active: boolean, speedRatio = 0): void {
    if (!this.ctx || !this.envGain) return;
    if (!active) {
      if (this.engineGain) {
        this.engineGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.12);
      }
      return;
    }
    if (!this.engineOsc || !this.engineGain) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 260;
      osc.connect(filter);
      filter.connect(g);
      g.connect(this.envGain);
      g.gain.value = 0.0001;
      osc.start();
      this.engineOsc = osc;
      this.engineGain = g;
    }
    const now = this.ctx.currentTime;
    const freq = 52 + Math.min(1, Math.max(0, speedRatio)) * 88;
    this.engineOsc.frequency.setTargetAtTime(freq, now, 0.08);
    this.engineGain.gain.setTargetAtTime(0.32, now, 0.1);
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.35,
    slideTo?: number,
  ): void {
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    }
    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(volume, now + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playUiClick(): void {
    this.unlock();
    this.playTone(540, 0.07, 'triangle', 0.28, 720);
  }

  public playFootstep(sprinting: boolean): void {
    this.playTone(sprinting ? 140 : 112, 0.06, 'triangle', sprinting ? 0.18 : 0.11, 58);
  }

  public playJump(): void {
    this.playTone(180, 0.14, 'sine', 0.26, 360);
  }

  public playLand(): void {
    this.playTone(115, 0.11, 'triangle', 0.28, 48);
  }

  public playInteract(): void {
    this.playTone(620, 0.09, 'sine', 0.26, 860);
  }

  public playReward(): void {
    this.playTone(523.25, 0.14, 'triangle', 0.35);
    window.setTimeout(() => this.playTone(659.25, 0.16, 'triangle', 0.35), 90);
    window.setTimeout(() => this.playTone(783.99, 0.26, 'triangle', 0.4), 180);
  }

  public playNotification(): void {
    this.playTone(680, 0.11, 'sine', 0.24);
    window.setTimeout(() => this.playTone(880, 0.16, 'sine', 0.22), 75);
  }

  public dispose(): void {
    if (this.chordTimer !== null) {
      window.clearInterval(this.chordTimer);
      this.chordTimer = null;
    }
    try {
      this.rainNoiseNode?.stop();
      this.engineOsc?.stop();
      this.ctx?.close();
    } catch {
      // safe cleanup
    }
    this.ctx = null;
    this.musicStarted = false;
  }
}

export const audioSystem = new AudioEngine();

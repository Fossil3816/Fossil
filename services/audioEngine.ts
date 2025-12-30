
import { SynthesisConfig } from '../types';

export type NoiseType = 'white' | 'pink' | 'brown';
export type MelodyThemeId = 'morning' | 'deep_ocean' | 'zen_temple';

interface ThemeConfig {
  name: string;
  scale: number[];
  wave: OscillatorType;
  attack: number;
  decay?: number;
  sustain: number;
  release: number;
  intervalRange: [number, number];
  gain: number;
  detune: number;
  delayFeedback: number;
  isPercussive?: boolean;
}

export const MELODY_PRESETS: Record<MelodyThemeId, ThemeConfig> = {
  morning: {
    name: '晨曦微光',
    scale: [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25, 783.99, 880.00, 1046.50],
    wave: 'triangle',
    attack: 0.5,
    sustain: 0.3,
    release: 2.0,
    intervalRange: [2000, 4000],
    gain: 0.3,
    detune: 3,
    delayFeedback: 0.3
  },
  deep_ocean: {
    name: '深海鲸语',
    scale: [65.41, 73.42, 82.41, 98.00, 110.00, 130.81, 146.83, 164.81, 196.00, 220.00, 261.63],
    wave: 'sine',
    attack: 3.0,
    sustain: 0.4,
    release: 5.0,
    intervalRange: [5000, 8000],
    gain: 0.35,
    detune: 10,
    delayFeedback: 0.65
  },
  zen_temple: {
    name: '古寺钟鸣',
    scale: [174.61, 207.65, 233.08, 261.63, 311.13, 349.23, 415.30, 466.16],
    wave: 'sine',
    attack: 0.01,
    decay: 1.5,
    sustain: 0.05,
    release: 4.0,
    intervalRange: [6000, 10000],
    gain: 0.45,
    detune: 2,
    delayFeedback: 0.4,
    isPercussive: true
  }
};

class AmbientSynth {
  private ctx: AudioContext;
  private delayNode: DelayNode;
  private feedbackNode: GainNode;
  private masterGain: GainNode;
  private isRunning: boolean = false;
  private nextNoteTimer: ReturnType<typeof setTimeout> | null = null;
  private currentTheme: MelodyThemeId = 'morning';

  constructor(ctx: AudioContext) {
    this.ctx = ctx;
    this.delayNode = ctx.createDelay(2.0);
    this.delayNode.delayTime.value = 0.8;
    this.feedbackNode = ctx.createGain();
    this.masterGain = ctx.createGain();
    
    this.delayNode.connect(this.feedbackNode);
    this.feedbackNode.connect(this.delayNode);
    this.delayNode.connect(this.masterGain);
    this.masterGain.connect(ctx.destination);
    
    this.applyTheme(this.currentTheme);
  }

  public applyTheme(themeId: MelodyThemeId) {
    this.currentTheme = themeId;
    const config = MELODY_PRESETS[themeId];
    if (this.ctx) {
      this.feedbackNode.gain.setTargetAtTime(config.delayFeedback, this.ctx.currentTime, 0.5);
      this.masterGain.gain.setTargetAtTime(config.gain, this.ctx.currentTime, 0.5);
    }
  }

  public start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.triggerNext();
  }

  public stop() {
    this.isRunning = false;
    if (this.nextNoteTimer) {
      clearTimeout(this.nextNoteTimer);
      this.nextNoteTimer = null;
    }
  }

  private triggerNext() {
    if (!this.isRunning) return;
    this.playChord();
    const config = MELODY_PRESETS[this.currentTheme];
    const delay = config.intervalRange[0] + Math.random() * (config.intervalRange[1] - config.intervalRange[0]);
    this.nextNoteTimer = setTimeout(() => this.triggerNext(), delay);
  }

  private playChord() {
    const config = MELODY_PRESETS[this.currentTheme];
    const scale = config.scale;
    const rootIdx = Math.floor(Math.random() * (scale.length - 2));
    
    const freqs = [scale[rootIdx], scale[rootIdx + 1], scale[rootIdx + 2]];
    const now = this.ctx.currentTime;
    const chordGain = this.ctx.createGain();

    chordGain.gain.setValueAtTime(0, now);
    if (config.isPercussive) {
        chordGain.gain.linearRampToValueAtTime(0.5, now + config.attack);
        chordGain.gain.exponentialRampToValueAtTime(config.sustain, now + config.attack + (config.decay || 1.0));
    } else {
        chordGain.gain.linearRampToValueAtTime(0.4, now + config.attack);
    }
    const sustainEndTime = now + config.attack + (config.isPercussive ? (config.decay || 1.0) : 2.0);
    chordGain.gain.setValueAtTime(config.sustain, sustainEndTime);
    chordGain.gain.exponentialRampToValueAtTime(0.001, sustainEndTime + config.release);

    freqs.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = config.wave;
      osc.frequency.setValueAtTime(freq, now);
      const detuneAmount = config.detune * 1.2;
      osc.detune.setValueAtTime((i % 2 === 0 ? detuneAmount : -detuneAmount), now);

      osc.connect(chordGain);
      osc.start(now);
      osc.stop(sustainEndTime + config.release + 0.5);
    });

    chordGain.connect(this.delayNode);
    chordGain.connect(this.masterGain);
  }
}

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private source: AudioBufferSourceNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private gain: GainNode | null = null;
  private panner: StereoPannerNode | null = null;
  private lfo: OscillatorNode | null = null;
  private lfoGain: GainNode | null = null;
  private ambientSynth: AmbientSynth | null = null;

  private readonly VOLUME_LIMIT = 0.35;
  private lastVolume: number = 80;

  private buffers: Record<NoiseType, AudioBuffer | null> = {
    white: null,
    pink: null,
    brown: null,
  };

  constructor() {}

  public async resumeContext() {
    this.initContext();
    if (this.ctx && this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
  }

  private initContext() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.createBuffers();
      this.ambientSynth = new AmbientSynth(this.ctx);
    }
  }

  private createBuffers() {
    if (!this.ctx) return;
    const bufferSize = this.ctx.sampleRate * 5;

    this.buffers.white = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const wData = this.buffers.white.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      wData[i] = Math.random() * 2 - 1;
    }

    this.buffers.pink = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const pData = this.buffers.pink.getChannelData(0);
    let b0, b1, b2, b3, b4, b5, b6;
    b0 = b1 = b2 = b3 = b4 = b5 = b6 = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      pData[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
      pData[i] *= 0.11;
      b6 = white * 0.115926;
    }

    this.buffers.brown = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const brData = this.buffers.brown.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      const out = (lastOut + (0.02 * white)) / 1.02;
      brData[i] = out * 3.5;
      lastOut = out;
    }
  }

  public mapTextToSynthesis(text: string): { config: SynthesisConfig, message: string, theme: MelodyThemeId } | null {
    const input = text.toLowerCase();
    
    if (input.includes('海') || input.includes('深') || input.includes('广阔')) {
      return {
        message: "已为您调配深海声景。极低频的旋律如鲸语般在大海深处回响。",
        theme: 'deep_ocean',
        config: {
          noiseType: 'brown',
          filterType: 'lowpass',
          frequency: 500,
          q: 1.2,
          lfo: { frequency: 0.1, depth: 0.2, target: 'gain' }
        }
      };
    }

    if (input.includes('早晨') || input.includes('晨曦') || input.includes('阳光') || input.includes('希望')) {
      return {
        message: "晨曦微露。明亮的旋律如露珠般晶莹，为您开启新的一天。",
        theme: 'morning',
        config: {
          noiseType: 'pink',
          filterType: 'lowpass',
          frequency: 1500,
          q: 0.7,
          lfo: { frequency: 0.4, depth: 0.1, target: 'gain' }
        }
      };
    }

    if (input.includes('古寺') || input.includes('钟') || input.includes('禅') || input.includes('静心')) {
      return {
        message: "万籁俱寂。古寺钟鸣在远方响起，带您进入深度冥想的留白之境。",
        theme: 'zen_temple',
        config: {
          noiseType: 'white',
          filterType: 'bandpass',
          frequency: 1000,
          q: 0.5,
          lfo: { frequency: 0.05, depth: 400, target: 'frequency' }
        }
      };
    }

    return null; 
  }

  public setMelodyActive(active: boolean, theme: MelodyThemeId = 'morning') {
    this.initContext();
    if (this.ambientSynth) {
        this.ambientSynth.applyTheme(theme);
        if (active) {
            this.ambientSynth.start();
        } else {
            this.ambientSynth.stop();
        }
    }
  }

  public play(type: NoiseType, filterConfig: { frequency: number, q: number, type: BiquadFilterType }, lfoConfig?: { frequency: number, depth: number, target?: 'frequency' | 'gain' }) {
    this.initContext();
    if (!this.ctx || !this.buffers[type]) return;

    if (this.source) {
      this.stop(2.0);
    }

    const source = this.ctx.createBufferSource();
    source.buffer = this.buffers[type];
    source.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = filterConfig.type;
    filter.frequency.setValueAtTime(filterConfig.frequency, this.ctx.currentTime);
    filter.Q.setValueAtTime(filterConfig.q, this.ctx.currentTime);

    const panner = this.ctx.createStereoPanner();
    panner.pan.setValueAtTime(0, this.ctx.currentTime);

    const gain = this.ctx.createGain();
    const targetVolume = (this.lastVolume / 100) * this.VOLUME_LIMIT;
    
    gain.gain.setValueAtTime(0, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(targetVolume, this.ctx.currentTime + 2.0);

    if (lfoConfig) {
      this.lfo = this.ctx.createOscillator();
      this.lfoGain = this.ctx.createGain();
      this.lfo.frequency.setValueAtTime(lfoConfig.frequency, this.ctx.currentTime);
      const depth = lfoConfig.target === 'gain' ? targetVolume * lfoConfig.depth : lfoConfig.depth;
      this.lfoGain.gain.setValueAtTime(depth, this.ctx.currentTime);
      this.lfo.connect(this.lfoGain);
      
      if (lfoConfig.target === 'gain') {
        this.lfoGain.connect(gain.gain);
      } else {
        this.lfoGain.connect(filter.frequency);
      }
      this.lfo.start();
    }

    source.connect(filter);
    filter.connect(panner);
    panner.connect(gain);
    gain.connect(this.ctx.destination);

    source.start();

    this.source = source;
    this.filter = filter;
    this.panner = panner;
    this.gain = gain;
  }

  public setPan(val: number) {
    if (this.panner && this.ctx) {
        this.panner.pan.setTargetAtTime(val, this.ctx.currentTime, 0.1);
    }
  }

  public setVolume(val: number) {
    this.lastVolume = val;
    if (this.gain && this.ctx) {
      const scaledVolume = (val / 100) * this.VOLUME_LIMIT;
      this.gain.gain.setTargetAtTime(scaledVolume, this.ctx.currentTime, 0.15);
    }
  }

  public stop(fadeOutTime = 2.0) {
    if (!this.ctx || !this.gain || !this.source) return;

    const capturedSource = this.source;
    const capturedLfo = this.lfo;
    const capturedGain = this.gain;
    const capturedFilter = this.filter;
    const capturedPanner = this.panner;

    this.source = null;
    this.lfo = null;
    this.gain = null;
    this.filter = null;
    this.lfoGain = null;
    this.panner = null;

    const now = this.ctx.currentTime;
    capturedGain.gain.cancelScheduledValues(now);
    capturedGain.gain.setValueAtTime(capturedGain.gain.value, now);
    
    capturedGain.gain.linearRampToValueAtTime(0, now + fadeOutTime);
    
    setTimeout(() => {
      try {
        capturedSource.stop();
        capturedSource.disconnect();
        capturedLfo?.stop();
        capturedLfo?.disconnect();
        capturedFilter?.disconnect();
        capturedPanner?.disconnect();
        capturedGain.disconnect();
      } catch (e) {}
    }, fadeOutTime * 1000 + 100);
  }
}

export const zenAudio = new AudioEngine();

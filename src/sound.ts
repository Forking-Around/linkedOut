import type { SoundName, TigerSound } from "./shared/types";

/** [seconds from the start of the sound, value] */
type Points = readonly (readonly [number, number])[];
type Vowel = readonly { readonly at: Points; readonly q: number; readonly gain: number }[];

const MAX_VOICES = 8;
/** A sound asked for while the browser is still unlocking audio is dropped if it would be this late. */
const STALE_MS = 400;

const noiseBuffers = new WeakMap<BaseAudioContext, AudioBuffer>();

function noiseBuffer(ctx: BaseAudioContext): AudioBuffer {
  let buffer = noiseBuffers.get(ctx);
  if (!buffer) {
    buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
    noiseBuffers.set(ctx, buffer);
  }
  return buffer;
}

function tanhCurve(drive: number, ceiling: number): Float32Array<ArrayBuffer> {
  const curve = new Float32Array(2049);
  for (let i = 0; i < curve.length; i += 1) curve[i] = Math.tanh(((i / 1024) - 1) * drive) * ceiling;
  return curve;
}

/** One playing sound: a small toolbox around a private output gain, which is unplugged when the last source ends. */
class Voice {
  readonly out: GainNode;
  private readonly sources: AudioScheduledSourceNode[] = [];

  constructor(readonly ctx: BaseAudioContext, destination: AudioNode, private readonly start: number, gain: number) {
    this.out = ctx.createGain();
    this.out.gain.value = gain;
    this.out.connect(destination);
  }

  ramp(param: AudioParam, points: Points): void {
    points.forEach(([time, value], index) => {
      if (index === 0) param.setValueAtTime(value, this.start + time);
      else param.linearRampToValueAtTime(value, this.start + time);
    });
  }

  private run<T extends AudioScheduledSourceNode>(source: T, from: number, to: number, offset?: number): T {
    if (offset === undefined) source.start(this.start + from);
    else (source as unknown as AudioBufferSourceNode).start(this.start + from, offset);
    source.stop(this.start + to);
    this.sources.push(source);
    return source;
  }

  osc(type: OscillatorType, pitch: Points, detune = 0): OscillatorNode {
    const node = this.ctx.createOscillator();
    node.type = type;
    node.detune.value = detune;
    this.ramp(node.frequency, pitch);
    return this.run(node, pitch[0]?.[0] ?? 0, pitch[pitch.length - 1]?.[0] ?? 1);
  }

  noise(from: number, to: number): AudioBufferSourceNode {
    const node = this.ctx.createBufferSource();
    node.buffer = noiseBuffer(this.ctx);
    node.loop = true;
    return this.run(node, from, to, Math.random() * 1.9);
  }

  gain(points: Points): GainNode {
    const node = this.ctx.createGain();
    node.gain.value = 0;
    this.ramp(node.gain, points);
    return node;
  }

  filter(type: BiquadFilterType, frequency: Points, q = 0.7): BiquadFilterNode {
    const node = this.ctx.createBiquadFilter();
    node.type = type;
    node.Q.value = q;
    this.ramp(node.frequency, frequency);
    return node;
  }

  shaper(drive: number): WaveShaperNode {
    const node = this.ctx.createWaveShaper();
    node.curve = tanhCurve(drive, 1);
    node.oversample = "2x";
    return node;
  }

  /** Wobbles a parameter around its own value. */
  wobble(param: AudioParam, rate: Points, depth: Points, type: OscillatorType = "sine"): void {
    this.osc(type, rate).connect(this.gain(depth)).connect(param);
  }

  /** Parallel band-passes: the cheap way to give a buzz a mouth. */
  mouth(vowel: Vowel): { input: GainNode; output: GainNode } {
    const input = this.gain([[0, 1]]);
    const output = this.gain([[0, 1]]);
    for (const { at, q, gain } of vowel) {
      input.connect(this.filter("bandpass", at, q)).connect(this.gain([[0, gain]])).connect(output);
    }
    return { input, output };
  }

  finish(done: () => void): void {
    let left = this.sources.length;
    for (const source of this.sources) {
      source.onended = () => {
        source.disconnect();
        left -= 1;
        if (left === 0) { this.out.disconnect(); done(); }
      };
    }
  }

  stop(at: number): void {
    this.out.gain.setTargetAtTime(0, at, 0.008);
    for (const source of this.sources) source.stop(at + 0.05);
  }
}

/** Relative loudness, then the recipe. `p` is a small random pitch factor so repeats do not sound pasted. */
const RECIPES: Record<SoundName, readonly [number, (v: Voice, p: number) => void]> = {
  waddle: [0.45, (v, p) => {
    v.osc("sine", [[0, 190 * p], [0.05, 105 * p], [0.16, 80 * p]]).connect(v.gain([[0, 0], [0.012, 1], [0.05, 0.5], [0.16, 0]])).connect(v.out);
    v.noise(0, 0.09).connect(v.filter("lowpass", [[0, 650], [0.09, 200]])).connect(v.gain([[0, 0], [0.008, 0.5], [0.09, 0]])).connect(v.out);
  }],

  boing: [0.28, (v, p) => {
    const spring = v.osc("triangle", [[0, 150 * p], [0.1, 330 * p], [0.85, 210 * p]]);
    v.wobble(spring.frequency, [[0, 17], [0.85, 9]], [[0, 0], [0.08, 120], [0.85, 8]]);
    spring.connect(v.gain([[0, 0], [0.01, 1], [0.3, 0.55], [0.85, 0]])).connect(v.out);
    const twang = v.osc("sine", [[0, 460 * p], [0.1, 990 * p], [0.5, 640 * p]]);
    v.wobble(twang.frequency, [[0, 17], [0.5, 12]], [[0, 0], [0.08, 330], [0.5, 30]]);
    twang.connect(v.gain([[0, 0], [0.01, 0.28], [0.5, 0]])).connect(v.out);
  }],

  thud: [0.85, (v, p) => {
    v.osc("sine", [[0, 170 * p], [0.07, 75 * p], [0.5, 38 * p]]).connect(v.gain([[0, 0], [0.006, 1], [0.12, 0.7], [0.5, 0]])).connect(v.shaper(2)).connect(v.out);
    // Laptop speakers cannot play the sub, so the belly also gets a slap they can.
    v.osc("triangle", [[0, 420 * p], [0.05, 210 * p], [0.16, 150 * p]]).connect(v.gain([[0, 0], [0.005, 0.6], [0.16, 0]])).connect(v.out);
    v.noise(0, 0.28).connect(v.filter("lowpass", [[0, 1100], [0.28, 120]])).connect(v.gain([[0, 0], [0.004, 0.9], [0.06, 0.3], [0.28, 0]])).connect(v.out);
  }],

  // "mi-a-ow?" from something that weighs 300 kilos.
  meow: [0.5, (v, p) => {
    const pitch: Points = [[0, 560 * p], [0.14, 800 * p], [0.35, 740 * p], [0.62, 500 * p], [0.78, 545 * p]];
    const mouth = v.mouth([
      { at: [[0, 330], [0.18, 480], [0.36, 950], [0.7, 420]], q: 4, gain: 1.5 },
      { at: [[0, 2500], [0.18, 2200], [0.36, 1500], [0.7, 850]], q: 7, gain: 1.2 },
      { at: [[0, 3300], [0.7, 2700]], q: 9, gain: 0.3 }
    ]);
    for (const detune of [-5, 6]) {
      const cord = v.osc("sawtooth", pitch, detune);
      v.wobble(cord.frequency, [[0, 7], [0.78, 9]], [[0, 0], [0.35, 6], [0.78, 26]]);
      cord.connect(v.gain([[0, 0.5]])).connect(mouth.input);
    }
    v.noise(0, 0.78).connect(v.gain([[0, 0.05]])).connect(mouth.input);
    mouth.output.connect(v.gain([[0, 0], [0.07, 0.6], [0.3, 1], [0.6, 0.5], [0.78, 0]])).connect(v.filter("lowpass", [[0, 4200]])).connect(v.out);
  }],

  purr: [0.5, (v, p) => {
    const breath = v.gain([[0, 0], [0.2, 1], [0.62, 0.75], [0.72, 0.4], [0.9, 0.95], [1.35, 0]]);
    const flutter = v.gain([[0, 0.5]]);
    v.wobble(flutter.gain, [[0, 25 * p], [0.65, 24 * p], [0.75, 21 * p], [1.35, 20 * p]], [[0, 0.5]], "triangle");
    v.noise(0, 1.35).connect(v.filter("bandpass", [[0, 260], [0.65, 330], [0.75, 210], [1.35, 190]], 0.9)).connect(v.gain([[0, 1.5]])).connect(flutter);
    v.osc("sawtooth", [[0, 78 * p], [0.65, 82 * p], [0.75, 68 * p], [1.35, 66 * p]]).connect(v.filter("lowpass", [[0, 420]])).connect(v.gain([[0, 0.6]])).connect(flutter);
    flutter.connect(breath).connect(v.out);
  }],

  roar: [2.2, (v, p) => {
    const contour: Points = [[0, 85], [0.22, 158], [0.6, 142], [1.1, 96], [1.45, 58]];
    const throat = v.shaper(3.2);
    const growl = v.gain([[0, 0.62]]);
    v.wobble(growl.gain, [[0, 24], [0.4, 37], [1.45, 19]], [[0, 0.15], [0.3, 0.38], [1.45, 0.45]], "triangle");
    for (const [ratio, detune, level] of [[1, -14, 0.34], [1, 13, 0.34], [1.5, 7, 0.16], [0.5, 0, 0.42], [2.02, -9, 0.12]] as const) {
      const saw = v.osc("sawtooth", contour.map(([t, f]) => [t, f * ratio * p] as const), detune);
      v.wobble(saw.frequency, [[0, 31], [1.45, 23]], [[0, 5 * ratio], [0.5, 13 * ratio], [1.45, 6 * ratio]]);
      saw.connect(v.gain([[0, level]])).connect(growl);
    }
    v.noise(0, 1.45).connect(v.filter("bandpass", [[0, 500], [0.3, 1300], [1.45, 420]], 0.6)).connect(v.gain([[0, 0.25], [0.3, 0.75], [1.45, 0.5]])).connect(growl);
    const mouth = v.mouth([
      { at: [[0, 260], [0.28, 780], [0.7, 700], [1.45, 300]], q: 2.2, gain: 1.3 },
      { at: [[0, 700], [0.28, 1350], [0.7, 1150], [1.45, 620]], q: 3, gain: 0.8 },
      { at: [[0, 2300], [0.28, 2700], [1.45, 2100]], q: 4, gain: 0.25 }
    ]);
    growl.connect(throat).connect(mouth.input);
    throat.connect(v.filter("lowpass", [[0, 210]])).connect(v.gain([[0, 0.6]])).connect(mouth.output);
    mouth.output.connect(v.gain([[0, 0], [0.1, 0.55], [0.26, 1], [0.75, 0.9], [1.45, 0]])).connect(v.filter("lowpass", [[0, 3600]])).connect(v.out);
  }],

  burp: [0.75, (v, p) => {
    const mouth = v.mouth([
      { at: [[0, 330], [0.12, 620], [0.4, 520], [0.62, 300]], q: 3, gain: 1.6 },
      { at: [[0, 800], [0.12, 1100], [0.62, 750]], q: 4, gain: 0.8 }
    ]);
    const bubbles = v.gain([[0, 0.6]]);
    v.wobble(bubbles.gain, [[0, 34], [0.25, 27], [0.62, 15]], [[0, 0.4]], "square");
    const belly = v.osc("sawtooth", [[0, 82 * p], [0.1, 128 * p], [0.35, 104 * p], [0.62, 62 * p]]);
    v.wobble(belly.frequency, [[0, 43], [0.62, 21]], [[0, 16], [0.62, 22]]);
    belly.connect(bubbles);
    v.noise(0, 0.62).connect(v.gain([[0, 0.2]])).connect(bubbles);
    // The square wave would click without this.
    bubbles.connect(v.filter("lowpass", [[0, 1800]])).connect(mouth.input);
    mouth.output.connect(v.gain([[0, 0], [0.03, 1], [0.4, 0.85], [0.62, 0]])).connect(v.out);
  }],

  // Fur sliding down glass: a sticky chirp, a pause, a longer slide.
  squeak: [0.26, (v, p) => {
    for (const [pitch, envelope] of [
      [[[0, 720], [0.07, 1180], [0.2, 980]], [[0, 0], [0.02, 0.8], [0.14, 0.6], [0.2, 0]]],
      [[[0.26, 1240], [0.42, 1020], [0.62, 1130], [0.95, 610]], [[0.26, 0], [0.3, 1], [0.7, 0.7], [0.95, 0]]]
    ] as [Points, Points][]) {
      const from = pitch[0]![0];
      const to = pitch[pitch.length - 1]![0];
      const level = v.gain(envelope);
      for (const [ratio, amount] of [[1, 0.8], [2, 0.2]] as const) {
        const skin = v.osc("triangle", pitch.map(([t, f]) => [t, f * ratio * p] as const));
        v.wobble(skin.frequency, [[from, 58], [to, 31]], [[from, 45 * ratio], [to, 90 * ratio]]);
        skin.connect(v.gain([[0, amount]])).connect(level);
      }
      level.connect(v.filter("lowpass", [[0, 3000]])).connect(v.out);
    }
  }],

  chomp: [0.72, (v, p) => {
    for (const at of [0, 0.23, 0.44]) {
      v.osc("sine", [[at, 260 * p], [at + 0.05, 120 * p], [at + 0.12, 85 * p]]).connect(v.gain([[at, 0], [at + 0.005, 0.9], [at + 0.12, 0]])).connect(v.out);
      v.noise(at, at + 0.14).connect(v.filter("bandpass", [[at, 1900], [at + 0.04, 900], [at + 0.14, 420]], 1.1)).connect(v.gain([[at, 0], [at + 0.004, 1.5], [at + 0.03, 0.35], [at + 0.055, 0.9], [at + 0.14, 0]])).connect(v.out);
    }
  }],

  tada: [0.5, (v) => {
    const brass = (note: number, from: number, to: number, level: number): void => {
      const horn = v.filter("lowpass", [[from, 500], [from + 0.06, 2900], [to, 900]], 1);
      for (const detune of [-7, 7]) {
        const pipe = v.osc("sawtooth", [[from, note * 0.97], [from + 0.04, note], [to, note]], detune);
        if (to - from > 0.4) v.wobble(pipe.frequency, [[from, 6], [to, 6]], [[from, 0], [from + 0.3, note * 0.008], [to, note * 0.012]]);
        pipe.connect(horn);
      }
      horn.connect(v.gain([[from, 0], [from + 0.02, level], [from + (to - from) * 0.6, level * 0.7], [to, 0]])).connect(v.out);
    };
    for (const note of [261.6, 329.6, 392]) brass(note, 0, 0.15, 0.2);
    for (const note of [261.6, 392, 523.3, 659.3]) brass(note, 0.18, 1.25, 0.19);
    v.noise(0.18, 0.9).connect(v.filter("highpass", [[0, 4500]])).connect(v.gain([[0.18, 0], [0.19, 0.16], [0.9, 0]])).connect(v.out);
  }],

  // Honk in, tiny whistle out.
  snore: [0.55, (v, p) => {
    const flap = v.gain([[0, 0.5]]);
    v.wobble(flap.gain, [[0, 19], [0.65, 29]], [[0, 0.5]], "sawtooth");
    v.noise(0, 0.72).connect(v.filter("bandpass", [[0, 380], [0.65, 720]], 1.6)).connect(v.gain([[0, 1.5]])).connect(flap);
    v.osc("sawtooth", [[0, 88 * p], [0.72, 118 * p]]).connect(v.filter("lowpass", [[0, 600]])).connect(v.gain([[0, 0.6]])).connect(flap);
    flap.connect(v.filter("lowpass", [[0, 1600]])).connect(v.gain([[0, 0], [0.3, 0.7], [0.62, 1], [0.72, 0]])).connect(v.out);
    const whistle = v.osc("sine", [[0.85, 980 * p], [1, 1240 * p], [1.45, 620 * p]]);
    v.wobble(whistle.frequency, [[0.85, 9], [1.45, 7]], [[0.85, 25]]);
    whistle.connect(v.gain([[0.85, 0], [0.97, 0.2], [1.45, 0]])).connect(v.out);
    v.noise(0.82, 1.45).connect(v.filter("bandpass", [[0.82, 1100], [1.45, 700]], 1)).connect(v.gain([[0.82, 0], [1, 0.22], [1.45, 0]])).connect(v.out);
  }],

  // "Hrm. Mrm-mrmm." Complaining with his mouth shut.
  grumble: [0.62, (v, p) => {
    const mouth = v.mouth([
      { at: [[0, 280], [0.12, 430], [0.3, 260], [0.45, 460], [0.6, 280], [0.75, 400], [1, 240]], q: 3, gain: 1.7 },
      { at: [[0, 750], [0.12, 1050], [0.3, 700], [0.45, 950], [1, 650]], q: 5, gain: 0.5 }
    ]);
    const rattle = v.gain([[0, 0.65]]);
    v.wobble(rattle.gain, [[0, 29], [1, 23]], [[0, 0.35]], "triangle");
    v.osc("sawtooth", [[0, 92 * p], [0.12, 112 * p], [0.3, 84 * p], [0.45, 104 * p], [0.6, 82 * p], [0.75, 92 * p], [1, 66 * p]]).connect(rattle);
    v.noise(0, 1).connect(v.gain([[0, 0.12]])).connect(rattle);
    rattle.connect(mouth.input);
    mouth.output.connect(v.gain([[0, 0], [0.05, 1], [0.24, 0.8], [0.3, 0.12], [0.38, 0.9], [0.56, 0.7], [0.6, 0.35], [0.68, 0.8], [1, 0]])).connect(v.out);
  }],

  tap: [0.5, (v, p) => {
    v.osc("sine", [[0, 880 * p], [0.02, 520 * p], [0.08, 430 * p]]).connect(v.gain([[0, 0], [0.003, 1], [0.08, 0]])).connect(v.out);
    v.noise(0, 0.03).connect(v.filter("bandpass", [[0, 1700]], 1)).connect(v.gain([[0, 0], [0.002, 0.8], [0.03, 0]])).connect(v.out);
  }],

  swipe: [0.6, (v, p) => {
    v.noise(0, 0.34).connect(v.filter("bandpass", [[0, 450 * p], [0.13, 2600 * p], [0.34, 500 * p]], 1.4)).connect(v.gain([[0, 0], [0.12, 1.5], [0.34, 0]])).connect(v.out);
    v.osc("sine", [[0, 150], [0.12, 330], [0.34, 110]]).connect(v.gain([[0, 0], [0.12, 0.25], [0.34, 0]])).connect(v.out);
  }]
};

/** Compressor, then a soft clipper that cannot exceed 0.95, then the user's volume. */
function createMaster(ctx: BaseAudioContext): { input: AudioNode; volume: GainNode } {
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -12;
  limiter.knee.value = 8;
  limiter.ratio.value = 12;
  limiter.attack.value = 0.003;
  limiter.release.value = 0.16;
  const clip = ctx.createWaveShaper();
  clip.curve = tanhCurve(1.1, 0.95);
  const volume = ctx.createGain();
  limiter.connect(clip).connect(volume).connect(ctx.destination);
  return { input: limiter, volume };
}

function schedule(ctx: BaseAudioContext, destination: AudioNode, name: SoundName, start: number, done: (voice: Voice) => void): Voice {
  const [gain, recipe] = RECIPES[name];
  const voice = new Voice(ctx, destination, start, gain);
  recipe(voice, 0.95 + Math.random() * 0.1);
  voice.finish(() => done(voice));
  return voice;
}

/** Same signal path as createSound, for offline checks. */
export function renderInto(ctx: BaseAudioContext, name: SoundName, volume: number): void {
  const master = createMaster(ctx);
  master.volume.gain.value = volume;
  schedule(ctx, master.input, name, 0, () => undefined);
}

export const SOUND_NAMES = Object.keys(RECIPES) as SoundName[];

export function createSound(): TigerSound {
  let ctx: AudioContext | undefined;
  let master: ReturnType<typeof createMaster> | undefined;
  let enabled = false;
  let volume = 0.4;
  const voices = new Set<Voice>();

  const silence = (): void => {
    if (!ctx) return;
    for (const voice of voices) voice.stop(ctx.currentTime);
  };

  const start = (name: SoundName): void => {
    if (!ctx || !master) return;
    if (voices.size >= MAX_VOICES) {
      const oldest = voices.values().next().value;
      if (oldest) { oldest.stop(ctx.currentTime); voices.delete(oldest); }
    }
    voices.add(schedule(ctx, master.input, name, ctx.currentTime + 0.01, (voice) => voices.delete(voice)));
  };

  return {
    arm() {
      try {
        if (!ctx) {
          ctx = new AudioContext();
          master = createMaster(ctx);
          master.volume.gain.value = volume;
        }
        if (ctx.state !== "running") void ctx.resume().catch(() => undefined);
      } catch { /* no audio device: a silent tiger is still a tiger */ }
    },
    play(name) {
      try {
        if (!enabled || !ctx) return;
        if (ctx.state === "running") { start(name); return; }
        const asked = performance.now();
        void ctx.resume().then(() => { if (enabled && performance.now() - asked < STALE_MS) start(name); }).catch(() => undefined);
      } catch { /* never let a joke break the page */ }
    },
    setEnabled(next) {
      enabled = next;
      try { if (!next) silence(); } catch { /* already gone */ }
    },
    setVolume(next) {
      volume = Number.isFinite(next) ? Math.max(0, Math.min(1, next)) : 0.4;
      try { if (ctx) master?.volume.gain.setTargetAtTime(volume, ctx.currentTime, 0.02); } catch { /* already gone */ }
    }
  };
}

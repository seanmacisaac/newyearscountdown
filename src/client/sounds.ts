interface Note {
  frequency: number;
  start: number;
  duration: number;
  volume?: number;
  type?: OscillatorType;
  glideTo?: number;
}

const C5 = 523.25;
const E5 = 659.25;
const G5 = 783.99;
const C6 = 1046.5;

const C4 = 261.63;
const D4 = 293.66;
const F4 = 349.23;
const G4 = 392;
const A4 = 440;
const D5 = 587.33;
const SECONDS_PER_BEAT = 0.6;
/** Frequency and length in beats. */
const AULD_LANG_SYNE: Array<[number, number]> = [
  [D5, 1],
  [C5, 1.5],
  [A4, 0.5],
  [A4, 1],
  [F4, 1],
  [G4, 1.5],
  [F4, 0.5],
  [G4, 1],
  [D5, 1],
  [C5, 1.5],
  [A4, 0.5],
  [A4, 1],
  [C5, 1],
  [D5, 3],
  [D5, 1],
  [C5, 1.5],
  [A4, 0.5],
  [A4, 1],
  [F4, 1],
  [G4, 1.5],
  [F4, 0.5],
  [G4, 1],
  [A4, 1],
  [F4, 1.5],
  [D4, 0.5],
  [D4, 1],
  [C4, 1],
  [F4, 3],
];

const MUSIC_VOLUME = 0.8;
const MUSIC_FADE_SECONDS = 0.6;

/** Every effect is synthesised, so none of them can fail to load on the night. */
export class Sounds {
  readonly context = new AudioContext();
  private readonly output: AudioNode;
  private readonly musicVolume: GainNode;
  private stopCurrentMusic = () => {};
  private musicRequest = 0;
  private musicMuted = false;

  constructor() {
    const compressor = this.context.createDynamicsCompressor();
    compressor.connect(this.context.destination);
    this.output = compressor;
    this.musicVolume = this.context.createGain();
    this.musicVolume.gain.value = MUSIC_VOLUME;
    this.musicVolume.connect(compressor);
  }

  /** Plays a clip from public/anthems, joining it `offset` seconds in. Resolves to whether it plays. */
  async playMusic(name: string, offset = 0): Promise<boolean> {
    this.stopMusic();
    const request = this.musicRequest;
    const startedAt = performance.now();
    try {
      const response = await fetch(`/anthems/${name}.m4a`);
      if (!response.ok) return false;
      const buffer = await this.context.decodeAudioData(
        await response.arrayBuffer(),
      );
      const position = offset + (performance.now() - startedAt) / 1_000;
      if (request !== this.musicRequest || position >= buffer.duration)
        return false;
      const source = this.context.createBufferSource();
      const fade = this.context.createGain();
      source.buffer = buffer;
      source.connect(fade).connect(this.musicVolume);
      source.start(0, position);
      this.stopCurrentMusic = () => {
        const now = this.context.currentTime;
        fade.gain.setValueAtTime(1, now);
        fade.gain.linearRampToValueAtTime(0, now + MUSIC_FADE_SECONDS);
        source.stop(now + MUSIC_FADE_SECONDS);
      };
      return true;
    } catch (error) {
      console.warn(`Could not play ${name}`, error);
      return false;
    }
  }

  stopMusic(): void {
    this.musicRequest++;
    this.stopCurrentMusic();
    this.stopCurrentMusic = () => {};
  }

  /** Mutes the anthems only; the alarm and countdown always sound. Returns the new state. */
  toggleMusic(): boolean {
    this.musicMuted = !this.musicMuted;
    this.musicVolume.gain.value = this.musicMuted ? 0 : MUSIC_VOLUME;
    return this.musicMuted;
  }

  /** Browsers only allow audio to start from a click or key press. */
  async unlock(): Promise<void> {
    await this.context.resume();
  }

  private play(notes: Note[]): void {
    const base = this.context.currentTime + 0.02;
    for (const {
      frequency,
      start,
      duration,
      volume = 0.3,
      type = "square",
      glideTo,
    } of notes) {
      const oscillator = this.context.createOscillator();
      const gain = this.context.createGain();
      const from = base + start;
      const until = from + duration;
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, from);
      if (glideTo)
        oscillator.frequency.exponentialRampToValueAtTime(glideTo, until);
      gain.gain.setValueAtTime(0.0001, from);
      gain.gain.exponentialRampToValueAtTime(volume, from + 0.015);
      gain.gain.setValueAtTime(volume, Math.max(from + 0.015, until - 0.06));
      gain.gain.exponentialRampToValueAtTime(0.0001, until);
      oscillator.connect(gain).connect(this.output);
      oscillator.start(from);
      oscillator.stop(until);
    }
  }

  private noise(
    start: number,
    duration: number,
    volume: number,
    cutoff: number,
  ): void {
    const { context } = this;
    const buffer = context.createBuffer(
      1,
      context.sampleRate * duration,
      context.sampleRate,
    );
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) {
      samples[i] = (Math.random() * 2 - 1) * (1 - i / samples.length) ** 3;
    }
    const source = context.createBufferSource();
    source.buffer = buffer;
    const filter = context.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = cutoff;
    const gain = context.createGain();
    gain.gain.value = volume;
    source.connect(filter).connect(gain).connect(this.output);
    source.start(context.currentTime + start);
  }

  /** Air horn, slide whistles, then a galloping "come here!" bugle call. */
  alarm(): void {
    const horn = (start: number, duration: number): Note[] =>
      [370, 466, 554].map((frequency) => ({
        frequency: frequency * 1.06,
        glideTo: frequency,
        start,
        duration,
        volume: 0.4,
        type: "sawtooth",
      }));
    const whistles: Note[] = [0, 0.4, 0.8].map((offset) => ({
      frequency: 500,
      glideTo: 2_200,
      start: 2 + offset,
      duration: 0.35,
      type: "triangle",
      volume: 0.5,
    }));
    const call = [C5, C5, C5, E5, G5, G5, E5, G5, C6].map((frequency, i) => ({
      frequency,
      start: 3.4 + i * 0.16,
      duration: i === 8 ? 1.1 : 0.14,
      volume: 0.35,
    }));
    this.play([
      ...horn(0, 0.25),
      ...horn(0.35, 0.25),
      ...horn(0.7, 1.1),
      ...whistles,
      ...call,
    ]);
  }

  /** The chorus, for when there's no recording to play. */
  auldLangSyne(): void {
    let start = 0;
    const melody = AULD_LANG_SYNE.map(([frequency, beats]) => {
      const note: Note = {
        frequency,
        start: start * SECONDS_PER_BEAT,
        duration: beats * SECONDS_PER_BEAT * 0.95,
        type: "triangle",
        volume: 0.35,
      };
      start += beats;
      return note;
    });
    this.play(
      melody.flatMap((note) => [
        note,
        { ...note, frequency: note.frequency / 2 },
      ]),
    );
  }

  quizReveal(): void {
    this.play([
      {
        frequency: G5,
        start: 0,
        duration: 0.14,
        type: "triangle",
        volume: 0.4,
      },
      {
        frequency: C6,
        start: 0.15,
        duration: 0.5,
        type: "triangle",
        volume: 0.4,
      },
    ]);
  }

  tick(secondsLeft: number): void {
    const urgent = secondsLeft <= 3;
    this.play([
      {
        frequency: urgent ? 1_320 : 880,
        start: 0,
        duration: urgent ? 0.3 : 0.15,
        volume: 0.5,
      },
    ]);
    this.noise(0, 0.25, 0.9, 180);
  }

  fanfare(): void {
    const melody: Array<[number, number, number]> = [
      [G5, 0, 0.15],
      [G5, 0.17, 0.15],
      [G5, 0.34, 0.15],
      [C6, 0.52, 0.5],
      [G5, 1.05, 0.25],
      [C6, 1.32, 1.6],
    ];
    this.play(
      melody.flatMap(([frequency, start, duration]) =>
        [1, 0.75, 0.5].map((ratio) => ({
          frequency: frequency * ratio,
          start,
          duration,
          volume: 0.22,
          type: "sawtooth" as const,
        })),
      ),
    );
    for (let i = 0; i < 14; i++)
      this.noise(0.5 + i * 0.45 + Math.random() * 0.3, 1.2, 1.1, 900);
  }
}

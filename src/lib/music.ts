// public/music.mp3 байвал түүнийг тоглуулна.
// Байхгүй бол хөгжмийн хайрцаг шиг зөөлөн аялгууг WebAudio-оор үүсгэнэ.

const NOTE = (n: number) => 440 * Math.pow(2, (n - 69) / 12);
// C – Am – F – G (дөрвөн аккорд), MIDI дугаараар
const CHORDS = [
  [60, 64, 67, 72],
  [57, 60, 64, 69],
  [53, 57, 60, 65],
  [55, 59, 62, 67],
];
const PATTERN = [0, 1, 2, 3, 2, 1, 2, 3];
const MELODY = [76, 0, 74, 0, 72, 0, 0, 0, 72, 0, 71, 0, 69, 0, 0, 0, 69, 0, 72, 0, 77, 0, 76, 0, 74, 0, 0, 0, 71, 0, 0, 0];

export class Music {
  private audio: HTMLAudioElement | null = null;
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private muted = false;
  started = false;

  constructor(private src: string) {}

  async start() {
    if (this.started) return;
    this.started = true;
    try {
      const a = new Audio(this.src);
      a.loop = true;
      a.volume = 0;
      await a.play();
      this.audio = a;
      const fade = setInterval(() => {
        if (!this.audio) return clearInterval(fade);
        this.audio.volume = Math.min(0.55, this.audio.volume + 0.03);
        if (this.audio.volume >= 0.55) clearInterval(fade);
      }, 120);
    } catch {
      this.startSynth();
    }
  }

  private startSynth() {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    this.ctx = ctx;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0, ctx.currentTime);
    master.gain.linearRampToValueAtTime(this.muted ? 0 : 0.22, ctx.currentTime + 3);
    this.master = master;

    // Зөөлөн цуурай
    const delay = ctx.createDelay();
    delay.delayTime.value = 0.38;
    const fb = ctx.createGain();
    fb.gain.value = 0.35;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 2200;
    delay.connect(fb).connect(lp).connect(delay);
    master.connect(ctx.destination);
    delay.connect(master);

    const play = (midi: number, time: number, vol: number, len: number) => {
      const o1 = ctx.createOscillator();
      const o2 = ctx.createOscillator();
      const g = ctx.createGain();
      o1.type = "sine";
      o2.type = "triangle";
      o1.frequency.value = NOTE(midi);
      o2.frequency.value = NOTE(midi) * 2;
      const g2 = ctx.createGain();
      g2.gain.value = 0.15;
      o1.connect(g);
      o2.connect(g2).connect(g);
      g.gain.setValueAtTime(0, time);
      g.gain.linearRampToValueAtTime(vol, time + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0008, time + len);
      g.connect(master);
      g.connect(delay);
      o1.start(time);
      o2.start(time);
      o1.stop(time + len + 0.05);
      o2.stop(time + len + 0.05);
    };

    const STEP = 0.36;
    let next = ctx.currentTime + 0.2;
    let i = 0;
    this.timer = setInterval(() => {
      while (next < ctx.currentTime + 0.4) {
        const chord = CHORDS[Math.floor(i / 8) % CHORDS.length];
        play(chord[PATTERN[i % 8]] - 12, next, 0.22, 2.2);
        const m = MELODY[i % MELODY.length];
        if (m) play(m, next, 0.16, 2.8);
        next += STEP;
        i++;
      }
    }, 100);
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.audio) this.audio.muted = this.muted;
    if (this.master && this.ctx)
      this.master.gain.linearRampToValueAtTime(this.muted ? 0 : 0.22, this.ctx.currentTime + 0.4);
    return this.muted;
  }

  stop() {
    this.audio?.pause();
    if (this.timer) clearInterval(this.timer);
    this.ctx?.close();
  }
}

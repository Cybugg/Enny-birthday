"use client";

/**
 * Web Audio engine. HTMLAudio volume is read-only on iOS, so every
 * element is routed through a GainNode to allow fades everywhere.
 */
type Listener = (muted: boolean) => void;

class AudioEngine {
  ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private bdayGain: GainNode | null = null;
  private music: HTMLAudioElement | null = null;
  private bday: HTMLAudioElement | null = null;
  private pops: AudioBuffer[] = [];
  private listeners = new Set<Listener>();
  muted = false;

  /** Must be called inside a user gesture (pointerdown / click). */
  unlock() {
    if (typeof window === "undefined") return;
    if (!this.ctx) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new Ctor();
      this.master = this.ctx.createGain();
      this.master.connect(this.ctx.destination);

      this.music = this.makeEl("/audio/back2u.mp3", true);
      this.musicGain = this.route(this.music, 0);

      this.bday = this.makeEl("/audio/happy-birthday.mp3", false);
      this.bdayGain = this.route(this.bday, 0);

      this.loadPops();

      document.addEventListener("visibilitychange", () => {
        if (!this.ctx) return;
        if (document.hidden) this.ctx.suspend();
        else this.ctx.resume();
      });
    }
    if (this.ctx.state === "suspended") this.ctx.resume();
  }

  private makeEl(src: string, loop: boolean) {
    const el = new Audio(src);
    el.loop = loop;
    el.preload = "auto";
    el.crossOrigin = "anonymous";
    el.setAttribute("playsinline", "");
    return el;
  }

  private route(el: HTMLAudioElement, initial: number) {
    const ctx = this.ctx!;
    const src = ctx.createMediaElementSource(el);
    const g = ctx.createGain();
    g.gain.value = initial;
    src.connect(g).connect(this.master!);
    return g;
  }

  private async loadPops() {
    const ctx = this.ctx!;
    const files = [1, 2, 3, 4, 5].map((n) => `/audio/pop${n}.mp3`);
    for (const f of files) {
      try {
        const buf = await fetch(f).then((r) => r.arrayBuffer());
        this.pops.push(await ctx.decodeAudioData(buf));
      } catch {
        /* sound is a bonus, never a blocker */
      }
    }
  }

  private ramp(g: GainNode | null, to: number, sec: number) {
    if (!g || !this.ctx) return;
    const now = this.ctx.currentTime;
    g.gain.cancelScheduledValues(now);
    g.gain.setValueAtTime(g.gain.value, now);
    g.gain.linearRampToValueAtTime(to, now + sec);
  }

  startMusic() {
    this.music?.play().catch(() => {});
  }

  pauseMusic() {
    this.music?.pause();
  }

  fadeMusic(to: number, sec = 1.5) {
    this.ramp(this.musicGain, to, sec);
  }

  /** Crossfade Back 2 U -> Happy Birthday for the finale. */
  toBirthday() {
    if (!this.bday) return;
    this.bday.currentTime = 0;
    this.bday.play().catch(() => {});
    this.ramp(this.bdayGain, 0.9, 1.2);
    this.ramp(this.musicGain, 0, 2.5);
    window.setTimeout(() => this.music?.pause(), 2600);
    this.bday.onended = () => {
      this.startMusic();
      this.ramp(this.musicGain, 0.55, 3);
    };
  }

  /** Back to Back 2 U (used when candles are relit). */
  toMusic() {
    this.ramp(this.bdayGain, 0, 1);
    window.setTimeout(() => this.bday?.pause(), 1100);
    this.startMusic();
    this.ramp(this.musicGain, 0.6, 2);
  }

  pop() {
    if (!this.ctx || !this.pops.length || this.muted) return;
    const s = this.ctx.createBufferSource();
    s.buffer = this.pops[Math.floor(Math.random() * this.pops.length)];
    s.playbackRate.value = 0.85 + Math.random() * 0.4;
    const g = this.ctx.createGain();
    g.gain.value = 0.9;
    s.connect(g).connect(this.master!);
    s.start();
  }

  setMuted(m: boolean) {
    this.muted = m;
    this.ramp(this.master, m ? 0 : 1, 0.4);
    this.listeners.forEach((l) => l(m));
  }

  toggle() {
    this.setMuted(!this.muted);
  }

  subscribe(l: Listener) {
    this.listeners.add(l);
    return () => {
      this.listeners.delete(l);
    };
  }
}

export const audio = new AudioEngine();

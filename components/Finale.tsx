"use client";

import { useEffect, useRef, useState } from "react";
import confetti from "canvas-confetti";
import { getLenis, gsap, riseChars, ScrollTrigger, whenFontsReady } from "@/lib/motion";
import { audio } from "@/lib/audio";
import { FROM, HER } from "@/lib/content";

/* x%, bottom%: sitting on the cake's top frosting */
const CANDLES: [number, number][] = [
  [30, 61],
  [40, 63.5],
  [50, 64.5],
  [60, 63.5],
  [70, 61],
];
const COLORS = ["#ffd97a", "#e8b94a", "#f2e5cf", "#7d1a2a", "#b07a52", "#e98aa0"];

export default function Finale() {
  const sec = useRef<HTMLElement>(null);
  const [lit, setLit] = useState<boolean[]>(() => CANDLES.map(() => true));
  const [listening, setListening] = useState(false);
  const [celebrated, setCelebrated] = useState(false);
  const litRef = useRef(lit);
  litRef.current = lit;
  const micStop = useRef<(() => void) | null>(null);
  const confettiTimer = useRef<number | null>(null);

  useEffect(() => {
    let ctx: gsap.Context | undefined;
    whenFontsReady(() => {
      ctx = gsap.context(() => {
        riseChars(sec.current!.querySelector(".wish-head")!);
        gsap.from(".cake-wrap", {
          y: 60,
          opacity: 0,
          scale: 0.9,
          duration: 1.4,
          ease: "expo.out",
          scrollTrigger: { trigger: ".cake-wrap", start: "top 85%" },
        });
        gsap.from(".candle", {
          scaleY: 0,
          transformOrigin: "50% 100%",
          duration: 0.7,
          stagger: 0.1,
          ease: "back.out(2)",
          scrollTrigger: { trigger: ".cake-wrap", start: "top 70%" },
        });
      }, sec);
    });
    return () => {
      ctx?.revert();
      micStop.current?.();
      if (confettiTimer.current) window.clearInterval(confettiTimer.current);
    };
  }, []);

  const blowOut = (i: number) => {
    if (!litRef.current[i]) return;
    const next = [...litRef.current];
    next[i] = false;
    litRef.current = next;
    setLit(next);
    navigator.vibrate?.(12);
    // smoke wisps
    const candle = sec.current!.querySelectorAll<HTMLElement>(".candle")[i];
    for (let k = 0; k < 3; k++) {
      const s = document.createElement("span");
      s.className = "smoke";
      candle.appendChild(s);
      gsap.fromTo(
        s,
        { y: 0, x: 0, opacity: 0.7, scale: 0.6 },
        {
          y: -70 - k * 20,
          x: gsap.utils.random(-14, 14),
          opacity: 0,
          scale: 2.4,
          duration: 1.6 + k * 0.3,
          delay: k * 0.12,
          ease: "power1.out",
          onComplete: () => s.remove(),
        },
      );
    }
    if (next.every((l) => !l)) window.setTimeout(celebrate, 700);
  };

  const blowNext = () => {
    const i = litRef.current.findIndex(Boolean);
    if (i >= 0) blowOut(i);
  };

  const startMic = async () => {
    if (listening) return;
    try {
      audio.unlock();
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: false },
      });
      const ctx = audio.ctx!;
      const src = ctx.createMediaStreamSource(stream);
      const an = ctx.createAnalyser();
      an.fftSize = 1024;
      src.connect(an);
      const buf = new Float32Array(an.fftSize);
      let streak = 0;
      let raf = 0;
      audio.fadeMusic(0.25, 0.6); // keep the speaker from "blowing" for her
      setListening(true);

      const loop = () => {
        an.getFloatTimeDomainData(buf);
        let sum = 0;
        for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
        const rms = Math.sqrt(sum / buf.length);
        streak = rms > 0.09 ? streak + 1 : Math.max(0, streak - 1);
        if (streak > 5) {
          blowNext();
          streak = 0;
        }
        if (litRef.current.some(Boolean)) raf = requestAnimationFrame(loop);
        else stop();
      };
      const stop = () => {
        cancelAnimationFrame(raf);
        stream.getTracks().forEach((t) => t.stop());
        src.disconnect();
        setListening(false);
        micStop.current = null;
      };
      micStop.current = stop;
      loop();
    } catch {
      setListening(false); // no mic / denied, tapping still works
    }
  };

  function fireConfetti() {
    const end = Date.now() + 2600;
    const frame = () => {
      confetti({ particleCount: 5, angle: 60, spread: 70, origin: { x: 0, y: 0.75 }, colors: COLORS, zIndex: 110 });
      confetti({ particleCount: 5, angle: 120, spread: 70, origin: { x: 1, y: 0.75 }, colors: COLORS, zIndex: 110 });
      if (Date.now() < end) requestAnimationFrame(frame);
    };
    frame();
    confetti({
      particleCount: 160,
      spread: 110,
      startVelocity: 48,
      origin: { y: 0.55 },
      colors: COLORS,
      scalar: 1.1,
      zIndex: 110,
    });
  }

  function celebrate() {
    setCelebrated(true);
    audio.toBirthday();
    navigator.vibrate?.([40, 60, 40, 60, 120]);
    fireConfetti();
    if (confettiTimer.current) window.clearInterval(confettiTimer.current);
    confettiTimer.current = window.setInterval(() => {
      confetti({ particleCount: 40, spread: 90, origin: { x: Math.random(), y: 0.2 }, colors: COLORS, gravity: 0.6, zIndex: 110 });
    }, 2600);
    window.setTimeout(() => {
      if (confettiTimer.current) window.clearInterval(confettiTimer.current);
    }, 26000);

    requestAnimationFrame(() => {
      const h = sec.current!.querySelector<HTMLElement>(".hbd")!;
      h.style.display = "grid";
      ScrollTrigger.refresh();
      riseChars(h.querySelector(".hbd-title")!, false);
      gsap.from(h.querySelectorAll(".hbd-love, .hbd-from, .btn-ghost"), {
        opacity: 0,
        y: 20,
        duration: 1.2,
        stagger: 0.35,
        delay: 1,
      });
      getLenis()?.scrollTo(h, { offset: -window.innerHeight * 0.25, duration: 1.6 });
    });
  }

  const relight = () => {
    const all = CANDLES.map(() => true);
    litRef.current = all;
    setLit(all);
    setCelebrated(false);
    if (confettiTimer.current) window.clearInterval(confettiTimer.current);
    audio.toMusic();
    const h = sec.current!.querySelector<HTMLElement>(".hbd")!;
    h.style.display = "none";
    ScrollTrigger.refresh();
  };

  return (
    <section ref={sec} className={`finale ${celebrated ? "dark" : ""}`}>
      <span className="eyebrow">The last chapter</span>
      <h2 className="wish-head">
        Make a <em>wish,</em> {HER}.
      </h2>

      <div className="cake-wrap">
        <svg viewBox="0 0 400 340" aria-hidden>
          <defs>
            <linearGradient id="rv" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#9a2335" />
              <stop offset="1" stopColor="#5e1220" />
            </linearGradient>
            <linearGradient id="rvSide" x1="0" x2="1">
              <stop offset="0" stopColor="#000" stopOpacity="0.35" />
              <stop offset="0.25" stopColor="#000" stopOpacity="0" />
              <stop offset="0.75" stopColor="#000" stopOpacity="0" />
              <stop offset="1" stopColor="#000" stopOpacity="0.4" />
            </linearGradient>
            <radialGradient id="plate" cx="0.5" cy="0.4" r="0.6">
              <stop offset="0" stopColor="#e8b94a" />
              <stop offset="1" stopColor="#7a5418" />
            </radialGradient>
          </defs>
          <ellipse cx="200" cy="312" rx="186" ry="22" fill="url(#plate)" />
          <ellipse cx="200" cy="306" rx="170" ry="16" fill="#2b1a10" opacity="0.5" />
          <rect x="60" y="130" width="280" height="170" fill="url(#rv)" />
          <rect x="60" y="188" width="280" height="10" fill="#f2e5cf" />
          <rect x="60" y="244" width="280" height="10" fill="#f2e5cf" />
          <ellipse cx="200" cy="300" rx="140" ry="18" fill="#5e1220" />
          <rect x="60" y="130" width="280" height="170" fill="url(#rvSide)" />
          <path
            d="M60 130 L60 160 Q68 176 76 160 L84 150 Q92 182 100 152 L118 146 Q126 170 134 148 L160 152 Q170 196 180 154 L206 150 Q214 172 222 150 L246 154 Q256 186 266 152 L288 148 Q296 168 304 150 L320 156 Q330 178 340 158 L340 130 Z"
            fill="#f6ead4"
          />
          <ellipse cx="200" cy="130" rx="140" ry="26" fill="#f6ead4" />
          <ellipse cx="200" cy="128" rx="128" ry="20" fill="#fffaf0" opacity="0.6" />
          {[
            [110, 126],
            [150, 140],
            [250, 140],
            [290, 124],
            [175, 116],
            [228, 118],
            [200, 146],
            [132, 132],
            [268, 132],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="3" fill={i % 2 ? "#7d1a2a" : "#e8b94a"} />
          ))}
        </svg>
        <div className="candles">
          {CANDLES.map(([x, b], i) => (
            <div key={i} className="candle" style={{ left: `${x}%`, bottom: `${b}%` }}>
              {lit[i] && <span className="flame" />}
              <button className="candle-hit" aria-label={`Blow out candle ${i + 1}`} onClick={() => blowOut(i)} data-cursor="blow" />
            </div>
          ))}
        </div>
      </div>

      {!celebrated && (
        <>
          <div className="blow-row">
            <button className={`btn-ghost ${listening ? "listening" : ""}`} onClick={startMic}>
              {listening ? "Blow now… 🌬" : "Blow with your mic"}
            </button>
          </div>
          <p className="blow-hint">or tap each flame</p>
        </>
      )}

      <div className="hbd">
        <h2 className="hbd-title">
          Happy birthday, <em style={{ color: "var(--gold-2)" }}>{HER}.</em>
        </h2>
        <p className="hbd-love">I love you.</p>
        <p className="hbd-from">yours, {FROM}</p>
        <button className="btn-ghost" onClick={relight}>
          Light the candles again
        </button>
      </div>
      <p className="footer-note">made with love · {new Date().getFullYear()}</p>
    </section>
  );
}

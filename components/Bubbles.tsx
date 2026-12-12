"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, riseChars, whenFontsReady } from "@/lib/motion";
import { audio } from "@/lib/audio";
import { CH3 } from "@/lib/content";

/* Hand-placed so bubbles never overlap on a phone (percent of stage) */
const SPOTS: [number, number][] = [
  [20, 18],
  [70, 14],
  [45, 40],
  [82, 48],
  [16, 62],
  [58, 76],
  [34, 88],
];

export default function Bubbles() {
  const sec = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [popped, setPopped] = useState<boolean[]>(() => CH3.trials.map(() => false));
  const count = popped.filter(Boolean).length;
  const total = CH3.trials.length;

  useEffect(() => {
    let ctx: gsap.Context | undefined;
    whenFontsReady(() => {
      ctx = gsap.context(() => {
        riseChars(sec.current!.querySelector(".display")!);
        gsap.from(".bubble", {
          scale: 0,
          opacity: 0,
          duration: 1,
          ease: "elastic.out(1, 0.55)",
          stagger: 0.08,
          scrollTrigger: { trigger: stage.current, start: "top 75%" },
        });
        gsap.utils.toArray<HTMLElement>(".bubble-float").forEach((b, i) => {
          gsap.to(b, {
            y: gsap.utils.random(-18, 18),
            x: gsap.utils.random(-12, 12),
            duration: gsap.utils.random(2.2, 3.6),
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
            delay: i * 0.2,
          });
        });
      }, sec);
    });
    return () => ctx?.revert();
  }, []);

  const pop = (i: number, el: HTMLElement) => {
    if (popped[i]) return;
    audio.pop();
    navigator.vibrate?.(15);

    // droplets
    const host = stage.current!;
    const r = el.getBoundingClientRect();
    const hr = host.getBoundingClientRect();
    const cx = r.left - hr.left + r.width / 2;
    const cy = r.top - hr.top + r.height / 2;
    for (let k = 0; k < 12; k++) {
      const d = document.createElement("span");
      d.className = "droplet";
      d.style.left = `${cx}px`;
      d.style.top = `${cy}px`;
      host.appendChild(d);
      const a = (k / 12) * Math.PI * 2;
      gsap.fromTo(
        d,
        { x: 0, y: 0, scale: 1, opacity: 1 },
        {
          x: Math.cos(a) * (r.width * 0.75),
          y: Math.sin(a) * (r.width * 0.75) + 20,
          scale: 0,
          opacity: 0,
          duration: 0.7,
          ease: "power3.out",
          onComplete: () => d.remove(),
        },
      );
    }
    gsap.killTweensOf(el);

    const next = [...popped];
    next[i] = true;
    setPopped(next);
  };

  useEffect(() => {
    if (count === total) {
      gsap.to(".ch3-done", { opacity: 1, y: 0, duration: 1, startAt: { y: 16 } });
    }
  }, [count, total]);

  return (
    <section ref={sec} className="ch3">
      <div className="ch3-top">
        <div className="ch-head">
          <span className="eyebrow">{CH3.label}</span>
          <h2 className="display">
            Still <em>standing.</em>
          </h2>
        </div>
        <p className="pop-count">
          {count < total ? `Pop the trials · ${count}/${total}` : "All cleared ✦"}
        </p>
      </div>

      <div ref={stage} className="bubble-stage">
        {CH3.trials.map((t, i) => {
          const [x, y] = SPOTS[i % SPOTS.length];
          return (
            <div key={t} className="bubble-float" style={{ position: "absolute", left: `${x}%`, top: `${y}%` }}>
              <button
                className={`bubble ${popped[i] ? "popped" : ""}`}
                data-cursor="pop"
                style={{ "--size": `clamp(84px, ${14 + (i % 3) * 2}vw, 150px)`, left: 0, top: 0 } as React.CSSProperties}
                onPointerDown={(e) => pop(i, e.currentTarget)}
                aria-label={`Pop ${t}`}
                disabled={popped[i]}
              >
                {t}
              </button>
            </div>
          );
        })}
      </div>

      <p className="phrases" aria-live="polite">
        {CH3.phrases.map((p, i) => (
          <span key={i} className={`${i < count ? "on" : ""} ${i >= 3 && i < count ? "gold" : ""}`}>
            {p}{" "}
          </span>
        ))}
      </p>
      <p className="ch3-done">Another year older. Still standing.</p>
    </section>
  );
}

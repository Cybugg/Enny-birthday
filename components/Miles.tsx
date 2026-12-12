"use client";

import { useEffect, useRef } from "react";
import { gsap, riseChars, scrubWords, SplitText, whenFontsReady } from "@/lib/motion";
import { CH2 } from "@/lib/content";

const PATH =
  "M60 30 C 260 40, 330 120, 250 190 S 40 260, 90 360 S 330 420, 300 510 S 120 600, 200 650";
const STOPS: [number, number, string][] = [
  [250, 190, CH2.stops[0]],
  [90, 360, CH2.stops[1]],
  [300, 510, CH2.stops[2]],
  [200, 650, CH2.stops[3]],
];

export default function Miles() {
  const sec = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    let ctx: gsap.Context | undefined;
    whenFontsReady(() => {
      ctx = gsap.context(() => {
        riseChars(sec.current!.querySelector(".ch2 .display")!);
        scrubWords(sec.current!.querySelector(".ch2 .lede")!);

        // Route draws itself as she scrolls
        const p = pathRef.current!;
        const len = p.getTotalLength();
        gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
        const tl = gsap.timeline({
          scrollTrigger: { trigger: ".route", start: "top 75%", end: "bottom 45%", scrub: 1 },
        });
        tl.to(p, { strokeDashoffset: 0, ease: "none", duration: 1 });
        gsap.utils.toArray<SVGGElement>(".stop").forEach((g, i) => {
          tl.from(g, { scale: 0, opacity: 0, transformOrigin: "center", duration: 0.12, ease: "back.out(3)" }, 0.2 + i * 0.25);
        });

        // Pinned quote: YOU ARE / SMART.
        const q = gsap.timeline({
          scrollTrigger: { trigger: ".quote", start: "top top", end: "+=150%", pin: true, scrub: 1 },
        });
        const s1 = SplitText.create(".quote-big .l1", { type: "chars" });
        const s2 = SplitText.create(".quote-big .l2", { type: "chars" });
        q.from(".quote-lead", { opacity: 0, y: 30, duration: 0.4 })
          .from(s1.chars, { yPercent: 120, opacity: 0, stagger: 0.05, duration: 0.5, ease: "power3.out" })
          .from(s2.chars, { scale: 2.6, opacity: 0, filter: "blur(16px)", stagger: 0.06, duration: 0.7, ease: "power3.out" })
          .from(".quote-tail", { opacity: 0, y: 20, duration: 0.4 })
          .to({}, { duration: 0.4 });
      }, sec);
    });
    return () => ctx?.revert();
  }, []);

  return (
    <div ref={sec}>
      <section className="ch2">
        <div className="ch2-grid">
          <div className="ch-head">
            <span className="eyebrow">{CH2.label}</span>
            <h2 className="display">
              Miles, <em>alone.</em>
            </h2>
            <p className="lede">{CH2.body}</p>
          </div>
          <div className="route">
            <svg viewBox="0 0 400 700" aria-hidden>
              <path d={PATH} fill="none" stroke="rgba(242,229,207,0.12)" strokeWidth="2" strokeDasharray="4 8" />
              <path ref={pathRef} d={PATH} fill="none" stroke="#ffd97a" strokeWidth="2.5" strokeLinecap="round" />
              {STOPS.map(([x, y, label], i) => (
                <g key={i} className="stop">
                  <circle cx={x} cy={y} r="14" fill="rgba(232,185,74,0.18)" />
                  <circle cx={x} cy={y} r="6" fill="#ffd97a" />
                  <text
                    x={x + (x > 200 ? -22 : 22)}
                    y={y + 5}
                    className="stop-label"
                    textAnchor={x > 200 ? "end" : "start"}
                  >
                    {label}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>
      </section>

      <section className="quote">
        <div>
          <p className="quote-lead">{CH2.quoteLead}</p>
          <h3 className="quote-big">
            <span className="line l1">You are</span>
            <span className="line l2 gold-solid">smart.</span>
          </h3>
          <p className="quote-tail">{CH2.quoteTail}</p>
        </div>
      </section>
    </div>
  );
}

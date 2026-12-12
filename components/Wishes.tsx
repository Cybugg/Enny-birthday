"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, riseChars, scrubWords, whenFontsReady } from "@/lib/motion";
import { audio } from "@/lib/audio";
import { CH4 } from "@/lib/content";

const NOTES = [
  { v: 1000, c: "n1000" },
  { v: 500, c: "n500" },
  { v: 200, c: "n200" },
];

const MILESTONES: [number, string][] = [
  [20000, "Small money. Keep going."],
  [100000, "Now we're talking."],
  [300000, "Shawarma for the whole year."],
  [600000, "Red velvet, every single day."],
  [1000000, "Millionaire Eniola. As it should be."],
];

export default function Wishes() {
  const sec = useRef<HTMLDivElement>(null);
  const rain = useRef<HTMLDivElement>(null);
  const [total, setTotal] = useState(0);
  const live = useRef(0);

  useEffect(() => {
    let ctx: gsap.Context | undefined;
    whenFontsReady(() => {
      ctx = gsap.context(() => {
        // Pinned: wishes light up one line at a time
        const lines = gsap.utils.toArray<HTMLElement>(".wish-line");
        const tl = gsap.timeline({
          scrollTrigger: { trigger: ".wishes", start: "top top", end: "+=220%", pin: true, scrub: 1 },
        });
        tl.from(".wish-title", { opacity: 0, y: 20, duration: 0.5 });
        lines.forEach((l) => {
          tl.fromTo(
            l,
            { opacity: 0.08, x: -30, filter: "blur(6px)" },
            { opacity: 1, x: 0, filter: "blur(0px)", duration: 0.6, ease: "power2.out" },
          );
        });
        tl.to({}, { duration: 0.6 });

        scrubWords(sec.current!.querySelector(".money-after")!);
        riseChars(sec.current!.querySelector(".money-big")!);
        gsap.from(".money-aside", {
          opacity: 0,
          y: 20,
          duration: 1,
          scrollTrigger: { trigger: ".money-aside", start: "top 85%" },
        });
      }, sec);
    });
    return () => ctx?.revert();
  }, []);

  const makeItRain = () => {
    audio.pop();
    navigator.vibrate?.(10);
    const host = rain.current!;
    const W = window.innerWidth;
    const H = window.innerHeight;
    let added = 0;
    const n = live.current > 60 ? 3 : 8;
    for (let i = 0; i < n; i++) {
      const pick = NOTES[Math.floor(Math.random() * NOTES.length)];
      added += pick.v;
      const el = document.createElement("div");
      el.className = `note ${pick.c}`;
      el.innerHTML = `<small>CBN</small><span>₦${pick.v.toLocaleString()}</span>`;
      host.appendChild(el);
      live.current++;
      const x0 = Math.random() * W - 60;
      gsap.set(el, { x: x0, y: -90, rotate: gsap.utils.random(-40, 40), rotateY: 0 });
      gsap.to(el, {
        y: H + 100,
        x: x0 + gsap.utils.random(-120, 120),
        rotate: `+=${gsap.utils.random(-220, 220)}`,
        rotateY: gsap.utils.random(-360, 360),
        duration: gsap.utils.random(2.4, 4.2),
        delay: i * 0.06,
        ease: "power1.in",
        onComplete: () => {
          el.remove();
          live.current--;
        },
      });
    }
    setTotal((t) => t + added);
  };

  const msg = [...MILESTONES].reverse().find(([v]) => total >= v)?.[1] ?? (total ? "More. She deserves more." : "");

  return (
    <div ref={sec}>
      <section className="wishes">
        <div className="wishes-inner">
          <span className="eyebrow">{CH4.label}</span>
          <p className="wish-title">{CH4.title}…</p>
          <div>
            {CH4.lines.map((l) => (
              <p key={l} className="wish-line">
                {l}
              </p>
            ))}
          </div>
        </div>
      </section>

      <section className="money">
        <p className="money-after">{CH4.after}</p>
        <p className="money-aside">{CH4.moneyAside}</p>
        <h3 className="money-big gold-solid">{CH4.moneyBig}</h3>
        <button className="rain-btn" onPointerDown={makeItRain} data-cursor="tap">
          Make it rain ₦
        </button>
        <p className="tally">₦{total.toLocaleString()}</p>
        <p className="tally-msg">{msg}</p>
      </section>
      <div ref={rain} className="rain-layer" style={{ perspective: 800 }} />
    </div>
  );
}

"use client";

import { useEffect, useRef } from "react";
import { gsap, riseChars, scrubWords, whenFontsReady } from "@/lib/motion";
import { CH1 } from "@/lib/content";

export default function ChapterOne() {
  const sec = useRef<HTMLElement>(null);

  useEffect(() => {
    let ctx: gsap.Context | undefined;
    whenFontsReady(() => {
      ctx = gsap.context(() => {
        riseChars(sec.current!.querySelector(".display")!);
        scrubWords(sec.current!.querySelector(".lede")!);
        riseChars(sec.current!.querySelector(".kicker")!);

        // Arch photo: curtain reveal + inner parallax
        gsap.fromTo(
          ".photo-wrap",
          { clipPath: "inset(100% 0% 0% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            ease: "none",
            scrollTrigger: { trigger: ".photo-wrap", start: "top 90%", end: "top 35%", scrub: 1 },
          },
        );
        gsap.fromTo(
          ".photo-wrap img",
          { yPercent: -8, scale: 1.2 },
          {
            yPercent: 8,
            scale: 1,
            ease: "none",
            scrollTrigger: { trigger: ".photo-wrap", start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      }, sec);
    });
    return () => ctx?.revert();
  }, []);

  return (
    <section ref={sec} className="ch1">
      <div className="ch1-grid">
        <div className="ch-head">
          <span className="eyebrow">{CH1.label}</span>
          <h2 className="display">
            Strong &amp; <em>hardworking.</em>
          </h2>
          <p className="lede">{CH1.body}</p>
          <p className="kicker">{CH1.kicker}</p>
        </div>
        <div className="photo-wrap">
          <img src="/img/photo-laugh.webp" alt="Eniola laughing" loading="eager" />
        </div>
      </div>
    </section>
  );
}

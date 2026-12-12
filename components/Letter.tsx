"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, riseChars, ScrollTrigger, whenFontsReady } from "@/lib/motion";
import { audio } from "@/lib/audio";
import { FROM, LETTER } from "@/lib/content";

export default function Letter() {
  const sec = useRef<HTMLElement>(null);
  const env = useRef<HTMLDivElement>(null);
  const letter = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let ctx: gsap.Context | undefined;
    whenFontsReady(() => {
      ctx = gsap.context(() => {
        riseChars(sec.current!.querySelector(".letter-title")!);
        gsap.from(env.current, {
          y: 80,
          rotate: -6,
          opacity: 0,
          duration: 1.4,
          ease: "expo.out",
          scrollTrigger: { trigger: env.current, start: "top 85%" },
        });
      }, sec);
    });
    return () => ctx?.revert();
  }, []);

  const openEnvelope = () => {
    if (open) return;
    setOpen(true);
    audio.pop();
    navigator.vibrate?.(25);
    const tl = gsap.timeline();
    tl.to(".seal", { scale: 1.25, duration: 0.15, ease: "power2.out" })
      .to(".seal", { scale: 0, rotate: 140, opacity: 0, duration: 0.35, ease: "back.in(2)" })
      .to(".tap-hint", { opacity: 0, duration: 0.3 }, "<")
      .to(".env-flap", { rotateX: 180, duration: 0.8, ease: "power3.inOut" })
      .set(".env-flap", { zIndex: 1 })
      .to(".env-paper", { yPercent: -70, duration: 0.8, ease: "power3.out" })
      .to(env.current, { y: 60, opacity: 0, scale: 0.9, duration: 0.6, ease: "power2.in" }, "+=0.15")
      .add(() => {
        env.current!.style.display = "none";
        const l = letter.current!;
        l.style.display = "block";
        ScrollTrigger.refresh();
        gsap.fromTo(
          l,
          { clipPath: "inset(0% 0% 100% 0%)", y: 30 },
          { clipPath: "inset(0% 0% 0% 0%)", y: 0, duration: 1.6, ease: "expo.out" },
        );
        gsap.from(l.querySelectorAll(".dear, p"), {
          opacity: 0,
          y: 18,
          duration: 1,
          stagger: 0.18,
          ease: "power2.out",
          delay: 0.3,
        });
        // Signature writes itself when she reaches it
        gsap.to(l.querySelector(".sig"), {
          clipPath: "inset(0 0% 0 0)",
          duration: 2.2,
          ease: "power2.inOut",
          scrollTrigger: { trigger: l.querySelector(".sig"), start: "top 90%" },
        });
      });
  };

  return (
    <section ref={sec} className="letter-sec">
      <span className="eyebrow">The letter</span>
      <h2 className="letter-title">
        In his <em>own words.</em>
      </h2>

      <div ref={env} className="envelope">
        <div className="env-back" />
        <div className="env-paper">for you</div>
        <div className="env-front" />
        <div className="env-flap" />
        <button className="seal" onClick={openEnvelope} aria-label="Break the seal" data-cursor="open">
          E
        </button>
      </div>
      <p className="tap-hint">tap the seal to open</p>

      <article ref={letter} className="letter">
        <p className="dear">Eniola,</p>
        {LETTER.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
        <p className="love">I love you.</p>
        <span className="sig">{FROM}</span>
      </article>
    </section>
  );
}

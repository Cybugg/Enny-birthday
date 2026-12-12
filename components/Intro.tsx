"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/motion";
import { audio } from "@/lib/audio";
import { HER, IMAGES } from "@/lib/content";

const HOLD_SECONDS = 1.3;

export default function Intro({ onOpen }: { onOpen: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const holdRef = useRef<HTMLButtonElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const holdTween = useRef<gsap.core.Tween | null>(null);
  const opened = useRef(false);
  const [pct, setPct] = useState(0);
  const [ready, setReady] = useState(false);
  const [gone, setGone] = useState(false);

  // Preload every image + fonts, animate the name in with progress
  useEffect(() => {
    let loaded = 0;
    const total = IMAGES.length + 1;
    const counter = { v: 0 };
    const bump = () => {
      loaded++;
      gsap.to(counter, {
        v: (loaded / total) * 100,
        duration: 0.6,
        ease: "power2.out",
        onUpdate: () => setPct(Math.round(counter.v)),
      });
    };
    IMAGES.forEach((src) => {
      const img = new Image();
      img.onload = img.onerror = bump;
      img.src = src;
    });
    document.fonts?.ready.then(bump);

    const letters = root.current!.querySelectorAll(".intro-name span");
    const tl = gsap.timeline();
    tl.to(".intro-for", { opacity: 1, y: 0, duration: 1, ease: "power3.out" }, 0.2).fromTo(
      letters,
      { opacity: 0, yPercent: 60, filter: "blur(12px)" },
      { opacity: 1, yPercent: 0, filter: "blur(0px)", duration: 1.4, ease: "expo.out", stagger: 0.09 },
      0.3,
    );

    const minTime = new Promise((r) => setTimeout(r, 2200));
    const allLoaded = new Promise<void>((r) => {
      const check = setInterval(() => {
        if (loaded >= total) {
          clearInterval(check);
          r();
        }
      }, 100);
      setTimeout(() => {
        clearInterval(check);
        r();
      }, 12000); // never trap her on the loader
    });
    Promise.all([minTime, allLoaded]).then(() => setReady(true));
    return () => {
      tl.kill();
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    gsap.to(".intro-count", { opacity: 0, duration: 0.5 });
    gsap.to(holdRef.current, { autoAlpha: 1, scale: 1, duration: 1, ease: "back.out(1.7)", startAt: { scale: 0.6 } });
    gsap.to(".hold-hint", { opacity: 1, duration: 1, delay: 0.4 });
  }, [ready]);

  const CIRC = 2 * Math.PI * 52;

  const startHold = (e: React.PointerEvent | React.KeyboardEvent) => {
    if (!ready || opened.current) return;
    if ("pointerId" in e) holdRef.current?.setPointerCapture(e.pointerId);
    audio.unlock();
    audio.startMusic(); // inside the gesture so iOS allows playback
    const prog = { p: (holdTween.current?.progress() ?? 0) as number };
    holdTween.current?.kill();
    holdTween.current = gsap.to(prog, {
      p: 1,
      duration: HOLD_SECONDS * (1 - prog.p),
      ease: "none",
      onUpdate: () => {
        ringRef.current?.setAttribute("stroke-dashoffset", String(CIRC * (1 - prog.p)));
        gsap.set(fillRef.current, { scale: prog.p });
        gsap.set(root.current, { x: (Math.random() - 0.5) * 3 * prog.p, y: (Math.random() - 0.5) * 3 * prog.p });
      },
      onComplete: open,
    });
  };

  const endHold = () => {
    if (opened.current || !holdTween.current) return;
    holdTween.current.kill();
    const prog = { p: Number(fillRef.current ? gsap.getProperty(fillRef.current, "scale") : 0) };
    holdTween.current = gsap.to(prog, {
      p: 0,
      duration: 0.4,
      ease: "power2.out",
      onUpdate: () => {
        ringRef.current?.setAttribute("stroke-dashoffset", String(CIRC * (1 - prog.p)));
        gsap.set(fillRef.current, { scale: prog.p });
      },
    });
    gsap.set(root.current, { x: 0, y: 0 });
    audio.pauseMusic();
  };

  function open() {
    if (opened.current) return;
    opened.current = true;
    navigator.vibrate?.(40);
    audio.fadeMusic(0.6, 3);
    gsap.set(root.current, { x: 0, y: 0 });
    const tl = gsap.timeline({
      onComplete: () => setGone(true),
    });
    tl.to(".intro-name span", { yPercent: -120, opacity: 0, duration: 0.8, ease: "expo.in", stagger: 0.04 }, 0)
      .to([".intro-for", ".hold-hint", holdRef.current], { opacity: 0, duration: 0.4 }, 0)
      .to(root.current, { clipPath: "inset(0% 0% 100% 0%)", duration: 1.2, ease: "expo.inOut" }, 0.55)
      .add(onOpen, 0);
  }

  if (gone) return null;

  return (
    <div ref={root} className="intro" style={{ clipPath: "inset(0% 0% 0% 0%)" }}>
      <div className="intro-inner">
        <p className="intro-for" style={{ transform: "translateY(10px)" }}>
          a little something, for
        </p>
        <h1 className="intro-name" aria-label={HER}>
          {HER.split("")
            .map((c, i) => (
              <span key={i} className="gold-text">{c}</span>
            ))}
        </h1>
        <button
          ref={holdRef}
          className="hold"
          aria-label="Hold to open"
          onPointerDown={startHold}
          onPointerUp={endHold}
          onPointerCancel={endHold}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && !e.repeat && startHold(e)}
          onKeyUp={endHold}
          onContextMenu={(e) => e.preventDefault()}
          data-cursor="hold"
        >
          <svg viewBox="0 0 112 112">
            <circle cx="56" cy="56" r="52" fill="none" stroke="rgba(232,185,74,0.25)" strokeWidth="1" />
            <circle
              ref={ringRef}
              cx="56"
              cy="56"
              r="52"
              fill="none"
              stroke="#ffd97a"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray={CIRC}
              strokeDashoffset={CIRC}
            />
          </svg>
          <span ref={fillRef} className="fill" />
          <span className="lbl">
            hold
            <br />
            to open
          </span>
        </button>
        <p className="hold-hint">turn your sound up ♪</p>
      </div>
      <div className="intro-count">
        <span>Preparing your night</span>
        <span>{String(pct).padStart(3, "0")}%</span>
      </div>
    </div>
  );
}

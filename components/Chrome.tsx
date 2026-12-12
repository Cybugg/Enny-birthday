"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { gsap, isFinePointer, ScrollTrigger } from "@/lib/motion";
import { audio } from "@/lib/audio";

export default function Chrome({ visible }: { visible: boolean }) {
  const [muted, setMuted] = useState(false);
  const bar = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");

  useEffect(() => audio.subscribe(setMuted), []);

  // Scroll progress bar
  useEffect(() => {
    const st = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (s) => gsap.set(bar.current, { scaleX: s.progress }),
    });
    return () => st.kill();
  }, []);

  // Custom cursor (desktop only)
  useEffect(() => {
    if (!isFinePointer()) return;
    document.documentElement.classList.add("has-cursor");
    const xd = gsap.quickTo(dot.current, "x", { duration: 0.08 });
    const yd = gsap.quickTo(dot.current, "y", { duration: 0.08 });
    const xr = gsap.quickTo(ring.current, "x", { duration: 0.45, ease: "power3" });
    const yr = gsap.quickTo(ring.current, "y", { duration: 0.45, ease: "power3" });
    let lx = -100,
      ly = -100;
    const sync = () => {
      const el = document.elementFromPoint(lx, ly) as HTMLElement | null;
      const t = el?.closest?.("[data-cursor]") as HTMLElement | null;
      const l = t?.dataset.cursor ?? "";
      setLabel((prev) => (prev === l ? prev : l));
    };
    const move = (e: PointerEvent) => {
      lx = e.clientX;
      ly = e.clientY;
      xd(lx);
      yd(ly);
      xr(lx);
      yr(ly);
      sync();
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("scroll", sync, { passive: true });
    return () => {
      window.removeEventListener("scroll", sync);
      window.removeEventListener("pointermove", move);
      document.documentElement.classList.remove("has-cursor");
    };
  }, []);

  useEffect(() => {
    if (visible) gsap.to(".chrome-fade", { autoAlpha: 1, duration: 1, delay: 1.2 });
  }, [visible]);

  // Ambient glints drifting in the background
  const glints = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        left: `${(i * 37 + 11) % 100}%`,
        top: `${(i * 53 + 7) % 100}%`,
        s: `${8 + ((i * 7) % 14)}px`,
        d: `${2.5 + (i % 5) * 0.7}s`,
        delay: `${(i * 0.45) % 4}s`,
      })),
    [],
  );

  return (
    <>
      <div className="grain" aria-hidden />
      <div className="vignette" aria-hidden />
      <div ref={bar} className="progress" aria-hidden />
      <div className="ambient" aria-hidden>
        {glints.map((g, i) => (
          <span
            key={i}
            className="glint twinkle"
            style={
              {
                left: g.left,
                top: g.top,
                "--s": g.s,
                "--d": g.d,
                "--delay": g.delay,
                opacity: 0.5,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
      <button
        className={`sound chrome-fade ${muted ? "off" : ""}`}
        style={{ opacity: 0, visibility: "hidden" }}
        onClick={() => audio.toggle()}
        aria-label={muted ? "Turn sound on" : "Mute"}
        data-cursor="sound"
      >
        <span className="bars">
          <i />
          <i />
          <i />
          <i />
        </span>
        {muted ? "sound off" : "sound on"}
      </button>
      <div ref={dot} className="cursor-dot" style={{ display: isFinePointerSafe() ? "block" : "none" }} />
      <div
        ref={ring}
        className={`cursor-ring ${label ? "big" : ""}`}
        style={{ display: isFinePointerSafe() ? "grid" : "none" }}
      >
        {label}
      </div>
    </>
  );
}

function isFinePointerSafe() {
  return typeof window !== "undefined" && isFinePointer();
}

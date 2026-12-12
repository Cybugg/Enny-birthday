"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, isFinePointer, riseChars, whenFontsReady } from "@/lib/motion";
import { audio } from "@/lib/audio";

/* Glints that already exist in Adene's frame (percent of the artwork) */
const FRAME_GLINTS = [
  [11, 13],
  [91, 8],
  [92, 33],
  [8, 64],
  [84, 90],
  [9, 95],
  [86, 46],
];

export default function Crown({ active, onDone }: { active: boolean; onDone: () => void }) {
  const sec = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const gele = useRef<HTMLDivElement>(null);
  const crowned = useRef<HTMLImageElement>(null);
  const flash = useRef<HTMLDivElement>(null);
  const burst = useRef<HTMLDivElement>(null);
  const target = useRef<HTMLDivElement>(null);
  const bob = useRef<gsap.core.Timeline | null>(null);
  const start = useRef({ x: 0, y: 0 });
  const [done, setDone] = useState(false);
  const doneRef = useRef(false);

  const startPos = () => {
    const w = frame.current!.offsetWidth;
    const h = frame.current!.offsetHeight;
    return { x: -w * 0.29, y: h * 0.47 };
  };

  const startBob = () => {
    bob.current?.kill();
    bob.current = gsap
      .timeline({ repeat: -1, yoyo: true })
      .to(gele.current, { y: start.current.y - 12, rotate: -8, duration: 1.4, ease: "sine.inOut" });
  };

  // Entrance once the gate opens
  useEffect(() => {
    if (!active) return;
    let ctx: gsap.Context | undefined;
    whenFontsReady(() => {
      ctx = gsap.context(() => {
        start.current = startPos();
        gsap.set(gele.current, { x: start.current.x, y: start.current.y + 40, rotate: -14, opacity: 0 });
        const tl = gsap.timeline({ delay: 0.9 });
        tl.fromTo(
          frame.current,
          { clipPath: "inset(50% 50% 50% 50%)", scale: 1.15 },
          { clipPath: "inset(0% 0% 0% 0%)", scale: 1, duration: 1.6, ease: "expo.inOut", clearProps: "clipPath" },
        )
          .add(riseChars(sec.current!.querySelector(".crown-title")!, false), 0.6)
          .from(".crown-head .eyebrow, .crown-sub", { opacity: 0, y: 12, duration: 0.8, stagger: 0.15 }, 1)
          .from(".frame .glint", { scale: 0, opacity: 0, duration: 0.6, stagger: 0.08, ease: "back.out(3)" }, 1.2)
          .to(gele.current, { opacity: 1, y: start.current.y, duration: 0.9, ease: "back.out(1.6)" }, 1.4)
          .from(target.current, { opacity: 0, duration: 0.6 }, 1.6)
          .add(startBob, 2.3);
      }, sec);
    });

    // Subtle 3D tilt on desktop
    const el = frame.current!;
    const onMove = (e: PointerEvent) => {
      if (!isFinePointer()) return;
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      gsap.to(el, { rotateY: px * 8, rotateX: -py * 8, duration: 0.8, ease: "power3.out" });
    };
    window.addEventListener("pointermove", onMove);
    return () => {
      window.removeEventListener("pointermove", onMove);
      ctx?.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  // Drag / tap logic
  useEffect(() => {
    const g = gele.current!;
    let down = false;
    let moved = 0;
    let sx = 0,
      sy = 0,
      ox = 0,
      oy = 0;

    const dist = () => {
      const x = Number(gsap.getProperty(g, "x"));
      const y = Number(gsap.getProperty(g, "y"));
      return Math.hypot(x, y);
    };
    const threshold = () => frame.current!.offsetWidth * 0.15;

    const onDown = (e: PointerEvent) => {
      if (doneRef.current) return;
      down = true;
      moved = 0;
      g.setPointerCapture(e.pointerId);
      bob.current?.kill();
      sx = e.clientX;
      sy = e.clientY;
      ox = Number(gsap.getProperty(g, "x"));
      oy = Number(gsap.getProperty(g, "y"));
      gsap.to(g, { scale: 1.08, rotate: 0, duration: 0.3 });
      g.style.cursor = "grabbing";
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - sx;
      const dy = e.clientY - sy;
      moved = Math.max(moved, Math.hypot(dx, dy));
      gsap.set(g, { x: ox + dx, y: oy + dy });
      target.current?.classList.toggle("near", dist() < threshold());
    };
    const onUp = () => {
      if (!down) return;
      down = false;
      g.style.cursor = "";
      if (moved < 8 || dist() < threshold()) {
        place();
      } else {
        gsap.to(g, {
          x: start.current.x,
          y: start.current.y,
          scale: 1,
          rotate: -14,
          duration: 0.9,
          ease: "elastic.out(1, 0.6)",
          onComplete: startBob,
        });
        target.current?.classList.remove("near");
      }
    };
    g.addEventListener("pointerdown", onDown);
    g.addEventListener("pointermove", onMove);
    g.addEventListener("pointerup", onUp);
    g.addEventListener("pointercancel", onUp);
    const onResize = () => {
      if (doneRef.current) return;
      start.current = startPos();
      gsap.set(g, { x: start.current.x, y: start.current.y });
    };
    window.addEventListener("resize", onResize);
    return () => {
      g.removeEventListener("pointerdown", onDown);
      g.removeEventListener("pointermove", onMove);
      g.removeEventListener("pointerup", onUp);
      g.removeEventListener("pointercancel", onUp);
      window.removeEventListener("resize", onResize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function sparkleBurst() {
    const host = burst.current!;
    const cx = host.offsetWidth * 0.52;
    const cy = host.offsetHeight * 0.227;
    for (let i = 0; i < 26; i++) {
      const s = document.createElement("span");
      s.className = "glint";
      s.style.setProperty("--s", `${10 + Math.random() * 26}px`);
      s.style.left = `${cx}px`;
      s.style.top = `${cy}px`;
      host.appendChild(s);
      const a = Math.random() * Math.PI * 2;
      const r = 60 + Math.random() * host.offsetWidth * 0.55;
      gsap.fromTo(
        s,
        { x: 0, y: 0, scale: 0, rotate: 0 },
        {
          x: Math.cos(a) * r,
          y: Math.sin(a) * r,
          scale: 1,
          rotate: 180,
          duration: 1.2 + Math.random() * 0.8,
          ease: "expo.out",
          onComplete: () => {
            gsap.to(s, { opacity: 0, scale: 0, duration: 0.5, onComplete: () => s.remove() });
          },
        },
      );
    }
  }

  function place() {
    if (doneRef.current) return;
    doneRef.current = true;
    bob.current?.kill();
    target.current?.classList.add("near");
    const g = gele.current!;
    const tl = gsap.timeline();
    tl.to(g, { x: 0, y: 0, rotate: 0, scale: 1, duration: 0.75, ease: "back.out(1.4)" })
      .add(() => {
        audio.pop();
        navigator.vibrate?.([30, 40, 60]);
      })
      .to(flash.current, { opacity: 1, duration: 0.18, ease: "power2.out" })
      .set(crowned.current, { opacity: 1 })
      .set(g, { opacity: 0 })
      .to(target.current, { opacity: 0, scale: 1.6, duration: 0.6 }, "<")
      .add(sparkleBurst, "<")
      .to(flash.current, { opacity: 0, duration: 1.4, ease: "power2.out" })
      .fromTo(frame.current, { scale: 1.04 }, { scale: 1, duration: 1.2, ease: "expo.out" }, "<")
      .add(() => setDone(true), "<")
      .to(".scroll-cue", { opacity: 1, duration: 0.8 }, "+=0.2")
      .add(onDone);
  }

  // Title swap animation after crowning
  useEffect(() => {
    if (!done) return;
    const t = sec.current!.querySelector(".crown-title");
    if (t) riseChars(t, false);
    gsap.from(".crown-sub", { opacity: 0, y: 10, duration: 0.8, delay: 0.3 });
  }, [done]);

  return (
    <section ref={sec} className="crown" id="crown">
      <div className="crown-head">
        <span className="eyebrow">{done ? "Chapter Zero" : "Before we begin"}</span>
        <h2 className="crown-title" key={done ? "a" : "b"}>
          {done ? (
            <>
              Queen <em style={{ color: "var(--gold-2)" }}>Eniola.</em>
            </>
          ) : (
            <>
              Crown <em>her.</em>
            </>
          )}
        </h2>
        <p className="crown-sub">
          {done ? "Drawn by Adene. Now scroll, this is your story." : "Drag the gele onto her head, or just tap it."}
        </p>
      </div>

      <div className="crown-stage">
        <div ref={frame} className="frame">
          <img className="art" src="/img/portrait-bare.webp" alt="Eniola, drawn by Adene" draggable={false} />
          <img ref={crowned} className="art crowned" src="/img/portrait-crowned.webp" alt="" draggable={false} />
          {FRAME_GLINTS.map(([x, y], i) => (
            <span
              key={i}
              className="glint twinkle"
              style={
                {
                  left: `${x}%`,
                  top: `${y}%`,
                  "--s": `${22 + (i % 3) * 10}px`,
                  "--d": `${2.4 + (i % 4) * 0.6}s`,
                  "--delay": `${i * 0.35}s`,
                } as React.CSSProperties
              }
            />
          ))}
          <div ref={target} className="target" />
          <div ref={flash} className="flash" />
          <div ref={burst} className="burst" />
          <div ref={gele} className="gele" data-cursor="drag" role="button" aria-label="Gele, drag onto her head">
            <img src="/img/gele.webp" alt="" draggable={false} />
            {!done && <span className="gele-tag">drag me ✦</span>}
          </div>
        </div>
      </div>

      {!done && (
        <button className="skip" onClick={place}>
          crown her for me ›
        </button>
      )}
      <div className="scroll-cue">
        <span>scroll</span>
        <i />
      </div>
    </section>
  );
}

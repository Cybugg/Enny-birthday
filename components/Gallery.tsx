"use client";

import { useEffect, useRef } from "react";
import { gsap, riseChars, whenFontsReady } from "@/lib/motion";
import { FAVES } from "@/lib/content";

export default function Gallery() {
  const sec = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let ctx: gsap.Context | undefined;
    whenFontsReady(() => {
      ctx = gsap.context(() => {
        riseChars(sec.current!.querySelector(".gallery-title")!);
        const t = track.current!;
        const dist = () => Math.max(0, t.scrollWidth - window.innerWidth);

        const move = gsap.to(t, {
          x: () => -dist(),
          ease: "none",
          scrollTrigger: {
            trigger: ".gallery-pin",
            start: "top top",
            end: () => `+=${dist()}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
          },
        });

        // Inner parallax + gentle tilt per card, driven by the horizontal move
        gsap.utils.toArray<HTMLElement>(".card img").forEach((img) => {
          gsap.fromTo(
            img,
            { xPercent: -6 },
            {
              xPercent: 6,
              ease: "none",
              scrollTrigger: {
                trigger: img.parentElement!,
                containerAnimation: move,
                start: "left right",
                end: "right left",
                scrub: true,
              },
            },
          );
        });
        gsap.utils.toArray<HTMLElement>(".track > *").forEach((c, i) => {
          gsap.from(c, {
            rotate: i % 2 ? 4 : -4,
            y: 40,
            opacity: 0.2,
            ease: "none",
            scrollTrigger: {
              trigger: c,
              containerAnimation: move,
              start: "left 100%",
              end: "left 55%",
              scrub: true,
            },
          });
        });
      }, sec);
    });
    return () => ctx?.revert();
  }, []);

  return (
    <section ref={sec} className="gallery">
      <div className="gallery-pin">
        <div className="gallery-head">
          <h2 className="gallery-title">
            So very <em>you.</em>
          </h2>
          <span className="eyebrow">keep scrolling →</span>
        </div>
        <div ref={track} className="track">
          <figure className="card">
            <img src="/img/photo-white.webp" alt="Eniola in white" />
            <figcaption>that smile</figcaption>
          </figure>
          <div className="fave">
            <span className="eyebrow">Things that are so you</span>
            <dl>
              {FAVES.slice(0, 2).map((f) => (
                <div key={f.k}>
                  <dt>{f.k}</dt>
                  <dd>{f.v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <figure className="card">
            <img src="/img/photo-peace.webp" alt="Eniola throwing peace signs" />
            <figcaption>main character</figcaption>
          </figure>
          <figure className="card wide">
            <img src="/img/sketches.webp" alt="Sketches by Adene" />
            <figcaption>sketched by Adene</figcaption>
          </figure>
          <div className="fave brown">
            <span className="eyebrow">More of you</span>
            <dl>
              {FAVES.slice(2).map((f) => (
                <div key={f.k}>
                  <dt>{f.k}</dt>
                  <dd>{f.v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <figure className="card">
            <img src="/img/photo-kiss.webp" alt="Eniola blowing a kiss" />
            <figcaption>sending love back</figcaption>
          </figure>
          <div className="fave">
            <h3>
              Black &amp; brown,
              <br />
              <span style={{ color: "var(--gold-2)" }}>always.</span>
            </h3>
            <span className="eyebrow">your colours, all night</span>
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";

let registered = false;
let lenis: Lenis | null = null;

export function setupGsap() {
  if (registered || typeof window === "undefined") return;
  gsap.registerPlugin(ScrollTrigger, SplitText);
  registered = true;
}

export function initLenis() {
  setupGsap();
  if (lenis) return lenis;
  lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.9 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis?.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

export const getLenis = () => lenis;

export function lockScroll() {
  lenis?.stop();
  document.documentElement.classList.add("locked");
}

export function unlockScroll() {
  document.documentElement.classList.remove("locked");
  lenis?.start();
}

/** Run once fonts are in, so SplitText measures real glyphs. */
export function whenFontsReady(fn: () => void) {
  if (typeof document === "undefined") return;
  if (document.fonts?.ready) document.fonts.ready.then(fn);
  else fn();
}

/** Masked line-by-line character rise. */
export function riseChars(el: Element, scrollTriggered = true, delay = 0) {
  const split = SplitText.create(el, { type: "lines,chars", mask: "lines" });
  return gsap.from(split.chars, {
    yPercent: 115,
    rotate: 6,
    duration: 1.1,
    ease: "expo.out",
    stagger: 0.022,
    delay,
    scrollTrigger: scrollTriggered ? { trigger: el, start: "top 85%" } : undefined,
  });
}

/** Words light up as you scroll through them. */
export function scrubWords(el: Element) {
  const split = SplitText.create(el, { type: "words" });
  return gsap.fromTo(
    split.words,
    { opacity: 0.14 },
    {
      opacity: 1,
      ease: "none",
      stagger: 0.1,
      scrollTrigger: { trigger: el, start: "top 82%", end: "bottom 50%", scrub: true },
    },
  );
}

export const isFinePointer = () =>
  typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches;

export { gsap, ScrollTrigger, SplitText };

// Register as soon as this module loads in the browser (before any component effect).
setupGsap();

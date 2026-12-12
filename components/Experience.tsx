"use client";

import { useEffect, useState } from "react";
import { initLenis, lockScroll, ScrollTrigger, unlockScroll } from "@/lib/motion";
import Intro from "./Intro";
import Crown from "./Crown";
import ChapterOne from "./ChapterOne";
import Miles from "./Miles";
import Bubbles from "./Bubbles";
import Wishes from "./Wishes";
import Gallery from "./Gallery";
import Letter from "./Letter";
import Finale from "./Finale";
import Chrome from "./Chrome";

export default function Experience() {
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    initLenis();
    lockScroll();
    // Re-measure once every image has its final size
    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", onLoad);
    return () => window.removeEventListener("load", onLoad);
  }, []);

  const crowned = () => {
    unlockScroll();
    ScrollTrigger.refresh();
  };

  return (
    <>
      <Intro onOpen={() => setOpened(true)} />
      <Chrome visible={opened} />
      <main>
        <Crown active={opened} onDone={crowned} />
        <ChapterOne />
        <Miles />
        <Bubbles />
        <Wishes />
        <Gallery />
        <Letter />
        <Finale />
      </main>
    </>
  );
}

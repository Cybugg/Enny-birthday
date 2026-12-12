"use client";

import dynamic from "next/dynamic";

// Everything here is browser-only (audio, mic, pointer, scroll), so skip SSR.
const Experience = dynamic(() => import("@/components/Experience"), {
  ssr: false,
  loading: () => <div style={{ position: "fixed", inset: 0, background: "#0b0807" }} />,
});

export default function Page() {
  return <Experience />;
}

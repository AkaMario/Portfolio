"use client";

import { useEffect, useState } from "react";
import FaultyTerminal from "./reactbits/FaultyTerminal";

// Full-page background: React Bits' FaultyTerminal, tinted phosphor lime and
// kept dim so it reads as a live console behind the content, not decoration.
export default function TerminalBackground() {
  const [still, setStill] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setStill(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10">
      <FaultyTerminal
        scale={1.6}
        gridMul={[2, 1]}
        digitSize={1.3}
        timeScale={0.35}
        pause={still}
        scanlineIntensity={0.6}
        glitchAmount={0.8}
        flickerAmount={0.6}
        noiseAmp={0.9}
        chromaticAberration={0}
        dither={0}
        curvature={0.12}
        tint="#9fd53a"
        mouseReact
        mouseStrength={0.25}
        pageLoadAnimation
        brightness={0.42}
        glyphs="characters"
        vignette={0.6}
        style={{ width: "100%", height: "100%" }}
      />
      {/* Darken the reading column so long text stays legible over the glyphs. */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_80%_at_40%_50%,rgb(9_10_8/0.78)_0%,rgb(9_10_8/0.45)_60%,rgb(9_10_8/0.2)_100%)]" />
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import FaultyTerminal from "./reactbits/FaultyTerminal";

// Full-page background: React Bits' FaultyTerminal, tinted phosphor lime and
// kept dim so it reads as a live console behind the content, not decoration.
export default function TerminalBackground() {
  const [still, setStill] = useState(false);
  const veilRef = useRef<HTMLDivElement>(null);

  // The terminal is the protagonist of the hero only. As you scroll into the
  // content it recedes behind a darker veil so it never competes with the work.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const progress = Math.min(1, window.scrollY / (window.innerHeight * 0.8));
      veilRef.current?.style.setProperty("opacity", String(0.35 + progress * 0.5));
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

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
        timeScale={0.25}
        pause={still}
        scanlineIntensity={0.6}
        glitchAmount={0.5}
        flickerAmount={0.3}
        noiseAmp={0.9}
        chromaticAberration={0}
        dither={0}
        curvature={0.12}
        tint="#9fd53a"
        mouseReact={false}
        clickEffect="none"
        pageLoadAnimation
        brightness={0.32}
        glyphs="characters"
        vignette={0.6}
        style={{ width: "100%", height: "100%" }}
      />
      {/* A veil that darkens as you scroll, plus a fixed vignette on the reading column. */}
      <div ref={veilRef} className="absolute inset-0 bg-background" style={{ opacity: 0.35 }} />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_70%_at_35%_50%,rgb(9_10_8/0.6)_0%,transparent_100%)]" />
    </div>
  );
}

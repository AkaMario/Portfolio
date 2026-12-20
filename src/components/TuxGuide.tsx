"use client";

import { useEffect, useRef, useState } from "react";
import Tux3D, { type TuxAccessory } from "./Tux3D";
import { useLanguage } from "./LanguageProvider";

const SECTIONS: { id: string; accessory: TuxAccessory; path: string; en: string; es: string }[] = [
  { id: "projects", accessory: "shield", path: "~/projects", en: "shield up: security first", es: "escudo arriba: seguridad primero" },
  { id: "architecture", accessory: "hardhat", path: "~/architecture", en: "hard hat on: building envdb", es: "casco puesto: construyendo envdb" },
  { id: "experience", accessory: "briefcase", path: "~/experience", en: "briefcase ready", es: "maletín listo" },
  { id: "contact", accessory: "envelope", path: "~/contact", en: "got mail? write me", es: "¿un correo? escríbeme" },
];

// A small Tux that keeps you company once the hero is gone. He changes props
// with each section and says so in a short bubble that fades after a moment,
// so he never competes with the content. Desktop only: on phones the dock
// already owns the bottom of the screen.
export default function TuxGuide() {
  const { t } = useLanguage();
  const [active, setActive] = useState<(typeof SECTIONS)[number] | null>(null);
  const [heroGone, setHeroGone] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [bubbleId, setBubbleId] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    let current: string | null = null;
    let gone = false;
    // Say the line for a moment, then let the content have the stage back.
    const speak = () => {
      if (!gone || !current) return;
      setBubbleId(current);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setBubbleId(null), 3800);
    };

    const hero = document.querySelector("[data-hero]");
    const heroIo = new IntersectionObserver(([e]) => {
      gone = e.intersectionRatio < 0.3;
      setHeroGone(gone);
      speak();
    }, { threshold: [0, 0.3, 0.6] });
    if (hero) heroIo.observe(hero);

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const found = SECTIONS.find((s) => s.id === e.target.id);
          if (!found || found.id === current) continue;
          current = found.id;
          setActive(found);
          speak();
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    SECTIONS.forEach((s) => { const el = document.getElementById(s.id); if (el) io.observe(el); });
    return () => { heroIo.disconnect(); io.disconnect(); window.clearTimeout(timer.current); };
  }, []);

  const show = heroGone && active !== null;
  // Load the 3D model the first time he is needed, and keep it afterwards.
  if (show && !mounted) setMounted(true);
  const bubble = show && bubbleId === active?.id;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed bottom-5 right-5 z-40 hidden flex-col items-end gap-2 transition-all duration-500 lg:flex ${show ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`}
    >
      <div className={`term-panel !rounded-[12px] px-3 py-2 font-mono text-[11.5px] leading-snug transition-all duration-300 ${bubble ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0"}`}>
        {active && (
          <>
            <span className="block text-muted">$ cd {active.path}</span>
            <span className="block text-foreground">{t(active.en, active.es)}</span>
          </>
        )}
      </div>
      <div className="size-36">{mounted && <Tux3D mini accessory={active?.accessory ?? null} />}</div>
    </div>
  );
}

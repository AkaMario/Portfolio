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

const DOCK = 144; // size of Tux once he reaches the corner
const GAP = 20;

// One Tux for the whole page. He sits in the hero window ([data-tux-slot]) and,
// as you scroll, walks down to the bottom-right corner, where he picks up a prop
// for each section and says a short line that fades after a moment. On phones
// and tablets he stays in the hero: the dock already owns the bottom there.
export default function TuxGuide() {
  const { t } = useLanguage();
  const boxRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<(typeof SECTIONS)[number] | null>(null);
  const [docked, setDocked] = useState(false);
  const [bubbleId, setBubbleId] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const box = boxRef.current;
    const slot = document.querySelector<HTMLElement>("[data-tux-slot]");
    if (!box || !slot) return;
    const desktop = window.matchMedia("(min-width: 1024px)");
    let current: string | null = null;
    let isDocked = false;
    let raf = 0;

    const speak = () => {
      if (!isDocked || !current) return;
      setBubbleId(current);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setBubbleId(null), 3800);
    };

    const place = () => {
      raf = 0;
      const r = slot.getBoundingClientRect();
      const w = r.width;
      if (!w) return;
      // 0 while the hero is in view, 1 once he has reached the corner.
      const end = Math.max(240, r.top + window.scrollY + w * 0.55);
      const p = desktop.matches ? Math.min(1, Math.max(0, window.scrollY / end)) : 0;
      const e = p * p * (3 - 2 * p);
      const x = r.left + (window.innerWidth - GAP - DOCK - r.left) * e;
      const y = r.top + (window.innerHeight - GAP - DOCK - r.top) * e;
      const s = 1 + (DOCK / w - 1) * e;
      box.style.width = box.style.height = `${w}px`;
      box.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${s})`;
      const nowDocked = p >= 0.999;
      if (nowDocked !== isDocked) { isDocked = nowDocked; setDocked(nowDocked); speak(); }
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(place); };
    place();
    box.style.opacity = "1";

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
    const ro = new ResizeObserver(schedule);
    ro.observe(slot);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    desktop.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      desktop.removeEventListener("change", schedule);
      window.clearTimeout(timer.current);
    };
  }, []);

  const bubble = docked && active !== null && bubbleId === active.id;

  return (
    <>
      <div
        ref={boxRef}
        className={`pointer-events-none fixed left-0 top-0 z-30 origin-top-left will-change-transform opacity-0 transition-opacity duration-500`}
      >
        <Tux3D accessory={docked ? active?.accessory ?? null : null} />
      </div>
      <div
        aria-hidden="true"
        style={{ right: GAP, bottom: GAP + DOCK + 6 }}
        className={`term-panel pointer-events-none fixed z-40 hidden !rounded-[12px] px-3 py-2 font-mono text-[11.5px] leading-snug transition-all duration-300 lg:block ${bubble ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0"}`}
      >
        {active && (
          <>
            <span className="block text-muted">$ cd {active.path}</span>
            <span className="block text-foreground">{t(active.en, active.es)}</span>
          </>
        )}
      </div>
    </>
  );
}

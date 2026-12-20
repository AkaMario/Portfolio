"use client";

import { useEffect, useRef, useState } from "react";
import { useLanguage } from "./LanguageProvider";
import { cn } from "@/lib/utils";

// Rendered as a tmux status line: numbered windows, the current one marked "*".
const sections = [
  { id: "projects", label: "projects", es: "proyectos" },
  { id: "stack", label: "stack", es: "stack" },
  { id: "architecture", label: "architecture", es: "arquitectura" },
  { id: "experience", label: "experience", es: "experiencia" },
  { id: "designs", label: "designs", es: "diseños" },
  { id: "contact", label: "contact", es: "contacto" },
];

function Clock() {
  const [now, setNow] = useState("");
  useEffect(() => {
    const tick = () => setNow(new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }));
    tick();
    const id = window.setInterval(tick, 15000);
    return () => window.clearInterval(id);
  }, []);
  return <span suppressHydrationWarning>{now}</span>;
}

export default function AsideNav() {
  const { t, language, toggleLanguage } = useLanguage();
  const [activeSection, setActiveSection] = useState("");
  const mobileNavRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const targets = sections.flatMap(({ id }) => {
      const element = document.getElementById(id);
      return element ? [{ id, element }] : [];
    });
    let frame: number | null = null;

    const updateActiveSection = () => {
      frame = null;
      const navHeight = mobileNavRef.current?.getBoundingClientRect().height ?? 0;
      const visibleHeight = window.innerHeight - navHeight;
      const readingLine = Math.min(200, visibleHeight * 0.3);
      let current = "";

      // Section height does not affect activation. Keep the last section whose
      // heading has crossed the reading line, including gaps between sections.
      for (const { id, element } of targets) {
        if (element.getBoundingClientRect().top <= readingLine) current = id;
      }

      const last = targets.at(-1);
      const atBottom = window.scrollY > 0 &&
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      if (atBottom && last && last.element.getBoundingClientRect().top < visibleHeight) {
        current = last.id;
      }
      setActiveSection(current);
    };

    const scheduleUpdate = () => {
      if (frame === null) frame = window.requestAnimationFrame(updateActiveSection);
    };

    updateActiveSection();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    window.addEventListener("pageshow", scheduleUpdate);

    // Recalculate after images load or translated content changes the layout.
    const resizeObserver = typeof ResizeObserver === "undefined"
      ? null : new ResizeObserver(scheduleUpdate);
    resizeObserver?.observe(document.body);
    if (mobileNavRef.current) resizeObserver?.observe(mobileNavRef.current);

    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      window.removeEventListener("pageshow", scheduleUpdate);
      resizeObserver?.disconnect();
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, []);

  const scrollTo = (id: string) => {
    const element = document.getElementById(id);
    if (!element) return;
    setActiveSection(id);
    element.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "start",
    });
  };

  return (
    <nav
      ref={mobileNavRef}
      aria-label={t("Section navigation", "Navegación por secciones")}
      className="fixed inset-x-0 bottom-0 z-50 flex h-11 items-stretch border-t border-line-strong bg-[#0a0c10]/95 pb-[env(safe-area-inset-bottom)] font-mono text-[12px] backdrop-blur-sm"
    >
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}
        className="flex shrink-0 items-center border-r border-line-strong px-3 font-bold text-foreground hover:text-brand"
        aria-label={t("Back to top", "Volver arriba")}
      >
        <span className="sm:hidden">~</span><span className="hidden sm:inline">[mario]</span>
      </button>
      <ol className="flex min-w-0 flex-1 items-stretch overflow-x-auto [scrollbar-width:none]">
        {sections.map(({ id, label, es }, index) => {
          const active = activeSection === id;
          return (
            <li key={id} className="flex">
              <button
                type="button"
                aria-controls={id}
                aria-current={active ? "location" : undefined}
                onClick={() => scrollTo(id)}
                className={cn(
                  "flex items-center whitespace-nowrap px-3 transition-colors",
                  active ? "bg-line-strong text-brand" : "text-muted hover:text-foreground",
                )}
              >
                {index + 1}:{t(label, es)}
                <span aria-hidden="true" className="w-2 text-left">{active ? "*" : ""}</span>
              </button>
            </li>
          );
        })}
      </ol>
      <div className="flex shrink-0 items-center gap-3 pl-3 text-muted">
        <button
          type="button"
          onClick={toggleLanguage}
          aria-label={t("Cambiar idioma a español", "Switch language to English")}
          title={t("Cambiar a español", "Switch to English")}
          className="flex h-full items-center gap-1 px-1 hover:text-foreground"
        >
          <span lang="en" className={language === "en" ? "text-brand" : ""}>en</span>
          <span aria-hidden="true">|</span>
          <span lang="es" className={language === "es" ? "text-brand" : ""}>es</span>
        </button>
        <span className="hidden sm:inline">fedora</span>
        <span className="hidden bg-line-strong px-3 py-[13px] text-foreground sm:inline"><Clock /></span>
      </div>
    </nav>
  );
}

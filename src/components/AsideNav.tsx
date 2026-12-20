"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, Briefcase, FolderGit2, Github, Mail, Network } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import Dock, { type DockItemData } from "./reactbits/Dock";

// Navigation is React Bits' Dock: one compact bar at the bottom centre, icons
// that grow under the pointer, a label on hover and a dot under the current section.
const sections = [
  { id: "projects", label: "Projects", es: "Proyectos", Icon: FolderGit2 },
  { id: "architecture", label: "Architecture", es: "Arquitectura", Icon: Network },
  { id: "experience", label: "Experience", es: "Experiencia", Icon: Briefcase },
  // { id: "designs", label: "Designs", es: "Diseños", Icon: PenTool }, // sección oculta
  { id: "contact", label: "Contact", es: "Contacto", Icon: Mail },
];

export default function AsideNav() {
  const { t, language, toggleLanguage } = useLanguage();
  const [activeSection, setActiveSection] = useState("");
  const mobileNavRef = useRef<HTMLElement>(null);
  const [compact, setCompact] = useState(false);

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

  useEffect(() => {
    const media = window.matchMedia("(max-width: 520px)");
    const update = () => setCompact(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  const toTop = () => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  const iconSize = compact ? 18 : 20;

  const items: DockItemData[] = [
    { icon: <ArrowUp size={iconSize} />, label: t("Top", "Inicio"), onClick: toTop },
    { separator: true },
    ...sections.map(({ id, label, es, Icon }) => ({
      icon: <Icon size={iconSize} className={activeSection === id ? "text-brand" : undefined} />,
      label: t(label, es),
      active: activeSection === id,
      onClick: () => scrollTo(id),
    })),
    { separator: true },
    { icon: <Github size={iconSize} />, label: "GitHub", onClick: () => window.open("https://github.com/AkaMario", "_blank", "noopener,noreferrer") },
    {
      icon: <span className="font-mono text-[11px] font-bold tracking-wide">{language === "en" ? "ES" : "EN"}</span>,
      label: t("Cambiar a español", "Switch to English"),
      onClick: toggleLanguage,
    },
  ];

  return (
    <nav
      ref={mobileNavRef}
      aria-label={t("Section navigation", "Navegación por secciones")}
      className="pointer-events-none fixed inset-x-0 bottom-0 z-50 h-[88px] pb-[env(safe-area-inset-bottom)] [&>*]:pointer-events-auto"
    >
      <Dock
        items={items}
        baseItemSize={compact ? 38 : 44}
        magnification={compact ? 38 : 60}
        distance={140}
        panelHeight={compact ? 54 : 60}
        gap={compact ? 4 : 8}
        roundness={0.28}
        accentColor="#51a2da"
        showBadges={false}
      />
    </nav>
  );
}

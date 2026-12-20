"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import CardSwap, { type CardSwapHandle } from "./reactbits/CardSwap";
import cardStyles from "./PortfolioWindowCard.module.css";

// Designs are visual, so they get a visual browser: React Bits' CardSwap deck
// on one side (drag, click or use the arrows), and the active design's details
// on the other. The deck rotates by itself and pauses on hover.
function DesignShowcase() {
  const { t } = useLanguage();
  const swapRef = useRef<CardSwapHandle>(null);
  const [active, setActive] = useState(0);
    const proyectos = [
        {
            titulo: t("Regace Lang landing page redesign", "Rediseño de la página de Regace Lang"),
            descripcion: t("A clearer, more focused landing page for an AI company.", "Una landing más clara y enfocada para una empresa de inteligencia artificial."),
            cta: t("Explore the redesign", "Explora el rediseño"),
            tecnologias: ["Figma"],
            imagen: '/RegaceLang.png',
            demo: "https://www.figma.com/proto/cZIJfiiYFTv1hBy9gY1aSG/Redise%C3%B1o-Regace-Lang?page-id=0%3A1&node-id=7-17&viewport=643%2C35%2C0.42&t=8MOOqlOrJZR2Fawm-1&scaling=min-zoom&content-scaling=fixed&starting-point-node-id=7%3A17",
        },
        {
            titulo: 'Urbanestia',
            descripcion: t("A mobile real estate experience designed to make finding a home easier.", "Una experiencia inmobiliaria móvil diseñada para facilitar la búsqueda de vivienda."),
            cta: t("Try the mobile experience", "Prueba la experiencia móvil"),
            tecnologias: ['Figma'],
            imagen: '/Urbanestia.png',
            demo: 'https://www.figma.com/proto/OIqmVqy1hNgPwk5Nwjmndj/Urbanestia-Mobile?page-id=0%3A1&node-id=48-140&viewport=686%2C149%2C0.09&t=VWMo9EMkZ2hVPh8b-1&scaling=scale-down&content-scaling=fixed&starting-point-node-id=48%3A140&show-proto-sidebar=1',
        },

        {
            titulo: t("Redesign Campus from Tecnologico Comfenalco", "Rediseño del Campus del Tecnológico Comfenalco"),
            descripcion: t("A redesigned virtual campus with simpler navigation for students.", "Un campus virtual rediseñado con una navegación más sencilla para estudiantes."),
            cta: t("Explore the campus", "Recorre el campus"),
            tecnologias: ['Figma'],
            imagen: '/Campus.png',
            demo: 'https://www.figma.com/proto/JJQqISHgtFKrvXB7t3ZiXi/Campus?page-id=0%3A1&node-id=1-2&t=T9tFlUTQe5NcsqdO-1',
        },

        {
            titulo: "DNAMYK",
            descripcion: t("A technology brand brought to life through a clear, modern interface.", "Una marca tecnológica que cobra vida con una interfaz clara y moderna."),
            cta: t("Explore the interface", "Explora la interfaz"),
            tecnologias: ["Figma"],
            imagen: "/Dnamyk2.png",
            demo: "https://www.figma.com/proto/RjBByG2H21MPnJatfdT6cs/DNAMYK?page-id=0%3A1&node-id=1-1045&p=f&viewport=561%2C384%2C0.13&t=1FvlWklNxebeUEBt-1&scaling=min-zoom&content-scaling=fixed&starting-point-node-id=1%3A1045",
        },


    ]

  const current = proyectos[active] ?? proyectos[0];
  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <div data-animate="fade-up" className="grid min-w-0 items-center gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-12">
      <div className="term-panel order-2 flex min-w-0 flex-col justify-center p-6 sm:p-8 lg:order-1 lg:min-h-[320px]">
        <p className="font-mono text-xs text-muted" aria-live="polite" aria-atomic="true">
          {pad(active + 1)} / {pad(proyectos.length)}
        </p>
        <h3 key={`title-${active}`} className="mt-3 font-mono text-2xl font-bold tracking-tight text-foreground">{current.titulo}</h3>
        <p key={`desc-${active}`} className="mt-3 leading-relaxed text-muted">{current.descripcion}</p>
        <div className="mt-5">
          <ul className={cardStyles.tags} aria-label={t("Tools", "Herramientas")}>
            {current.tecnologias.map((tool) => <li key={tool}>{tool}</li>)}
          </ul>
        </div>
        <div className="mt-auto flex flex-wrap items-center gap-3 pt-6">
          <a className={`${cardStyles.button} ${cardStyles.primary}`} href={current.demo} target="_blank" rel="noopener noreferrer">
            <ExternalLink size={14} aria-hidden="true" /> {current.cta}
            <span className={cardStyles.srOnly}> ({t("opens in a new tab", "se abre en una nueva pestaña")})</span>
          </a>
          <div className="ml-auto flex gap-2">
            <button type="button" className={cardStyles.button} aria-label={t("Previous design", "Diseño anterior")} onClick={() => swapRef.current?.prev()}>
              <ArrowLeft size={16} aria-hidden="true" />
            </button>
            <button type="button" className={cardStyles.button} aria-label={t("Next design", "Siguiente diseño")} onClick={() => swapRef.current?.next()}>
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <div className="order-1 min-w-0 lg:order-2">
        <CardSwap
          ref={swapRef}
          items={proyectos.map((p) => ({ title: p.titulo, image: p.imagen, alt: p.titulo }))}
          width={520}
          height={360}
          cardDistance={48}
          verticalDistance={52}
          skewAmount={4}
          visibleCards={4}
          delay={5000}
          cardRadius={16}
          dim={0.55}
          onChange={setActive}
          onCardClick={(index) => { if (index === active) window.open(current.demo, "_blank", "noopener,noreferrer"); }}
        />
        <p className="mt-3 text-center font-mono text-[11px] text-muted/70">
          {t("drag or click the cards · ← → to browse", "arrastra o haz clic en las tarjetas · ← → para recorrer")}
        </p>
      </div>
    </div>
  );
}

export default DesignShowcase;

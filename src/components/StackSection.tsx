"use client";

import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import SectionHeading from "./SectionHeading";
import SpotlightCard from "./reactbits/SpotlightCard";
import CountUp from "./reactbits/CountUp";

interface Layer {
  tag: string;
  path: string;
  title: string;
  claim: string;
  evidence: string[];
  extra?: ReactNode;
  link: { label: string; href: string };
  color: string;
}

function Stat({ to, decimals = 0, suffix = "", label }: { to: number; decimals?: number; suffix?: string; label: string }) {
  return (
    <div className="border border-line px-3 py-2">
      <p className="font-mono text-2xl font-bold text-foreground">
        <CountUp to={to} decimals={decimals} suffix={suffix} duration={1.6} separator="," />
      </p>
      <p className="mt-0.5 text-xs leading-snug text-muted">{label}</p>
    </div>
  );
}

export default function StackSection() {
  const { t } = useLanguage();

  const layers: Layer[] = [
    {
      tag: "01",
      path: "/srv/architecture",
      title: t("Software architecture", "Arquitectura de software"),
      claim: t(
        "Systems split into layers with clear contracts, safe defaults and nothing the user has to configure.",
        "Sistemas divididos en capas con contratos claros, valores seguros por defecto y nada que el usuario tenga que configurar.",
      ),
      evidence: [
        t("envdb: Python MCP core, Rust extension, agents over stdio", "envdb: núcleo MCP en Python, extensión en Rust, agentes por stdio"),
        t("Urbanest IA: Celery + Redis workers feeding PostgreSQL", "Urbanest IA: workers con Celery + Redis que alimentan PostgreSQL"),
        t("Emprender: offline-first, the data lives on the device", "Emprender: offline-first, los datos viven en el dispositivo"),
      ],
      extra: (
        <pre className="mt-5 overflow-x-auto border border-line bg-black/50 p-3 font-mono text-[11px] [scrollbar-width:none] sm:text-[12px] leading-relaxed text-muted">
          <span className="text-foreground">agent</span> ─stdio─▶ <span className="text-brand">envdb</span>{"\n"}
          {"               "}├─ {t("read-only guard", "guardia de solo lectura")}{"\n"}
          {"               "}├─ {t("row cap", "límite de filas")}{"\n"}
          {"               "}└─ postgres | mysql | sqlite
        </pre>
      ),
      link: { label: t("See envdb built layer by layer", "Ver envdb capa por capa"), href: "#architecture" },
      color: "rgba(182, 242, 60, 0.35)",
    },
    {
      tag: "02",
      path: "/etc/security",
      title: t("Cybersecurity", "Ciberseguridad"),
      claim: t(
        "Phishing and brand impersonation detection that runs entirely in the browser. No email leaves the machine.",
        "Detección de phishing y suplantación de marcas que corre por completo en el navegador. Ningún correo sale del equipo.",
      ),
      evidence: [
        t("Homoglyphs: a Cyrillic «а» posing as a Latin «a»", "Homógrafos: una «а» cirílica haciéndose pasar por una «a» latina"),
        t("Links whose text shows one domain and point to another", "Enlaces cuyo texto muestra un dominio y llevan a otro"),
        t("Least privilege: envdb is read-only and keeps passwords from the model", "Mínimo privilegio: envdb es de solo lectura y no le pasa contraseñas al modelo"),
      ],
      extra: (
        <div className="mt-5 grid grid-cols-2 gap-2">
          <Stat to={97.8} decimals={1} suffix="%" label={t("detection rate", "tasa de detección")} />
          <Stat to={0.7} decimals={1} suffix="%" label={t("false positives", "falsos positivos")} />
          <Stat to={544} label={t("test emails", "correos de prueba")} />
          <Stat to={72} label={t("brands watched", "marcas vigiladas")} />
        </div>
      ),
      link: { label: t("Doppel on GitHub", "Doppel en GitHub"), href: "https://github.com/AkaMario/Dopple" },
      color: "rgba(255, 178, 36, 0.35)",
    },
    {
      tag: "03",
      path: "/usr/src/linux",
      title: "Linux",
      claim: t(
        "Shell tooling for the boring, risky parts: partitioning, booting and recovering machines.",
        "Herramientas de shell para las partes aburridas y delicadas: particionar, arrancar y recuperar equipos.",
      ),
      evidence: [
        t("usb-multiboot: one USB, many systems, BIOS or UEFI with Secure Boot", "usb-multiboot: una USB, varios sistemas, BIOS o UEFI con Secure Boot"),
        t("Live systems with persistence, plus install ISOs", "Sistemas live con persistencia, más ISOs de instalación"),
        t("A terminal UI to browse and edit databases (envdb)", "Una interfaz de terminal para explorar y editar bases de datos (envdb)"),
      ],
      extra: (
        <pre className="mt-5 overflow-x-auto border border-line bg-black/50 p-3 font-mono text-[11px] [scrollbar-width:none] sm:text-[12px] leading-relaxed text-muted">
          <span className="text-brand">$</span> ./multiboot.sh list{"\n"}
          <span className="text-brand">$</span> ./multiboot.sh install /dev/sdX{"\n"}
          <span className="text-brand">$</span> ./multiboot.sh add live kali-linux-*.iso
        </pre>
      ),
      link: { label: t("usb-multiboot on GitHub", "usb-multiboot en GitHub"), href: "https://github.com/AkaMario/usb-multiboot" },
      color: "rgba(182, 242, 60, 0.35)",
    },
    {
      tag: "04",
      path: "/home/dev",
      title: t("Development", "Desarrollo"),
      claim: t(
        "From the database to the screen, in whatever language the problem asks for.",
        "De la base de datos a la pantalla, en el lenguaje que pida el problema.",
      ),
      evidence: [
        "TypeScript · React · Next.js · React Native",
        "Python · FastAPI · Rust",
        "PostgreSQL · MySQL · SQLite · Supabase · Redis",
      ],
      extra: (
        <pre className="mt-5 overflow-x-auto border border-line bg-black/50 p-3 font-mono text-[11px] [scrollbar-width:none] sm:text-[12px] leading-relaxed text-muted">
          {[
            ["doppel", "typescript · wxt · mv3"],
            ["emprender", "react native"],
            ["envdb", "python · rust"],
            ["urbanest", "fastapi · ollama · redis"],
            ["lexbattle", "react · supabase"],
          ].map(([name, stack]) => (
            <span key={name} className="block">
              <span className="text-brand">{name.padEnd(11, " ")}</span>{stack}
            </span>
          ))}
        </pre>
      ),
      link: { label: t("See the projects", "Ver los proyectos"), href: "#projects" },
      color: "rgba(228, 231, 220, 0.25)",
    },
  ];

  return (
    <section id="stack" aria-labelledby="stack-heading" className="w-full min-w-0 scroll-mt-24">
      <SectionHeading
        id="stack-heading"
        index="02"
        path="~"
        command="tree -L 1 /"
        title={t("Four layers, one stack", "Cuatro capas, un stack")}
        lead={t(
          "What I work on, and the project that proves each one.",
          "En qué trabajo, y el proyecto que lo demuestra en cada caso.",
        )}
      />
      <div data-animate="stagger" className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-2">
        {layers.map((layer) => (
          <SpotlightCard
            key={layer.tag}
            spotlightColor={layer.color}
            intensity={0.5}
            spotlightSize={320}
            borderGlow={0.9}
            className="flex flex-col !p-6 sm:!p-7"
            style={{ borderRadius: 0, ["--spotlight-card-surface" as string]: "rgb(12 14 10 / 0.9)", ["--spotlight-card-border" as string]: "var(--line)" }}
          >
            <p className="flex items-center justify-between font-mono text-xs text-muted">
              <span>[{layer.tag}] {layer.path}</span>
              <span className="text-line-strong">drwxr-x---</span>
            </p>
            <h3 className="mt-4 font-mono text-2xl font-bold tracking-tight text-foreground">{layer.title}</h3>
            <p className="mt-2 leading-relaxed text-[#c3c8b8]">{layer.claim}</p>
            <ul className="mt-4 space-y-1.5 font-mono text-[13px] text-muted">
              {layer.evidence.map((item) => (
                <li key={item} className="flex gap-2">
                  <span aria-hidden="true" className="text-brand">├─</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            {layer.extra}
            <a
              href={layer.link.href}
              {...(layer.link.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="relative z-[2] mt-auto inline-flex items-center gap-1.5 self-start pt-6 font-mono text-[13px] font-semibold text-brand hover:underline hover:underline-offset-4"
            >
              {layer.link.label} <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </SpotlightCard>
        ))}
      </div>
    </section>
  );
}

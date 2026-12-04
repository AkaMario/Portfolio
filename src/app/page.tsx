"use client";

import { useLanguage } from "@/components/LanguageProvider";
import TextType from "@/components/TextType";
import ProjectCard from "@/components/ProjectCard";
import { ArrowDown, Github, Linkedin } from "lucide-react";
import Tux3D from "@/components/Tux3D";
import ArchitectureSection from "@/components/ArchitectureSection";
import ScrollEffects from "@/components/ScrollEffects";
import TimeLine from "@/components/TimeLine";
import { LogoLoop } from "@/components/LogoLoop";
import {
  SiReact,
  SiNextdotjs,
  SiTypescript,
  SiTailwindcss,
  SiJavascript,
  SiAstro,
  SiPostgresql,
  SiVite,
  SiPython,
  SiRust,
  SiGit,
  SiNodedotjs,
  SiFigma,
  SiDocker,
  SiLaravel,
  SiMongodb,
  SiLinux,
} from "react-icons/si";
import ContactSection from "@/components/ContactSection";
import DesignCard from "@/components/DesingCard";

export const AzureIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="1em"
    height="1em"
    viewBox="0 0 24 24"
  >
    <path
      fill="currentColor"
      d="M12.903 4.032L7 9.13l-5 9.065h4.548zm.839 1.226l-2.516 7.097L16 18.387l-9.355 1.58H22z"
    />
  </svg>
);

const techLogos = [
  { node: <SiReact />, title: "React", href: "https://react.dev" },
  { node: <SiNextdotjs />, title: "Next.js", href: "https://nextjs.org" },
  {
    node: <SiTypescript />,
    title: "TypeScript",
    href: "https://www.typescriptlang.org",
  },
  {
    node: <SiTailwindcss />,
    title: "Tailwind CSS",
    href: "https://tailwindcss.com",
  },
  {
    node: <SiJavascript />,
    title: "JavaScript",
    href: "https://developer.mozilla.org/en-US/docs/Web/JavaScript",
  },
  { node: <SiAstro />, title: "Astro", href: "https://astro.build" },
  {
    node: <SiPostgresql />,
    title: "PostgreSQL",
    href: "https://www.postgresql.org",
  },
  { node: <SiVite />, title: "Vite", href: "https://vitejs.dev" },
  { node: <SiPython />, title: "Python", href: "https://www.python.org" },
  { node: <SiRust />, title: "Rust", href: "https://www.rust-lang.org" },
  { node: <SiGit />, title: "Git", href: "https://git-scm.com" },
  { node: <SiNodedotjs />, title: "Node.js", href: "https://nodejs.org" },
  { node: <SiFigma />, title: "Figma", href: "https://www.figma.com" },
  { node: <SiDocker />, title: "Docker", href: "https://www.docker.com" },
  { node: <SiLaravel />, title: "Laravel", href: "https://laravel.com" },
  { node: <SiMongodb />, title: "MongoDB", href: "https://www.mongodb.com" },
  { node: <SiLinux />, title: "Linux", href: "https://www.linux.org" },
  { node: <AzureIcon />, title: "Azure", href: "https://azure.microsoft.com" },
];

const sectionTitle = "text-3xl font-extrabold tracking-tight text-gray-100 md:text-5xl";
const sectionLead = "mt-4 mb-10 max-w-2xl text-base leading-relaxed text-muted";
const pillLink =
  "inline-flex min-h-11 items-center gap-2 rounded-xl border border-line bg-panel/80 px-4 text-sm font-semibold text-gray-100 transition-colors hover:border-brand hover:text-white";

export default function Home() {
  const { language, t } = useLanguage();
  return (
    <div className="relative font-sans">
      <ScrollEffects />
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-28 px-5 pb-32 pt-20 sm:px-8 md:pl-28 md:pt-28 lg:pr-12">
        {/* Hero */}
        <section data-hero className="grid min-h-[min(88svh,820px)] items-center gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-12">
          <div data-hero-copy className="order-2 min-w-0 lg:order-1">
            <p className="font-mono text-sm text-signal">
              <span className="text-muted">$</span> whoami
            </p>
            <h1 className="mt-4 text-[clamp(2.4rem,6.5vw,4.6rem)] font-extrabold leading-[1.02] tracking-[-0.035em] text-white">
              Mario Uparela
            </h1>
            <div className="mt-3 text-[clamp(1.6rem,4vw,2.6rem)] font-bold leading-tight tracking-tight text-brand">
              <TextType
                key={language}
                text={[
                  t("Software architect", "Arquitecto de software"),
                  t("Full-stack engineer", "Ingeniero full-stack"),
                  t("Web developer", "Desarrollador web"),
                ]}
                typingSpeed={75}
                pauseDuration={2500}
                showCursor
                cursorCharacter="_"
                deletingSpeed={50}
                cursorBlinkDuration={0.5}
                className="min-h-[1.2em]"
              />
            </div>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-gray-300">
              {t(
                "I design software end to end: the architecture, the data and the interface people use. Lately: MCP servers for AI agents, offline-first apps and AI data pipelines.",
                "Diseño software de principio a fin: la arquitectura, los datos y la interfaz que la gente usa. Últimamente: servidores MCP para agentes de IA, apps offline-first y pipelines de datos con IA.",
              )}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href="#projects" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-blue-500">
                {t("See projects", "Ver proyectos")} <ArrowDown size={16} aria-hidden="true" />
              </a>
              <a href="https://github.com/AkaMario" target="_blank" rel="noopener noreferrer" className={pillLink}>
                <Github size={16} aria-hidden="true" /> GitHub
              </a>
              <a href="https://www.linkedin.com/in/mario-uparela-posada-18661632b/" target="_blank" rel="noopener noreferrer" className={pillLink}>
                <Linkedin size={16} aria-hidden="true" /> LinkedIn
              </a>
            </div>
          </div>
          <div data-hero-art className="order-1 min-w-0 lg:order-2">
            <Tux3D />
          </div>
        </section>

        {/* Proyectos */}
        <section id="projects" className="w-full min-w-0 scroll-mt-24">
          <div data-animate="fade-up">
            <h2 className={sectionTitle}>{t("Projects", "Proyectos")}</h2>
            <p className={sectionLead}>
              {t(
                "Built to be used. Explore the latest release or try something new.",
                "Creados para usarse. Explora el último proyecto o prueba algo nuevo.",
              )}
            </p>
          </div>
          <ProjectCard />
        </section>

        {/* Arquitectura */}
        <ArchitectureSection />

        {/* Tecnologías */}
        <section className="w-full" aria-label={t("Technologies I use", "Tecnologías que utilizo")}>
          <div style={{ height: "100px", position: "relative", overflow: "hidden" }}>
            <LogoLoop
              logos={techLogos}
              speed={60}
              direction="left"
              logoHeight={52}
              gap={60}
              hoverSpeed={0}
              scaleOnHover
              fadeOut
              fadeOutColor="#07080b"
              ariaLabel={t("Technologies I use", "Tecnologías que utilizo")}
            />
          </div>
        </section>

        {/* Experiencia */}
        <section
          id="experience"
          className="w-full min-w-0 scroll-mt-24"
          aria-labelledby="experience-heading"
        >
          <div data-animate="fade-up">
            <h2 id="experience-heading" className={sectionTitle}>{t("Experience", "Experiencia")}</h2>
            <p className={sectionLead}>
              {t("Where I've worked and studied, most recent first.", "Dónde he trabajado y estudiado, de lo más reciente a lo más antiguo.")}
            </p>
          </div>
          <TimeLine />
        </section>

        {/* Diseños */}
        <section id="designs" className="w-full min-w-0 scroll-mt-24">
          <div data-animate="fade-up">
            <h2 className={sectionTitle}>{t("Designs", "Diseños")}</h2>
            <p className={sectionLead}>
              {t(
                "Swipe through the designs and open a prototype to explore it yourself.",
                "Desliza para descubrir los diseños y abre un prototipo para explorarlo.",
              )}
            </p>
          </div>
          <DesignCard />
        </section>

        <ContactSection />

        <footer className="border-t border-line pt-8 text-sm text-muted">
          © {new Date().getFullYear()} Mario Uparela. {t("All rights reserved.", "Todos los derechos reservados.")}{" "}
          <span className="block sm:inline">
            {t("Tux by Larry Ewing and The GIMP. 3D model ", "Tux, de Larry Ewing y The GIMP. Modelo 3D ")}
            <a href="https://sketchfab.com/3d-models/tux-157de95fa4014050a969a8361a83d366" target="_blank" rel="noopener noreferrer" className="underline decoration-line underline-offset-4 hover:text-gray-200">
              &ldquo;Tux&rdquo;
            </a>{" "}
            {t("by Andy Cuccaro, ", "de Andy Cuccaro, ")}
            <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer" className="underline decoration-line underline-offset-4 hover:text-gray-200">
              CC BY 4.0
            </a>
            .
          </span>
        </footer>
      </main>
    </div>
  );
}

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
import SectionHeading from "@/components/SectionHeading";
import DecryptedText from "@/components/reactbits/DecryptedText";
// import DesignCard from "@/components/DesingCard"; // sección de diseños oculta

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

export default function Home() {
  const { language, t } = useLanguage();
  const domains = [
    { perm: "drwxr-x---", name: t("architecture/", "arquitectura/"), what: "envdb · MCP · offline-first", href: "#architecture" },
    { perm: "drwx------", name: t("security/", "ciberseguridad/"), what: t("Doppel · homoglyphs · phishing", "Doppel · homógrafos · phishing"), href: "#projects" },
    { perm: "drwxr-xr-x", name: "linux/", what: "usb-multiboot · bash · Ventoy", href: "https://github.com/AkaMario/usb-multiboot" },
    { perm: "drwxr-xr-x", name: t("dev/", "desarrollo/"), what: "TypeScript · Python · Rust", href: "#projects" },
  ];
  return (
    <div className="relative font-sans">
      <ScrollEffects />
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-32 px-5 pb-36 pt-16 sm:px-8 md:pt-24 lg:px-12">
        {/* Hero */}
        <section data-hero className="grid min-h-[min(90svh,860px)] items-center gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-14">
          <div data-hero-copy className="min-w-0">
            <p className="font-mono text-sm text-muted">
              mario@fedora:~$ whoami
            </p>
            <h1 className="mt-5 font-mono text-[clamp(2.6rem,7.5vw,5.6rem)] font-extrabold uppercase leading-[0.92] tracking-[-0.06em] text-foreground">
              <DecryptedText
                text="Mario"
                animateOn="view"
                sequential
                speed={45}
                characters="ABCDEF0123456789#$%&"
                encryptedClassName="text-brand"
              />
              <br />
              <DecryptedText
                text="Uparela"
                animateOn="view"
                sequential
                speed={45}
                characters="ABCDEF0123456789#$%&"
                encryptedClassName="text-brand"
              />
            </h1>
            <div className="mt-5 flex items-baseline gap-3 font-mono text-[clamp(1.1rem,2.4vw,1.6rem)] font-bold text-brand">
              <span aria-hidden="true" className="text-muted">&gt;</span>
              <TextType
                key={language}
                text={[
                  t("software architect", "arquitecto de software"),
                  t("security-minded engineer", "ingeniero con foco en seguridad"),
                  t("linux user, by choice", "usuario de linux, por elección"),
                  t("full-stack developer", "desarrollador full-stack"),
                ]}
                typingSpeed={60}
                pauseDuration={2200}
                showCursor
                cursorCharacter="█"
                deletingSpeed={35}
                cursorBlinkDuration={0.5}
                className="min-h-[1.3em]"
              />
            </div>
            {/*<p className="mt-6 max-w-xl text-lg leading-relaxed text-[#c2c8d3]">
              {t(
                "I design software end to end: the architecture, the data and the interface people use. Secure by default, built to run anywhere, shipped from a Linux terminal.",
                "Diseño software de principio a fin: la arquitectura, los datos y la interfaz que la gente usa. Seguro por defecto, hecho para correr en cualquier parte y publicado desde una terminal Linux.",
              )}
            </p>*/}

            {/* The four areas, as a directory listing. */}
            <div className="term-panel mt-8 max-w-xl font-mono text-[13px]">
              <p className="border-b border-line px-4 py-2 text-muted">
                $ ls -l ~/
              </p>
              <ul className="py-1">
                {domains.map((d) => (
                  <li key={d.perm + d.name}>
                    <a href={d.href} {...(d.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="group grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 px-4 py-1.5 transition-colors hover:bg-white/[0.04] sm:grid-cols-[auto_9.5rem_minmax(0,1fr)]">
                      <span className="text-[#556070]">{d.perm}</span>
                      <span className="font-semibold text-foreground group-hover:text-brand">{d.name}</span>
                      <span className="col-span-2 truncate text-muted sm:col-span-1">{d.what}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href="#projects" className="term-btn term-btn-primary">
                ./{t("projects", "proyectos")} <ArrowDown size={15} aria-hidden="true" />
              </a>
              <a href="https://github.com/AkaMario" target="_blank" rel="noopener noreferrer" className="term-btn">
                <Github size={15} aria-hidden="true" /> github
              </a>
              <a href="https://www.linkedin.com/in/mario-uparela-posada-18661632b/" target="_blank" rel="noopener noreferrer" className="term-btn">
                <Linkedin size={15} aria-hidden="true" /> linkedin
              </a>
            </div>
          </div>
          <div data-hero-art className="min-w-0">
            <div className="term-panel mx-auto max-w-[300px] sm:max-w-[420px]">
              <p className="flex items-center justify-between border-b border-line px-3 py-2 font-mono text-[11px] text-muted">
                <span>tux.glb</span>
                <span>● {t("running", "en ejecución")}</span>
              </p>
              <div className="p-4">
                <Tux3D />
              </div>
              <p className="border-t border-line px-3 py-2 font-mono text-[11px] text-muted">
                {t("move the pointer over it", "pasa el cursor por encima")} · pid 1
              </p>
            </div>
          </div>
        </section>

        {/* Proyectos */}
        <section id="projects" className="w-full min-w-0 scroll-mt-24">
          <SectionHeading
            index="01"
            path="~/projects"
            command="ls --sort=time"
            title={t("Projects", "Proyectos")}
            lead={t(
              "Built to be used. Open source, documented and running in production or on someone's phone.",
              "Hechos para usarse. Código abierto, documentados y corriendo en producción o en el teléfono de alguien.",
            )}
          />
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
              fadeOutColor="#08090c"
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
          <SectionHeading
            id="experience-heading"
            index="03"
            path="/var/log"
            command="tail -n 6 career.log"
            title={t("Experience", "Experiencia")}
            lead={t("Where I've worked and studied, most recent first.", "Dónde he trabajado y estudiado, de lo más reciente a lo más antiguo.")}
          />
          <TimeLine />
        </section>

        {/* Diseños: oculto por ahora (no eliminar). Para mostrarlo, descomenta este bloque,
            el import de DesignCard y la entrada "designs" del navbar en AsideNav.
        <section id="designs" className="w-full min-w-0 scroll-mt-24">
          <SectionHeading
            index="04"
            path="~/designs"
            command="open *.fig"
            title={t("Designs", "Diseños")}
            lead={t(
              "Drag the deck or use the arrows, then open a prototype to explore it yourself.",
              "Arrastra la pila o usa las flechas, y abre un prototipo para explorarlo.",
            )}
          />
          <DesignCard />
        </section>
        */}

        <ContactSection />

        <footer className="border-t border-line pt-8 font-mono text-xs leading-relaxed text-muted">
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

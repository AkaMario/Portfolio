"use client";

import { useEffect, useRef, useState } from "react";
import type * as ThreeNS from "three";
import { useLanguage } from "./LanguageProvider";
import { NODES, type NodeId } from "@/lib/architecture-scene";
import styles from "./ArchitectureSection.module.css";

const STEPS: { from: number; title: [string, string]; text: [string, string] }[] = [
  { from: 0, title: ["Foundations: your databases", "Cimientos: tus bases de datos"], text: ["PostgreSQL, MySQL/MariaDB and SQLite are the ground floor. envdb speaks to all three through one interface.", "PostgreSQL, MySQL/MariaDB y SQLite son la planta baja. envdb habla con las tres a través de una sola interfaz."] },
  { from: 0.25, title: ["It finds them itself", "Las encuentra solo"], text: ["The detector reads the project's .env (DATABASE_URL, *_URL, DB_*, PG*, MYSQL_*) and the SQLite files in the folder. No setup.", "El detector lee el .env del proyecto (DATABASE_URL, *_URL, DB_*, PG*, MYSQL_*) y los archivos SQLite de la carpeta. Sin configurar nada."] },
  { from: 0.4, title: ["Safe by default", "Seguro por defecto"], text: ["Every query crosses a read-only guard and a row cap. Writes only exist if you turn them on with ENVDB_ALLOW_WRITES.", "Cada consulta cruza una guardia de solo lectura y un límite de filas. Las escrituras solo existen si las activas con ENVDB_ALLOW_WRITES."] },
  { from: 0.55, title: ["The MCP core", "El núcleo MCP"], text: ["A Python MCP server ties it together: list databases and tables, describe schemas, page through rows and run SQL.", "Un servidor MCP en Python lo une todo: listar bases y tablas, describir esquemas, paginar filas y ejecutar SQL."] },
  { from: 0.7, title: ["Agents on top", "Los agentes arriba"], text: ["The Zed extension, in Rust, installs and launches the server. Claude Code, Cursor or VS Code connect over stdio.", "La extensión de Zed, en Rust, instala y lanza el servidor. Claude Code, Cursor o VS Code se conectan por stdio."] },
  { from: 0.86, title: ["Live", "En vivo"], text: ["A question from the agent travels down to the right database and the rows come back up, read-only.", "Una pregunta del agente baja hasta la base correcta y las filas suben de vuelta, en solo lectura."] },
];

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

export default function ArchitectureSection() {
  const { t, language } = useLanguage();
  const i = language === "es" ? 1 : 0;
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const labelRefs = useRef<Partial<Record<NodeId, HTMLDivElement | null>>>({});
  const [step, setStep] = useState(0);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setStill(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!track || !stage) return;
    let disposed = false;
    let cleanup = () => {};

    // Nothing 3D is downloaded or built until the section is close to the viewport.
    const boot = async () => {
      const [THREE, { RoundedBoxGeometry }, { RoomEnvironment }, { createArchitectureScene }] = await Promise.all([
        import("three") as Promise<typeof ThreeNS>,
        import("three/examples/jsm/geometries/RoundedBoxGeometry.js"),
        import("three/examples/jsm/environments/RoomEnvironment.js"),
        import("@/lib/architecture-scene"),
      ]);
      if (disposed) return;

      const view = createArchitectureScene({ THREE, RoundedBoxGeometry, RoomEnvironment }, styles.canvas);
      stage.prepend(view.renderer.domElement);

      const stepStarts = STEPS.map((s) => s.from);
      let current = -1;
      let progress = still ? 1 : 0;
      let pointerX = 0;
      let size = { width: 0, height: 0 };
      const clock = new THREE.Clock();

      const draw = (p: number, time: number) => {
        view.frameAt(p, time, pointerX, labelRefs.current, size.width, size.height);
        if (barRef.current) barRef.current.style.transform = `scaleX(${p})`;
        let s = 0;
        stepStarts.forEach((from, idx) => { if (p >= from) s = idx; });
        if (s !== current) { current = s; setStep(s); }
      };

      const measure = () => {
        const r = stage.getBoundingClientRect();
        size = { width: r.width, height: r.height };
        view.resize(r.width, r.height);
      };

      const target = () => {
        const r = track.getBoundingClientRect();
        const span = r.height - window.innerHeight;
        return span > 0 ? clamp01(-r.top / span) : 1;
      };

      // Adaptive resolution: if frames get slow, render fewer pixels.
      let dpr = view.maxDpr, slowFrames = 0, last = 0;
      const adapt = (now: number) => {
        if (last) {
          const dt = now - last;
          slowFrames = dt > 24 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
          if (slowFrames > 40 && dpr > 1) {
            dpr = Math.max(1, dpr - 0.25);
            view.renderer.setPixelRatio(dpr);
            measure();
            slowFrames = 0;
          }
        }
        last = now;
      };

      let raf = 0, running = false;
      const loop = (now: number) => {
        adapt(now);
        progress += (target() - progress) * 0.08;
        draw(progress, clock.getElapsedTime());
        if (running) raf = requestAnimationFrame(loop);
      };

      const ro = new ResizeObserver(() => { measure(); if (still) draw(1, 0); });
      ro.observe(stage);
      measure();

      const onPointer = (e: PointerEvent) => { pointerX = e.clientX / window.innerWidth - 0.5; };
      let io: IntersectionObserver | null = null;
      if (still) {
        draw(1, 0);
      } else {
        window.addEventListener("pointermove", onPointer, { passive: true });
        io = new IntersectionObserver(([entry]) => {
          running = entry.isIntersecting;
          cancelAnimationFrame(raf);
          if (running) { progress = target(); last = 0; raf = requestAnimationFrame(loop); }
        }, { rootMargin: "100px 0px" });
        io.observe(track);
        draw(target(), 0);
      }

      cleanup = () => {
        running = false;
        cancelAnimationFrame(raf);
        io?.disconnect();
        ro.disconnect();
        window.removeEventListener("pointermove", onPointer);
        view.dispose();
      };
    };

    const near = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      near.disconnect();
      boot();
    }, { rootMargin: "1200px 0px" });
    near.observe(track);

    return () => {
      disposed = true;
      near.disconnect();
      cleanup();
    };
  }, [still]);

  return (
    <section id="architecture" aria-labelledby="architecture-heading" className="w-full min-w-0 scroll-mt-24">
      <div data-animate="fade-up" className="max-w-2xl">
        <h2 id="architecture-heading" className="text-3xl font-extrabold tracking-tight text-gray-100 md:text-5xl">
          {t("Architecture first", "La arquitectura primero")}
        </h2>
        <p className="mt-4 text-base leading-relaxed text-muted">
          {t(
            "envdb, built floor by floor. Keep scrolling and watch the system go up, from the databases to the AI agents.",
            "envdb, construido piso por piso. Sigue bajando y mira cómo se levanta el sistema, desde las bases de datos hasta los agentes de IA.",
          )}
        </p>
      </div>

      <div ref={trackRef} className={still ? styles.trackStill : styles.track}>
        <div className={styles.sticky}>
          <div ref={stageRef} className={styles.stage}>
            {NODES.map((n) => (
              <div key={n.id} ref={(el) => { labelRefs.current[n.id] = el; }} className={styles.label} aria-hidden="true">
                <strong>{n.title[i]}</strong>
                <span>{n.sub}</span>
              </div>
            ))}
            {!still && (
              <div className={styles.caption} aria-hidden="true">
                <p className={styles.counter}>{String(step + 1).padStart(2, "0")} / {String(STEPS.length).padStart(2, "0")}</p>
                <h3 key={`t${step}${i}`} className={styles.captionTitle}>{STEPS[step].title[i]}</h3>
                <p key={`p${step}${i}`} className={styles.captionText}>{STEPS[step].text[i]}</p>
                <div className={styles.bar}><div ref={barRef} /></div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* The same story as text: always available to screen readers, visible when motion is reduced. */}
      <ol className={still ? styles.stepsList : styles.srOnly}>
        {STEPS.map((s, idx) => (
          <li key={idx}>
            <h3>{s.title[i]}</h3>
            <p>{s.text[i]}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useLanguage } from "./LanguageProvider";
/* eslint-disable @next/next/no-img-element */
import { ExternalLink, Github } from "lucide-react";
import styles from "./PortfolioWindowCard.module.css";

interface PortfolioWindowCardProps {
  title: string;
  description: string;
  image: string;
  technologies: string[];
  details?: string[];
  demo: string;
  github?: string;
  actionLabel?: string;
  featured?: boolean;
  kind: "project" | "design";
}

export default function PortfolioWindowCard({
  title, description, image, technologies, details, demo, github, kind, actionLabel, featured = false,
}: PortfolioWindowCardProps) {
  const { t } = useLanguage();
  const descriptionRef = useRef<HTMLDivElement>(null);
  const descriptionId = useId();
  const [expanded, setExpanded] = useState(false);
  const [overflows, setOverflows] = useState(false);

  // Show "See more" only when the clamped text is actually cut off.
  useEffect(() => {
    const el = descriptionRef.current;
    if (!el || expanded) return;
    const measure = () => setOverflows(el.scrollHeight > el.clientHeight + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [expanded, description, details]);

  return (
    <article className={`${styles.window} ${featured ? styles.featured : ""}`}>
      {featured && <p className={styles.featuredLabel}><span aria-hidden="true">▲</span> {t("Featured: latest release", "Destacado: último lanzamiento")}</p>}
      <div className={styles.preview} data-path={`~/${kind === "design" ? "designs" : "projects"}/${title.toLowerCase().replace(/\s+/g, "-")}`}>
        <img src={image} alt={title} loading="lazy" />
      </div>
      <div className={styles.body}>
        <h3 className={styles.title}>{title}</h3>
        <div className={styles.descriptionBlock}>
          <div
            id={descriptionId}
            ref={descriptionRef}
            className={`${styles.clamp} ${expanded ? styles.expanded : ""} ${overflows && !expanded ? styles.cut : ""}`}
          >
            <p className={styles.description}>{description}</p>
            {details && details.length > 0 && (
              <ul className={styles.details}>
                {details.map((detail) => <li key={detail}>{detail}</li>)}
              </ul>
            )}
          </div>
          {(overflows || expanded) && (
            <button
              type="button"
              className={styles.more}
              aria-expanded={expanded}
              aria-controls={descriptionId}
              onClick={() => setExpanded((value) => !value)}
            >
              {expanded ? t("See less", "Ver menos") : t("See more", "Ver más")}
            </button>
          )}
        </div>
        <ul className={styles.tags} aria-label={t("Technologies", "Tecnologías")}>
          {technologies.map((tech) => <li key={tech}>{tech}</li>)}
        </ul>
        <div className={styles.actions}>
          {github && (
            <a className={styles.button} href={github} target="_blank" rel="noopener noreferrer">
              <Github size={14} aria-hidden="true" /> {t("Code", "Código")}
              <span className={styles.srOnly}> — {title} ({t("opens in a new tab", "se abre en una nueva pestaña")})</span>
            </a>
          )}
          <a className={`${styles.button} ${styles.primary}`} href={demo} target="_blank" rel="noopener noreferrer">
            <ExternalLink size={14} aria-hidden="true" /> {actionLabel ?? (kind === "design" ? t("Explore prototype", "Explora el prototipo") : t("Try it", "Pruébalo"))}
            <span className={styles.srOnly}> — {title} ({t("opens in a new tab", "se abre en una nueva pestaña")})</span>
          </a>
        </div>
      </div>
    </article>
  );
}

"use client";

import { useLanguage } from "./LanguageProvider";
import styles from "./TimeLine.module.css";

interface TimelineItem {
  title: string;
  subtitle: string;
  description: string;
  date: string;
  type: 'work' | 'education';
}

export default function TimeLine() {
  const { t } = useLanguage();
  const timelineData: TimelineItem[] = [
  {
    title: t("Web Developer in fundacion universitaria Tecnologico Comfenalco", "Desarrollador web en la Fundación Universitaria Tecnológico Comfenalco"),
    subtitle: t("intern", "Practicante"),
    description: t("I worked as a project leader and software architect for the university, integrating new technologies and development approaches to improve the efficiency and quality of the institutions technology projects.", "Trabajé como líder de proyectos y arquitecto de software para la universidad, integrando nuevas tecnologías y enfoques de desarrollo para mejorar la eficiencia y la calidad de sus proyectos tecnológicos."),
    date: '2026 - 2026',
    type: 'work',

  },
  {
    title: t("Web Developer and Designer", "Desarrollador web y diseñador"),
    subtitle: 'DNAMYK',
    description: t("web development and design projects", "Proyectos de desarrollo web y diseño"),
    date: '2025 - Present',
    type: 'work',
  },
  {
    title: t("Systems Engineering", "Ingeniería de Sistemas"),
    subtitle: t("University foundation Tecnologico Comfenalco", "Fundación Universitaria Tecnológico Comfenalco"),
    description: t("Completed", "Finalizado"),
    date: '2025 - 2026',
    type: 'education',
  },
  {
    title: t("Implementation apprentice", "Aprendiz de implementación"),
    subtitle: 'ESTELA',
    description: t("My university internship, I learned technology project management. I focused on process automation and improving operational efficiency.", "Durante mis prácticas universitarias aprendí a gestionar proyectos tecnológicos. Me enfoqué en automatizar procesos y mejorar la eficiencia operativa."),
    date: '2024 - 2024',
    type: 'work',
  },
  {
    title: t("Systems Assistant", "Asistente de sistemas"),
    subtitle: 'CITUCAR',
    description: t("My first formal job in the systems area was providing training and maintenance on computer equipment, as well as automating repetitive tasks.", "En mi primer empleo formal en el área de sistemas brindé capacitación y mantenimiento de equipos de cómputo, además de automatizar tareas repetitivas."),
    date: '2022 - 2022',
    type: 'work',
  },
  {
    title: t("Software Development Technologist", "Tecnólogo en Desarrollo de Software"),
    subtitle: t("University foundation Tecnologico Comfenalco", "Fundación Universitaria Tecnológico Comfenalco"),
    description: t("Completed", "Finalizado"),
    date: '2022 - 2024',
    type: 'education',
  },
];

  return (
    <ol data-animate="stagger" className={styles.list}>
      {timelineData.map((item, index) => {
        const current = item.date.includes("Present");
        return (
          <li key={index} className={`${styles.row} ${item.type === "education" ? styles.education : ""}`}>
            <p className={styles.date}>
              {item.date.replace("Present", t("Present", "Actualidad"))}
            </p>
            <div className={styles.main}>
              <h3 className={styles.title}>{item.title}</h3>
              <p className={styles.subtitle}>{item.subtitle}</p>
              <p className={styles.description}>{item.description}</p>
            </div>
            <p className={styles.tags}>
              <span className={styles.kind}>{item.type === "work" ? t("Work", "Trabajo") : t("Education", "Formación")}</span>
              {current && <span className={styles.current}>{t("Current", "Actual")}</span>}
            </p>
          </li>
        );
      })}
    </ol>
  );
}

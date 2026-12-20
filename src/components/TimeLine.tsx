"use client";

import { useLanguage } from "./LanguageProvider";
import ScrollStack, { ScrollStackItem } from "./reactbits/ScrollStack";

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
    date: '2025 - 2026',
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

  // React Bits ScrollStack: each role is a card that pins and stacks on the
  // previous one as you scroll, like entries piling up in a log.
  return (
    <ScrollStack
      useWindowScroll
      smoothScroll={false}
      itemDistance={70}
      itemStackDistance={16}
      stackPosition="16%"
      baseScale={0.9}
      itemScale={0.02}
      dimAmount={0.5}
      className="[&>div]:!px-0"
    >
      {timelineData.map((item, index) => (
        <ScrollStackItem
          key={index}
          itemClassName="!h-[420px] sm:!h-[270px] !rounded-[20px] !p-6 sm:!p-8"
          style={{
            background: "linear-gradient(180deg, #161b24 0%, #0e1218 100%)",
            boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.08), inset 0 1px 0 rgba(255,255,255,0.09), 0 -12px 40px -16px rgba(0,0,0,0.5), 0 24px 48px -24px rgba(0,0,0,0.6)",
            color: "var(--foreground)",
          }}
        >
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
            <span className="text-brand">{item.date.replace("Present", t("Present", "Actualidad"))}</span>
            <span className="tile px-2.5 py-1 text-[11px] uppercase tracking-wide text-muted">
              {item.type === "work" ? t("Work", "Trabajo") : t("Education", "Formación")}
            </span>
            <span className="ml-auto text-muted/70">{String(index + 1).padStart(2, "0")} / {String(timelineData.length).padStart(2, "0")}</span>
          </div>
          <h3 className="mt-4 font-mono text-xl font-bold tracking-tight text-foreground sm:text-2xl">{item.title}</h3>
          <p className="mt-1 text-[15px] text-[#c2c8d3]">{item.subtitle}</p>
          <p className="mt-3 max-w-3xl leading-relaxed text-muted">{item.description}</p>
        </ScrollStackItem>
      ))}
    </ScrollStack>
  );
}

"use client";

import DecryptedText from "./reactbits/DecryptedText";
import { useLanguage } from "./LanguageProvider";

interface SectionHeadingProps {
  id?: string;
  index: string;
  path: string;
  command: string;
  title: string;
  lead?: string;
}

// Every section opens like a shell: where you are, what was run, then the result.
export default function SectionHeading({ id, index, path, command, title, lead }: SectionHeadingProps) {
  const { language } = useLanguage();
  return (
    <header data-animate="fade-up" className="mb-10 max-w-3xl">
      <p className="flex flex-wrap items-center gap-x-3 font-mono text-[13px] text-muted">
        <span className="text-line-strong">{index}</span>
        <span>
          <span className="text-brand">mario@arch</span>:<span className="text-signal">{path}</span>$ {command}
        </span>
      </p>
      <h2 id={id} className="mt-3 font-mono text-[clamp(2rem,5vw,3.4rem)] font-extrabold leading-[1.05] tracking-[-0.04em] text-foreground">
        <DecryptedText
          key={language}
          text={title}
          animateOn="view"
          sequential
          revealDirection="start"
          speed={28}
          characters="01<>/{}[]#$%&*+=_-|\\"
          encryptedClassName="text-brand/70"
        />
      </h2>
      {lead && <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">{lead}</p>}
    </header>
  );
}

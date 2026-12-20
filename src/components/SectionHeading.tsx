interface SectionHeadingProps {
  id?: string;
  index: string;
  path: string;
  command: string;
  title: string;
  lead?: string;
}

// Every section opens like a shell prompt. The prompt is texture, kept muted;
// the title carries the hierarchy.
export default function SectionHeading({ id, index, path, command, title, lead }: SectionHeadingProps) {
  return (
    <header data-animate="fade-up" className="mb-10 max-w-3xl">
      <p className="font-mono text-[13px] text-muted/80">
        <span className="mr-3 text-line-strong">{index}</span>
        {path} $ {command}
      </p>
      <h2 id={id} className="mt-3 font-mono text-[clamp(2rem,5vw,3.2rem)] font-bold leading-[1.05] tracking-[-0.04em] text-foreground">
        {title}
      </h2>
      {lead && <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">{lead}</p>}
    </header>
  );
}

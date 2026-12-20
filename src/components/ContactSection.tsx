"use client";

import { useState } from "react";
import { Copy, Mail } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import cardStyles from "./PortfolioWindowCard.module.css";
import GlitchText from "./reactbits/GlitchText";

const email = "mariouppo1@gmail.com";

export default function ContactSection() {
  const { t } = useLanguage();
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">("idle");
  const mailto = `mailto:${email}?subject=${encodeURIComponent(t("Let's build something together", "Construyamos algo juntos"))}&body=${encodeURIComponent(t("Hi Mario, I saw your portfolio and I'd like to talk about a project.\n\n", "Hola Mario, vi tu portafolio y me gustaría hablar contigo sobre un proyecto.\n\n"))}`;

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("error");
    }
  };

  return (
    <section id="contact" aria-labelledby="contact-heading" className="w-full min-w-0 scroll-mt-24">
      <div data-animate="fade-up" className="term-panel relative overflow-hidden">
        <p className="flex items-center justify-between border-b border-line px-4 py-2 font-mono text-xs text-muted">
          <span><span className="text-brand">mario@arch</span>:<span className="text-signal">~</span>$ ssh mario</span>
          <span className="hidden text-brand sm:inline">● {t("accepting connections", "aceptando conexiones")}</span>
        </p>
        <div className="p-6 sm:p-10">
        <p className="mb-4 font-mono text-sm text-signal">{t("// next project: yours", "// próximo proyecto: el tuyo")}</p>
        <h2 id="contact-heading" className="font-mono text-[clamp(2rem,5vw,3.4rem)] font-extrabold leading-[1.05] tracking-[-0.04em] text-foreground">
          {t("Let's build something", "¿Construimos algo")}{" "}
          <GlitchText trigger="hover" mode="rgb" speed={0.35} offset={4} shadowColors={["#b6f23c", "#ff5c3a"]} intensity={0.45} fontSize="inherit" fontWeight="inherit" className="!mx-0 !inline-block align-baseline text-brand">{t("together.", "juntos?")}</GlitchText>
        </h2>
        <p className="mb-6 mt-4 max-w-lg text-base leading-relaxed text-muted">{t("Have an idea, a project, or a collaboration in mind? Tell me what you'd like to create.", "¿Tienes una idea, un proyecto o una colaboración en mente? Cuéntame qué te gustaría crear.")}</p>
        <a className="break-all font-mono text-sm text-gray-200 underline decoration-gray-500 underline-offset-4 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand" href={mailto}>{email}</a>
        <div className="mt-6 flex flex-wrap gap-4">
          <a className={`${cardStyles.button} ${cardStyles.primary}`} href={mailto}><Mail size={16} aria-hidden="true" />{t("Email me", "Escríbeme")}</a>
          <button type="button" className={cardStyles.button} onClick={copyEmail}><Copy size={16} aria-hidden="true" />{t("Copy email", "Copiar correo")}</button>
        </div>
        <p className="mt-4 min-h-5 text-xs text-gray-400" role="status">
          {copyStatus === "copied" ? t("Email copied.", "Correo copiado.") : copyStatus === "error" ? t("Couldn't copy. You can select the email above or use Email me.", "No se pudo copiar. Puedes seleccionar el correo de arriba o usar Escríbeme.") : t("Opens your email app.", "Se abrirá tu aplicación de correo.")}
        </p>
        </div>
      </div>
    </section>
  );
}

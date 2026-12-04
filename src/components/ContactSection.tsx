"use client";

import { useState } from "react";
import { Copy, Mail } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import cardStyles from "./PortfolioWindowCard.module.css";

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
      <div data-animate="fade-up" className="relative overflow-hidden rounded-3xl border border-line bg-panel p-6 sm:p-10">
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand/25 blur-3xl" />
        <p className="mb-4 font-mono text-sm text-signal">{t("Next project: yours", "Próximo proyecto: el tuyo")}</p>
        <h2 id="contact-heading" className="text-3xl font-extrabold tracking-tight text-gray-100 sm:text-5xl">{t("Let's build something together.", "¿Construimos algo juntos?")}</h2>
        <p className="mb-6 mt-4 max-w-lg text-base leading-relaxed text-muted">{t("Have an idea, a project, or a collaboration in mind? Tell me what you'd like to create.", "¿Tienes una idea, un proyecto o una colaboración en mente? Cuéntame qué te gustaría crear.")}</p>
        <a className="break-all font-mono text-sm text-gray-200 underline decoration-gray-500 underline-offset-4 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white" href={mailto}>{email}</a>
        <div className="mt-6 flex flex-wrap gap-4">
          <a className={`${cardStyles.button} ${cardStyles.primary}`} href={mailto}><Mail size={16} aria-hidden="true" />{t("Email me", "Escríbeme")}</a>
          <button type="button" className={cardStyles.button} onClick={copyEmail}><Copy size={16} aria-hidden="true" />{t("Copy email", "Copiar correo")}</button>
        </div>
        <p className="mt-4 min-h-5 text-xs text-gray-400" role="status">
          {copyStatus === "copied" ? t("Email copied.", "Correo copiado.") : copyStatus === "error" ? t("Couldn't copy. You can select the email above or use Email me.", "No se pudo copiar. Puedes seleccionar el correo de arriba o usar Escríbeme.") : t("Opens your email app.", "Se abrirá tu aplicación de correo.")}
        </p>
      </div>
    </section>
  );
}

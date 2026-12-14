"use client";

import { useLanguage } from "@/contexts/language-context";

export default function LanguageToggle({ compact = false }: { compact?: boolean }) {
  const { language, setLanguage } = useLanguage();
  if (compact) {
    const next = language === "en" ? "es" : "en";
    return (
      <button
        className="johan-language"
        lang={next}
        type="button"
        aria-label={next === "es" ? "Cambiar a español" : "Switch to English"}
        onClick={() => setLanguage(next)}
      >
        {next.toUpperCase()}
      </button>
    );
  }
  return (
    <button
      type="button"
      className="language-switch"
      onClick={() => setLanguage(language === "en" ? "es" : "en")}
      aria-label={language === "en" ? "Cambiar a español" : "Switch to English"}
    >
      <span className={language === "en" ? "language-active" : undefined}>
        EN
      </span>
      <span aria-hidden="true" className="language-divider">
        /
      </span>
      <span className={language === "es" ? "language-active" : undefined}>
        ES
      </span>
    </button>
  );
}

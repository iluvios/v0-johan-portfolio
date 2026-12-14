"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Language } from "@/lib/i18n";
import type { AgencyContent } from "@/lib/agency/content";

type AgencyProps = {
  data: AgencyContent;
  language: Language;
  setLanguage: (l: Language) => void;
  pathname: string;
};

const AgencyContext = createContext<AgencyProps | null>(null);

export function AgencyProvider({ children, ...props }: AgencyProps & { children: ReactNode }) {
  return <AgencyContext.Provider value={props}>{children}</AgencyContext.Provider>;
}
export function useAgency() {
  const state = useContext(AgencyContext);
  if (!state) throw new Error("Energy Media requires an AgencyProvider");
  const { language, data, pathname, setLanguage } = state;
  return {
    t: data[language],
    language,
    pathname,
    setLanguage,
    email: data.email,
    booking: data.booking,
    whatsapp: data.whatsapp,
  };
}

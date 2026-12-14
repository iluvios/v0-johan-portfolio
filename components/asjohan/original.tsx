"use client";

import { useState } from "react";
import { Maximize2 } from "lucide-react";
import { usePortfolioCopy } from "@/lib/portfolio";
import { Dialog, DialogTrigger, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";

// Small type in the original campaign reports needs a readable, pannable view on phones.
export function ReportViewer({ src, alt }: { src: string; alt: string }) {
  const { copy } = usePortfolioCopy();
  const [full, setFull] = useState(false);

  return (
    <div className="johan-viewer">
      <button
        type="button"
        className="asj-link"
        onClick={() => setFull((value) => !value)}
      >
        {full ? copy.fit : copy.fullSize}
      </button>
      <div
        key={String(full)}
        data-full-size={full}
        tabIndex={full ? 0 : undefined}
        role={full ? "region" : undefined}
        aria-label={full ? alt : undefined}
        onKeyDown={(event) => {
          if (full && event.key.startsWith("Arrow")) event.stopPropagation();
        }}
      >
        <img src={src} alt={alt} />
      </div>
    </div>
  );
}


export function Original({ src, title, caption }: { src: string; title: string; caption: string }) {
  const { copy, language } = usePortfolioCopy();
  const label = language === "es" ? "Ver original" : "View original";
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button type="button" className="asj-link" aria-label={`${label} · ${caption}`}>
          <Maximize2 size={16} aria-hidden="true" />
          {label}
        </button>
      </DialogTrigger>
      <DialogContent closeLabel={copy.close} className="w-[calc(100%-1.5rem)] max-w-7xl max-h-[95dvh] overflow-y-auto">
        <DialogTitle className="pr-12">{title}</DialogTitle>
        <DialogDescription>{caption}</DialogDescription>
        <ReportViewer src={src} alt={caption} />
      </DialogContent>
    </Dialog>
  );
}

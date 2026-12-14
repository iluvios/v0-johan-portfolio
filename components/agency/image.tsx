"use client";
import { createContext, useContext, type ImgHTMLAttributes } from "react";

// Static reviews use an asset index. Next serves the same originals directly.
export const EnergyImages = createContext<Record<string, string>>({});
export function AgencyImage({ src, ...props }: ImgHTMLAttributes<HTMLImageElement> & { src: string }) {
  const files = useContext(EnergyImages);
  return <img src={files[src] ?? src} {...props} />;
}

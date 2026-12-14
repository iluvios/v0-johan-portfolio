"use client";
import { AgencyImage } from "@/components/agency/image";
export default function AgencyBrandMark({
  className = "em-logo",
  still = false,
}: {
  className?: string;
  still?: boolean;
}) {
  return (
    <AgencyImage
      src={still ? "/brand/energy/signature-night.svg" : "/brand/energy/signature-motion.svg"}
      alt="Energy Media"
      width="944"
      height="248"
      className={className}
    />
  );
}

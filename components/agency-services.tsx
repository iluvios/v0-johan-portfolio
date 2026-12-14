"use client";

import { Pricing, Questions } from "./agency/pricing";
import { Benefits } from "./agency-home";

export default function AgencyServices() {
  return (
    <>
      <Pricing page />
      <Benefits />
      <Questions />
    </>
  );
}

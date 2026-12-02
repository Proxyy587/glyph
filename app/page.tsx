import type { Metadata } from "next";
import { GeneratorWorkspace } from "@/components/generator/workspace";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: {
    absolute: `${siteConfig.name} — ${siteConfig.tagline}`,
  },
  description: siteConfig.description,
  alternates: { canonical: "/" },
};

export default function Home() {
  return <GeneratorWorkspace />;
}

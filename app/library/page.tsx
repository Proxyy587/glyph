import { Suspense } from "react";
import type { Metadata } from "next";
import { LibraryScreen } from "@/components/community/library-screen";

export const metadata: Metadata = {
  title: "Library",
  description:
    "Browse icons and icon sets made with Glyph. Like, comment, and remix the work of other designers and developers.",
  alternates: { canonical: "/library" },
  openGraph: {
    title: "Library · Glyph",
    description:
      "Icons and icon sets made with Glyph, shared by the community.",
    url: "/library",
  },
};

export default function LibraryPage() {
  return (
    <Suspense fallback={null}>
      <LibraryScreen />
    </Suspense>
  );
}

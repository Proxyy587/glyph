"use client";

import { AppFrame } from "@/components/shell/app-frame";
import { SiteHeader } from "@/components/shell/site-header";
import { CommunityFeed } from "@/components/community/feed";
import type { CommunitySeed } from "@/components/community/use-community";

export function LibraryScreen({ seed }: { seed?: CommunitySeed }) {
  return (
    <AppFrame>
      <SiteHeader active="library" />
      <main className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        <section className="border-b border-g-line">
          <div className="mx-auto w-full max-w-[1320px] px-4 py-8 sm:px-6">
            <h1 className="text-2xl font-semibold tracking-tight text-g-ink">
              Library
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-g-ink-2">
              Icons and sets made with Glyph. Like what you see, leave a
              comment, or remix it into your own.
            </p>
          </div>
        </section>
        <CommunityFeed seed={seed} />
      </main>
    </AppFrame>
  );
}

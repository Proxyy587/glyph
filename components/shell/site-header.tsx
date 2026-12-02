"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useSession } from "@/lib/authClient";
import { UserDialog } from "@/components/widgets/user-dialog";
import { cn } from "@/lib/utils";

const NAV = [
  { id: "create", href: "/", label: "Create" },
  { id: "library", href: "/library", label: "Library" },
] as const;

/** Shared top bar for every signed-in screen. `meta` slots page-specific chips. */
export function SiteHeader({
  active,
  meta,
}: {
  active: "create" | "library";
  meta?: ReactNode;
}) {
  const { data: session, isPending } = useSession();

  return (
    <header className="relative flex h-14 shrink-0 items-center gap-4 border-b border-g-line px-4 sm:px-6">
      <Link
        href="/"
        className="flex items-center gap-2.5 no-underline"
        aria-label="Glyph home"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logo.svg"
          alt=""
          width={22}
          height={22}
          className="size-[22px]"
        />
        <span className="font-pixel text-[15px] uppercase tracking-[0.18em] text-g-ink">
          Glyph
        </span>
        <span className="hidden h-5 items-center rounded-full border border-g-line-strong bg-g-raised px-2 text-[9px] font-medium uppercase tracking-[0.16em] text-g-ink-2 sm:flex">
          Beta
        </span>
      </Link>

      <nav aria-label="Primary" className="ml-2 flex items-center gap-1">
        {NAV.map((item) => (
          <Link
            key={item.id}
            href={item.href}
            aria-current={item.id === active ? "page" : undefined}
            className={cn(
              "g-press relative h-8 px-3 text-xs font-medium leading-8",
              item.id === active
                ? "text-g-ink"
                : "text-g-ink-2 hover:text-g-ink",
            )}
          >
            {item.label}
            {item.id === active && (
              <span className="absolute inset-x-3 -bottom-[13px] h-px bg-g-ink" />
            )}
          </Link>
        ))}
      </nav>

      <div className="ml-auto flex items-center gap-3">
        {meta}
        {session?.user ? (
          <UserDialog user={session.user} />
        ) : (
          <Link
            href="/sign-in"
            aria-disabled={isPending}
            className="g-press inline-flex h-8 items-center border border-dashed border-g-line-strong px-3 text-[11px] text-g-ink-2 hover:bg-g-hover hover:text-g-ink"
          >
            Log in
          </Link>
        )}
      </div>
    </header>
  );
}

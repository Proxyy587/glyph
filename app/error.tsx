"use client";

import { useEffect } from "react";
import Link from "next/link";
import { IconAlert, IconRefresh } from "@/components/icons";

/** Route-level error boundary: a calm recovery screen instead of a blank page. */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[ui-error]", error.digest ?? "", error.message);
  }, [error]);

  return (
    <main className="g-scope dark flex min-h-dvh items-center justify-center bg-g-bg px-6 text-g-ink">
      <div className="w-full max-w-sm border border-dashed border-g-line-strong p-8 text-center">
        <IconAlert className="mx-auto size-6 text-g-danger" />
        <h1 className="mt-4 text-base font-semibold tracking-tight">
          Something went wrong
        </h1>
        <p className="mt-2 text-xs leading-5 text-g-ink-2">
          The page hit an unexpected error. Your work is saved; try again.
          {error.digest && (
            <span className="mt-2 block font-mono text-[11px] text-g-ink-3">
              ref {error.digest}
            </span>
          )}
        </p>
        <div className="mt-6 flex justify-center gap-2">
          <button
            type="button"
            onClick={reset}
            className="g-press inline-flex h-9 items-center gap-2 bg-g-ink px-4 text-xs font-medium text-g-bg hover:bg-white"
          >
            <IconRefresh className="size-3.5" /> Try again
          </button>
          <Link
            href="/"
            className="g-press inline-flex h-9 items-center border border-g-line-strong px-4 text-xs font-medium text-g-ink hover:bg-g-hover"
          >
            Home
          </Link>
        </div>
      </div>
    </main>
  );
}

import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <main className="g-scope dark flex min-h-dvh items-center justify-center bg-g-bg px-6 text-g-ink">
      <div className="w-full max-w-sm border border-dashed border-g-line-strong p-8 text-center">
        <p className="font-pixel text-4xl text-g-ink-3">404</p>
        <h1 className="mt-4 text-base font-semibold tracking-tight">
          Nothing here
        </h1>
        <p className="mt-2 text-xs leading-5 text-g-ink-2">
          That page doesn&apos;t exist or has moved.
        </p>
        <div className="mt-6 flex justify-center gap-2">
          <Link
            href="/"
            className="g-press inline-flex h-9 items-center bg-g-ink px-4 text-xs font-medium text-g-bg hover:bg-white"
          >
            Start creating
          </Link>
          <Link
            href="/library"
            className="g-press inline-flex h-9 items-center border border-g-line-strong px-4 text-xs font-medium text-g-ink hover:bg-g-hover"
          >
            Library
          </Link>
        </div>
      </div>
    </main>
  );
}

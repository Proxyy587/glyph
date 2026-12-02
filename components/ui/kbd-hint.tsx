import { cn } from "@/lib/utils";

/** Small keycap used for shortcut hints. */
export function KbdHint({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <kbd
      className={cn(
        "inline-flex h-4 min-w-4 items-center justify-center border border-g-line-strong bg-g-raised px-1 font-mono text-[10px] leading-none text-g-ink-2",
        className,
      )}
    >
      {children}
    </kbd>
  );
}

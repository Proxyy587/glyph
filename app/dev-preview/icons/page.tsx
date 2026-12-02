// Dev-only icon sheet for reviewing the custom set at real sizes.
import { notFound } from "next/navigation";
import * as Icons from "@/components/icons/glyphs";

export default function Page() {
  if (process.env.NODE_ENV === "production") notFound();
  const entries = Object.entries(Icons).filter(([k]) =>
    k.startsWith("Icon"),
  ) as [
    string,
    React.ComponentType<{ className?: string; filled?: boolean }>,
  ][];
  return (
    <div className="dark min-h-dvh bg-g-bg p-8 text-g-ink">
      <h1 className="mb-6 text-sm text-g-ink-2">
        Glyph icon set · {entries.length} icons · 24 grid · 1.5 stroke · square
        caps
      </h1>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(112px,1fr))] gap-px border border-g-line bg-g-line">
        {entries.map(([name, Icon]) => (
          <div
            key={name}
            className="flex flex-col items-center gap-3 bg-g-bg px-2 py-4"
          >
            <Icon className="size-8" />
            <div className="flex items-center gap-4 text-g-ink-2">
              <Icon className="size-4" />
              <Icon className="size-5" />
            </div>
            <span className="font-mono text-[10px] text-g-ink-3">
              {name.replace("Icon", "")}
            </span>
          </div>
        ))}
        <div className="flex flex-col items-center gap-3 bg-g-bg px-2 py-4">
          <Icons.IconHeart filled className="size-8 text-g-accent" />
          <span className="font-mono text-[10px] text-g-ink-3">
            Heart filled
          </span>
        </div>
      </div>
    </div>
  );
}

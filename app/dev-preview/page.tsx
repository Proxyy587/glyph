// Visual-QA harness: seeds every UI state without signing in so screenshots
// can be captured (docs/DESIGN.md §9). Not available in production.
import { notFound } from "next/navigation";
import { GeneratorWorkspace } from "@/components/generator/workspace";

const wrap = (inner: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">${inner}</svg>`;
const rocket = wrap(
  '<path fill-rule="evenodd" d="M12 2.5c3.2 2.1 5 5.3 5 9.2l2.2 3.3v3.2l-3-1.4c-.6 1.7-1.2 3.1-1.7 4.7h-5c-.5-1.6-1.1-3-1.7-4.7l-3 1.4V15l2.2-3.3c0-3.9 1.8-7.1 5-9.2zm0 5.3a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4z"/>',
);
const v2 = wrap(
  '<path fill-rule="evenodd" d="M12 3c2.8 2.3 4.4 5.2 4.4 8.8l2.1 2.7v3l-2.7-1.2-1.3 3.7h-5l-1.3-3.7-2.7 1.2v-3l2.1-2.7C7.6 8.2 9.2 5.3 12 3zm0 5.2a2 2 0 1 0 0 4 2 2 0 0 0 0-4z"/>',
);
const v3 = wrap(
  '<path fill-rule="evenodd" d="M12 2c3.5 2.4 5.3 5.6 5.3 9.8L20 15v4l-3.4-1.5L15.5 22h-7l-1.1-4.5L4 19v-4l2.7-3.2C6.7 7.6 8.5 4.4 12 2zm0 6a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z"/>',
);
const v4 = wrap('<path d="M2 2h9v9H2z"/>');
const heart = wrap(
  '<path d="M12 21s-8-5.2-8-11a4.6 4.6 0 0 1 8-3 4.6 4.6 0 0 1 8 3c0 5.800-8 11-8 11z"/>',
);
const logoA = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><path fill="#f97316" fill-rule="evenodd" d="M128 22a106 106 0 1 0 0 212 106 106 0 0 0 0-212z"/><path fill="#fff" d="M128 66 190 178H66z"/><path fill="#1e293b" d="M112 140h32v32h-32z"/></svg>`;
const logoB = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><path fill="#0d9488" d="M128 24 216 56v70c0 50-38 82-88 100-50-18-88-50-88-100V56z"/><path fill="#fff" d="m128 78 16 34 36 5-26 25 6 37-32-18-32 18 6-37-26-25 36-5z"/></svg>`;
const logoC = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><circle cx="100" cy="128" r="70" fill="#6366f1"/><circle cx="156" cy="128" r="70" fill="#ec4899" fill-opacity=".85"/></svg>`;
const logoD = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><rect x="36" y="36" width="184" height="184" rx="44" fill="#111827"/><path fill="#facc15" d="M146 60 88 154h40l-8 46 62-94h-42z"/></svg>`;
const star = wrap(
  '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.900 1-6.100-4.400-4.300 6.100-.9z"/>',
);

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ s?: string }>;
}) {
  if (process.env.NODE_ENV === "production") notFound();
  const { s } = await searchParams;
  if (s === "single")
    return (
      <GeneratorWorkspace
        initial={{
          prompt: "rocket taking off",
          svg: rocket,
          displaySvg: rocket,
          variants: [rocket, v2, v3, v4],
          scores: [94, 88, 81, 52],
          style: "solid",
        }}
      />
    );
  if (s === "pack")
    return (
      <GeneratorWorkspace
        initial={{
          mode: "pack",
          packPrompts: "heart\nstar\nrocket\nheart outline",
          packResults: [
            { prompt: "heart", svg: heart },
            { prompt: "star", svg: star },
            { prompt: "rocket", svg: rocket },
            {
              prompt:
                "an extremely long prompt that must truncate gracefully in the caption",
              svg: null,
              error: "Couldn't draw this icon cleanly.",
            },
          ],
        }}
      />
    );
  if (s === "logo")
    return (
      <GeneratorWorkspace
        initial={{
          mode: "logo",
          prompt: "a specialty coffee roaster, mountain and rising sun",
          logoStyle: "geometric",
          svg: logoA,
          displaySvg: logoA,
          variants: [logoA, logoB, logoC, logoD],
          scores: [92, 87, 80, 71],
        }}
      />
    );
  if (s === "logoloading")
    return (
      <GeneratorWorkspace
        initial={{
          mode: "logo",
          prompt: "coffee roaster",
          loading: true,
          loadingStage: "Tracing colours…",
        }}
      />
    );
  if (s === "packloading")
    return (
      <GeneratorWorkspace
        initial={{
          mode: "pack",
          packPrompts:
            "home\nsearch\nbell\nsettings gear\nuser profile\nshopping cart",
          loadingPack: true,
          loadingStage: "Generating pack…",
        }}
      />
    );
  if (s === "logoempty")
    return <GeneratorWorkspace initial={{ mode: "logo" }} />;
  if (s === "loading")
    return (
      <GeneratorWorkspace
        initial={{
          prompt: "rocket",
          loading: true,
          loadingStage: "Shaping the icon…",
        }}
      />
    );
  if (s === "error")
    return (
      <GeneratorWorkspace
        initial={{
          prompt: "rocket",
          error: "Too many requests. Try again in a minute (max 4 icons/min).",
        }}
      />
    );
  return <GeneratorWorkspace />;
}

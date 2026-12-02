/**
 * Prompt templates for the logo engine: image model draws a sheet of colour
 * logo concepts, then everything after that (background removal, palette
 * quantising, colour tracing) is local and free.
 */

/** Bump when templates change so stale cache entries are not reused. */
export const LOGO_TEMPLATE_VERSION = "l1";

export const LOGO_STYLE_IDS = [
  "minimal",
  "geometric",
  "emblem",
  "mascot",
  "abstract",
  "monogram",
] as const;
export type LogoStyle = (typeof LOGO_STYLE_IDS)[number];

export const LOGO_STYLES: { id: LogoStyle; label: string }[] = [
  { id: "minimal", label: "Minimal" },
  { id: "geometric", label: "Geometric" },
  { id: "emblem", label: "Emblem" },
  { id: "mascot", label: "Mascot" },
  { id: "abstract", label: "Abstract" },
  { id: "monogram", label: "Monogram" },
];

export function toLogoStyle(style: string | undefined): LogoStyle {
  return (LOGO_STYLE_IDS as readonly string[]).includes(style ?? "")
    ? (style as LogoStyle)
    : "minimal";
}

const FILLER =
  /\b(logos?|please|make|create|generate|draw|design|vector|svg)\b/gi;

/** Keep the brand brief; drop request chatter. */
export function normalizeLogoSubject(prompt: string): string {
  const cleaned = prompt.replace(FILLER, " ").replace(/\s+/g, " ").trim();
  return (cleaned || prompt.trim()).slice(0, 200);
}

function styleClause(style: LogoStyle): string {
  switch (style) {
    case "geometric":
      return "Every logo is built from precise geometric primitives (circles, triangles, squares, arcs) with perfect symmetry and clean negative space.";
    case "emblem":
      return "Every logo is an emblem or badge: a contained shape such as a shield, circle or hexagon with the symbol drawn inside it, bold and balanced.";
    case "mascot":
      return "Every logo is a friendly mascot character built from a few bold, simple, rounded flat shapes with no fine detail.";
    case "abstract":
      return "Every logo is an abstract mark of balanced, interlocking or flowing bold shapes that feels memorable and modern.";
    case "monogram":
      return "Every logo is a monogram: one stylised letter built from bold shapes, original and not a copy of any existing typeface.";
    default:
      return "Every logo is a minimal mark: one simple bold symbol with generous negative space and no unnecessary detail.";
  }
}

function paletteClause(colors: number): string {
  if (colors === 1)
    return "Use a single solid colour for the whole logo, plus the white background.";
  if (colors > 1)
    return `Use exactly ${colors} flat solid colours in total, chosen to suit the brand, plus the white background.`;
  return "Use a limited palette of two to four flat solid colours chosen to suit the brand, plus the white background.";
}

const SHARED =
  "Pure white (#FFFFFF) background. Flat vector logo marks with solid colours only and crisp clean edges. Bold simple shapes that stay recognisable at small sizes. No text, no words, no letters (except where the style is monogram), no gradients, no shading, no shadows, no glow, no texture, no 3D effect, no photo, no mockup, no borders, no boxes, no frames, no grid lines, no dividers, no watermark.";

const POSITIONS = ["top-left", "top-right", "bottom-left", "bottom-right"];

/** 2×2 sheet of four different logo concepts for one brand brief. */
export function buildLogoSheetPrompt(
  subject: string,
  concepts: string[],
  style: LogoStyle,
  colors: number,
): string {
  const list = POSITIONS.map(
    (pos, i) =>
      `${pos}: ${concepts[i] ?? "a different simple logo mark for the same brand"}`,
  ).join("; ");
  return [
    `A logo concept sheet laid out as an invisible 2x2 grid. It shows four clearly different logo designs for the same brand (${subject}), each a different idea: ${list}.`,
    "Each logo is centered inside its own grid cell with wide white margins and never touches or crosses the cell boundaries.",
    styleClause(style),
    paletteClause(colors),
    SHARED,
  ].join(" ");
}

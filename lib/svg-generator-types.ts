export const STYLES = [
  { id: "outline", label: "Outline" },
  { id: "solid", label: "Solid" },
  { id: "rounded", label: "Rounded" },
  { id: "sharp", label: "Sharp" },
  { id: "duotone", label: "Duotone" },
  { id: "animated", label: "Animated" },
] as const;

export type StyleId = (typeof STYLES)[number]["id"];

export const VIEWBOX_SIZES = [16, 24, 32] as const;
export type ViewBoxSize = (typeof VIEWBOX_SIZES)[number];

export type GeneratorMode = "single" | "pack" | "logo";

/** Brand colours for logos; 0 lets the engine decide. */
export const LOGO_COLOUR_OPTIONS = [0, 1, 2, 3, 4, 5] as const;

export type PackItem = {
  prompt: string;
  svg: string | null;
  error?: string;
};

export type SvgOptions = {
  style: StyleId;
  strokeWidth: number;
  cornerRadius: number;
  padding: number;
  viewBoxSize: ViewBoxSize;
};

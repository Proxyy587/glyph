import type { ComponentType, ReactNode, SVGProps } from "react";

/**
 * Glyph icon set. Drawn for this product, not borrowed.
 *
 * House rules (docs/DESIGN.md §10):
 * - 24×24 grid, 3px safe margin, 1.5 stroke
 * - square caps + mitered joins: the same square edge as the rest of the UI
 * - `currentColor` only; size comes from the caller (default 1em)
 * - a heart is angular on purpose; that is the set's signature
 */

export type IconProps = SVGProps<SVGSVGElement> & { filled?: boolean };
export type IconComponent = ComponentType<IconProps>;

function make(
  name: string,
  draw: (p: { filled: boolean }) => ReactNode,
): IconComponent {
  const Icon = ({ filled = false, ...props }: IconProps) => (
    <svg
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
    >
      {draw({ filled })}
    </svg>
  );
  Icon.displayName = name;
  return Icon;
}

const f = (filled: boolean) => (filled ? "currentColor" : "none");

// ── Core actions ────────────────────────────────────────────────────────────
export const IconCheck = make("IconCheck", () => (
  <path d="M4 12.5 9.5 18 20 6.5" />
));
export const IconClose = make("IconClose", () => (
  <path d="m5 5 14 14M19 5 5 19" />
));
export const IconPlus = make("IconPlus", () => <path d="M12 4v16M4 12h16" />);
export const IconMinus = make("IconMinus", () => <path d="M4 12h16" />);
export const IconCopy = make("IconCopy", () => (
  <>
    <path d="M9 9h11v11H9z" />
    <path d="M15 9V4H4v11h5" />
  </>
));
export const IconDownload = make("IconDownload", () => (
  <path d="M12 4v11M7 11l5 5 5-5M5 20h14" />
));
export const IconTrash = make("IconTrash", () => (
  <>
    <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
    <path d="M10 11v6M14 11v6" />
  </>
));
export const IconSearch = make("IconSearch", () => (
  <>
    <path d="M4 4h12v12H4z" />
    <path d="m14.5 14.5 6 6" />
  </>
));
export const IconSend = make("IconSend", () => (
  <path d="M3 10.5 21 3l-7.5 18-3-7.5zM10.5 13.5 21 3" />
));
export const IconMore = make("IconMore", () => (
  <path d="M5 12h.01M12 12h.01M19 12h.01" strokeWidth={3} />
));

// ── Arrows & chevrons ───────────────────────────────────────────────────────
export const IconChevronDown = make("IconChevronDown", () => (
  <path d="m6 9 6 6 6-6" />
));
export const IconChevronUp = make("IconChevronUp", () => (
  <path d="m6 15 6-6 6 6" />
));
export const IconChevronRight = make("IconChevronRight", () => (
  <path d="m9 6 6 6-6 6" />
));
export const IconChevronLeft = make("IconChevronLeft", () => (
  <path d="m15 6-6 6 6 6" />
));
export const IconArrowRight = make("IconArrowRight", () => (
  <path d="M4 12h16M14 6l6 6-6 6" />
));
export const IconArrowLeft = make("IconArrowLeft", () => (
  <path d="M20 12H4M10 6l-6 6 6 6" />
));
export const IconArrowUpRight = make("IconArrowUpRight", () => (
  <path d="M7 17 17 7M8 7h9v9" />
));
export const IconRemix = make("IconRemix", () => (
  <path d="M4 8h13l-3-3M20 16H7l3 3" />
));
export const IconRefresh = make("IconRefresh", () => (
  <path d="M20 12a8 8 0 1 1-2.6-5.9M20 4v4.5h-4.5" />
));

// ── Create / generate ───────────────────────────────────────────────────────
export const IconSingle = make("IconSingle", () => <path d="M5 5h14v14H5z" />);
export const IconSet = make("IconSet", () => (
  <>
    <path d="M4 8h12v12H4z" />
    <path d="M8 4h12v12" />
  </>
));
export const IconSpark = make("IconSpark", () => (
  <path d="m12 3 2.3 6.7L21 12l-6.7 2.3L12 21l-2.3-6.7L3 12l6.7-2.3z" />
));
export const IconMotion = make("IconMotion", () => (
  <>
    <path d="m4 20 11-11" />
    <path d="M17 3v4M15 5h4M20 11v3M18.5 12.5h3" />
  </>
));
export const IconTune = make("IconTune", () => (
  <>
    <path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
    <path d="M13 5h4v4h-4zM7 15h4v4H7z" />
  </>
));
export const IconRuler = make("IconRuler", () => (
  <>
    <path d="M3 17 17 3l4 4L7 21z" />
    <path d="m7 13 2 2M10 10l2 2M13 7l2 2" />
  </>
));
export const IconEdit = make("IconEdit", () => (
  <>
    <path d="m5 19 1-4L16 5l3 3L9 18z" />
    <path d="M13 21h8" />
  </>
));
export const IconBraces = make("IconBraces", () => (
  <>
    <path d="M9 4H7v6l-3 2 3 2v6h2" />
    <path d="M15 4h2v6l3 2-3 2v6h-2" />
  </>
));
export const IconFileCode = make("IconFileCode", () => (
  <>
    <path d="M6 3h8l4 4v14H6zM14 3v4h4" />
    <path d="m10 12-2 2 2 2M14 12l2 2-2 2" />
  </>
));
export const IconFileImage = make("IconFileImage", () => (
  <>
    <path d="M6 3h8l4 4v14H6zM14 3v4h4" />
    <path d="m8.5 18 3-4 2 2.5 2-2.5" />
  </>
));

// ── Navigation & account ────────────────────────────────────────────────────
export const IconHistory = make("IconHistory", () => (
  <>
    <path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5" />
    <path d="M12 8v4l3 2" />
  </>
));
export const IconEye = make("IconEye", () => (
  <>
    <path d="M3 12c3-5 6-7 9-7s6 2 9 7c-3 5-6 7-9 7s-6-2-9-7z" />
    <path d="M10 10h4v4h-4z" />
  </>
));
export const IconFolder = make("IconFolder", () => (
  <path d="M3 5h7l2 2h9v12H3zM3 10h18" />
));
export const IconUser = make("IconUser", () => (
  <>
    <path d="M8.5 4h7v7h-7z" />
    <path d="M4 21c0-4.5 3-7.5 8-7.5s8 3 8 7.5" />
  </>
));
export const IconLock = make("IconLock", () => (
  <path d="M5 11h14v9H5zM8 11V8a4 4 0 0 1 8 0v3" />
));
export const IconMail = make("IconMail", () => (
  <path d="M3 6h18v12H3zM3 6l9 7 9-7" />
));
export const IconLogOut = make("IconLogOut", () => (
  <path d="M10 4H4v16h6M14 8l4 4-4 4M18 12H9" />
));
export const IconBranch = make("IconBranch", () => (
  <>
    <path d="M5 4h4v4H5zM5 16h4v4H5zM15 7h4v4h-4z" />
    <path d="M7 8v8M17 11c0 4-4 4-8 6" />
  </>
));
export const IconPanel = make("IconPanel", () => (
  <path d="M3 4h18v16H3zM9 4v16" />
));
export const IconGlobe = make("IconGlobe", () => (
  <>
    <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z" />
    <path d="M3 12h18M12 3c3.5 3.2 3.5 14.8 0 18M12 3C8.5 6.2 8.5 17.8 12 21" />
  </>
));

// ── Community ───────────────────────────────────────────────────────────────
/** Angular heart: the set's signature. */
export const IconHeart = make("IconHeart", ({ filled }) => (
  <path d="M12 20 4 12V8l3-3h2l3 3 3-3h2l3 3v4z" fill={f(filled)} />
));
export const IconComment = make("IconComment", ({ filled }) => (
  <path d="M4 5h16v11h-9l-4 4v-4H4z" fill={f(filled)} />
));
export const IconFlame = make("IconFlame", () => (
  <path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 3-6 1 2 1 3 3 3 0-3-1-5 0-8z" />
));
export const IconFlag = make("IconFlag", () => (
  <path d="M5 21V4M5 4h13l-3 4.5 3 4.5H5" />
));
export const IconClock = make("IconClock", () => (
  <>
    <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z" />
    <path d="M12 7v5l3 2" />
  </>
));

// ── Status ──────────────────────────────────────────────────────────────────
export const IconRing = make("IconRing", () => (
  <path d="M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14z" />
));
export const IconSpinner = make("IconSpinner", () => (
  <path d="M12 3a9 9 0 1 0 9 9" />
));
export const IconAlert = make("IconAlert", () => (
  <>
    <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z" />
    <path d="M12 7.5v5.5M12 16.5h.01" />
  </>
));
export const IconInfo = make("IconInfo", () => (
  <>
    <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z" />
    <path d="M12 11v6M12 7.5h.01" />
  </>
));
export const IconSuccess = make("IconSuccess", () => (
  <>
    <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z" />
    <path d="m8 12.5 3 3 5-6" />
  </>
));
export const IconWarning = make("IconWarning", () => (
  <path d="M12 3 22 20H2zM12 10v5M12 17.5h.01" />
));
export const IconStop = make("IconStop", () => (
  <path d="M8 3h8l5 5v8l-5 5H8l-5-5V8zM9 9l6 6M15 9l-6 6" />
));

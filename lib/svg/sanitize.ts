/**
 * SVG sanitiser for untrusted markup (model output, user-edited code, shared posts).
 *
 * Not a pattern stripper. It tokenises the input, keeps only allowlisted
 * elements and attributes, checks every value, and rebuilds the markup from
 * the parsed tokens, so nesting tricks like `<scr<script>ipt>` cannot survive:
 * whatever does not parse as an allowed tag is dropped, never re-assembled.
 * Pure TypeScript, no DOM, safe on the server and in the browser.
 */

const ELEMENTS = [
  "svg",
  "g",
  "path",
  "circle",
  "ellipse",
  "rect",
  "line",
  "polyline",
  "polygon",
  "defs",
  "linearGradient",
  "radialGradient",
  "stop",
  "clipPath",
  "mask",
  "symbol",
  "use",
  "title",
  "desc",
  "style",
  "animate",
  "animateTransform",
  "animateMotion",
  "set",
];
const ELEMENT_MAP = new Map(ELEMENTS.map((e) => [e.toLowerCase(), e]));
const VOID = new Set([
  "path",
  "circle",
  "ellipse",
  "rect",
  "line",
  "polyline",
  "polygon",
  "stop",
  "use",
  "animate",
  "animateTransform",
  "animateMotion",
  "set",
]);
const TEXT_ELEMENTS = new Set(["style", "title", "desc"]);
const ANIMATION = new Set([
  "animate",
  "animateTransform",
  "animateMotion",
  "set",
]);

const ATTRIBUTES = [
  "id",
  "class",
  "style",
  "transform",
  "fill",
  "fill-opacity",
  "fill-rule",
  "stroke",
  "stroke-width",
  "stroke-linecap",
  "stroke-linejoin",
  "stroke-miterlimit",
  "stroke-dasharray",
  "stroke-dashoffset",
  "stroke-opacity",
  "opacity",
  "clip-path",
  "clip-rule",
  "mask",
  "d",
  "points",
  "cx",
  "cy",
  "r",
  "rx",
  "ry",
  "x",
  "y",
  "x1",
  "x2",
  "y1",
  "y2",
  "width",
  "height",
  "viewBox",
  "xmlns",
  "preserveAspectRatio",
  "offset",
  "stop-color",
  "stop-opacity",
  "gradientUnits",
  "gradientTransform",
  "fx",
  "fy",
  "spreadMethod",
  "clipPathUnits",
  "maskUnits",
  "maskContentUnits",
  "role",
  "aria-hidden",
  "aria-label",
  "focusable",
  "color",
  "display",
  "visibility",
  "vector-effect",
  "shape-rendering",
  "transform-origin",
  "href",
  "xlink:href",
  "attributeName",
  "attributeType",
  "begin",
  "dur",
  "end",
  "from",
  "to",
  "by",
  "values",
  "keyTimes",
  "keySplines",
  "keyPoints",
  "calcMode",
  "repeatCount",
  "repeatDur",
  "additive",
  "accumulate",
  "type",
  "rotate",
  "path",
  "min",
  "max",
  "restart",
];
const ATTR_MAP = new Map(ATTRIBUTES.map((a) => [a.toLowerCase(), a]));

/** Attributes SMIL may animate. href/on* are deliberately absent. */
const ANIMATABLE = new Set([
  "transform",
  "opacity",
  "fill",
  "stroke",
  "stroke-width",
  "fill-opacity",
  "stroke-opacity",
  "d",
  "r",
  "cx",
  "cy",
  "rx",
  "ry",
  "x",
  "y",
  "x1",
  "x2",
  "y1",
  "y2",
  "width",
  "height",
  "points",
  "offset",
  "stroke-dashoffset",
  "stroke-dasharray",
  "stop-color",
  "stop-opacity",
  "display",
  "visibility",
]);

const NAMED: Record<string, string> = {
  colon: ":",
  tab: "\t",
  newline: "\n",
  lpar: "(",
  rpar: ")",
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  sol: "/",
};

/** Decode entities the way a browser would before it interprets a value. */
function decodeEntities(v: string): string {
  return v
    .replace(/&#x([0-9a-f]+);?/gi, (_, h: string) => safeChar(parseInt(h, 16)))
    .replace(/&#(\d+);?/g, (_, d: string) => safeChar(Number(d)))
    .replace(/&([a-z]+);?/gi, (m, n: string) => NAMED[n.toLowerCase()] ?? m);
}
function safeChar(code: number) {
  return Number.isFinite(code) && code > 0 && code < 0x110000
    ? String.fromCodePoint(code)
    : "";
}

/** True when a value, after decoding and removing whitespace/control chars, carries an executable scheme. */
function hasDangerousScheme(value: string): boolean {
  const flat = decodeEntities(value)
    .replace(/[\s\u0000-\u001f\u00a0\u2028\u2029]+/g, "")
    .toLowerCase();
  return /(?:javascript|vbscript|livescript|data|blob|file):/.test(flat);
}

/** Only fragment references are allowed: url(#id). Anything external is rejected. */
function hasExternalUrl(value: string): boolean {
  const flat = decodeEntities(value);
  for (const m of flat.matchAll(/url\(\s*(['"]?)\s*([^)'"]*)/gi)) {
    if (!m[2].trim().startsWith("#")) return true;
  }
  return false;
}

function cleanCss(css: string): string {
  return decodeEntities(css)
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/@import[^;{]*;?/gi, "")
    .replace(/<\/?[a-z!][^>]*>?/gi, "")
    .split(/(?<=\})|;/)
    .filter((chunk) => {
      const flat = chunk.toLowerCase();
      return !(
        hasDangerousScheme(chunk) ||
        hasExternalUrl(chunk) ||
        flat.includes("expression(") ||
        flat.includes("behavior") ||
        flat.includes("-moz-binding") ||
        flat.includes("@namespace") ||
        flat.includes("\\")
      );
    })
    .join(";")
    .replace(/</g, "");
}

function attrValueSafe(
  name: string,
  value: string,
  element: string,
): string | null {
  const lower = name.toLowerCase();
  if (lower === "style") {
    const css = cleanCss(value);
    return css.trim() ? css : null;
  }
  if (lower === "href" || lower === "xlink:href") {
    // Only same-document references, and only on <use>.
    const v = decodeEntities(value).trim();
    return element === "use" && /^#[\w.:-]+$/.test(v) ? v : null;
  }
  if (hasDangerousScheme(value) || hasExternalUrl(value)) return null;
  if (/expression\s*\(/i.test(decodeEntities(value))) return null;
  return value;
}

function esc(v: string) {
  return v
    .replace(/&(?![a-z]+;|#\d+;|#x[0-9a-f]+;)/gi, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

type Tag = {
  name: string;
  attrs: [string, string][];
  closing: boolean;
  selfClosing: boolean;
  end: number;
};

const WS = /\s/;
const NAME_START = /[A-Za-z_:]/;
const NAME_CHAR = /[A-Za-z0-9_:.\-]/;

/** Parse one tag starting at `<`. Returns null if it is not a well-formed tag. */
function readTag(src: string, start: number): Tag | null {
  let i = start + 1;
  const closing = src[i] === "/";
  if (closing) i++;
  if (!NAME_START.test(src[i] ?? "")) return null;
  let name = "";
  while (i < src.length && NAME_CHAR.test(src[i])) name += src[i++];

  const attrs: [string, string][] = [];
  let selfClosing = false;
  while (i < src.length) {
    while (i < src.length && (WS.test(src[i]) || src[i] === "/")) {
      if (src[i] === "/" && src[i + 1] === ">") selfClosing = true;
      i++;
    }
    if (src[i] === ">")
      return { name, attrs, closing, selfClosing, end: i + 1 };
    if (i >= src.length) return null;

    let an = "";
    while (
      i < src.length &&
      !WS.test(src[i]) &&
      src[i] !== "=" &&
      src[i] !== ">" &&
      src[i] !== "/"
    )
      an += src[i++];
    while (i < src.length && WS.test(src[i])) i++;
    let value = "";
    if (src[i] === "=") {
      i++;
      while (i < src.length && WS.test(src[i])) i++;
      const q = src[i];
      if (q === '"' || q === "'") {
        const close = src.indexOf(q, i + 1);
        if (close === -1) return null;
        value = src.slice(i + 1, close);
        i = close + 1;
      } else {
        while (i < src.length && !WS.test(src[i]) && src[i] !== ">")
          value += src[i++];
      }
    }
    if (an && /^[A-Za-z_:][A-Za-z0-9_:.\-]*$/.test(an)) attrs.push([an, value]);
  }
  return null;
}

export function sanitizeSvg(input: string): string {
  const src = input;
  const out: string[] = [];
  const stack: string[] = [];
  let skip: { name: string; depth: number } | null = null;
  let i = 0;

  while (i < src.length) {
    const lt = src.indexOf("<", i);
    const text = lt === -1 ? src.slice(i) : src.slice(i, lt);

    if (
      text &&
      !skip &&
      stack.length &&
      TEXT_ELEMENTS.has(stack[stack.length - 1])
    ) {
      const top = stack[stack.length - 1];
      const clean =
        top === "style" ? cleanCss(text) : text.replace(/[<>&]/g, "");
      if (clean.trim()) out.push(top === "style" ? clean : clean);
    }
    if (lt === -1) break;

    // comments, CDATA, doctype, processing instructions
    if (src.startsWith("<!--", lt)) {
      const e = src.indexOf("-->", lt + 4);
      i = e === -1 ? src.length : e + 3;
      continue;
    }
    if (src.startsWith("<![CDATA[", lt)) {
      const e = src.indexOf("]]>", lt + 9);
      const body = src.slice(lt + 9, e === -1 ? src.length : e);
      if (!skip && stack.length && TEXT_ELEMENTS.has(stack[stack.length - 1])) {
        const top = stack[stack.length - 1];
        out.push(top === "style" ? cleanCss(body) : body.replace(/[<>&]/g, ""));
      }
      i = e === -1 ? src.length : e + 3;
      continue;
    }
    if (src[lt + 1] === "!" || src[lt + 1] === "?") {
      const e = src.indexOf(">", lt + 2);
      i = e === -1 ? src.length : e + 1;
      continue;
    }

    const tag = readTag(src, lt);
    if (!tag) {
      i = lt + 1; // a stray "<": drop it, keep scanning
      continue;
    }
    i = tag.end;
    const lower = tag.name.toLowerCase();
    const canonical = ELEMENT_MAP.get(lower);

    if (skip) {
      if (lower === skip.name) {
        if (tag.closing) {
          if (--skip.depth === 0) skip = null;
        } else if (!tag.selfClosing) skip.depth++;
      }
      continue;
    }

    if (tag.closing) {
      if (canonical && stack[stack.length - 1] === canonical) {
        stack.pop();
        out.push(`</${canonical}>`);
      } else if (canonical && stack.includes(canonical)) {
        while (stack.length) {
          const top = stack.pop()!;
          out.push(`</${top}>`);
          if (top === canonical) break;
        }
      }
      continue;
    }

    if (!canonical) {
      if (!tag.selfClosing) skip = { name: lower, depth: 1 };
      continue;
    }

    // Build the allowed attribute list.
    const attrs: string[] = [];
    let drop = false;
    for (const [rawName, rawValue] of tag.attrs) {
      const key = ATTR_MAP.get(rawName.toLowerCase());
      if (!key) continue; // unknown, data-*, on*: dropped
      if (rawName.toLowerCase().startsWith("on")) continue;
      const value = attrValueSafe(key, rawValue, canonical);
      if (value === null) continue;
      if (
        ANIMATION.has(canonical) &&
        key === "attributeName" &&
        !ANIMATABLE.has(value.trim())
      )
        drop = true;
      if (
        ANIMATION.has(canonical) &&
        (key === "to" || key === "values" || key === "from" || key === "by") &&
        hasDangerousScheme(value)
      )
        drop = true;
      attrs.push(` ${key}="${esc(value)}"`);
    }
    // SMIL must name what it animates, and it must be on the allowlist.
    if (
      ANIMATION.has(canonical) &&
      canonical !== "animateMotion" &&
      !tag.attrs.some(([n]) => n.toLowerCase() === "attributename")
    )
      drop = true;
    if (drop) {
      if (!tag.selfClosing && !VOID.has(canonical))
        skip = { name: lower, depth: 1 };
      continue;
    }

    if (VOID.has(canonical) || tag.selfClosing) {
      out.push(`<${canonical}${attrs.join("")}/>`);
    } else {
      out.push(`<${canonical}${attrs.join("")}>`);
      stack.push(canonical);
    }
  }

  while (stack.length) out.push(`</${stack.pop()}>`);
  return out.join("");
}

/** Convenience: sanitise only when the input looks like SVG; otherwise return "". */
export function safeSvgOrEmpty(input: string | null | undefined): string {
  if (!input || !/<svg[\s>]/i.test(input)) return "";
  return sanitizeSvg(input);
}

/**
 * Export an icon SVG as a React component (docs/roadmap/04 §1).
 * Pure functions so they can be unit tested and reused by the CLI later.
 */

export function toComponentName(name: string): string {
  const pascal = name
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase())
    .join("");
  const safe = /^[A-Za-z]/.test(pascal) ? pascal : `Icon${pascal}`;
  return `${safe || "Icon"}Icon`;
}

const ATTR_MAP: Record<string, string> = {
  "stroke-width": "strokeWidth",
  "stroke-linecap": "strokeLinecap",
  "stroke-linejoin": "strokeLinejoin",
  "stroke-miterlimit": "strokeMiterlimit",
  "stroke-dasharray": "strokeDasharray",
  "stroke-dashoffset": "strokeDashoffset",
  "stroke-opacity": "strokeOpacity",
  "fill-rule": "fillRule",
  "fill-opacity": "fillOpacity",
  "clip-rule": "clipRule",
  "clip-path": "clipPath",
  "xlink:href": "href",
  "xmlns:xlink": "xmlnsXlink",
  class: "className",
};

/** style="a:b;c:d" → style={{ a: "b", c: "d" }} (kebab → camel). */
function styleToObject(css: string): string {
  const entries = css
    .split(";")
    .map((d) => d.trim())
    .filter(Boolean)
    .map((d) => {
      const i = d.indexOf(":");
      const k = d.slice(0, i).trim();
      const v = d.slice(i + 1).trim();
      const key = k.startsWith("--")
        ? JSON.stringify(k)
        : k.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
      return `${key}: ${JSON.stringify(v)}`;
    });
  return `{{ ${entries.join(", ")} }}`;
}

function convertAttributes(tag: string): string {
  return tag.replace(
    /\s([a-zA-Z_:][-a-zA-Z0-9_:.]*)=("([^"]*)"|'([^']*)')/g,
    (_m, name: string, _q: string, dq?: string, sq?: string) => {
      const value = dq ?? sq ?? "";
      if (name === "style") return ` style=${styleToObject(value)}`;
      const mapped =
        ATTR_MAP[name] ??
        name.replace(/-([a-z])/g, (_x, c: string) => c.toUpperCase());
      return ` ${mapped}=${JSON.stringify(value)}`;
    },
  );
}

/**
 * Convert an SVG string into a TSX component. `size`, `color` and
 * `strokeWidth` are props; the icon stays `currentColor` by default and is
 * `aria-hidden` unless a `title` is passed.
 */
export function svgToReactComponent(svg: string, name = "icon"): string {
  const component = toComponentName(name);
  const open = svg.match(/<svg\b[^>]*>/i)?.[0] ?? "<svg>";
  const inner = svg
    .replace(/<svg\b[^>]*>/i, "")
    .replace(/<\/svg>\s*$/i, "")
    // self-closing and style blocks need JSX-safe text
    .replace(
      /<style>([\s\S]*?)<\/style>/gi,
      (_m, css: string) => `<style>{${JSON.stringify(css)}}</style>`,
    );

  const viewBox = open.match(/viewBox="([^"]+)"/)?.[1] ?? "0 0 24 24";
  const rootAttrs = convertAttributes(
    open
      .replace(/^<svg/i, "")
      .replace(/>$/, "")
      .replace(/\s(xmlns|width|height|viewBox|class)="[^"]*"/g, "")
      .replace(/^/, "<svg")
      .concat(">"),
  )
    .replace(/^<svg/, "")
    .replace(/>$/, "")
    .trim();

  const body = convertAttributes(
    inner.replace(/<(\w+)([^>]*?)(\/?)>/g, (m) => m),
  );
  return `import type { SVGProps } from "react";

export interface ${component}Props extends Omit<SVGProps<SVGSVGElement>, "ref"> {
  size?: number | string;
  title?: string;
}

export function ${component}({ size = 24, title, ...props }: ${component}Props) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="${viewBox}"
      width={size}
      height={size}${rootAttrs ? `\n      ${rootAttrs.split(/\s+(?=[a-zA-Z]+=)/).join("\n      ")}` : ""}
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
      {...props}
    >
      {title ? <title>{title}</title> : null}
      ${body.trim()}
    </svg>
  );
}
`;
}

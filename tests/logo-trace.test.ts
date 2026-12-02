import { test } from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { traceLogoCell, LOGO_VIEWBOX } from "../lib/glyph/logo/cell";
import {
  decodeRgb,
  sliceRgb,
  mergePalette,
  readPalette,
} from "../lib/glyph/logo/raster";
import { scoreIcon } from "../lib/glyph/qa";
import { extractPalette, isColorSvg } from "../lib/export/palette";
import {
  buildLogoSheetPrompt,
  normalizeLogoSubject,
  toLogoStyle,
} from "../lib/glyph/logo/prompts";

const LOGOS = [
  `<circle cx="200" cy="200" r="150" fill="#f97316"/><path d="M200 110 290 270H110z" fill="#ffffff"/><rect x="180" y="215" width="40" height="40" fill="#1e293b"/>`,
  `<path d="M200 40 340 90v110c0 70-60 120-140 150C120 320 60 270 60 200V90z" fill="#0d9488"/><path d="m200 120 24 50 55 8-40 38 10 55-49-27-49 27 10-55-40-38 55-8z" fill="#ffffff"/>`,
  `<circle cx="150" cy="200" r="100" fill="#2563eb"/><circle cx="250" cy="200" r="100" fill="#ec4899" fill-opacity="1"/>`,
  `<rect x="60" y="60" width="280" height="280" rx="60" fill="#111827"/><path d="M220 90 130 230h60l-10 80 90-140h-60z" fill="#facc15"/>`,
];

/** A 1024px sheet of four logos on white, then JPEG-degraded like real model output. */
async function makeSheet() {
  const cell = (inner: string) =>
    Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 400 400"><g transform="translate(0 0)">${inner}</g></svg>`,
    );
  const tiles = await Promise.all(
    LOGOS.map((l) => sharp(cell(l)).resize(400, 400).png().toBuffer()),
  );
  const sheet = await sharp({
    create: { width: 1024, height: 1024, channels: 3, background: "#ffffff" },
  })
    .composite(
      tiles.map((input, i) => ({
        input,
        left: (i % 2) * 512 + 56,
        top: Math.floor(i / 2) * 512 + 56,
      })),
    )
    .jpeg({ quality: 72 })
    .toBuffer();
  return decodeRgb(sheet);
}

const dist = (a: string, b: string) => {
  const p = (h: string) =>
    [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]);
};
const near = (palette: string[], want: string) =>
  palette.some((c) => dist(c, want) < 60);

test("every cell of a degraded sheet traces to a clean colour logo", async () => {
  const cells = sliceRgb(await makeSheet(), 2);
  const results = await Promise.all(
    cells.map((c) => traceLogoCell(c, { padding: 2 })),
  );
  results.forEach((r, i) => {
    assert.ok(r, `cell ${i} traced`);
    assert.match(
      r.svg,
      new RegExp(`viewBox="0 0 ${LOGO_VIEWBOX} ${LOGO_VIEWBOX}"`),
    );
    assert.ok(r.svg.length < 30_000, `cell ${i} is ${r.svg.length} bytes`);
    assert.equal(isColorSvg(r.svg), true);
  });
});

test("brand colours survive and JPEG noise does not become extra colours", async () => {
  const [a, , c] = await Promise.all(
    sliceRgb(await makeSheet(), 2).map((x) => traceLogoCell(x)),
  );
  assert.ok(a && c);
  const pa = extractPalette(a.svg);
  assert.ok(near(pa, "#f97316"), `orange in ${pa}`);
  assert.ok(pa.length <= 5, `palette not bloated: ${pa.length}`);
  const pc = extractPalette(c.svg);
  assert.ok(near(pc, "#2563eb") && near(pc, "#ec4899"), `blue+pink in ${pc}`);
});

test("the white background matte is removed from the output", async () => {
  const [a] = await Promise.all(
    sliceRgb(await makeSheet(), 2).map((x) => traceLogoCell(x)),
  );
  assert.ok(a);
  // Render over a dark page: the corner must stay transparent (page shows through).
  const { data } = await sharp(
    Buffer.from(a.svg.replace("<svg ", '<svg width="256" height="256" ')),
  )
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  assert.equal(data[3], 0, "top-left corner pixel is transparent");
});

test("explicit colour count caps the palette", async () => {
  const [a] = await Promise.all(
    sliceRgb(await makeSheet(), 2).map((x) => traceLogoCell(x, { colors: 1 })),
  );
  assert.ok(a);
  assert.ok(extractPalette(a.svg).filter((c) => c !== "#ffffff").length <= 2);
});

test("QA scores real logos well and ranks a clipped one lower", async () => {
  const [a] = await Promise.all(
    sliceRgb(await makeSheet(), 2).map((x) => traceLogoCell(x)),
  );
  assert.ok(a);
  const good = await scoreIcon(a.svg, LOGO_VIEWBOX, "logo");
  const clipped = await scoreIcon(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><path fill="#f00" d="M0 0h120v120H0z"/></svg>`,
    256,
    "logo",
  );
  assert.ok(good && clipped);
  assert.ok(good.score >= 70, `good logo scored ${good.score}`);
  assert.ok(good.score > clipped.score);
});

test("mergePalette collapses shades and keeps white", () => {
  const entries = readPalette(
    new Uint8Array([
      ...Array(300).fill([255, 255, 255]).flat(),
      ...Array(100).fill([240, 100, 20]).flat(),
      ...Array(40).fill([236, 104, 24]).flat(),
      ...Array(1).fill([10, 200, 10]).flat(),
    ]),
  );
  const merged = mergePalette(entries, 441);
  assert.equal(merged.length, 2, "white + one orange (stray green dropped)");
});

test("palette helpers and prompt builders", () => {
  assert.deepEqual(
    extractPalette(
      '<path fill="#FFF"/><path fill="rgb(255,0,0)"/><path fill="currentColor"/><path fill="none"/>',
    ),
    ["#ffffff", "#ff0000"],
  );
  assert.equal(isColorSvg('<path fill="currentColor"/>'), false);
  assert.equal(toLogoStyle("nope"), "minimal");
  assert.equal(
    normalizeLogoSubject("please make a logo for a coffee roaster"),
    "a for a coffee roaster",
  );
  const p = buildLogoSheetPrompt(
    "coffee",
    ["a", "b", "c", "d"],
    "geometric",
    3,
  );
  assert.match(p, /exactly 3 flat solid colours/);
  assert.match(p, /2x2 grid/);
  assert.match(p, /No text/);
});

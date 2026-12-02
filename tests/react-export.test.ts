import { test } from "node:test";
import assert from "node:assert/strict";
import { svgToReactComponent, toComponentName } from "../lib/export/react";

const SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path stroke-linejoin="round" d="M5 12h14"/></svg>';

test("toComponentName makes safe PascalCase names", () => {
  assert.equal(toComponentName("rocket taking off"), "RocketTakingOffIcon");
  assert.equal(toComponentName("3d cube"), "Icon3dCubeIcon");
  assert.equal(toComponentName("!!!"), "IconIcon");
});

test("svgToReactComponent camelCases attributes and keeps currentColor", () => {
  const out = svgToReactComponent(SVG, "arrow right");
  assert.match(out, /export function ArrowRightIcon/);
  assert.match(out, /strokeWidth="1\.5"/);
  assert.match(out, /strokeLinecap="round"/);
  assert.match(out, /strokeLinejoin="round"/);
  assert.match(out, /stroke="currentColor"/);
  assert.doesNotMatch(out, /stroke-width/);
  assert.match(out, /viewBox="0 0 24 24"/);
  assert.match(out, /aria-hidden/);
});

test("style attributes become objects", () => {
  const out = svgToReactComponent(
    '<svg viewBox="0 0 24 24"><g style="transform-origin:12px 12px;opacity:.5"><path d="M0 0"/></g></svg>',
    "x",
  );
  assert.match(
    out,
    /style=\{\{ transformOrigin: "12px 12px", opacity: "\.5" \}\}/,
  );
});

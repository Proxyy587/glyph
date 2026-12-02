import { test } from "node:test";
import assert from "node:assert/strict";
import {
  extractSvg,
  extractStyleTokens,
  hasAnimationMarkup,
  injectFallbackAnimation,
  validateAndFixSvg,
} from "../lib/glyph/validator";

const ICON =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M5 12h14"/></svg>';

test("extractSvg pulls svg out of a markdown fence", () => {
  const out = extractSvg("Here you go:\n```svg\n" + ICON + "\n```");
  assert.equal(out, ICON);
});

test("extractSvg returns null when there is no svg", () => {
  assert.equal(extractSvg("sorry, I can't draw that"), null);
});

test("validateAndFixSvg strips scripts and inline event handlers", () => {
  const dirty =
    '<svg viewBox="0 0 24 24" onload="alert(1)"><script>alert(1)</script><path d="M0 0h1" onclick="x()"/></svg>';
  const out = validateAndFixSvg(dirty)!;
  assert.ok(out);
  assert.doesNotMatch(out, /<script/i);
  assert.doesNotMatch(out, /\son\w+\s*=/i);
});

test("validateAndFixSvg removes foreignObject, image and javascript: links", () => {
  const dirty =
    '<svg viewBox="0 0 24 24"><foreignObject><div>x</div></foreignObject><image href="https://evil/x.png"/><a href="javascript:alert(1)"><path d="M0 0h1"/></a></svg>';
  const out = validateAndFixSvg(dirty)!;
  assert.doesNotMatch(out, /foreignObject/i);
  assert.doesNotMatch(out, /<image/i);
  assert.doesNotMatch(out, /javascript:/i);
});

test("validateAndFixSvg guarantees xmlns, viewBox and a closing tag", () => {
  const out = validateAndFixSvg('<svg><path d="M0 0h1"/></svg>', {
    viewBoxSize: 32,
  })!;
  assert.match(out, /xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  assert.match(out, /viewBox="0 0 32 32"/);
  assert.match(out, /<\/svg>\s*$/);
});

test("extractStyleTokens reads stroke width and linecap for pack consistency", () => {
  const tokens = extractStyleTokens(
    '<svg><path stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  );
  assert.match(tokens, /stroke-width: 2/);
  assert.match(tokens, /round/);
});

test("animation helpers", () => {
  assert.equal(hasAnimationMarkup(ICON), false);
  const animated = injectFallbackAnimation(ICON);
  assert.equal(hasAnimationMarkup(animated), true);
  // idempotent
  assert.equal(injectFallbackAnimation(animated), animated);
});

// KNOWN GAP (docs/roadmap/01 §F7): regex sanitizing is bypassable. This test
// pins today's behaviour so the replacement sanitizer must be a strict upgrade.
test("known gap: nested tag obfuscation is not fully neutralised by regex stripping", () => {
  const sneaky =
    '<svg viewBox="0 0 24 24"><scr<script></script>ipt>1</scr<script></script>ipt></svg>';
  const out = validateAndFixSvg(sneaky)!;
  // Document the current result; flip this assertion when a real sanitizer lands.
  assert.equal(/<script/i.test(out), true);
});

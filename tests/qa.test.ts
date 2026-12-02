import { test } from "node:test";
import assert from "node:assert/strict";
import {
  rankByQuality,
  scoreIcon,
  scoreMetrics,
  type QaMetrics,
} from "../lib/glyph/qa";

const good: QaMetrics = {
  coverage: 0.25,
  blobs: 2,
  thinLoss: 0.02,
  offCenter: 0.1,
  margin: 2,
  nodes: 40,
};

test("a healthy icon scores near 100", () => {
  assert.ok(scoreMetrics(good) >= 95);
});

test("each defect lowers the score", () => {
  const s = scoreMetrics(good);
  assert.ok(scoreMetrics({ ...good, coverage: 0.02 }) < s);
  assert.ok(scoreMetrics({ ...good, coverage: 0.8 }) < s);
  assert.ok(scoreMetrics({ ...good, blobs: 12 }) < s);
  assert.ok(scoreMetrics({ ...good, thinLoss: 0.4 }) < s);
  assert.ok(scoreMetrics({ ...good, offCenter: 3 }) < s);
  assert.ok(scoreMetrics({ ...good, margin: 0 }) < s);
  assert.ok(scoreMetrics({ ...good, nodes: 500 }) < s);
});

test("score stays within 0..100", () => {
  const worst = scoreMetrics({
    coverage: 0,
    blobs: 99,
    thinLoss: 1,
    offCenter: 99,
    margin: 0,
    nodes: 9999,
  });
  assert.ok(worst >= 0 && worst <= 100);
});

const wrap = (inner: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">${inner}</svg>`;

test("scoreIcon renders real SVG and flags a clipped, off-centre icon", async () => {
  const centred = await scoreIcon(
    wrap('<path fill-rule="evenodd" d="M4 4h16v16H4zM8 8v8h8V8z"/>'),
  );
  const clipped = await scoreIcon(wrap('<path d="M0 0h10v10H0z"/>'));
  assert.ok(centred && clipped);
  assert.ok(
    centred.score > clipped.score,
    `${centred.score} should beat ${clipped.score}`,
  );
  assert.ok(clipped.metrics.margin < 0.5);
});

test("hairline-thin art is penalised for small-size fragility", async () => {
  const thin = await scoreIcon(wrap('<path d="M3 11.9h18v0.2H3z"/>'));
  assert.ok(thin);
  assert.ok(thin.metrics.thinLoss > 0.5);
});

test("rankByQuality orders best-first and keeps scores aligned", async () => {
  const bad = wrap('<path d="M0 0h10v10H0z"/>');
  const ok = wrap('<path fill-rule="evenodd" d="M4 4h16v16H4zM8 8v8h8V8z"/>');
  const { svgs, scores } = await rankByQuality([bad, ok]);
  assert.equal(svgs[0], ok);
  assert.ok((scores[0] ?? 0) >= (scores[1] ?? 0));
});

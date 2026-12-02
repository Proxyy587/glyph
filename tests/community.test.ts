import { test } from "node:test";
import assert from "node:assert/strict";
import { compact, timeAgo } from "../lib/community/time";

const NOW = new Date("2026-12-02T12:00:00Z").getTime();
const ago = (ms: number) => new Date(NOW - ms).toISOString();

test("timeAgo buckets", () => {
  assert.equal(timeAgo(ago(10_000), NOW), "just now");
  assert.equal(timeAgo(ago(5 * 60_000), NOW), "5m");
  assert.equal(timeAgo(ago(3 * 3_600_000), NOW), "3h");
  assert.equal(timeAgo(ago(2 * 86_400_000), NOW), "2d");
  assert.match(timeAgo(ago(30 * 86_400_000), NOW), /[A-Z][a-z]{2} \d+/);
});

test("timeAgo never goes negative for future timestamps", () => {
  assert.equal(timeAgo(new Date(NOW + 60_000).toISOString(), NOW), "just now");
});

test("compact counts", () => {
  assert.equal(compact(0), "0");
  assert.equal(compact(999), "999");
  assert.equal(compact(1200), "1.2k");
  assert.equal(compact(1000), "1k");
  assert.equal(compact(15400), "15k");
});

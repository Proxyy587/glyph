import { test } from "node:test";
import assert from "node:assert/strict";
import { CREDIT_COSTS, PLANS, creditCost, planForUser } from "../lib/plans";

test("every plan has increasing or equal limits vs free", () => {
  for (const plan of Object.values(PLANS)) {
    assert.ok(plan.limits.perMinute >= 1);
    assert.ok(plan.limits.perHour >= plan.limits.perMinute);
    assert.ok(plan.limits.perDay >= plan.limits.perHour);
    assert.ok(plan.tiers.includes("glyph-1"));
  }
});

test("pro tier always costs at least as much as the base tier", () => {
  for (const costs of Object.values(CREDIT_COSTS)) {
    assert.ok(costs["glyph-1-pro"] >= costs["glyph-1"]);
  }
});

test("creditCost scales by units and never goes below one unit", () => {
  assert.equal(creditCost("pack-item", "glyph-1", 8), 24);
  assert.equal(
    creditCost("single", "glyph-1", 0),
    CREDIT_COSTS.single["glyph-1"],
  );
});

test("everyone is on the free plan until users carry a plan", () => {
  assert.equal(planForUser("anyone").id, "free");
});

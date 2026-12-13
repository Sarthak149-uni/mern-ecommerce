const test = require("node:test");
const assert = require("node:assert/strict");
const { getPlan, getPublicPlans } = require("../services/saas/plan-entitlements");

test("unknown and missing plans safely fall back to Free", () => {
  assert.equal(getPlan().code, "free");
  assert.equal(getPlan("not-a-plan").productLimit, 20);
});

test("each published plan has a positive product and store allowance", () => {
  const plans = getPublicPlans();
  assert.deepEqual(plans.map((plan) => plan.code), ["free", "starter", "growth", "pro"]);
  for (const plan of plans) {
    assert.ok(plan.productLimit > 0);
    assert.ok(plan.storeLimit > 0);
    assert.ok(Array.isArray(plan.features));
  }
});

test("higher tiers provide non-decreasing product capacity", () => {
  const plans = getPublicPlans();
  for (let index = 1; index < plans.length; index += 1) {
    assert.ok(plans[index].productLimit >= plans[index - 1].productLimit);
  }
});

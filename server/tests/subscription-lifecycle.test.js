const test = require("node:test");
const assert = require("node:assert/strict");
const { BILLING_PERIOD_DAYS, isPeriodOver, getRenewalPeriod, isCancellationPending } = require("../services/saas/subscription-lifecycle");

test("subscription billing period is 30 days", () => {
  assert.equal(BILLING_PERIOD_DAYS, 30);
});

test("expired subscription period is detected", () => {
  const now = new Date("2026-12-13T00:00:00.000Z");
  assert.equal(isPeriodOver({ currentPeriodEnd: new Date("2026-12-12T23:59:59.000Z") }, now), true);
  assert.equal(isPeriodOver({ currentPeriodEnd: new Date("2026-12-14T00:00:00.000Z") }, now), false);
  assert.equal(isPeriodOver({}, now), false);
});

test("renewal preserves remaining paid time and adds 30 days", () => {
  const now = new Date("2026-12-13T00:00:00.000Z");
  const existingEnd = new Date("2026-12-20T00:00:00.000Z");
  const period = getRenewalPeriod({ status: "active", currentPeriodEnd: existingEnd }, now);
  assert.equal(period.currentPeriodStart.toISOString(), existingEnd.toISOString());
  assert.equal(period.currentPeriodEnd.toISOString(), "2027-01-19T00:00:00.000Z");
});

test("renewal starts immediately when the previous period has expired", () => {
  const now = new Date("2026-12-13T00:00:00.000Z");
  const period = getRenewalPeriod({ status: "expired", currentPeriodEnd: new Date("2026-12-01T00:00:00.000Z") }, now);
  assert.equal(period.currentPeriodStart.toISOString(), now.toISOString());
  assert.equal(period.currentPeriodEnd.toISOString(), "2027-01-12T00:00:00.000Z");
});

test("cancellation is represented as end-of-period intent", () => {
  assert.equal(isCancellationPending({ cancelAtPeriodEnd: true }), true);
  assert.equal(isCancellationPending({ cancelAtPeriodEnd: false }), false);
});

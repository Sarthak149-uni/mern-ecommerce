const BILLING_PERIOD_DAYS = 30;

const isPeriodOver = (subscription, now = new Date()) => Boolean(
  subscription?.currentPeriodEnd && new Date(subscription.currentPeriodEnd).getTime() <= now.getTime()
);

const getRenewalPeriod = (subscription, now = new Date()) => {
  const existingEnd = subscription?.currentPeriodEnd ? new Date(subscription.currentPeriodEnd) : null;
  const periodStart = existingEnd && existingEnd > now && subscription.status === "active"
    ? existingEnd
    : now;
  const periodEnd = new Date(periodStart.getTime() + BILLING_PERIOD_DAYS * 24 * 60 * 60 * 1000);
  return { currentPeriodStart: periodStart, currentPeriodEnd: periodEnd };
};

const isCancellationPending = (subscription) => Boolean(subscription?.cancelAtPeriodEnd);

module.exports = { BILLING_PERIOD_DAYS, isPeriodOver, getRenewalPeriod, isCancellationPending };

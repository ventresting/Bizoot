import { PaymentFrequency, PaymentSummary, RecurringPayment } from "@/types/payments";

const MONTHS_IN_YEAR = 12;
const WEEKS_TO_MONTHLY_MULTIPLIER = 4.33;

export function getMonthlyEquivalent(amount: number, frequency: PaymentFrequency) {
  switch (frequency) {
    case "Weekly":
      return amount * WEEKS_TO_MONTHLY_MULTIPLIER;
    case "Monthly":
      return amount;
    case "Quarterly":
      return amount / 3;
    case "Yearly":
      return amount / MONTHS_IN_YEAR;
    default:
      return amount;
  }
}

export function getYearlyEquivalent(amount: number, frequency: PaymentFrequency) {
  return getMonthlyEquivalent(amount, frequency) * MONTHS_IN_YEAR;
}

export function getActivePayments(payments: RecurringPayment[]) {
  return payments.filter((payment) => payment.status === "active");
}

export function getPausedOrCancelledPayments(payments: RecurringPayment[]) {
  return payments.filter(
    (payment) => payment.status === "paused" || payment.status === "cancelled"
  );
}

export function getNextUpcomingPayment(payments: RecurringPayment[]) {
  const activePayments = getActivePayments(payments);

  if (activePayments.length === 0) {
    return null;
  }

  return [...activePayments].sort((a, b) =>
    new Date(a.next_due_date).getTime() - new Date(b.next_due_date).getTime()
  )[0];
}

export function getNextTrialEnding(payments: RecurringPayment[]) {
  const trialPayments = payments.filter(
    (payment) =>
      payment.is_trial &&
      payment.trial_end_date &&
      payment.status !== "cancelled"
  );

  if (trialPayments.length === 0) {
    return null;
  }

  return [...trialPayments].sort((a, b) => {
    const first = new Date(`${a.trial_end_date}T12:00:00`).getTime();
    const second = new Date(`${b.trial_end_date}T12:00:00`).getTime();
    return first - second;
  })[0];
}

export function getYearlyCost(payment: RecurringPayment) {
  return getYearlyEquivalent(payment.amount, payment.frequency);
}

export function getYearlyPriceImpact(payment: RecurringPayment) {
  if (payment.previous_amount === null) {
    return 0;
  }

  return (
    getYearlyEquivalent(payment.amount, payment.frequency) -
    getYearlyEquivalent(payment.previous_amount, payment.frequency)
  );
}

export function getMonthlyPriceImpact(payment: RecurringPayment) {
  if (payment.previous_amount === null) {
    return 0;
  }

  return getMonthlyEquivalent(payment.amount, payment.frequency) -
    getMonthlyEquivalent(payment.previous_amount, payment.frequency);
}

export function buildPaymentSummary(payments: RecurringPayment[]): PaymentSummary {
  const activePayments = getActivePayments(payments);
  const pausedOrCancelledPayments = getPausedOrCancelledPayments(payments);
  const monthlyTotal = activePayments.reduce(
    (total, payment) => total + getMonthlyEquivalent(payment.amount, payment.frequency),
    0
  );
  const yearlyTotal = activePayments.reduce(
    (total, payment) => total + getYearlyEquivalent(payment.amount, payment.frequency),
    0
  );
  const potentialSavingsMonthly = pausedOrCancelledPayments.reduce(
    (total, payment) => total + getMonthlyEquivalent(payment.amount, payment.frequency),
    0
  );
  const potentialSavingsYearly = pausedOrCancelledPayments.reduce(
    (total, payment) => total + getYearlyEquivalent(payment.amount, payment.frequency),
    0
  );
  const paymentsDueNext7Days = activePayments.filter((payment) => {
    const due = new Date(`${payment.next_due_date}T12:00:00`);
    const now = new Date();
    const limit = new Date();
    limit.setDate(limit.getDate() + 7);
    return due >= now && due <= limit;
  }).length;

  return {
    monthlyTotal,
    yearlyTotal,
    committedPercent: null,
    potentialSavingsMonthly,
    potentialSavingsYearly,
    activeCount: activePayments.length,
    pausedOrCancelledCount: pausedOrCancelledPayments.length,
    nextPayment: getNextUpcomingPayment(activePayments),
    nextTrialEnding: getNextTrialEnding(payments),
    paymentsDueNext7Days,
  };
}

import {
  DuplicateCategoryInsight,
  SubscriptionHealthScore,
  SubscriptionInsight,
  SubscriptionIntelligence,
  WeeklyReport,
} from "@/types/insights";
import { RecurringPayment } from "@/types/payments";
import {
  getMonthlyEquivalent,
  getPausedOrCancelledPayments,
  getYearlyCost,
} from "@/utils/payments";

function startOfWeek(date: Date) {
  const next = new Date(date);
  const day = next.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  next.setDate(next.getDate() + diff);
  next.setHours(0, 0, 0, 0);
  return next;
}

function endOfWeek(date: Date) {
  const next = startOfWeek(date);
  next.setDate(next.getDate() + 6);
  next.setHours(23, 59, 59, 999);
  return next;
}

function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1, 0, 0, 0, 0);
}

function endOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999);
}

function getDateValue(dateString: string) {
  return new Date(`${dateString}T12:00:00`);
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

export function buildDuplicateCategoryInsights(payments: RecurringPayment[]): DuplicateCategoryInsight[] {
  const categoryMap = new Map<string, RecurringPayment[]>();

  for (const payment of payments.filter((item) => item.status === "active")) {
    const next = categoryMap.get(payment.category) ?? [];
    next.push(payment);
    categoryMap.set(payment.category, next);
  }

  return [...categoryMap.entries()]
    .filter(([, categoryPayments]) => categoryPayments.length > 1)
    .map(([category, categoryPayments]) => ({
      category,
      count: categoryPayments.length,
      monthlyCost: categoryPayments.reduce((total, payment) => total + getYearlyCost(payment) / 12, 0),
      yearlyCost: categoryPayments.reduce((total, payment) => total + getYearlyCost(payment), 0),
    }))
    .sort((first, second) => second.yearlyCost - first.yearlyCost);
}

export function buildSubscriptionHealthScore(
  payments: RecurringPayment[],
  monthlyIncome: number | null
): SubscriptionHealthScore {
  const activePayments = payments.filter((payment) => payment.status === "active");
  const duplicateCategories = buildDuplicateCategoryInsights(activePayments);
  const monthlyRecurring = activePayments.reduce(
    (total, payment) => total + getYearlyCost(payment) / 12,
    0
  );
  const inactiveCount = getPausedOrCancelledPayments(payments).length;
  const upcomingLargeCharges = activePayments.filter(
    (payment) => getMonthlyEquivalent(payment.amount, payment.frequency) >= 100
  ).length;
  const forgottenTrials = activePayments.filter(
    (payment) => payment.is_trial && payment.trial_end_date
  ).length;

  let score = 100;
  score -= activePayments.length * 2.5;
  score -= duplicateCategories.length * 10;
  score -= inactiveCount * 3;
  score -= upcomingLargeCharges * 4;
  score -= forgottenTrials * 7;

  if (monthlyIncome && monthlyIncome > 0) {
    const ratio = monthlyRecurring / monthlyIncome;
    score -= ratio > 0.45 ? 34 : ratio > 0.3 ? 18 : ratio > 0.2 ? 9 : 0;
  } else if (monthlyRecurring > 300) {
    score -= 12;
  }

  const normalized = clamp(Math.round(score), 0, 100);

  if (normalized >= 80) {
    return {
      score: normalized,
      label: "Healthy",
      description: "Your recurring spending looks controlled, intentional, and well-reviewed.",
    };
  }

  if (normalized >= 60) {
    return {
      score: normalized,
      label: "Watchlist",
      description: "You are still in control, but a few overlaps or expensive charges deserve attention.",
    };
  }

  if (normalized >= 40) {
    return {
      score: normalized,
      label: "Risky",
      description: "Recurring costs are starting to crowd out flexibility in your monthly money.",
    };
  }

  return {
    score: normalized,
    label: "High Waste",
    description: "You likely have too many recurring costs compounding without regular review.",
  };
}

export function buildSubscriptionIntelligence(
  payments: RecurringPayment[],
  monthlyIncome: number | null
): SubscriptionIntelligence {
  const duplicateCategories = buildDuplicateCategoryInsights(payments);
  const pausedOrCancelled = getPausedOrCancelledPayments(payments);
  const activeTrials = payments.filter((payment) => payment.is_trial && payment.status === "active");
  const healthScore = buildSubscriptionHealthScore(payments, monthlyIncome);
  const activePayments = payments.filter((payment) => payment.status === "active");
  const wastedYearlyPotential = pausedOrCancelled.reduce(
    (total, payment) => total + getYearlyCost(payment),
    0
  );
  const yearlyRecurringTotal = activePayments.reduce(
    (total, payment) => total + getYearlyCost(payment),
    0
  );
  const monthlyIncomeUsagePercent =
    monthlyIncome && monthlyIncome > 0
      ? Math.round((activePayments.reduce(
          (total, payment) => total + getMonthlyEquivalent(payment.amount, payment.frequency),
          0
        ) / monthlyIncome) * 100)
      : null;
  const dueNext7Days = activePayments.filter((payment) => {
    const due = getDateValue(payment.next_due_date);
    const now = new Date();
    const limit = addDays(now, 7);
    return due >= now && due <= limit;
  });
  const biggestRecurringCost = [...activePayments]
    .sort((first, second) => getYearlyCost(second) - getYearlyCost(first))[0];

  const insights: SubscriptionInsight[] = [];

  insights.push({
    id: "yearly-total",
    tone: "neutral",
    title: `You spend ${yearlyRecurringTotal.toFixed(0)} per year on recurring payments.`,
    description: "This is your annualized fixed recurring cost based on currently active items.",
  });

  if (monthlyIncomeUsagePercent !== null) {
    insights.push({
      id: "income-usage",
      tone: monthlyIncomeUsagePercent >= 25 ? "warning" : "neutral",
      title: `Your subscriptions use ${monthlyIncomeUsagePercent}% of your monthly income.`,
      description: "This helps show how much of your paycheck is already committed before flexible spending starts.",
    });
  }

  insights.push({
    id: "next-7-days",
    tone: dueNext7Days.length >= 3 ? "warning" : "neutral",
    title: `You have ${dueNext7Days.length} payment${dueNext7Days.length === 1 ? "" : "s"} coming in the next 7 days.`,
    description: "The next week is where recurring costs feel the most real, so this is the best place to stay ahead.",
  });

  if (duplicateCategories[0]) {
    insights.push({
      id: "overspending-category",
      tone: "warning",
      title: `You may be overspending on ${duplicateCategories[0].category}.`,
      description: `${duplicateCategories[0].count} payments in that category total about ${duplicateCategories[0].yearlyCost.toFixed(0)} per year.`,
    });
    insights.push({
      id: "duplicate-categories",
      tone: "warning",
      title: "You have multiple subscriptions in the same category.",
      description: `Duplicate categories often hide overlap, especially in entertainment, memberships, and utilities.`,
    });
  }

  if (wastedYearlyPotential > 0) {
    const pausedOrCancelledCount = pausedOrCancelled.length;
    insights.push({
      id: "cancel-opportunity",
      tone: "warning",
      title: `Cancelling ${pausedOrCancelledCount} unused subscription${pausedOrCancelledCount === 1 ? "" : "s"} could save ${wastedYearlyPotential.toFixed(0)}/year.`,
      description: "These are the easiest wins because the savings already look believable in your real payment list.",
    });
  }

  if (biggestRecurringCost) {
    insights.push({
      id: "biggest-cost",
      tone: "neutral",
      title: `Your biggest recurring cost is ${biggestRecurringCost.name}.`,
      description: `It represents about ${getYearlyCost(biggestRecurringCost).toFixed(0)} per year in recurring spend.`,
    });
  }

  const forgottenTrial = activeTrials.find(
    (payment) => payment.trial_end_date && payment.converts_to_paid_amount
  );

  if (forgottenTrial?.trial_end_date) {
    insights.push({
      id: "forgotten-trial",
      tone: "warning",
      title: `This trial may charge you ${(forgottenTrial.converts_to_paid_amount ?? forgottenTrial.amount).toFixed(2)} on ${forgottenTrial.trial_end_date}.`,
      description: forgottenTrial.name,
    });
  }

  if (insights.length === 0) {
    insights.push({
      id: "healthy",
      tone: "positive",
      title: "Your subscriptions look healthy",
      description: "No obvious waste signals or overlapping categories are standing out right now.",
    });
  }

  return {
    duplicateCategories,
    healthScore,
    insights,
    wastedYearlyPotential,
    yearlyRecurringTotal,
    monthlyIncomeUsagePercent,
    biggestRecurringCost: biggestRecurringCost
      ? {
          name: biggestRecurringCost.name,
          amount: biggestRecurringCost.amount,
          currency: biggestRecurringCost.currency,
        }
      : null,
    dueNext7DaysCount: dueNext7Days.length,
  };
}

export function buildWeeklyReport(
  payments: RecurringPayment[],
  monthlyIncome: number | null = null,
  previousHealthScore = 0
): WeeklyReport {
  const now = new Date();
  const weekStart = startOfWeek(now);
  const weekEnd = endOfWeek(now);
  const nextWeekStart = addDays(weekEnd, 1);
  const nextWeekEnd = addDays(nextWeekStart, 6);
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);

  const activePayments = payments.filter((payment) => payment.status === "active");
  const healthScore = buildSubscriptionHealthScore(payments, monthlyIncome).score;
  const dueThisWeek = activePayments
    .filter((payment) => {
      const due = getDateValue(payment.next_due_date);
      return due >= weekStart && due <= weekEnd;
    })
    .reduce((total, payment) => total + payment.amount, 0);
  const upcomingNextWeek = activePayments
    .filter((payment) => {
      const due = getDateValue(payment.next_due_date);
      return due >= nextWeekStart && due <= nextWeekEnd;
    })
    .reduce((total, payment) => total + payment.amount, 0);

  const dueThisMonth = activePayments
    .filter((payment) => {
      const due = getDateValue(payment.next_due_date);
      return due >= monthStart && due <= monthEnd;
    })
    .reduce((total, payment) => total + payment.amount, 0);

  const subscriptionChanges = payments.filter((payment) => {
    const updatedAt = new Date(payment.updated_at);
    const changedAmountAt = payment.previous_amount_changed_at
      ? new Date(payment.previous_amount_changed_at)
      : null;
    const cancelledAt = payment.cancelled_at ? new Date(payment.cancelled_at) : null;

    return (
      updatedAt >= weekStart ||
      (changedAmountAt !== null && changedAmountAt >= weekStart) ||
      (cancelledAt !== null && cancelledAt >= weekStart)
    );
  }).length;

  const newSubscriptionsAdded = payments.filter(
    (payment) => new Date(payment.created_at) >= weekStart
  ).length;
  const cancelledSubscriptions = payments.filter(
    (payment) => payment.cancelled_at && new Date(payment.cancelled_at) >= weekStart
  ).length;
  const biggestUpcomingPayment = [...activePayments]
    .filter((payment) => {
      const due = getDateValue(payment.next_due_date);
      return due >= now;
    })
    .sort((first, second) => second.amount - first.amount)[0];

  return {
    weekStart: weekStart.toISOString(),
    dueThisWeek,
    dueThisMonth,
    upcomingNextWeek,
    potentialSavingsYearly: getPausedOrCancelledPayments(payments).reduce(
      (total, payment) => total + getYearlyCost(payment),
      0
    ),
    newSubscriptionsAdded,
    cancelledSubscriptions,
    healthScore,
    healthScoreChange: healthScore - previousHealthScore,
    biggestUpcomingPayment: biggestUpcomingPayment
      ? {
          name: biggestUpcomingPayment.name,
          amount: biggestUpcomingPayment.amount,
          currency: biggestUpcomingPayment.currency,
          dueDate: biggestUpcomingPayment.next_due_date,
        }
      : null,
    subscriptionChanges,
  };
}

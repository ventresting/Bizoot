export interface DuplicateCategoryInsight {
  category: string;
  count: number;
  monthlyCost: number;
  yearlyCost: number;
}

export interface SubscriptionInsight {
  id: string;
  tone: "warning" | "positive" | "neutral";
  title: string;
  description: string;
}

export interface SubscriptionHealthScore {
  score: number;
  label: "Healthy" | "Watchlist" | "Risky" | "High Waste";
  description: string;
}

export interface SubscriptionIntelligence {
  duplicateCategories: DuplicateCategoryInsight[];
  healthScore: SubscriptionHealthScore;
  insights: SubscriptionInsight[];
  wastedYearlyPotential: number;
  yearlyRecurringTotal: number;
  monthlyIncomeUsagePercent: number | null;
  biggestRecurringCost: { name: string; amount: number; currency: string } | null;
  dueNext7DaysCount: number;
}

export interface WeeklyReport {
  weekStart: string;
  dueThisWeek: number;
  dueThisMonth: number;
  upcomingNextWeek: number;
  potentialSavingsYearly: number;
  newSubscriptionsAdded: number;
  cancelledSubscriptions: number;
  healthScore: number;
  healthScoreChange: number;
  biggestUpcomingPayment: {
    name: string;
    amount: number;
    currency: string;
    dueDate: string;
  } | null;
  subscriptionChanges: number;
}

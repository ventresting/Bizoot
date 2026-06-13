export const paymentCategories = [
  "Subscription",
  "Rent",
  "Utility",
  "Bill",
  "Insurance",
  "Membership",
  "Other",
] as const;

export const paymentFrequencies = [
  "Weekly",
  "Monthly",
  "Quarterly",
  "Yearly",
] as const;

export const paymentStatuses = [
  "active",
  "paused",
  "cancelled",
  "completed",
] as const;

export const cancellationDifficulties = [
  "easy",
  "moderate",
  "hard",
] as const;

export const cancellationStatuses = [
  "active",
  "considering",
  "cancelled",
] as const;

export type PaymentCategory = (typeof paymentCategories)[number];
export type PaymentFrequency = (typeof paymentFrequencies)[number];
export type PaymentStatus = (typeof paymentStatuses)[number];
export type CancellationDifficulty = (typeof cancellationDifficulties)[number];
export type CancellationStatus = (typeof cancellationStatuses)[number];

export interface RecurringPayment {
  id: string;
  user_id: string;
  name: string;
  amount: number;
  previous_amount: number | null;
  previous_amount_changed_at: string | null;
  currency: string;
  category: PaymentCategory;
  frequency: PaymentFrequency;
  icon_key: string | null;
  next_due_date: string;
  reminder_enabled: boolean;
  reminder_timing: string;
  is_trial: boolean;
  trial_end_date: string | null;
  trial_reminder_enabled: boolean;
  converts_to_paid_amount: number | null;
  trial_notes: string | null;
  cancellation_url: string | null;
  cancellation_notes: string | null;
  cancellation_difficulty: CancellationDifficulty | null;
  cancellation_status: CancellationStatus;
  status: PaymentStatus;
  cancelled_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface PaymentSummary {
  monthlyTotal: number;
  yearlyTotal: number;
  committedPercent: number | null;
  potentialSavingsMonthly: number;
  potentialSavingsYearly: number;
  activeCount: number;
  pausedOrCancelledCount: number;
  nextPayment: RecurringPayment | null;
  nextTrialEnding: RecurringPayment | null;
  paymentsDueNext7Days: number;
}

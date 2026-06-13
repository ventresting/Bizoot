import { PaymentCategory, PaymentFrequency } from "@/types/payments";
import { CancellationDifficulty, CancellationStatus } from "@/types/payments";

export type ReminderTiming =
  | "Same day"
  | "1 day before"
  | "3 days before"
  | "7 days before";

export interface RecurringPaymentFormValues {
  name: string;
  amount: string;
  currency: string;
  frequency: PaymentFrequency;
  nextPaymentDate: string;
  category: PaymentCategory;
  iconKey: string;
  reminderEnabled: boolean;
  reminderTiming: ReminderTiming;
  isTrial: boolean;
  trialEndDate: string;
  trialReminderEnabled: boolean;
  convertsToPaidAmount: string;
  trialNotes: string;
  cancellationUrl: string;
  cancellationNotes: string;
  cancellationDifficulty: CancellationDifficulty;
  cancellationStatus: CancellationStatus;
}

export type RecurringPaymentFormErrors = Partial<
  Record<keyof RecurringPaymentFormValues, string>
>;

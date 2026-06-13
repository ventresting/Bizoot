import {
  RecurringPaymentFormErrors,
  RecurringPaymentFormValues,
  ReminderTiming,
} from "@/types/forms";
import { RecurringPayment } from "@/types/payments";

export const reminderTimingOptions: ReminderTiming[] = [
  "Same day",
  "1 day before",
  "3 days before",
  "7 days before",
];

export const defaultPaymentFormValues: RecurringPaymentFormValues = {
  name: "",
  amount: "",
  currency: "USD",
  frequency: "Monthly",
  nextPaymentDate: "",
  category: "Subscription",
  iconKey: "",
  reminderEnabled: true,
  reminderTiming: "1 day before",
  isTrial: false,
  trialEndDate: "",
  trialReminderEnabled: true,
  convertsToPaidAmount: "",
  trialNotes: "",
  cancellationUrl: "",
  cancellationNotes: "",
  cancellationDifficulty: "moderate",
  cancellationStatus: "active",
};

function normalizeReminderTiming(value: string): ReminderTiming {
  if (value === "On due date") {
    return "Same day";
  }

  if ((reminderTimingOptions as readonly string[]).includes(value)) {
    return value as ReminderTiming;
  }

  return "1 day before";
}

export function paymentToFormValues(payment: RecurringPayment): RecurringPaymentFormValues {
  return {
    name: payment.name,
    amount: payment.amount.toString(),
    currency: payment.currency,
    frequency: payment.frequency,
    nextPaymentDate: payment.next_due_date,
    category: payment.category,
    iconKey: payment.icon_key ?? "",
    reminderEnabled: payment.reminder_enabled,
    reminderTiming: normalizeReminderTiming(payment.reminder_timing),
    isTrial: payment.is_trial,
    trialEndDate: payment.trial_end_date ?? "",
    trialReminderEnabled: payment.trial_reminder_enabled,
    convertsToPaidAmount: payment.converts_to_paid_amount?.toString() ?? "",
    trialNotes: payment.trial_notes ?? "",
    cancellationUrl: payment.cancellation_url ?? "",
    cancellationNotes: payment.cancellation_notes ?? "",
    cancellationDifficulty: payment.cancellation_difficulty ?? "moderate",
    cancellationStatus: payment.cancellation_status,
  };
}

function isValidDate(dateString: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(dateString) && !Number.isNaN(new Date(dateString).getTime());
}

export function validateRecurringPaymentForm(values: RecurringPaymentFormValues) {
  const errors: RecurringPaymentFormErrors = {};

  if (!values.name.trim()) {
    errors.name = "Name is required.";
  }

  if (!values.amount.trim()) {
    errors.amount = "Amount is required.";
  } else if (Number.isNaN(Number(values.amount)) || Number(values.amount) <= 0) {
    errors.amount = "Enter a valid amount greater than zero.";
  }

  if (!values.nextPaymentDate.trim()) {
    errors.nextPaymentDate = "Next payment date is required.";
  } else if (!isValidDate(values.nextPaymentDate)) {
    errors.nextPaymentDate = "Use YYYY-MM-DD format.";
  }

  if (values.isTrial && !values.trialEndDate.trim()) {
    errors.trialEndDate = "Trial end date is required when trial tracking is on.";
  } else if (values.trialEndDate.trim() && !isValidDate(values.trialEndDate)) {
    errors.trialEndDate = "Use YYYY-MM-DD format.";
  }

  if (
    values.convertsToPaidAmount.trim() &&
    (Number.isNaN(Number(values.convertsToPaidAmount)) || Number(values.convertsToPaidAmount) < 0)
  ) {
    errors.convertsToPaidAmount = "Enter a valid paid amount.";
  }

  return errors;
}

export function hasPaymentFormErrors(errors: RecurringPaymentFormErrors) {
  return Object.keys(errors).length > 0;
}

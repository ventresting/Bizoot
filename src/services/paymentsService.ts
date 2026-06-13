import { seedPayments } from "@/data/mockPayments";
import { isPreviewMode, supabase } from "@/lib/supabase";
import { RecurringPaymentFormValues } from "@/types/forms";
import { RecurringPayment } from "@/types/payments";
import { Database } from "@/types/database";

type PaymentRow = Database["public"]["Tables"]["recurring_payments"]["Row"];
type PaymentInsert = Database["public"]["Tables"]["recurring_payments"]["Insert"];
type PaymentUpdate = Database["public"]["Tables"]["recurring_payments"]["Update"];

function toOptionalString(value: string) {
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

function mapRowToPayment(row: PaymentRow): RecurringPayment {
  return {
    id: row.id,
    user_id: row.user_id,
    name: row.name,
    amount: row.amount,
    previous_amount: row.previous_amount,
    previous_amount_changed_at: row.previous_amount_changed_at,
    currency: row.currency,
    category: row.category as RecurringPayment["category"],
    frequency: row.frequency as RecurringPayment["frequency"],
    icon_key: row.icon_key,
    next_due_date: row.next_due_date,
    reminder_enabled: row.reminder_enabled,
    reminder_timing: row.reminder_timing,
    is_trial: row.is_trial,
    trial_end_date: row.trial_end_date,
    trial_reminder_enabled: row.trial_reminder_enabled,
    converts_to_paid_amount: row.converts_to_paid_amount,
    trial_notes: row.trial_notes,
    cancellation_url: row.cancellation_url,
    cancellation_notes: row.cancellation_notes,
    cancellation_difficulty:
      row.cancellation_difficulty as RecurringPayment["cancellation_difficulty"],
    cancellation_status:
      row.cancellation_status as RecurringPayment["cancellation_status"],
    status: row.status as RecurringPayment["status"],
    cancelled_at: row.cancelled_at,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function formValuesToInsert(
  userId: string,
  values: RecurringPaymentFormValues
): PaymentInsert {
  return {
    user_id: userId,
    name: values.name.trim(),
    amount: Number(values.amount),
    currency: values.currency.trim().toUpperCase() || "USD",
    category: values.category,
    frequency: values.frequency,
    icon_key: values.iconKey || null,
    next_due_date: values.nextPaymentDate,
    reminder_enabled: values.reminderEnabled,
    reminder_timing: values.reminderTiming,
    is_trial: values.isTrial,
    trial_end_date: values.isTrial ? values.trialEndDate || null : null,
    trial_reminder_enabled: values.isTrial ? values.trialReminderEnabled : false,
    converts_to_paid_amount: values.isTrial
      ? values.convertsToPaidAmount
        ? Number(values.convertsToPaidAmount)
        : Number(values.amount)
      : null,
    trial_notes: toOptionalString(values.trialNotes),
    cancellation_url: toOptionalString(values.cancellationUrl),
    cancellation_notes: toOptionalString(values.cancellationNotes),
    cancellation_difficulty: values.cancellationDifficulty,
    cancellation_status: values.cancellationStatus,
    status: "active",
  };
}

function formValuesToUpdate(
  values: RecurringPaymentFormValues,
  currentPayment: RecurringPayment,
  status?: RecurringPayment["status"]
): PaymentUpdate {
  const nextAmount = Number(values.amount);
  const nextStatus = status ?? currentPayment.status;
  const amountChanged = currentPayment.amount !== nextAmount;

  return {
    name: values.name.trim(),
    amount: nextAmount,
    previous_amount: amountChanged ? currentPayment.amount : currentPayment.previous_amount,
    previous_amount_changed_at: amountChanged
      ? new Date().toISOString()
      : currentPayment.previous_amount_changed_at,
    currency: values.currency.trim().toUpperCase() || "USD",
    category: values.category,
    frequency: values.frequency,
    icon_key: values.iconKey || null,
    next_due_date: values.nextPaymentDate,
    reminder_enabled: values.reminderEnabled,
    reminder_timing: values.reminderTiming,
    is_trial: values.isTrial,
    trial_end_date: values.isTrial ? values.trialEndDate || null : null,
    trial_reminder_enabled: values.isTrial ? values.trialReminderEnabled : false,
    converts_to_paid_amount: values.isTrial
      ? values.convertsToPaidAmount
        ? Number(values.convertsToPaidAmount)
        : nextAmount
      : null,
    trial_notes: toOptionalString(values.trialNotes),
    cancellation_url: toOptionalString(values.cancellationUrl),
    cancellation_notes: toOptionalString(values.cancellationNotes),
    cancellation_difficulty: values.cancellationDifficulty,
    cancellation_status:
      nextStatus === "cancelled" ? "cancelled" : values.cancellationStatus,
    status: nextStatus,
    cancelled_at:
      nextStatus === "cancelled"
        ? currentPayment.cancelled_at ?? new Date().toISOString()
        : null,
    updated_at: new Date().toISOString(),
  };
}

export const paymentsService = {
  async listPayments(userId: string) {
    if (!supabase || isPreviewMode) {
      return seedPayments.map((payment) => ({ ...payment, user_id: userId }));
    }

    const { data, error } = await supabase
      .from("recurring_payments")
      .select("*")
      .eq("user_id", userId)
      .order("next_due_date", { ascending: true });

    if (error) {
      throw error;
    }

    return (data ?? []).map(mapRowToPayment);
  },

  async createPayment(userId: string, values: RecurringPaymentFormValues) {
    if (!supabase || isPreviewMode) {
      const timestamp = new Date().toISOString();
      return {
        id: `payment-${Date.now()}`,
        user_id: userId,
        name: values.name.trim(),
        amount: Number(values.amount),
        previous_amount: null,
        previous_amount_changed_at: null,
        currency: values.currency.trim().toUpperCase() || "USD",
        category: values.category,
        frequency: values.frequency,
        icon_key: values.iconKey || null,
        next_due_date: values.nextPaymentDate,
        reminder_enabled: values.reminderEnabled,
        reminder_timing: values.reminderTiming,
        is_trial: values.isTrial,
        trial_end_date: values.isTrial ? values.trialEndDate || null : null,
        trial_reminder_enabled: values.isTrial ? values.trialReminderEnabled : false,
        converts_to_paid_amount: values.isTrial
          ? values.convertsToPaidAmount
            ? Number(values.convertsToPaidAmount)
            : Number(values.amount)
          : null,
        trial_notes: toOptionalString(values.trialNotes),
        cancellation_url: toOptionalString(values.cancellationUrl),
        cancellation_notes: toOptionalString(values.cancellationNotes),
        cancellation_difficulty: values.cancellationDifficulty,
        cancellation_status: values.cancellationStatus,
        status: "active" as const,
        cancelled_at: null,
        created_at: timestamp,
        updated_at: timestamp,
      };
    }

    const { data, error } = await supabase
      .from("recurring_payments")
      .insert(formValuesToInsert(userId, values))
      .select("*")
      .single();

    if (error) {
      throw error;
    }

    return mapRowToPayment(data);
  },

  async updatePayment(
    paymentId: string,
    values: RecurringPaymentFormValues,
    status: RecurringPayment["status"] | undefined,
    userId: string,
    currentPayment: RecurringPayment
  ) {
    if (!supabase || isPreviewMode) {
      const timestamp = new Date().toISOString();
      const nextAmount = Number(values.amount);
      const nextStatus = status ?? currentPayment.status;
      const amountChanged = currentPayment.amount !== nextAmount;

      return {
        id: paymentId,
        user_id: userId,
        name: values.name.trim(),
        amount: nextAmount,
        previous_amount: amountChanged ? currentPayment.amount : currentPayment.previous_amount,
        previous_amount_changed_at: amountChanged
          ? timestamp
          : currentPayment.previous_amount_changed_at,
        currency: values.currency.trim().toUpperCase() || "USD",
        category: values.category,
        frequency: values.frequency,
        icon_key: values.iconKey || null,
        next_due_date: values.nextPaymentDate,
        reminder_enabled: values.reminderEnabled,
        reminder_timing: values.reminderTiming,
        is_trial: values.isTrial,
        trial_end_date: values.isTrial ? values.trialEndDate || null : null,
        trial_reminder_enabled: values.isTrial ? values.trialReminderEnabled : false,
        converts_to_paid_amount: values.isTrial
          ? values.convertsToPaidAmount
            ? Number(values.convertsToPaidAmount)
            : nextAmount
          : null,
        trial_notes: toOptionalString(values.trialNotes),
        cancellation_url: toOptionalString(values.cancellationUrl),
        cancellation_notes: toOptionalString(values.cancellationNotes),
        cancellation_difficulty: values.cancellationDifficulty,
        cancellation_status:
          nextStatus === "cancelled" ? "cancelled" : values.cancellationStatus,
        status: nextStatus,
        cancelled_at:
          nextStatus === "cancelled"
            ? currentPayment.cancelled_at ?? timestamp
            : null,
        created_at: currentPayment.created_at,
        updated_at: timestamp,
      };
    }

    const { data, error } = await supabase
      .from("recurring_payments")
      .update(formValuesToUpdate(values, currentPayment, status))
      .eq("id", paymentId)
      .eq("user_id", userId)
      .select("*")
      .single();

    if (error) {
      throw error;
    }

    if (currentPayment.amount !== Number(values.amount)) {
      await supabase.from("price_history").insert({
        user_id: userId,
        recurring_payment_id: paymentId,
        previous_amount: currentPayment.amount,
        new_amount: Number(values.amount),
      });
    }

    return mapRowToPayment(data);
  },

  async deletePayment(paymentId: string, userId: string) {
    if (!supabase || isPreviewMode) {
      return;
    }

    const { error } = await supabase
      .from("recurring_payments")
      .delete()
      .eq("id", paymentId)
      .eq("user_id", userId);

    if (error) {
      throw error;
    }
  },
};

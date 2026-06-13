import {
  PropsWithChildren,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { useAuth } from "@/context/AuthProvider";
import { notificationService } from "@/services/notificationService";
import { paymentsService } from "@/services/paymentsService";
import { settingsService } from "@/services/settingsService";
import { RecurringPaymentFormValues } from "@/types/forms";
import { RecurringPayment } from "@/types/payments";
import { buildPaymentSummary } from "@/utils/payments";

interface PaymentsContextValue {
  error: string | null;
  initialized: boolean;
  loading: boolean;
  payments: RecurringPayment[];
  addPayment: (values: RecurringPaymentFormValues) => Promise<RecurringPayment>;
  deletePayment: (paymentId: string) => Promise<void>;
  getPaymentById: (paymentId?: string) => RecurringPayment | undefined;
  refreshPayments: () => Promise<void>;
  updatePayment: (
    paymentId: string,
    values: RecurringPaymentFormValues,
    status?: RecurringPayment["status"]
  ) => Promise<RecurringPayment | undefined>;
}

const PaymentsContext = createContext<PaymentsContextValue | undefined>(undefined);

function toMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message;
  }

  return "Something went wrong while loading your payments.";
}

function toNotificationWarning(error: unknown) {
  if (error instanceof Error) {
    return `Payment saved, but reminder scheduling needs attention: ${error.message}`;
  }

  return "Payment saved, but reminder scheduling needs attention.";
}

export function PaymentsProvider({ children }: PropsWithChildren) {
  const { isAuthenticated, user } = useAuth();
  const [payments, setPayments] = useState<RecurringPayment[]>([]);
  const [initialized, setInitialized] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshPayments = useCallback(async () => {
    if (!user) {
      setPayments([]);
      setInitialized(true);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const nextPayments = await paymentsService.listPayments(user.id);
      setPayments(nextPayments);

      try {
        const settings = await settingsService.getSettings();

        if (settings.pushRemindersEnabled) {
          await notificationService.syncPaymentReminders(nextPayments);
        } else {
          await notificationService.cancelAllPaymentReminders();
        }
      } catch (notificationError) {
        setError(toNotificationWarning(notificationError));
      }
    } catch (paymentsError) {
      setError(toMessage(paymentsError));
    } finally {
      setLoading(false);
      setInitialized(true);
    }
  }, [user]);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      setPayments([]);
      setError(null);
      setLoading(false);
      setInitialized(true);
      return;
    }

    setInitialized(false);
    void refreshPayments();
  }, [isAuthenticated, refreshPayments, user]);

  const value = useMemo<PaymentsContextValue>(
    () => ({
      error,
      initialized,
      loading,
      payments,
      addPayment: async (values) => {
        if (!user) {
          throw new Error("You must be signed in to create a payment.");
        }

        setError(null);
        const payment = await paymentsService.createPayment(user.id, values);

        try {
          const settings = await settingsService.getSettings();

          if (settings.pushRemindersEnabled) {
            await notificationService.schedulePaymentReminder(
              payment,
              values.reminderEnabled || values.trialReminderEnabled
            );
          }
        } catch (notificationError) {
          setError(toNotificationWarning(notificationError));
        }

        setPayments((currentPayments) =>
          [payment, ...currentPayments]
        );

        return payment;
      },
      deletePayment: async (paymentId) => {
        if (!user) {
          throw new Error("You must be signed in to delete a payment.");
        }

        setError(null);
        await paymentsService.deletePayment(paymentId, user.id);

        try {
          await notificationService.cancelPaymentReminder(paymentId);
        } catch (notificationError) {
          setError(toNotificationWarning(notificationError));
        }

        setPayments((currentPayments) =>
          currentPayments.filter((payment) => payment.id !== paymentId)
        );
      },
      getPaymentById: (paymentId) => payments.find((payment) => payment.id === paymentId),
      refreshPayments,
      updatePayment: async (paymentId, values, status) => {
        if (!user) {
          throw new Error("You must be signed in to update a payment.");
        }

        const currentPayment = payments.find((payment) => payment.id === paymentId);

        if (!currentPayment) {
          throw new Error("Payment not found.");
        }

        setError(null);
        const updatedPayment = await paymentsService.updatePayment(
          paymentId,
          values,
          status,
          user.id,
          currentPayment
        );

        if (!updatedPayment) {
          throw new Error("Payment not found.");
        }

        try {
          const settings = await settingsService.getSettings();

          if (settings.pushRemindersEnabled) {
            await notificationService.schedulePaymentReminder(updatedPayment, false);
          } else {
            await notificationService.cancelPaymentReminder(paymentId);
          }
        } catch (notificationError) {
          setError(toNotificationWarning(notificationError));
        }

        setPayments((currentPayments) =>
          currentPayments.map((payment) =>
            payment.id === paymentId ? updatedPayment : payment
          )
        );

        return updatedPayment;
      },
    }),
    [error, initialized, loading, payments, refreshPayments, user]
  );

  return <PaymentsContext.Provider value={value}>{children}</PaymentsContext.Provider>;
}

export function usePayments() {
  const context = useContext(PaymentsContext);

  if (!context) {
    throw new Error("usePayments must be used within a PaymentsProvider");
  }

  return context;
}

export function usePaymentSummary() {
  const { payments } = usePayments();

  return buildPaymentSummary(payments);
}

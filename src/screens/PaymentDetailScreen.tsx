import { useEffect, useState } from "react";
import { Alert, Linking, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { CurrencyDisplay } from "@/components/CurrencyDisplay";
import { PaymentFormFields } from "@/components/PaymentFormFields";
import { PremiumLockCard } from "@/components/PremiumLockCard";
import { Screen } from "@/components/Screen";
import { SectionHeader } from "@/components/SectionHeader";
import { Text } from "@/components/Text";
import { usePayments } from "@/context/PaymentsProvider";
import { useSubscription } from "@/context/SubscriptionProvider";
import { RootStackParamList } from "@/navigation/types";
import { priceHistoryService, PriceHistoryEntry } from "@/services/priceHistoryService";
import { useTheme } from "@/theme/ThemeProvider";
import { RecurringPaymentFormErrors, RecurringPaymentFormValues } from "@/types/forms";
import { RecurringPayment } from "@/types/payments";
import {
  hasPaymentFormErrors,
  paymentToFormValues,
  validateRecurringPaymentForm,
} from "@/validation/paymentForm";
import { formatDueDate } from "@/utils/dates";
import { getYearlyCost, getYearlyPriceImpact } from "@/utils/payments";
import { useAuth } from "@/context/AuthProvider";

type Props = NativeStackScreenProps<RootStackParamList, "PaymentDetail">;

export function PaymentDetailScreen({ navigation, route }: Props) {
  const { colors, spacing } = useTheme();
  const { user } = useAuth();
  const { deletePayment, getPaymentById, payments, updatePayment } = usePayments();
  const { hasAccess } = useSubscription();
  const payment = getPaymentById(route.params?.paymentId) ?? payments[0];
  const [values, setValues] = useState<RecurringPaymentFormValues | null>(
    payment ? paymentToFormValues(payment) : null
  );
  const [errors, setErrors] = useState<RecurringPaymentFormErrors>({});
  const [actionError, setActionError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<RecurringPayment["status"]>(payment?.status ?? "active");
  const [priceHistory, setPriceHistory] = useState<PriceHistoryEntry[]>([]);

  useEffect(() => {
    if (payment) {
      setValues(paymentToFormValues(payment));
      setStatus(payment.status);
    }
  }, [payment]);

  useEffect(() => {
    if (!payment || !user || !hasAccess) {
      setPriceHistory([]);
      return;
    }

    let active = true;

    priceHistoryService.listForPayment(payment.id, user.id).then((entries) => {
      if (active) {
        setPriceHistory(entries);
      }
    }).catch(() => {
      if (active) {
        setPriceHistory([]);
      }
    });

    return () => {
      active = false;
    };
  }, [hasAccess, payment, user]);

  function updateField<K extends keyof RecurringPaymentFormValues>(
    key: K,
    value: RecurringPaymentFormValues[K]
  ) {
    setValues((current) => (current ? { ...current, [key]: value } : current));
    setErrors((current) => {
      const nextErrors = { ...current };
      delete nextErrors[key];
      return nextErrors;
    });
    setActionError(null);
  }

  async function handleSave() {
    if (!payment || !values) {
      return;
    }

    const nextErrors = validateRecurringPaymentForm(values);
    setErrors(nextErrors);
    setActionError(null);

    if (hasPaymentFormErrors(nextErrors)) {
      return;
    }

    setSaving(true);

    try {
      await updatePayment(payment.id, values, status);
      setSaving(false);
      navigation.goBack();
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Unable to save changes.");
      setSaving(false);
    }
  }

  function handleDelete() {
    if (!payment) {
      return;
    }

    Alert.alert(
      "Delete recurring payment?",
      `${payment.name} will be removed from your dashboard and totals.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deletePayment(payment.id);
              navigation.goBack();
            } catch (error) {
              setActionError(error instanceof Error ? error.message : "Unable to delete payment.");
            }
          },
        },
      ]
    );
  }

  async function handleOpenCancellationUrl() {
    if (!values?.cancellationUrl) {
      return;
    }

    try {
      await Linking.openURL(values.cancellationUrl);
    } catch {
      setActionError("Unable to open the cancellation link on this device.");
    }
  }

  if (!payment || !values) {
    return (
      <Screen>
        <View style={{ flex: 1, gap: spacing.xl, justifyContent: "center" }}>
          <Text variant="heading">Payment not found</Text>
          <Button onPress={() => navigation.goBack()}>Back</Button>
        </View>
      </Screen>
    );
  }

  const yearlyImpact = getYearlyPriceImpact(payment);

  return (
    <Screen contentStyle={{ paddingBottom: 48 }}>
      <View style={{ flex: 1, gap: spacing.xl }}>
        <SectionHeader
          eyebrow="Payment Detail"
          title={`Edit ${payment.name}`}
          description="Keep the charge details current, track trial risk, and save cancellation steps for later."
        />

        <Card>
          <View style={{ gap: spacing.md }}>
            <Text variant="caption" color={colors.textMuted}>
              CURRENT YEARLY COST
            </Text>
            <CurrencyDisplay
              amount={getYearlyCost(payment)}
              currency={payment.currency}
              size="large"
            />
            <Text color={colors.textMuted}>
              Next due {formatDueDate(payment.next_due_date)}
              {payment.is_trial && payment.trial_end_date
                ? ` / Trial ends ${formatDueDate(payment.trial_end_date)}`
                : ""}
            </Text>
            {hasAccess && payment.previous_amount !== null ? (
              <Text color={yearlyImpact >= 0 ? colors.danger : colors.success}>
                {yearlyImpact >= 0 ? "Yearly increase" : "Yearly decrease"} impact:{" "}
                {payment.currency} {Math.abs(yearlyImpact).toFixed(2)}
              </Text>
            ) : hasAccess ? (
              <Text color={colors.textMuted}>No previous price change recorded yet.</Text>
            ) : (
              <Text color={colors.textMuted}>
                Price history and increase tracking unlock with premium.
              </Text>
            )}
          </View>
        </Card>

        <Card muted>
          <View style={{ gap: spacing.lg }}>
            <Text variant="title">Status</Text>
            <Text color={colors.textMuted}>
              Active payments count toward your monthly spend. Paused and cancelled payments show up under potential savings.
            </Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
              {(["active", "paused", "cancelled"] as const).map((option) => (
                <Button
                  key={option}
                  fullWidth={false}
                  onPress={() => setStatus(option)}
                  variant={status === option ? "primary" : "secondary"}
                >
                  {option.charAt(0).toUpperCase() + option.slice(1)}
                </Button>
              ))}
            </View>
            {payment.cancelled_at && status === "cancelled" ? (
              <Text color={colors.textMuted}>
                Cancelled on {new Date(payment.cancelled_at).toLocaleDateString("en-US")}
              </Text>
            ) : null}
            {status !== "cancelled" ? (
              <Button fullWidth={false} onPress={() => setStatus("cancelled")} variant="secondary">
                Mark as cancelled
              </Button>
            ) : null}
          </View>
        </Card>

        <PaymentFormFields errors={errors} onChange={updateField} values={values} />

        {hasAccess ? (
          <Card muted>
            <View style={{ gap: spacing.md }}>
              <Text variant="title">Help me cancel</Text>
              <Text color={colors.textMuted}>
                Save the direct link, difficulty, and notes you need so cancelling later is fast and low-friction.
              </Text>
              {values.cancellationUrl ? (
                <Button
                  fullWidth={false}
                  onPress={() => void handleOpenCancellationUrl()}
                  variant="secondary"
                >
                  Open cancellation link
                </Button>
              ) : (
                <Text color={colors.textMuted}>
                  Add a cancellation URL above to keep the off-ramp one tap away.
                </Text>
              )}
            </View>
          </Card>
        ) : (
          <PremiumLockCard
            title="Cancellation assistant is premium"
            description="Unlock saved cancellation links, notes, difficulty tracking, and richer saved-money insights when you mark services as cancelled."
            onPress={() => navigation.navigate("Paywall", { source: "cancellation-assistant" })}
          />
        )}

        {hasAccess ? (
          <Card>
            <View style={{ gap: spacing.md }}>
              <Text variant="title">Price history</Text>
              {priceHistory.length > 0 ? (
                priceHistory.slice(0, 4).map((entry) => (
                  <Text key={entry.id} color={colors.textMuted}>
                    {payment.currency} {entry.previous_amount.toFixed(2)} to {payment.currency}{" "}
                    {entry.new_amount.toFixed(2)} on {new Date(entry.changed_at).toLocaleDateString("en-US")}
                  </Text>
                ))
              ) : (
                <Text color={colors.textMuted}>
                  No stored price changes yet for this payment.
                </Text>
              )}
            </View>
          </Card>
        ) : null}

        <View style={{ gap: spacing.md, marginTop: "auto" }}>
          {actionError ? (
            <Card muted style={{ borderColor: colors.danger }}>
              <Text color={colors.danger}>{actionError}</Text>
            </Card>
          ) : null}

          <Button disabled={saving} onPress={() => void handleSave()}>
            {saving ? "Saving..." : "Save changes"}
          </Button>
          <Button variant="secondary" onPress={() => navigation.goBack()}>
            Cancel
          </Button>
          <Button variant="ghost" onPress={handleDelete}>
            Delete payment
          </Button>
        </View>
      </View>
    </Screen>
  );
}

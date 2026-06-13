import { useEffect, useState } from "react";
import { LayoutAnimation, Platform, UIManager, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { servicePresets } from "@/data/servicePresets";
import { PaymentFormFields } from "@/components/PaymentFormFields";
import { Screen } from "@/components/Screen";
import { SectionHeader } from "@/components/SectionHeader";
import { Text } from "@/components/Text";
import { usePayments } from "@/context/PaymentsProvider";
import { RootStackParamList } from "@/navigation/types";
import { settingsService } from "@/services/settingsService";
import { useTheme } from "@/theme/ThemeProvider";
import { RecurringPaymentFormErrors, RecurringPaymentFormValues } from "@/types/forms";
import {
  defaultPaymentFormValues,
  hasPaymentFormErrors,
  validateRecurringPaymentForm,
} from "@/validation/paymentForm";

type Props = NativeStackScreenProps<RootStackParamList, "AddPayment">;

if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export function AddPaymentScreen({ navigation }: Props) {
  const { addPayment, payments } = usePayments();
  const { colors, spacing } = useTheme();
  const [values, setValues] = useState<RecurringPaymentFormValues>(defaultPaymentFormValues);
  const [errors, setErrors] = useState<RecurringPaymentFormErrors>({});
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    settingsService.getSettings().then((settings) => {
      if (!mounted) {
        return;
      }

      setValues((current) => ({
        ...current,
        currency: settings.currency,
        reminderEnabled: settings.pushRemindersEnabled,
        reminderTiming: settings.defaultReminderTiming,
      }));
    });

    return () => {
      mounted = false;
    };
  }, []);

  function updateField<K extends keyof RecurringPaymentFormValues>(
    key: K,
    value: RecurringPaymentFormValues[K]
  ) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      const nextErrors = { ...current };
      delete nextErrors[key];
      return nextErrors;
    });
    setSuccessMessage(null);
    setSaveError(null);
  }

  function applyPreset(presetId: string) {
    const preset = servicePresets.find((item) => item.id === presetId);

    if (!preset) {
      return;
    }

    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setValues((current) => ({
        ...current,
        name: preset.name,
        amount: preset.amount,
        category: preset.category,
        frequency: preset.frequency,
        iconKey: preset.iconKey,
        reminderTiming: preset.reminderTiming ?? current.reminderTiming,
        isTrial: preset.isTrial ?? false,
        trialReminderEnabled: preset.isTrial ? true : current.trialReminderEnabled,
        convertsToPaidAmount: preset.isTrial ? preset.amount : current.convertsToPaidAmount,
      }));
    setErrors({});
    setSuccessMessage(`Prefilled ${preset.name}.`);
    setSaveError(null);
  }

  async function handleSave() {
    const nextErrors = validateRecurringPaymentForm(values);
    setErrors(nextErrors);
    setSuccessMessage(null);
    setSaveError(null);

    if (hasPaymentFormErrors(nextErrors)) {
      return;
    }

    setSaving(true);

    try {
      const payment = await addPayment(values);
      setSuccessMessage(`${payment.name} added successfully.`);

      setTimeout(() => {
        navigation.goBack();
      }, 450);
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Unable to save payment.");
      setSaving(false);
    }
  }

  const duplicateCandidate = payments.find((payment) => {
    const normalizedExisting = payment.name.trim().toLowerCase();
    const normalizedNext = values.name.trim().toLowerCase();

    return (
      normalizedNext.length > 2 &&
      (normalizedExisting.includes(normalizedNext) ||
        normalizedNext.includes(normalizedExisting) ||
        (payment.category === values.category && normalizedExisting === normalizedNext))
    );
  });

  return (
    <Screen contentStyle={{ paddingBottom: 48 }}>
      <View style={{ flex: 1, gap: spacing.xl }}>
        <SectionHeader
          eyebrow="New Payment"
          title="Add recurring payment"
          description="Capture the charge, trial, and cancellation details now so your dashboard can help you control fixed expenses."
        />

        <Card muted>
          <View style={{ gap: spacing.md }}>
            <Text variant="title">Quick add</Text>
            <Text color={colors.textMuted}>
              Start with a popular service and adjust only what needs changing.
            </Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
              {servicePresets.map((preset) => (
                <Button
                  key={preset.id}
                  fullWidth={false}
                  onPress={() => applyPreset(preset.id)}
                  style={{ minWidth: 120 }}
                  variant="secondary"
                >
                  {preset.name}
                </Button>
              ))}
            </View>
          </View>
        </Card>

        <PaymentFormFields errors={errors} onChange={updateField} values={values} />

        {duplicateCandidate ? (
          <Card muted style={{ borderColor: colors.accent }}>
            <Text color={colors.accent}>You may already be tracking this.</Text>
            <Text color={colors.textMuted}>
              {duplicateCandidate.name} already exists in {duplicateCandidate.category}.
            </Text>
          </Card>
        ) : null}

        {successMessage ? (
          <Card muted style={{ borderColor: colors.success }}>
            <Text color={colors.success}>{successMessage}</Text>
          </Card>
        ) : null}

        {saveError ? (
          <Card muted style={{ borderColor: colors.danger }}>
            <Text color={colors.danger}>{saveError}</Text>
          </Card>
        ) : null}

        <View style={{ gap: spacing.md, marginTop: "auto" }}>
          <Button disabled={saving} onPress={() => void handleSave()}>
            {saving ? "Saving..." : "Save recurring payment"}
          </Button>
          <Button variant="secondary" onPress={() => navigation.goBack()}>
            Cancel
          </Button>
        </View>
      </View>
    </Screen>
  );
}

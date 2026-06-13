import { View } from "react-native";

import { Card } from "@/components/Card";
import { Input } from "@/components/Input";
import { OptionChips } from "@/components/OptionChips";
import { Text } from "@/components/Text";
import { ToggleRow } from "@/components/ToggleRow";
import { useTheme } from "@/theme/ThemeProvider";
import { RecurringPaymentFormErrors, RecurringPaymentFormValues } from "@/types/forms";
import {
  cancellationDifficulties,
  cancellationStatuses,
  paymentCategories,
  paymentFrequencies,
} from "@/types/payments";
import { reminderTimingOptions } from "@/validation/paymentForm";

interface PaymentFormFieldsProps {
  values: RecurringPaymentFormValues;
  errors: RecurringPaymentFormErrors;
  onChange: <K extends keyof RecurringPaymentFormValues>(
    key: K,
    value: RecurringPaymentFormValues[K]
  ) => void;
}

export function PaymentFormFields({
  values,
  errors,
  onChange,
}: PaymentFormFieldsProps) {
  const { spacing } = useTheme();

  return (
    <>
      <Card>
        <View style={{ gap: spacing.lg }}>
          <Input
            error={errors.name}
            label="Name"
            onChangeText={(value) => onChange("name", value)}
            placeholder="Spotify"
            value={values.name}
          />
          <Input
            error={errors.amount}
            keyboardType="decimal-pad"
            label="Amount"
            onChangeText={(value) => onChange("amount", value)}
            placeholder="12.99"
            value={values.amount}
          />
          <Input
            hint="Use a 3-letter code like USD or EUR."
            label="Currency"
            onChangeText={(value) => onChange("currency", value.toUpperCase())}
            placeholder="USD"
            autoCapitalize="characters"
            value={values.currency}
          />
          <Input
            error={errors.nextPaymentDate}
            hint="Use YYYY-MM-DD."
            label="Next payment date"
            onChangeText={(value) => onChange("nextPaymentDate", value)}
            placeholder="2026-04-15"
            value={values.nextPaymentDate}
          />
        </View>
      </Card>

      <Card muted>
        <View style={{ gap: spacing.lg }}>
          <OptionChips
            label="Frequency"
            onSelect={(value) => onChange("frequency", value)}
            options={paymentFrequencies}
            selected={values.frequency}
          />
          <OptionChips
            label="Category"
            onSelect={(value) => onChange("category", value)}
            options={paymentCategories}
            selected={values.category}
          />
        </View>
      </Card>

      <View style={{ gap: spacing.md }}>
        <ToggleRow
          description="Get a reminder before your recurring charge is due."
          onValueChange={(value) => onChange("reminderEnabled", value)}
          title="Payment reminder"
          value={values.reminderEnabled}
        />

        {values.reminderEnabled ? (
          <Card>
            <OptionChips
              label="Reminder timing"
              onSelect={(value) => onChange("reminderTiming", value)}
              options={reminderTimingOptions}
              selected={values.reminderTiming}
            />
          </Card>
        ) : null}
      </View>

      <View style={{ gap: spacing.md }}>
        <ToggleRow
          description="Track free trials before they quietly convert into paid charges."
          onValueChange={(value) => onChange("isTrial", value)}
          title="Free Trial"
          value={values.isTrial}
        />

        {values.isTrial ? (
          <Card muted>
            <View style={{ gap: spacing.lg }}>
              <Input
                error={errors.trialEndDate}
                hint="Use YYYY-MM-DD."
                label="Trial end date"
                onChangeText={(value) => onChange("trialEndDate", value)}
                placeholder="2026-04-21"
                value={values.trialEndDate}
              />
              <Input
                error={errors.convertsToPaidAmount}
                hint="What you expect this to cost once the trial converts."
                keyboardType="decimal-pad"
                label="Converts to paid amount"
                onChangeText={(value) => onChange("convertsToPaidAmount", value)}
                placeholder="14.99"
                value={values.convertsToPaidAmount}
              />
              <Input
                hint="Anything important about the trial, renewal policy, or cancellation cutoff."
                label="Trial notes"
                multiline
                numberOfLines={3}
                onChangeText={(value) => onChange("trialNotes", value)}
                placeholder="Renews monthly unless cancelled 24 hours before the end date..."
                style={{ minHeight: 90, textAlignVertical: "top" }}
                value={values.trialNotes}
              />
              <ToggleRow
                description="Use the same reminder timing above to warn you before the trial ends."
                onValueChange={(value) => onChange("trialReminderEnabled", value)}
                title="Trial reminder"
                value={values.trialReminderEnabled}
              />
            </View>
          </Card>
        ) : null}
      </View>

      <Card muted>
        <View style={{ gap: spacing.lg }}>
          <Text variant="title">Cancellation assistant</Text>
          <Input
            hint="Optional link to the cancellation page or account billing area."
            label="Cancellation URL"
            onChangeText={(value) => onChange("cancellationUrl", value)}
            placeholder="https://..."
            autoCapitalize="none"
            autoCorrect={false}
            value={values.cancellationUrl}
          />
          <Input
            hint="Optional notes to make future cancellation easier."
            label="Cancellation notes"
            multiline
            numberOfLines={4}
            onChangeText={(value) => onChange("cancellationNotes", value)}
            placeholder="Where to click, cancellation window, retention offer, support steps..."
            style={{ minHeight: 110, textAlignVertical: "top" }}
            value={values.cancellationNotes}
          />
          <OptionChips
            label="Cancellation difficulty"
            onSelect={(value) => onChange("cancellationDifficulty", value)}
            options={cancellationDifficulties}
            selected={values.cancellationDifficulty}
          />
          <OptionChips
            label="Cancellation status"
            onSelect={(value) => onChange("cancellationStatus", value)}
            options={cancellationStatuses}
            selected={values.cancellationStatus}
          />
        </View>
      </Card>
    </>
  );
}

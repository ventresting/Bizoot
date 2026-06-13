import { View } from "react-native";

import { Card } from "@/components/Card";
import { CurrencyDisplay } from "@/components/CurrencyDisplay";
import { Text } from "@/components/Text";
import { useTheme } from "@/theme/ThemeProvider";
import { PaymentSummary } from "@/types/payments";
import { formatRelativeDueDate } from "@/utils/dates";

interface SummaryCardProps {
  summary: PaymentSummary;
  currency?: string;
}

export function SummaryCard({ summary, currency = "USD" }: SummaryCardProps) {
  const { colors, spacing } = useTheme();

  return (
    <Card>
      <View style={{ gap: spacing.lg }}>
        <View style={{ gap: 4 }}>
          <Text variant="caption" color={colors.textMuted}>
            ACTIVE PAYMENTS
          </Text>
          <Text variant="heading">{summary.activeCount} tracked</Text>
          {summary.nextPayment ? (
            <Text color={colors.textMuted}>
              Next up: {summary.nextPayment.name} {formatRelativeDueDate(summary.nextPayment.next_due_date)}
            </Text>
          ) : null}
          {summary.nextTrialEnding ? (
            <Text color={colors.textMuted}>
              Trial watch: {summary.nextTrialEnding.name} ends {formatRelativeDueDate(summary.nextTrialEnding.trial_end_date!)}
            </Text>
          ) : null}
        </View>
        <View style={{ flexDirection: "row", justifyContent: "space-between", gap: spacing.md }}>
          <View style={{ flex: 1, gap: 4 }}>
            <CurrencyDisplay amount={summary.monthlyTotal} currency={currency} label="Monthly" />
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <CurrencyDisplay amount={summary.yearlyTotal} currency={currency} label="Yearly" />
          </View>
        </View>
      </View>
    </Card>
  );
}

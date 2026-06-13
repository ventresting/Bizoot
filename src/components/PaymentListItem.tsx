import { Ionicons } from "@expo/vector-icons";
import { Pressable, View } from "react-native";

import { Card } from "@/components/Card";
import { CurrencyDisplay } from "@/components/CurrencyDisplay";
import { Text } from "@/components/Text";
import { useTheme } from "@/theme/ThemeProvider";
import { RecurringPayment } from "@/types/payments";
import { formatDueDate } from "@/utils/dates";
import { getYearlyCost, getYearlyPriceImpact } from "@/utils/payments";
import { getPaymentIcon } from "@/utils/paymentVisuals";

interface PaymentListItemProps {
  payment: RecurringPayment;
  onPress?: () => void;
}

export function PaymentListItem({ payment, onPress }: PaymentListItemProps) {
  const { colors, radius, spacing } = useTheme();
  const yearlyImpact = getYearlyPriceImpact(payment);

  return (
    <Pressable onPress={onPress}>
      <Card>
        <View style={{ gap: spacing.md }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", gap: spacing.md }}>
            <View style={{ flex: 1, gap: 4 }}>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm, alignItems: "center" }}>
                <View
                  style={{
                    backgroundColor: colors.primarySoft,
                    borderRadius: radius.pill,
                    paddingHorizontal: spacing.md,
                    paddingVertical: spacing.sm,
                  }}
                >
                  <Ionicons color={colors.primary} name={getPaymentIcon(payment)} size={16} />
                </View>
                <Text variant="title">{payment.name}</Text>
                {payment.is_trial ? (
                  <View
                    style={{
                      backgroundColor: colors.accentSoft,
                      borderRadius: radius.pill,
                      paddingHorizontal: spacing.md,
                      paddingVertical: spacing.xs,
                    }}
                  >
                    <Text variant="caption" color={colors.accent}>
                      Trial
                    </Text>
                  </View>
                ) : null}
                {payment.status !== "active" ? (
                  <View
                    style={{
                      backgroundColor: colors.primarySoft,
                      borderRadius: radius.pill,
                      paddingHorizontal: spacing.md,
                      paddingVertical: spacing.xs,
                    }}
                  >
                    <Text variant="caption" color={colors.primary}>
                      {payment.status}
                    </Text>
                  </View>
                ) : null}
              </View>
              <Text color={colors.textMuted}>{payment.category}</Text>
            </View>
            <View style={{ alignItems: "flex-end", gap: 4 }}>
              <CurrencyDisplay amount={payment.amount} currency={payment.currency} />
              <Text color={colors.textMuted}>
                {payment.currency} {getYearlyCost(payment).toFixed(0)}/yr
              </Text>
            </View>
          </View>

          <View style={{ flexDirection: "row", justifyContent: "space-between", gap: spacing.md }}>
            <View style={{ gap: 2 }}>
              <Text variant="caption" color={colors.textMuted}>
                FREQUENCY
              </Text>
              <Text>{payment.frequency}</Text>
            </View>
            <View style={{ alignItems: "flex-end", gap: 2 }}>
              <Text variant="caption" color={colors.textMuted}>
                NEXT DUE
              </Text>
              <Text>{formatDueDate(payment.next_due_date)}</Text>
            </View>
          </View>

          {payment.previous_amount !== null ? (
            <Text color={yearlyImpact >= 0 ? colors.danger : colors.success}>
              {yearlyImpact >= 0 ? "Annual increase" : "Annual decrease"} impact: {payment.currency} {Math.abs(yearlyImpact).toFixed(2)}
            </Text>
          ) : null}

          {payment.is_trial && payment.trial_end_date ? (
            <Text color={colors.textMuted}>Trial ends {formatDueDate(payment.trial_end_date)}</Text>
          ) : null}
        </View>
      </Card>
    </Pressable>
  );
}

import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useMemo, useState } from "react";
import { View } from "react-native";

import { Card } from "@/components/Card";
import { CurrencyDisplay } from "@/components/CurrencyDisplay";
import { PremiumLockCard } from "@/components/PremiumLockCard";
import { Screen } from "@/components/Screen";
import { SectionHeader } from "@/components/SectionHeader";
import { Text } from "@/components/Text";
import { usePayments } from "@/context/PaymentsProvider";
import { useSubscription } from "@/context/SubscriptionProvider";
import { RootStackParamList } from "@/navigation/types";
import { settingsService } from "@/services/settingsService";
import { useTheme } from "@/theme/ThemeProvider";
import { formatDueDate } from "@/utils/dates";
import { buildWeeklyReport } from "@/utils/intelligence";

type Props = NativeStackScreenProps<RootStackParamList, "WeeklyReport">;

export function WeeklyReportScreen({ navigation }: Props) {
  const { colors, spacing } = useTheme();
  const { payments } = usePayments();
  const { hasAccess } = useSubscription();
  const [monthlyIncome, setMonthlyIncome] = useState<number | null>(null);
  const [currency, setCurrency] = useState("USD");

  useFocusEffect(
    useCallback(() => {
      let active = true;

      settingsService.getSettings().then((settings) => {
        if (active) {
          setMonthlyIncome(settings.monthlyIncome);
          setCurrency(settings.currency);
        }
      });

      return () => {
        active = false;
      };
    }, [])
  );

  const report = useMemo(
    () => buildWeeklyReport(payments, monthlyIncome),
    [monthlyIncome, payments]
  );

  return (
    <Screen>
      <View style={{ gap: spacing.xl }}>
        <SectionHeader
          eyebrow="Weekly Report"
          title="Your recurring money pulse"
          description="A focused weekly check-in to understand what changed, what is due, and where savings are hiding."
        />

        {!hasAccess ? (
          <PremiumLockCard
            title="Weekly financial reports are premium"
            description="Unlock weekly due totals, savings signals, biggest upcoming payments, and health score movement."
            onPress={() => navigation.navigate("Paywall", { source: "weekly-report" })}
          />
        ) : (
          <>
            <Card>
              <View style={{ gap: spacing.md }}>
                <CurrencyDisplay amount={report.dueThisWeek} currency={currency} label="Due this week" />
                <CurrencyDisplay amount={report.upcomingNextWeek} currency={currency} label="Upcoming next week" />
              </View>
            </Card>

            <Card muted>
              <View style={{ gap: spacing.sm }}>
                <Text variant="title">Potential savings</Text>
                <CurrencyDisplay amount={report.potentialSavingsYearly} currency={currency} label="Yearly" />
                <Text color={colors.textMuted}>New subscriptions: {report.newSubscriptionsAdded}</Text>
                <Text color={colors.textMuted}>Cancelled subscriptions: {report.cancelledSubscriptions}</Text>
                <Text color={colors.textMuted}>Health score: {report.healthScore}</Text>
                <Text color={report.healthScoreChange >= 0 ? colors.success : colors.danger}>
                  Health score change: {report.healthScoreChange >= 0 ? "+" : ""}{report.healthScoreChange}
                </Text>
              </View>
            </Card>

            <Card>
              <View style={{ gap: spacing.sm }}>
                <Text variant="title">Biggest upcoming payment</Text>
                {report.biggestUpcomingPayment ? (
                  <>
                    <Text>{report.biggestUpcomingPayment.name}</Text>
                    <Text>
                      {report.biggestUpcomingPayment.currency} {report.biggestUpcomingPayment.amount.toFixed(2)} due{" "}
                      {formatDueDate(report.biggestUpcomingPayment.dueDate)}
                    </Text>
                  </>
                ) : (
                  <Text>No upcoming payments are scheduled right now.</Text>
                )}
              </View>
            </Card>
          </>
        )}
      </View>
    </Screen>
  );
}

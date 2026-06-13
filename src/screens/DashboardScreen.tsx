import { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import { useFocusEffect } from "@react-navigation/native";
import { CompositeScreenProps } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useCallback, useMemo, useState } from "react";
import { View } from "react-native";

import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { CurrencyDisplay } from "@/components/CurrencyDisplay";
import { EmptyState } from "@/components/EmptyState";
import { FloatingActionButton } from "@/components/FloatingActionButton";
import { PaymentListItem } from "@/components/PaymentListItem";
import { PremiumLockCard } from "@/components/PremiumLockCard";
import { Screen } from "@/components/Screen";
import { SectionHeader } from "@/components/SectionHeader";
import { SummaryCard } from "@/components/SummaryCard";
import { Text } from "@/components/Text";
import { usePaymentSummary, usePayments } from "@/context/PaymentsProvider";
import { useSubscription } from "@/context/SubscriptionProvider";
import { AppTabParamList, RootStackParamList } from "@/navigation/types";
import { settingsService } from "@/services/settingsService";
import { useTheme } from "@/theme/ThemeProvider";
import { formatDueDate, formatRelativeDueDate } from "@/utils/dates";
import { buildSubscriptionIntelligence, buildWeeklyReport } from "@/utils/intelligence";

type Props = CompositeScreenProps<
  BottomTabScreenProps<AppTabParamList, "Dashboard">,
  NativeStackScreenProps<RootStackParamList>
>;

export function DashboardScreen({ navigation }: Props) {
  const { colors, spacing } = useTheme();
  const { error, initialized, loading, payments, refreshPayments } = usePayments();
  const { hasAccess } = useSubscription();
  const summary = usePaymentSummary();
  const hasPayments = payments.length > 0;
  const nextPayment = summary.nextPayment;
  const [monthlyIncome, setMonthlyIncome] = useState<number | null>(null);
  const [displayCurrency, setDisplayCurrency] = useState("USD");
  const [estimatedMonthlySpend, setEstimatedMonthlySpend] = useState<number | null>(null);
  const safeToSpend =
    monthlyIncome === null ? null : monthlyIncome - summary.monthlyTotal;
  const committedPercent =
    monthlyIncome && monthlyIncome > 0
      ? Math.round((summary.monthlyTotal / monthlyIncome) * 100)
      : null;
  const intelligence = useMemo(
    () => buildSubscriptionIntelligence(payments, monthlyIncome),
    [monthlyIncome, payments]
  );
  const weeklyReport = useMemo(() => buildWeeklyReport(payments), [payments]);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      settingsService.getSettings().then((settings) => {
        if (active) {
          setMonthlyIncome(settings.monthlyIncome);
          setDisplayCurrency(settings.currency);
          setEstimatedMonthlySpend(settings.estimatedMonthlySpend);
        }
      });

      return () => {
        active = false;
      };
    }, [])
  );

  return (
    <Screen contentStyle={{ paddingBottom: 120 }}>
      <View style={{ flex: 1, gap: spacing.xl }}>
        <SectionHeader
          eyebrow="Overview"
          title="Take control of fixed expenses"
          description={
            !initialized || loading
              ? "Loading your latest recurring payments."
              : "See your health score, weekly report, smart savings signals, and how much room is left after recurring costs."
          }
        />

        {!initialized || loading ? (
          <Card>
            <View style={{ gap: spacing.md }}>
              <Text variant="caption" color={colors.textMuted}>
                DASHBOARD
              </Text>
              <Text variant="heading">Preparing your totals</Text>
              <Text color={colors.textMuted}>
                Pulling your latest recurring payments and reminder state.
              </Text>
            </View>
          </Card>
        ) : (
          <SummaryCard currency={displayCurrency} summary={summary} />
        )}

        {initialized && !loading ? (
          <View style={{ gap: spacing.md }}>
            {hasAccess ? (
              <Card>
                <View style={{ gap: spacing.sm }}>
                  <Text variant="caption" color={colors.textMuted}>
                    SUBSCRIPTION HEALTH SCORE
                  </Text>
                  <View style={{ flexDirection: "row", justifyContent: "space-between", gap: spacing.md }}>
                    <View style={{ flex: 1, gap: 4 }}>
                      <Text variant="display">{intelligence.healthScore.score}</Text>
                      <Text variant="title">{intelligence.healthScore.label}</Text>
                    </View>
                    <View style={{ flex: 1, gap: 4 }}>
                      <Text color={colors.textMuted}>{intelligence.healthScore.description}</Text>
                    </View>
                  </View>
                </View>
              </Card>
            ) : (
              <PremiumLockCard
                title="Unlock your Subscription Health Score"
                description="See whether your fixed expenses are healthy, on watchlist, risky, or high waste based on income, overlap, trials, and upcoming charges."
                onPress={() => navigation.navigate("Paywall", { source: "health-score" })}
              />
            )}

            <Card>
              <View style={{ gap: spacing.sm }}>
                <Text variant="caption" color={colors.textMuted}>
                  SAFE TO SPEND
                </Text>
                {safeToSpend === null ? (
                  <>
                    <Text variant="title">Add income</Text>
                    <Text color={colors.textMuted}>
                      Save monthly income in Settings to see how much room is left after recurring costs.
                    </Text>
                    {estimatedMonthlySpend ? (
                      <Text color={colors.textMuted}>
                        Your onboarding estimate was about {displayCurrency} {estimatedMonthlySpend.toFixed(0)}/mo.
                      </Text>
                    ) : null}
                  </>
                ) : (
                  <>
                    <Text color={colors.textMuted}>
                      Monthly income: {displayCurrency} {(monthlyIncome ?? 0).toFixed(2)}
                    </Text>
                    <Text color={colors.textMuted}>
                      Fixed recurring payments: {displayCurrency} {summary.monthlyTotal.toFixed(2)}
                    </Text>
                    <CurrencyDisplay amount={safeToSpend} currency={displayCurrency} size="medium" />
                    <Text color={colors.textMuted}>
                      {committedPercent}% of your income is already committed.
                    </Text>
                    <Text color={safeToSpend >= 0 ? colors.textMuted : colors.danger}>
                      {safeToSpend >= 0
                        ? "Income minus active recurring spend."
                        : "Recurring spend is higher than saved monthly income."}
                    </Text>
                  </>
                )}
              </View>
            </Card>

            {hasAccess ? (
              <>
                <Card muted>
                  <View style={{ gap: spacing.sm }}>
                    <Text variant="caption" color={colors.textMuted}>
                      POTENTIAL SAVINGS
                    </Text>
                    <CurrencyDisplay
                      amount={summary.potentialSavingsYearly}
                      currency={displayCurrency}
                      label="Yearly"
                    />
                    <Text color={colors.textMuted}>
                      {summary.pausedOrCancelledCount} paused or cancelled payments worth{" "}
                      {summary.potentialSavingsMonthly.toFixed(2)}/mo.
                    </Text>
                  </View>
                </Card>

                <Card muted>
                  <View style={{ gap: spacing.sm }}>
                    <Text variant="caption" color={colors.textMuted}>
                      WEEKLY REPORT
                    </Text>
                    <Text variant="title">
                      {displayCurrency} {weeklyReport.dueThisWeek.toFixed(0)} due this week
                    </Text>
                    <Text color={colors.textMuted}>
                      {displayCurrency} {weeklyReport.dueThisMonth.toFixed(0)} due this month,{" "}
                      {weeklyReport.subscriptionChanges} subscription changes to review, and{" "}
                      {displayCurrency} {weeklyReport.potentialSavingsYearly.toFixed(0)} per year in potential savings.
                    </Text>
                    <Button
                      fullWidth={false}
                      onPress={() => navigation.navigate("WeeklyReport")}
                      variant="secondary"
                    >
                      Open latest report
                    </Button>
                  </View>
                </Card>
              </>
            ) : (
              <PremiumLockCard
                title="Weekly reports and savings insights are premium"
                description="Unlock financial reports, potential savings math, health score changes, and advanced money insights."
                onPress={() => navigation.navigate("Paywall", { source: "dashboard-insights" })}
              />
            )}
          </View>
        ) : null}

        {error ? (
          <Card muted style={{ borderColor: colors.danger }}>
            <View style={{ gap: spacing.md }}>
              <Text color={colors.danger}>{error}</Text>
              <Button variant="secondary" onPress={() => void refreshPayments()}>
                Retry
              </Button>
            </View>
          </Card>
        ) : null}

        {summary.nextTrialEnding ? (
          <Card muted style={{ borderColor: colors.accent }}>
            <View style={{ gap: spacing.sm }}>
              <Text variant="caption" color={colors.accent}>
                TRIAL WATCH
              </Text>
              <Text variant="title">{summary.nextTrialEnding.name}</Text>
              <Text color={colors.textMuted}>
                Trial ends {formatDueDate(summary.nextTrialEnding.trial_end_date!)}. Review it before the next charge becomes part of your fixed monthly spend.
              </Text>
            </View>
          </Card>
        ) : null}

        {initialized && !loading && hasAccess ? (
          <View style={{ gap: spacing.md }}>
            <SectionHeader
              eyebrow="Insights"
              title="Money signals worth reviewing"
              description="These premium insights focus on waste, overlap, and recurring costs that deserve a closer look."
            />

            {intelligence.insights.map((insight) => (
              <Card
                key={insight.id}
                muted={insight.tone !== "positive"}
                style={{
                  borderColor:
                    insight.tone === "warning"
                      ? colors.accent
                      : insight.tone === "positive"
                        ? colors.success
                        : colors.border,
                }}
              >
                <View style={{ gap: spacing.sm }}>
                  <Text variant="title">{insight.title}</Text>
                  <Text color={colors.textMuted}>{insight.description}</Text>
                </View>
              </Card>
            ))}

            {intelligence.duplicateCategories.length > 0 ? (
              <Card>
                <View style={{ gap: spacing.sm }}>
                  <Text variant="title">Duplicate category pressure</Text>
                  {intelligence.duplicateCategories.slice(0, 3).map((item) => (
                    <Text key={item.category} color={colors.textMuted}>
                      {item.category}: {item.count} charges worth {displayCurrency}{" "}
                      {item.yearlyCost.toFixed(0)}/yr
                    </Text>
                  ))}
                </View>
              </Card>
            ) : null}
          </View>
        ) : initialized && !loading ? (
          <PremiumLockCard
            title="Money Insights are premium"
            description="Get brutal but useful financial guidance: annual recurring spend, income commitment, overlap warnings, biggest cost, and unused-subscription savings."
            onPress={() => navigation.navigate("Paywall", { source: "money-insights" })}
          />
        ) : null}

        {nextPayment ? (
          <Card muted>
            <View style={{ gap: spacing.sm }}>
              <Text variant="caption" color={colors.textMuted}>
                NEXT UPCOMING PAYMENT
              </Text>
              <View style={{ flexDirection: "row", justifyContent: "space-between", gap: spacing.md }}>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text variant="title">{nextPayment.name}</Text>
                  <Text color={colors.textMuted}>
                    {nextPayment.category} / {nextPayment.frequency}
                  </Text>
                </View>
                <View style={{ alignItems: "flex-end", gap: 4 }}>
                  <CurrencyDisplay amount={nextPayment.amount} currency={nextPayment.currency} />
                  <Text variant="title">
                    {formatRelativeDueDate(nextPayment.next_due_date)}
                  </Text>
                  <Text color={colors.textMuted}>{formatDueDate(nextPayment.next_due_date)}</Text>
                </View>
              </View>
            </View>
          </Card>
        ) : null}

        <View style={{ gap: spacing.md }}>
          <SectionHeader
            eyebrow="Payments"
            title="All recurring payments"
            description="Every payment shows its annual cost so you can spot what is actually expensive over time."
          />

          {!initialized || (loading && !hasPayments) ? (
            <Card muted>
              <Text color={colors.textMuted}>Loading recurring payments...</Text>
            </Card>
          ) : hasPayments ? (
            payments.map((payment) => (
              <PaymentListItem
                key={payment.id}
                payment={payment}
                onPress={() => navigation.navigate("PaymentDetail", { paymentId: payment.id })}
              />
            ))
          ) : (
            <EmptyState
              title="No recurring payments yet"
              description="Add your first subscription or bill to see monthly and yearly totals immediately."
              actionLabel="Add recurring payment"
              onAction={() => navigation.navigate("AddPayment")}
            />
          )}
        </View>
      </View>

      <FloatingActionButton onPress={() => navigation.navigate("AddPayment")} />
    </Screen>
  );
}

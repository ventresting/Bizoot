import { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import { CompositeScreenProps } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Pressable, View } from "react-native";

import { Card } from "@/components/Card";
import { CurrencyDisplay } from "@/components/CurrencyDisplay";
import { EmptyState } from "@/components/EmptyState";
import { PremiumLockCard } from "@/components/PremiumLockCard";
import { Screen } from "@/components/Screen";
import { SectionHeader } from "@/components/SectionHeader";
import { Text } from "@/components/Text";
import { usePayments } from "@/context/PaymentsProvider";
import { useSubscription } from "@/context/SubscriptionProvider";
import { AppTabParamList, RootStackParamList } from "@/navigation/types";
import { useTheme } from "@/theme/ThemeProvider";
import { formatDayLabel, formatMonthLabel } from "@/utils/dates";
import { getActivePayments, getYearlyCost } from "@/utils/payments";

type Props = CompositeScreenProps<
  BottomTabScreenProps<AppTabParamList, "Calendar">,
  NativeStackScreenProps<RootStackParamList>
>;

interface PaymentDayGroup {
  date: string;
  payments: ReturnType<typeof getActivePayments>;
}

interface PaymentWeekGroup {
  weekLabel: string;
  days: PaymentDayGroup[];
}

interface PaymentMonthGroup {
  month: string;
  weeks: PaymentWeekGroup[];
}

function getWeekLabel(dateString: string) {
  const date = new Date(`${dateString}T12:00:00`);
  const day = date.getDate();

  if (day <= 7) {
    return "Week 1";
  }

  if (day <= 14) {
    return "Week 2";
  }

  if (day <= 21) {
    return "Week 3";
  }

  if (day <= 28) {
    return "Week 4";
  }

  return "Week 5";
}

function groupPaymentsByMonth(payments: ReturnType<typeof getActivePayments>) {
  const monthMap = new Map<string, Map<string, Map<string, typeof payments>>>();

  for (const payment of payments) {
    const monthLabel = formatMonthLabel(payment.next_due_date);
    const weekLabel = getWeekLabel(payment.next_due_date);
    const monthGroup =
      monthMap.get(monthLabel) ?? new Map<string, Map<string, typeof payments>>();
    const weekGroup = monthGroup.get(weekLabel) ?? new Map<string, typeof payments>();
    const dayGroup = weekGroup.get(payment.next_due_date) ?? ([] as typeof payments);
    dayGroup.push(payment);
    weekGroup.set(payment.next_due_date, dayGroup);
    monthGroup.set(weekLabel, weekGroup);
    monthMap.set(monthLabel, monthGroup);
  }

  return [...monthMap.entries()].map<PaymentMonthGroup>(([month, days]) => ({
    month,
    weeks: [...days.entries()].map(([weekLabel, weekDays]) => ({
      weekLabel,
      days: [...weekDays.entries()].map(([date, groupedPayments]) => ({
        date,
        payments: groupedPayments.sort((first, second) => first.name.localeCompare(second.name)),
      })),
    })),
  }));
}

export function CalendarScreen({ navigation }: Props) {
  const { colors, spacing } = useTheme();
  const { initialized, loading, payments } = usePayments();
  const { hasAccess } = useSubscription();
  const activePayments = getActivePayments(payments).sort(
    (first, second) =>
      new Date(first.next_due_date).getTime() - new Date(second.next_due_date).getTime()
  );
  const monthGroups = groupPaymentsByMonth(activePayments);
  const dueThisWeek = activePayments
    .filter((payment) => {
      const due = new Date(`${payment.next_due_date}T12:00:00`);
      const now = new Date();
      const end = new Date();
      end.setDate(end.getDate() + 7);
      return due >= now && due <= end;
    })
    .reduce((total, payment) => total + payment.amount, 0);
  const dueThisMonth = activePayments.reduce((total, payment) => {
    const due = new Date(`${payment.next_due_date}T12:00:00`);
    const now = new Date();
    return due.getMonth() === now.getMonth() && due.getFullYear() === now.getFullYear()
      ? total + payment.amount
      : total;
  }, 0);
  const trialExpiries = activePayments.filter((payment) => payment.is_trial && payment.trial_end_date);

  return (
    <Screen>
      <View style={{ gap: spacing.xl }}>
        <SectionHeader
          eyebrow="Calendar"
          title="Upcoming charges by date"
          description="See the month ahead in one calm, scrollable view so nothing lands as a surprise."
        />

        {!hasAccess ? (
          <PremiumLockCard
            title="Calendar view is premium"
            description="Unlock monthly and weekly charge views, due totals, and separate trial expiry visibility."
            onPress={() => navigation.navigate("Paywall", { source: "calendar" })}
          />
        ) : !initialized || loading ? (
          <Card muted>
            <Text color={colors.textMuted}>Loading upcoming payment dates...</Text>
          </Card>
        ) : monthGroups.length === 0 ? (
          <EmptyState
            title="No scheduled payments yet"
            description="Once you add recurring payments, their upcoming charge dates will appear here by month."
          />
        ) : (
          <>
            <Card muted>
              <View style={{ gap: spacing.sm }}>
                <Text variant="title">This calendar period</Text>
                <Text color={colors.textMuted}>Due this week: {dueThisWeek.toFixed(2)}</Text>
                <Text color={colors.textMuted}>Due this month: {dueThisMonth.toFixed(2)}</Text>
                {trialExpiries.length > 0 ? (
                  <Text color={colors.textMuted}>
                    {trialExpiries.length} trial expir{trialExpiries.length === 1 ? "y" : "ies"} need attention.
                  </Text>
                ) : null}
              </View>
            </Card>

            {monthGroups.map((monthGroup) => (
              <View key={monthGroup.month} style={{ gap: spacing.md }}>
                <Text variant="title">{monthGroup.month}</Text>

                {monthGroup.weeks.map((weekGroup) => (
                  <View key={`${monthGroup.month}-${weekGroup.weekLabel}`} style={{ gap: spacing.sm }}>
                    <Text color={colors.textMuted}>{weekGroup.weekLabel}</Text>

                    {weekGroup.days.map((dayGroup) => (
                      <Card key={dayGroup.date}>
                        <View style={{ gap: spacing.md }}>
                          <Text color={colors.textMuted}>{formatDayLabel(dayGroup.date)}</Text>

                          {dayGroup.payments.map((payment) => (
                            <Pressable
                              key={payment.id}
                              onPress={() => navigation.navigate("PaymentDetail", { paymentId: payment.id })}
                              style={{
                                alignItems: "center",
                                borderTopColor: colors.border,
                                borderTopWidth: 1,
                                flexDirection: "row",
                                gap: spacing.md,
                                justifyContent: "space-between",
                                paddingTop: spacing.md,
                              }}
                            >
                              <View style={{ flex: 1, gap: 4 }}>
                                <Text variant="title">{payment.name}</Text>
                                <Text color={colors.textMuted}>
                                  {payment.category} / {payment.frequency}
                                  {payment.is_trial && payment.trial_end_date
                                    ? ` / Trial ends ${payment.trial_end_date}`
                                    : ""}
                                </Text>
                              </View>
                              <View style={{ alignItems: "flex-end", gap: 4 }}>
                                <CurrencyDisplay amount={payment.amount} currency={payment.currency} />
                                <Text color={colors.textMuted}>
                                  {payment.currency} {getYearlyCost(payment).toFixed(0)}/yr
                                </Text>
                              </View>
                            </Pressable>
                          ))}
                        </View>
                      </Card>
                    ))}
                  </View>
                ))}
              </View>
            ))}
          </>
        )}
      </View>
    </Screen>
  );
}

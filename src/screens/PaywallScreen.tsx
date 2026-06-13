import { useMemo, useState } from "react";
import { View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { LinearGradient } from "expo-linear-gradient";

import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Screen } from "@/components/Screen";
import { SectionHeader } from "@/components/SectionHeader";
import { Text } from "@/components/Text";
import { subscriptionConfig } from "@/config/subscription";
import { useSubscription } from "@/context/SubscriptionProvider";
import { RootStackParamList } from "@/navigation/types";
import { useTheme } from "@/theme/ThemeProvider";

type Props = NativeStackScreenProps<RootStackParamList, "Paywall">;

const benefits = [
  "Avoid surprise charges",
  "Track every recurring payment",
  "Get smart savings insights",
  "Never miss trial expiry",
  "See your safe-to-spend amount",
  "Weekly financial reports",
];

export function PaywallScreen(_: Props) {
  const { colors, radius, spacing } = useTheme();
  const { error, offering, purchase, restorePurchases, state } = useSubscription();
  const [loadingAction, setLoadingAction] = useState<"purchase" | "restore" | null>(null);

  const statusCopy = useMemo(() => {
    switch (state) {
      case "trialing":
        return "Your free trial is already active on this account.";
      case "active":
        return "Your premium subscription is active.";
      case "expired":
        return "Your previous access expired. Restart anytime.";
      case "not_subscribed":
      default:
        return "Start with a 7-day free trial, then continue on a monthly plan.";
    }
  }, [state]);

  async function handlePurchase() {
    setLoadingAction("purchase");

    try {
      await purchase();
    } catch {
      // Error text is surfaced by the provider.
    } finally {
      setLoadingAction(null);
    }
  }

  async function handleRestore() {
    setLoadingAction("restore");

    try {
      await restorePurchases();
    } catch {
      // Error text is surfaced by the provider.
    } finally {
      setLoadingAction(null);
    }
  }

  return (
    <Screen>
      <View style={{ flex: 1, gap: spacing.xl }}>
        <SectionHeader
          eyebrow="Premium"
          title="Stop wasting money on forgotten subscriptions."
          description="Upgrade for smarter savings insights, advanced alerts, weekly reports, and better control over recurring monthly spending."
        />

        <LinearGradient
          colors={[colors.backgroundSecondary, colors.surface]}
          style={{ borderRadius: radius.xl, gap: spacing.md, padding: spacing.xl }}
        >
          <Text variant="caption" color={colors.primary}>
            PREMIUM ACCESS
          </Text>
          <Text variant="heading">
            {offering?.priceString ?? "$4.99/month"} after {subscriptionConfig.trialDays} days
          </Text>
          <Text color={colors.textMuted}>{statusCopy}</Text>
        </LinearGradient>

        <Card>
          <View style={{ gap: spacing.sm }}>
            <Text variant="title">Control recurring spending before it controls you</Text>
            <Text color={colors.textMuted}>
              Premium keeps the app simple while helping you save money: track renewals, catch trial endings, and understand the real cost of every fixed monthly commitment.
            </Text>
          </View>
        </Card>

        <Card muted>
          <View style={{ gap: spacing.md }}>
            <Text variant="title">Included with Premium</Text>
            {benefits.map((benefit) => (
              <View key={benefit} style={{ flexDirection: "row", gap: spacing.sm }}>
                <Text color={colors.accent}>-</Text>
                <Text color={colors.textMuted} style={{ flex: 1 }}>
                  {benefit}
                </Text>
              </View>
            ))}
          </View>
        </Card>

        <Card>
          <View style={{ gap: spacing.md }}>
            <Text variant="title">Locked right now</Text>
            <Text color={colors.textMuted}>
              Insight Engine, Health Score, Weekly Reports, Advanced Notifications, Price History, Cancellation Assistant, and Calendar View are reserved for premium.
            </Text>
            <View style={{ gap: spacing.sm }}>
              <Text color={colors.textMuted}>Health score to spot subscription overload</Text>
              <Text color={colors.textMuted}>Weekly financial review with changes and savings</Text>
              <Text color={colors.textMuted}>Still-using-this nudges for expensive subscriptions</Text>
            </View>
          </View>
        </Card>

        <Card muted>
          <View style={{ gap: spacing.sm }}>
            <Text variant="title">Plan details</Text>
            <Text color={colors.textMuted}>Offering: {offering?.title ?? "Monthly Premium"}</Text>
            <Text color={colors.textMuted}>
              Localized price: {offering?.priceString ?? "Will load from the store"}
            </Text>
            <Text color={colors.textMuted}>Package: {subscriptionConfig.packageId}</Text>
          </View>
        </Card>

        {error ? (
          <Card muted style={{ borderColor: colors.danger }}>
            <Text color={colors.danger}>{error}</Text>
          </Card>
        ) : null}

        <View style={{ gap: spacing.md, marginTop: "auto" }}>
          <Button disabled={loadingAction !== null} onPress={handlePurchase}>
            {loadingAction === "purchase" ? "Starting trial..." : "Start 7-day free trial"}
          </Button>
          <Button disabled={loadingAction !== null} onPress={handleRestore} variant="secondary">
            {loadingAction === "restore" ? "Restoring..." : "Restore purchases"}
          </Button>
        </View>

        <View style={{ gap: spacing.xs, paddingBottom: spacing.md }}>
          <Text color={colors.textMuted} style={{ textAlign: "center" }}>
            Terms of Service placeholder
          </Text>
          <Text color={colors.textMuted} style={{ textAlign: "center" }}>
            Privacy Policy placeholder
          </Text>
          <Text color={colors.textMuted} style={{ textAlign: "center" }}>
            Subscription renews monthly after the free trial unless canceled in the app store.
          </Text>
        </View>
      </View>
    </Screen>
  );
}

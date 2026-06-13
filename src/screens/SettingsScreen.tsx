import { useEffect, useMemo, useState } from "react";
import { Alert, Switch, View } from "react-native";
import { BottomTabScreenProps } from "@react-navigation/bottom-tabs";

import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Input } from "@/components/Input";
import { OptionChips } from "@/components/OptionChips";
import { Screen } from "@/components/Screen";
import { SectionHeader } from "@/components/SectionHeader";
import { SettingsRow } from "@/components/SettingsRow";
import { Text } from "@/components/Text";
import { useAuth } from "@/context/AuthProvider";
import { usePayments } from "@/context/PaymentsProvider";
import { useSubscription } from "@/context/SubscriptionProvider";
import { AppTabParamList } from "@/navigation/types";
import { notificationService } from "@/services/notificationService";
import { defaultAppSettings, settingsService } from "@/services/settingsService";
import { useTheme } from "@/theme/ThemeProvider";
import { ReminderTiming } from "@/types/forms";
import { AppSettings, ThemePreference } from "@/types/settings";
import { reminderTimingOptions } from "@/validation/paymentForm";

type Props = BottomTabScreenProps<AppTabParamList, "Settings">;

const currencyOptions = ["USD", "EUR", "GBP"] as const;
const themeOptions: ThemePreference[] = ["system", "light", "dark"];

export function SettingsScreen(_: Props) {
  const { signOut, user } = useAuth();
  const { payments } = usePayments();
  const { colors, spacing } = useTheme();
  const { offering, restorePurchases, state: subscriptionState } = useSubscription();
  const [settings, setSettings] = useState<AppSettings>(defaultAppSettings);
  const [loading, setLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [restoring, setRestoring] = useState(false);
  const [monthlyIncomeInput, setMonthlyIncomeInput] = useState("");

  const subscriptionLabel = useMemo(() => {
    if (subscriptionState === "trialing") {
      return "Free trial active";
    }

    if (subscriptionState === "active") {
      return offering?.priceString ?? "Premium active";
    }

    if (subscriptionState === "expired") {
      return "Expired";
    }

    return "Not subscribed";
  }, [offering, subscriptionState]);

  useEffect(() => {
    let mounted = true;

    settingsService.getSettings().then((savedSettings) => {
      if (!mounted) {
        return;
      }

      setSettings(savedSettings);
      setMonthlyIncomeInput(savedSettings.monthlyIncome?.toString() ?? "");
      setLoading(false);
    });

    return () => {
      mounted = false;
    };
  }, []);

  async function updateSettings(partialSettings: Partial<AppSettings>) {
    setActionError(null);
    setActionMessage(null);
    const nextSettings = await settingsService.updateSettings(partialSettings);
    setSettings(nextSettings);
    return nextSettings;
  }

  async function handlePushRemindersToggle(nextValue: boolean) {
    try {
      if (nextValue) {
        const granted = await notificationService.ensurePermissions(true);

        if (!granted) {
          setActionError("Notifications are still disabled. Enable them in system settings to receive reminders.");
          await updateSettings({ pushRemindersEnabled: false });
          return;
        }

        const nextSettings = await updateSettings({ pushRemindersEnabled: true });
        await notificationService.syncPaymentReminders(
          payments.map((payment) => ({
            ...payment,
            reminder_timing: payment.reminder_timing || nextSettings.defaultReminderTiming,
          }))
        );
        setActionMessage("Push reminders are enabled.");
        return;
      }

      await updateSettings({ pushRemindersEnabled: false });
      await notificationService.cancelAllPaymentReminders();
      setActionMessage("Push reminders are turned off on this device.");
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Unable to update push reminders.");
    }
  }

  async function handleDefaultReminderTiming(nextTiming: ReminderTiming) {
    try {
      await updateSettings({ defaultReminderTiming: nextTiming });
      setActionMessage("Default reminder timing updated for future payments.");
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Unable to update reminder timing.");
    }
  }

  async function handleCurrencyChange(nextCurrency: (typeof currencyOptions)[number]) {
    try {
      await updateSettings({ currency: nextCurrency });
      setActionMessage("Default currency updated.");
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Unable to update currency.");
    }
  }

  async function handleThemeChange(nextTheme: ThemePreference) {
    try {
      await updateSettings({ themePreference: nextTheme });
      setActionMessage("Theme preference saved. Theme override wiring can hook in next.");
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Unable to update theme preference.");
    }
  }

  async function handleEmailRemindersToggle(nextValue: boolean) {
    try {
      await updateSettings({ emailRemindersEnabled: nextValue });
      setActionMessage("Email reminders are still a placeholder, but your preference has been saved.");
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Unable to update email reminder preference.");
    }
  }

  async function handleRestorePurchases() {
    setRestoring(true);
    setActionError(null);
    setActionMessage(null);

    try {
      await restorePurchases();
      setActionMessage("Purchases restored successfully.");
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Unable to restore purchases.");
    } finally {
      setRestoring(false);
    }
  }

  function showPlaceholder(message: string) {
    Alert.alert("Coming soon", message);
  }

  async function handleMonthlyIncomeSave() {
    try {
      const trimmed = monthlyIncomeInput.trim();
      const parsed = trimmed === "" ? null : Number(trimmed);

      if (parsed !== null && (Number.isNaN(parsed) || parsed < 0)) {
        setActionError("Enter a valid monthly income or leave it blank.");
        return;
      }

      await updateSettings({ monthlyIncome: parsed });
      setActionMessage("Monthly income updated. Safe-to-spend will refresh on the dashboard.");
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Unable to update monthly income.");
    }
  }

  return (
    <Screen>
      <View style={{ gap: spacing.xl }}>
        <SectionHeader
          eyebrow="Settings"
          title="Account and app preferences"
          description="A minimal control center for reminders, subscription access, defaults, and support."
        />

        {actionMessage ? (
          <Card muted style={{ borderColor: colors.success }}>
            <Text color={colors.success}>{actionMessage}</Text>
          </Card>
        ) : null}

        {actionError ? (
          <Card muted style={{ borderColor: colors.danger }}>
            <Text color={colors.danger}>{actionError}</Text>
          </Card>
        ) : null}

        <Card>
          <View style={{ gap: spacing.md }}>
            <Text variant="title">Notifications</Text>
            <SettingsRow
              title="Push reminders"
              description="Schedule local reminders before recurring charges."
              rightSlot={
                <Switch
                  trackColor={{ false: colors.border, true: colors.primary }}
                  value={settings.pushRemindersEnabled}
                  onValueChange={(value) => void handlePushRemindersToggle(value)}
                />
              }
            />
            <SettingsRow
              title="Email reminders"
              description="Placeholder architecture for future email reminder delivery."
              rightSlot={
                <Switch
                  trackColor={{ false: colors.border, true: colors.primary }}
                  value={settings.emailRemindersEnabled}
                  onValueChange={(value) => void handleEmailRemindersToggle(value)}
                />
              }
            />
            <SettingsRow
              title="Weekly report alert"
              description="A premium weekly summary with due spend, savings, and subscription changes."
              rightSlot={
                <Switch
                  trackColor={{ false: colors.border, true: colors.primary }}
                  value={settings.weeklySummaryEnabled}
                  onValueChange={(value) => void updateSettings({ weeklySummaryEnabled: value })}
                />
              }
            />
            <SettingsRow
              title="Still using this? alerts"
              description="Periodic nudges to review higher-cost subscriptions."
              rightSlot={
                <Switch
                  trackColor={{ false: colors.border, true: colors.primary }}
                  value={settings.stillUsingAlertsEnabled}
                  onValueChange={(value) => void updateSettings({ stillUsingAlertsEnabled: value })}
                />
              }
            />
            <OptionChips
              label="Default reminder timing"
              onSelect={(value) => void handleDefaultReminderTiming(value)}
              options={reminderTimingOptions}
              selected={settings.defaultReminderTiming}
            />
          </View>
        </Card>

        <Card muted>
          <View style={{ gap: spacing.md }}>
            <Text variant="title">Account</Text>
            <SettingsRow
              title="Email"
              value={user?.email ?? "Unknown user"}
              description="Signed-in account"
            />
            <SettingsRow
              title="Manage subscription"
              value={subscriptionLabel}
              onPress={() =>
                showPlaceholder("Open native store subscription management here next.")
              }
            />
            <SettingsRow
              title="Restore purchases"
              value={restoring ? "Working..." : "Restore"}
              onPress={() => void handleRestorePurchases()}
            />
          </View>
        </Card>

        <Card>
          <View style={{ gap: spacing.md }}>
            <Text variant="title">Preferences</Text>
            <OptionChips
              label="Currency"
              onSelect={(value) => void handleCurrencyChange(value)}
              options={currencyOptions}
              selected={settings.currency as (typeof currencyOptions)[number]}
            />
            <Input
              hint="Optional. Used for the safe-to-spend card on your dashboard."
              keyboardType="decimal-pad"
              label="Monthly income"
              onChangeText={setMonthlyIncomeInput}
              placeholder="5000"
              value={monthlyIncomeInput}
            />
            <Button fullWidth={false} onPress={() => void handleMonthlyIncomeSave()} variant="secondary">
              Save income
            </Button>
            {settings.estimatedSubscriptions ? (
              <Text color={colors.textMuted}>
                Onboarding estimate: about {settings.estimatedSubscriptions} subscriptions and{" "}
                {settings.currency} {settings.estimatedMonthlySpend?.toFixed(0) ?? "0"}/mo before real tracking.
              </Text>
            ) : null}
            <OptionChips
              label="Theme"
              onSelect={(value) => void handleThemeChange(value)}
              options={themeOptions}
              selected={settings.themePreference}
            />
            <Text color={colors.textMuted}>
              Theme preference is saved now and can be fully wired into the theme provider next.
            </Text>
          </View>
        </Card>

        <Card muted>
          <View style={{ gap: spacing.md }}>
            <Text variant="title">Legal and support</Text>
            <SettingsRow
              title="Privacy policy"
              onPress={() => showPlaceholder("Privacy policy link placeholder.")}
            />
            <SettingsRow
              title="Terms"
              onPress={() => showPlaceholder("Terms link placeholder.")}
            />
            <SettingsRow
              title="Contact support"
              value="support@recurringpayments.app"
              onPress={() =>
                showPlaceholder("Wire email composer or support form here next.")
              }
            />
            <SettingsRow
              destructive
              title="Delete account"
              description="Placeholder for future account deletion flow and confirmation."
              onPress={() =>
                showPlaceholder("Add Supabase account deletion architecture here next.")
              }
            />
          </View>
        </Card>

        <Button onPress={() => void signOut()} variant="secondary">
          Log Out
        </Button>

        {loading ? (
          <Text color={colors.textMuted} style={{ textAlign: "center" }}>
            Loading saved preferences...
          </Text>
        ) : null}
      </View>
    </Screen>
  );
}

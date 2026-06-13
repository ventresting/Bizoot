import AsyncStorage from "@react-native-async-storage/async-storage";

import { supabase } from "@/lib/supabase";
import { AppSettings } from "@/types/settings";

const SETTINGS_STORAGE_KEY = "recurring-payments:settings";

export const defaultAppSettings: AppSettings = {
  pushRemindersEnabled: true,
  emailRemindersEnabled: false,
  weeklySummaryEnabled: true,
  stillUsingAlertsEnabled: true,
  defaultReminderTiming: "1 day before",
  country: "United States",
  currency: "USD",
  monthlyIncome: null,
  estimatedSubscriptions: null,
  estimatedMonthlySpend: null,
  financialGoal: null,
  onboardingCompleted: false,
  themePreference: "system",
};

async function getCurrentUserId() {
  if (!supabase) {
    return null;
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  return user?.id ?? null;
}

async function getLocalSettings() {
  const raw = await AsyncStorage.getItem(SETTINGS_STORAGE_KEY);

  if (!raw) {
    return defaultAppSettings;
  }

  return {
    ...defaultAppSettings,
    ...(JSON.parse(raw) as Partial<AppSettings>),
  };
}

async function setLocalSettings(settings: AppSettings) {
  await AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
}

function mergeRowsIntoSettings(
  userSettingsRow: Record<string, unknown> | null,
  notificationRow: Record<string, unknown> | null
) {
  return {
    ...defaultAppSettings,
    monthlyIncome: (userSettingsRow?.monthly_income as number | null | undefined) ?? defaultAppSettings.monthlyIncome,
    country: (userSettingsRow?.country as string | undefined) ?? defaultAppSettings.country,
    currency: (userSettingsRow?.currency as string | undefined) ?? defaultAppSettings.currency,
    estimatedSubscriptions:
      (userSettingsRow?.estimated_subscriptions as number | null | undefined) ??
      defaultAppSettings.estimatedSubscriptions,
    estimatedMonthlySpend:
      (userSettingsRow?.estimated_monthly_spend as number | null | undefined) ??
      defaultAppSettings.estimatedMonthlySpend,
    financialGoal:
      ((userSettingsRow?.financial_goal ??
        userSettingsRow?.onboarding_goal) as AppSettings["financialGoal"] | undefined) ??
      defaultAppSettings.financialGoal,
    onboardingCompleted:
      (userSettingsRow?.onboarding_completed as boolean | undefined) ??
      defaultAppSettings.onboardingCompleted,
    themePreference:
      (userSettingsRow?.theme_preference as AppSettings["themePreference"] | undefined) ??
      defaultAppSettings.themePreference,
    pushRemindersEnabled:
      (notificationRow?.push_reminders_enabled as boolean | undefined) ??
      defaultAppSettings.pushRemindersEnabled,
    emailRemindersEnabled:
      (notificationRow?.email_reminders_enabled as boolean | undefined) ??
      defaultAppSettings.emailRemindersEnabled,
    weeklySummaryEnabled:
      (notificationRow?.weekly_summary_enabled as boolean | undefined) ??
      defaultAppSettings.weeklySummaryEnabled,
    stillUsingAlertsEnabled:
      (notificationRow?.still_using_alerts_enabled as boolean | undefined) ??
      defaultAppSettings.stillUsingAlertsEnabled,
    defaultReminderTiming:
      (notificationRow?.default_reminder_timing as AppSettings["defaultReminderTiming"] | undefined) ??
      defaultAppSettings.defaultReminderTiming,
  } satisfies AppSettings;
}

export const settingsService = {
  async getSettings() {
    const userId = await getCurrentUserId();

    if (!supabase || !userId) {
      return getLocalSettings();
    }

    const [{ data: userSettingsRow }, { data: notificationRow }] = await Promise.all([
      supabase.from("user_settings").select("*").eq("user_id", userId).maybeSingle(),
      supabase
        .from("notification_preferences")
        .select("*")
        .eq("user_id", userId)
        .maybeSingle(),
    ]);

    const merged = mergeRowsIntoSettings(
      (userSettingsRow as Record<string, unknown> | null) ?? null,
      (notificationRow as Record<string, unknown> | null) ?? null
    );

    await setLocalSettings(merged);
    return merged;
  },

  async updateSettings(partialSettings: Partial<AppSettings>) {
    const current = await this.getSettings();
    const next = { ...current, ...partialSettings };
    await setLocalSettings(next);

    const userId = await getCurrentUserId();

    if (!supabase || !userId) {
      return next;
    }

    await Promise.all([
      supabase.from("user_settings").upsert(
        {
          user_id: userId,
          monthly_income: next.monthlyIncome,
          country: next.country,
          currency: next.currency,
          estimated_subscriptions: next.estimatedSubscriptions,
          estimated_monthly_spend: next.estimatedMonthlySpend,
          financial_goal: next.financialGoal,
          onboarding_completed: next.onboardingCompleted,
          theme_preference: next.themePreference,
        },
        { onConflict: "user_id" }
      ),
      supabase.from("notification_preferences").upsert(
        {
          user_id: userId,
          push_reminders_enabled: next.pushRemindersEnabled,
          email_reminders_enabled: next.emailRemindersEnabled,
          weekly_summary_enabled: next.weeklySummaryEnabled,
          still_using_alerts_enabled: next.stillUsingAlertsEnabled,
          default_reminder_timing: next.defaultReminderTiming,
        },
        { onConflict: "user_id" }
      ),
    ]);

    return next;
  },
};

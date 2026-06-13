import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
import * as Notifications from "expo-notifications";

import { ReminderTiming } from "@/types/forms";
import { RecurringPayment } from "@/types/payments";
import { AppSettings } from "@/types/settings";
import { SubscriptionIntelligence, WeeklyReport } from "@/types/insights";
import { getYearlyCost } from "@/utils/payments";

const NOTIFICATION_STORAGE_KEY = "recurring-payments:notification-map";
const PREMIUM_NOTIFICATION_STORAGE_KEY = "recurring-payments:premium-notification-map";
const CHANNEL_ID = "payment-reminders";
const REMINDER_HOUR = 9;

type NotificationMap = Record<string, string[]>;

const reminderOffsetDays: Record<ReminderTiming, number> = {
  "Same day": 0,
  "1 day before": 1,
  "3 days before": 3,
  "7 days before": 7,
};

function normalizeReminderTiming(value: string): ReminderTiming {
  if (value === "On due date") {
    return "Same day";
  }

  if ((Object.keys(reminderOffsetDays) as ReminderTiming[]).includes(value as ReminderTiming)) {
    return value as ReminderTiming;
  }

  return "1 day before";
}

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

async function getStoredMap() {
  const raw = await AsyncStorage.getItem(NOTIFICATION_STORAGE_KEY);
  return raw ? (JSON.parse(raw) as NotificationMap) : {};
}

async function setStoredMap(map: NotificationMap) {
  await AsyncStorage.setItem(NOTIFICATION_STORAGE_KEY, JSON.stringify(map));
}

async function getStoredPremiumMap() {
  const raw = await AsyncStorage.getItem(PREMIUM_NOTIFICATION_STORAGE_KEY);
  return raw ? (JSON.parse(raw) as NotificationMap) : {};
}

async function setStoredPremiumMap(map: NotificationMap) {
  await AsyncStorage.setItem(PREMIUM_NOTIFICATION_STORAGE_KEY, JSON.stringify(map));
}

function buildTriggerDate(nextDueDate: string, reminderTiming: string) {
  const offset = reminderOffsetDays[normalizeReminderTiming(reminderTiming)];
  const dueDate = new Date(`${nextDueDate}T${String(REMINDER_HOUR).padStart(2, "0")}:00:00`);
  dueDate.setDate(dueDate.getDate() - offset);
  return dueDate;
}

function buildNotificationRequests(payment: RecurringPayment) {
  const requests: Array<{
    body: string;
    date: Date;
    title: string;
  }> = [];

  if (payment.reminder_enabled && payment.status === "active") {
    requests.push({
      title: `${payment.name} is coming up`,
      body: `${payment.currency} ${payment.amount.toFixed(2)} is due ${payment.next_due_date}. That's about ${getYearlyCost(payment).toFixed(0)} per year if you keep it.`,
      date: buildTriggerDate(payment.next_due_date, payment.reminder_timing),
    });
  }

  if (
    payment.is_trial &&
    payment.trial_end_date &&
    payment.trial_reminder_enabled &&
    payment.status !== "cancelled"
  ) {
    requests.push({
      title: `${payment.name} trial is ending`,
      body: `Your trial ends ${payment.trial_end_date}. Review it before the next charge lands.`,
      date: buildTriggerDate(payment.trial_end_date, payment.reminder_timing),
    });
  }

  return requests.filter((request) => request.date.getTime() > Date.now());
}

export const notificationService = {
  async initialize() {
    if (Platform.OS === "web") {
      return;
    }

    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
        name: "Payment reminders",
        importance: Notifications.AndroidImportance.HIGH,
      });
    }
  },

  async getPermissions() {
    if (Platform.OS === "web") {
      return { granted: false } as Awaited<ReturnType<typeof Notifications.getPermissionsAsync>>;
    }

    return Notifications.getPermissionsAsync();
  },

  async requestPermissions() {
    if (Platform.OS === "web") {
      return { granted: false } as Awaited<ReturnType<typeof Notifications.getPermissionsAsync>>;
    }

    await this.initialize();
    const current = await Notifications.getPermissionsAsync();

    if (current.granted || current.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL) {
      return current;
    }

    return Notifications.requestPermissionsAsync();
  },

  async ensurePermissions(promptIfNeeded = false) {
    const permissions = promptIfNeeded
      ? await this.requestPermissions()
      : await this.getPermissions();

    return (
      permissions.granted ||
      permissions.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL
    );
  },

  async cancelPaymentReminder(paymentId: string) {
    if (Platform.OS === "web") {
      return;
    }

    const map = await getStoredMap();
    const identifiers = map[paymentId] ?? [];

    await Promise.all(
      identifiers.map((identifier) =>
        Notifications.cancelScheduledNotificationAsync(identifier)
      )
    );

    delete map[paymentId];
    await setStoredMap(map);
  },

  async cancelAllPaymentReminders() {
    if (Platform.OS === "web") {
      return;
    }

    const map = await getStoredMap();
    const identifiers = Object.values(map).flat();

    await Promise.all(
      identifiers.map((identifier) =>
        Notifications.cancelScheduledNotificationAsync(identifier)
      )
    );

    await setStoredMap({});
  },

  async cancelPremiumNotifications() {
    if (Platform.OS === "web") {
      return;
    }

    const map = await getStoredPremiumMap();
    const identifiers = Object.values(map).flat();

    await Promise.all(
      identifiers.map((identifier) =>
        Notifications.cancelScheduledNotificationAsync(identifier)
      )
    );

    await setStoredPremiumMap({});
  },

  async schedulePaymentReminder(payment: RecurringPayment, promptForPermissions = false) {
    if (Platform.OS === "web") {
      return [];
    }

    await this.cancelPaymentReminder(payment.id);

    const hasPermission = await this.ensurePermissions(promptForPermissions);

    if (!hasPermission) {
      return [];
    }

    const requests = buildNotificationRequests(payment);

    if (requests.length === 0) {
      return [];
    }

    const identifiers: string[] = [];

    for (const request of requests) {
      const identifier = await Notifications.scheduleNotificationAsync({
        content: {
          title: request.title,
          body: request.body,
        },
        trigger:
          Platform.OS === "android"
            ? {
                type: Notifications.SchedulableTriggerInputTypes.DATE,
                date: request.date,
                channelId: CHANNEL_ID,
              }
            : {
                type: Notifications.SchedulableTriggerInputTypes.DATE,
                date: request.date,
              },
      });

      identifiers.push(identifier);
    }

    const map = await getStoredMap();
    map[payment.id] = identifiers;
    await setStoredMap(map);

    return identifiers;
  },

  async syncPaymentReminders(payments: RecurringPayment[]) {
    if (Platform.OS === "web") {
      return;
    }

    const hasPermission = await this.ensurePermissions(false);

    if (!hasPermission) {
      return;
    }

    const activeReminderIds = new Set(
      payments
        .filter(
          (payment) =>
            (payment.reminder_enabled && payment.status === "active") ||
            (payment.is_trial &&
              payment.trial_end_date &&
              payment.trial_reminder_enabled &&
              payment.status !== "cancelled")
        )
        .map((payment) => payment.id)
    );

    const storedMap = await getStoredMap();
    const idsToCancel = Object.keys(storedMap).filter((paymentId) => !activeReminderIds.has(paymentId));

    await Promise.all(idsToCancel.map((paymentId) => this.cancelPaymentReminder(paymentId)));

    for (const payment of payments) {
      if (
        (payment.reminder_enabled && payment.status === "active") ||
        (payment.is_trial &&
          payment.trial_end_date &&
          payment.trial_reminder_enabled &&
          payment.status !== "cancelled")
      ) {
        await this.schedulePaymentReminder(payment, false);
      } else {
        await this.cancelPaymentReminder(payment.id);
      }
    }
  },

  async syncPremiumNotifications(
    payments: RecurringPayment[],
    settings: AppSettings,
    report: WeeklyReport,
    intelligence: SubscriptionIntelligence,
    hasPremiumAccess: boolean
  ) {
    if (Platform.OS === "web") {
      return;
    }

    if (!hasPremiumAccess || !settings.pushRemindersEnabled) {
      await this.cancelPremiumNotifications();
      return;
    }

    const hasPermission = await this.ensurePermissions(false);

    if (!hasPermission) {
      return;
    }

    await this.cancelPremiumNotifications();

    const nextMap: NotificationMap = {};

    if (settings.weeklySummaryEnabled) {
      const identifier = await Notifications.scheduleNotificationAsync({
        content: {
          title: "Your weekly subscription report",
          body: `${report.dueThisWeek.toFixed(0)} due this week, ${report.potentialSavingsYearly.toFixed(0)} per year in potential savings, and ${report.subscriptionChanges} recent changes to review.`,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
          weekday: 2,
          hour: 18,
          minute: 0,
        },
      });

      nextMap.weeklySummary = [identifier];
    }

    if (settings.stillUsingAlertsEnabled) {
      const candidate = payments
        .filter((payment) => payment.status === "active" && payment.category === "Subscription")
        .sort((first, second) => getYearlyCost(second) - getYearlyCost(first))[0];

      if (candidate) {
        const stillUsingDate = new Date();
        stillUsingDate.setDate(stillUsingDate.getDate() + 10);
        stillUsingDate.setHours(18, 0, 0, 0);

        const identifier = await Notifications.scheduleNotificationAsync({
          content: {
            title: `Still using ${candidate.name}?`,
            body: `It costs about ${candidate.currency} ${getYearlyCost(candidate).toFixed(0)} per year. A quick review could improve your health score.`,
          },
          trigger:
            Platform.OS === "android"
              ? {
                  type: Notifications.SchedulableTriggerInputTypes.DATE,
                  date: stillUsingDate,
                  channelId: CHANNEL_ID,
                }
              : {
                  type: Notifications.SchedulableTriggerInputTypes.DATE,
                  date: stillUsingDate,
                },
        });

        nextMap.stillUsing = [identifier];
      }
    }

    if (intelligence.insights[0]) {
      const candidateDate = new Date();
      candidateDate.setDate(candidateDate.getDate() + 3);
      candidateDate.setHours(19, 0, 0, 0);

      const identifier = await Notifications.scheduleNotificationAsync({
        content: {
          title: intelligence.insights[0].title,
          body: intelligence.insights[0].description,
        },
        trigger:
          Platform.OS === "android"
            ? {
                type: Notifications.SchedulableTriggerInputTypes.DATE,
                date: candidateDate,
                channelId: CHANNEL_ID,
              }
            : {
                type: Notifications.SchedulableTriggerInputTypes.DATE,
                date: candidateDate,
              },
      });

      nextMap.insightNudge = [identifier];
    }

    await setStoredPremiumMap(nextMap);
  },
};

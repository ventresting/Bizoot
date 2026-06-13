import { createClient } from "npm:@supabase/supabase-js@2";

type Device = {
  id: string;
  user_id: string;
  fcm_token: string;
  platform: string;
  notifications_enabled: boolean;
};

type Payment = {
  id: string;
  user_id: string;
  name: string;
  amount: number;
  currency: string;
  category: string;
  frequency: string;
  next_due_date: string;
  reminder_enabled: boolean;
  reminder_timing: string;
  status: string;
  is_trial: boolean;
  trial_end_date: string | null;
  trial_reminder_enabled: boolean;
  converts_to_paid_amount: number | null;
  cancellation_status: string;
};

type UserSettings = {
  monthly_income: number | null;
  currency: string | null;
};

type NotificationPreferences = {
  push_reminders_enabled: boolean;
  weekly_summary_enabled: boolean;
  still_using_alerts_enabled: boolean;
  email_reminders_enabled: boolean;
  default_reminder_timing: string | null;
  trial_alerts_enabled: boolean;
  savings_insights_enabled: boolean;
  cancellation_nudges_enabled: boolean;
  premium_access: boolean;
};

type NotificationLog = {
  notification_type: string;
  data: Record<string, unknown> | null;
  sent_at: string;
};

type NotificationOpportunity = {
  type:
    | "upcoming_payment"
    | "trial_ending"
    | "weekly_summary"
    | "still_using"
    | "duplicate_category"
    | "cancellation_nudge";
  title: string;
  body: string;
  data: Record<string, unknown>;
  premiumOnly: boolean;
  cooldownHours: number;
};

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const cooldownHoursByType: Record<NotificationOpportunity["type"], number> = {
  upcoming_payment: 24,
  trial_ending: 24,
  weekly_summary: 24 * 6,
  still_using: 24 * 30,
  duplicate_category: 24 * 7,
  cancellation_nudge: 24 * 7,
};

const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
const supabaseServiceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const firebaseProjectId = Deno.env.get("FIREBASE_PROJECT_ID") ?? "";
const firebaseClientEmail = Deno.env.get("FIREBASE_CLIENT_EMAIL") ?? "";
const firebasePrivateKey = (Deno.env.get("FIREBASE_PRIVATE_KEY") ?? "").replace(/\\n/g, "\n");

if (!supabaseUrl || !supabaseServiceRoleKey) {
  throw new Error("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set.");
}

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const payload = await request.json().catch(() => ({}));

    if (payload.send_test_notification) {
      const result = await sendTestNotification({
        userId: payload.user_id,
        notificationType: payload.notification_type ?? "upcoming_payment",
      });
      return jsonResponse({ success: true, result });
    }

    const result = await runScheduledNotificationSweep();
    return jsonResponse({ success: true, ...result });
  } catch (error) {
    return jsonResponse(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      500,
    );
  }
});

async function runScheduledNotificationSweep() {
  const { data: devices, error: devicesError } = await supabase
    .from("user_devices")
    .select("id, user_id, fcm_token, platform, notifications_enabled")
    .eq("notifications_enabled", true);

  if (devicesError) {
    throw devicesError;
  }

  const grouped = groupDevicesByUser(devices ?? []);
  let notificationsConsidered = 0;
  let notificationsSent = 0;

  for (const [userId, userDevices] of grouped.entries()) {
    const [payments, settings, preferences, logs] = await Promise.all([
      loadPayments(userId),
      loadUserSettings(userId),
      loadNotificationPreferences(userId),
      loadRecentLogs(userId),
    ]);

    const opportunities = buildNotificationOpportunities({
      payments,
      settings,
      preferences,
    });

    for (const opportunity of opportunities) {
      notificationsConsidered += 1;

      if (opportunity.premiumOnly && !preferences.premium_access) {
        continue;
      }

      if (wasRecentlySent(logs, opportunity)) {
        continue;
      }

      const sendResults = await Promise.all(
        userDevices.map((device) => sendPushToDevice(userId, device, opportunity)),
      );

      notificationsSent += sendResults.filter((item) => item).length;
    }
  }

  return {
    usersProcessed: grouped.size,
    notificationsConsidered,
    notificationsSent,
  };
}

async function sendTestNotification({
  userId,
  notificationType,
}: {
  userId?: string;
  notificationType: string;
}) {
  if (!userId) {
    throw new Error("user_id is required for send_test_notification mode.");
  }

  const { data: devices, error } = await supabase
    .from("user_devices")
    .select("id, user_id, fcm_token, platform, notifications_enabled")
    .eq("user_id", userId)
    .eq("notifications_enabled", true);

  if (error) {
    throw error;
  }

  const opportunity = buildTestOpportunity(notificationType);
  const results = await Promise.all((devices ?? []).map((device) => sendPushToDevice(userId, device, opportunity)));
  return { devicesTargeted: devices?.length ?? 0, notificationsSent: results.filter(Boolean).length };
}

async function loadPayments(userId: string): Promise<Payment[]> {
  const { data, error } = await supabase
    .from("recurring_payments")
    .select("id, user_id, name, amount, currency, category, frequency, next_due_date, reminder_enabled, reminder_timing, status, is_trial, trial_end_date, trial_reminder_enabled, converts_to_paid_amount, cancellation_status")
    .eq("user_id", userId)
    .neq("status", "inactive");

  if (error) {
    throw error;
  }

  return (data ?? []) as Payment[];
}

async function loadUserSettings(userId: string): Promise<UserSettings> {
  const { data } = await supabase
    .from("user_settings")
    .select("monthly_income, currency")
    .eq("user_id", userId)
    .maybeSingle();

  return {
    monthly_income: (data?.monthly_income as number | null) ?? 0,
    currency: (data?.currency as string | null) ?? "USD",
  };
}

async function loadNotificationPreferences(userId: string): Promise<NotificationPreferences> {
  const { data } = await supabase
    .from("notification_preferences")
    .select("push_reminders_enabled, weekly_summary_enabled, still_using_alerts_enabled, email_reminders_enabled, default_reminder_timing, trial_alerts_enabled, savings_insights_enabled, cancellation_nudges_enabled, premium_access")
    .eq("user_id", userId)
    .maybeSingle();

  return {
    push_reminders_enabled: (data?.push_reminders_enabled as boolean | null) ?? true,
    weekly_summary_enabled: (data?.weekly_summary_enabled as boolean | null) ?? true,
    still_using_alerts_enabled: (data?.still_using_alerts_enabled as boolean | null) ?? true,
    email_reminders_enabled: (data?.email_reminders_enabled as boolean | null) ?? false,
    default_reminder_timing: (data?.default_reminder_timing as string | null) ?? "oneDayBefore",
    trial_alerts_enabled: (data?.trial_alerts_enabled as boolean | null) ?? true,
    savings_insights_enabled: (data?.savings_insights_enabled as boolean | null) ?? true,
    cancellation_nudges_enabled: (data?.cancellation_nudges_enabled as boolean | null) ?? true,
    premium_access: (data?.premium_access as boolean | null) ?? false,
  };
}

async function loadRecentLogs(userId: string): Promise<NotificationLog[]> {
  const since = new Date(Date.now() - 31 * 24 * 60 * 60 * 1000).toISOString();
  const { data, error } = await supabase
    .from("notification_logs")
    .select("notification_type, data, sent_at")
    .eq("user_id", userId)
    .gte("sent_at", since);

  if (error) {
    throw error;
  }

  return (data ?? []) as NotificationLog[];
}

function buildNotificationOpportunities({
  payments,
  settings,
  preferences,
}: {
  payments: Payment[];
  settings: UserSettings;
  preferences: NotificationPreferences;
}): NotificationOpportunity[] {
  const now = new Date();
  const activePayments = payments.filter((item) => item.status !== "cancelled");
  const reminderDays = reminderDaysFromPreference(preferences.default_reminder_timing ?? "oneDayBefore");
  const opportunities: NotificationOpportunity[] = [];

  if (preferences.push_reminders_enabled) {
    for (const payment of activePayments) {
      if (!payment.reminder_enabled) continue;
      const dueDate = new Date(payment.next_due_date);
      const dueInDays = daysUntil(dueDate, now);
      if (dueInDays >= 0 && dueInDays <= reminderDays) {
        opportunities.push({
          type: "upcoming_payment",
          title: "Upcoming payment",
          body: `You’ll be charged ${formatCurrency(payment.amount, payment.currency)} for ${payment.name} ${dueInDays <= 1 ? "tomorrow" : `in ${dueInDays} days`}.`,
          data: {
            notification_key: `upcoming:${payment.id}:${dueDate.toISOString().slice(0, 10)}`,
            payment_id: payment.id,
            notification_type: "upcoming_payment",
          },
          premiumOnly: false,
          cooldownHours: cooldownHoursByType.upcoming_payment,
        });
      }
    }
  }

  if (preferences.trial_alerts_enabled) {
    for (const payment of activePayments) {
      if (!payment.is_trial || !payment.trial_reminder_enabled || !payment.trial_end_date) continue;
      const trialEnd = new Date(payment.trial_end_date);
      const daysLeft = daysUntil(trialEnd, now);
      if (daysLeft >= 1 && daysLeft <= 3) {
        opportunities.push({
          type: "trial_ending",
          title: "Trial ending soon",
          body: `Your ${payment.name} trial ends soon. Cancel before it becomes ${formatCurrency(payment.converts_to_paid_amount ?? payment.amount, payment.currency)}/month.`,
          data: {
            notification_key: `trial:${payment.id}:${trialEnd.toISOString().slice(0, 10)}`,
            payment_id: payment.id,
            notification_type: "trial_ending",
          },
          premiumOnly: true,
          cooldownHours: cooldownHoursByType.trial_ending,
        });
      }
    }
  }

  if (preferences.weekly_summary_enabled && now.getDay() === 0) {
    const weeklyDue = activePayments
      .filter((item) => daysUntil(new Date(item.next_due_date), now) >= 0 && daysUntil(new Date(item.next_due_date), now) <= 7)
      .reduce((sum, item) => sum + item.amount, 0);
    const potentialSavings = activePayments
      .filter((item) => item.status === "cancelled" || item.cancellation_status === "cancelled")
      .reduce((sum, item) => sum + yearlyEquivalent(item), 0);
    const healthScore = buildHealthScore(settings.monthly_income ?? 0, activePayments);

    opportunities.push({
      type: "weekly_summary",
      title: "Weekly Bizoot summary",
      body: `This week: ${formatCurrency(weeklyDue, settings.currency ?? "USD")} due, ${formatCurrency(potentialSavings, settings.currency ?? "USD")}/year possible savings, Health Score ${healthScore}.`,
      data: {
        notification_key: `weekly:${weekKey(now)}`,
        notification_type: "weekly_summary",
      },
      premiumOnly: true,
      cooldownHours: cooldownHoursByType.weekly_summary,
    });
  }

  if (preferences.still_using_alerts_enabled) {
    for (const payment of activePayments.filter((item) => yearlyEquivalent(item) >= 120)) {
      opportunities.push({
        type: "still_using",
        title: `Still using ${payment.name}?`,
        body: `Still using ${payment.name}? It costs you ${formatCurrency(yearlyEquivalent(payment), payment.currency)}/year.`,
        data: {
          notification_key: `still-using:${payment.id}:${monthKey(now)}`,
          payment_id: payment.id,
          notification_type: "still_using",
        },
        premiumOnly: true,
        cooldownHours: cooldownHoursByType.still_using,
      });
    }
  }

  if (preferences.savings_insights_enabled) {
    const categoryCounts = activePayments.reduce<Record<string, number>>((accumulator, payment) => {
      accumulator[payment.category] = (accumulator[payment.category] ?? 0) + 1;
      return accumulator;
    }, {});

    for (const [category, count] of Object.entries(categoryCounts)) {
      if (count < 2) continue;
      opportunities.push({
        type: "duplicate_category",
        title: "Duplicate subscriptions spotted",
        body: `You have ${count} ${category} subscriptions. Cancelling one could save money.`,
        data: {
          notification_key: `duplicate:${category}:${weekKey(now)}`,
          category,
          notification_type: "duplicate_category",
        },
        premiumOnly: true,
        cooldownHours: cooldownHoursByType.duplicate_category,
      });
    }
  }

  if (preferences.cancellation_nudges_enabled) {
    for (const payment of activePayments.filter((item) => item.cancellation_status === "considering")) {
      opportunities.push({
        type: "cancellation_nudge",
        title: "Still thinking about cancelling?",
        body: `You marked ${payment.name} for possible cancellation. Want to remove it before the next charge?`,
        data: {
          notification_key: `cancellation:${payment.id}:${weekKey(now)}`,
          payment_id: payment.id,
          notification_type: "cancellation_nudge",
        },
        premiumOnly: true,
        cooldownHours: cooldownHoursByType.cancellation_nudge,
      });
    }
  }

  return opportunities;
}

function buildTestOpportunity(notificationType: string): NotificationOpportunity {
  const now = new Date();
  return {
    type: mapNotificationType(notificationType),
    title: "Bizoot test push",
    body: "Your Firebase push notifications are connected and ready.",
    data: {
      notification_key: `test:${notificationType}:${now.toISOString()}`,
      notification_type: mapNotificationType(notificationType),
      source: "manual_test",
    },
    premiumOnly: false,
    cooldownHours: 0,
  };
}

async function sendPushToDevice(userId: string, device: Device, opportunity: NotificationOpportunity) {
  const accessToken = await getFirebaseAccessToken();
  const response = await fetch(`https://fcm.googleapis.com/v1/projects/${firebaseProjectId}/messages:send`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      message: {
        token: device.fcm_token,
        notification: {
          title: opportunity.title,
          body: opportunity.body,
        },
        data: stringifyData(opportunity.data),
        android: {
          priority: "high",
          notification: {
            channel_id: "bizoot_smart_notifications",
          },
        },
        apns: {
          payload: {
            aps: {
              sound: "default",
            },
          },
        },
      },
    }),
  });

  const responseBody = await response.text();
  const success = response.ok;

  await supabase.from("notification_logs").insert({
    user_id: userId,
    device_id: device.id,
    notification_type: opportunity.type,
    title: opportunity.title,
    body: opportunity.body,
    data: opportunity.data,
    delivery_status: success ? "sent" : "failed",
    error_message: success ? null : responseBody,
  });

  return success;
}

function wasRecentlySent(logs: NotificationLog[], opportunity: NotificationOpportunity) {
  const cutoff = Date.now() - opportunity.cooldownHours * 60 * 60 * 1000;
  const notificationKey = opportunity.data.notification_key;

  return logs.some((log) => {
    if (log.notification_type !== opportunity.type) {
      return false;
    }

    const sentAt = Date.parse(log.sent_at);
    if (Number.isNaN(sentAt) || sentAt < cutoff) {
      return false;
    }

    return (log.data?.notification_key as string | undefined) === notificationKey;
  });
}

function groupDevicesByUser(devices: Device[]) {
  const grouped = new Map<string, Device[]>();
  for (const device of devices) {
    const existing = grouped.get(device.user_id) ?? [];
    existing.push(device);
    grouped.set(device.user_id, existing);
  }
  return grouped;
}

function reminderDaysFromPreference(value: string) {
  switch (value) {
    case "sameDay":
    case "same day":
      return 0;
    case "threeDaysBefore":
    case "3 days before":
      return 3;
    case "sevenDaysBefore":
    case "7 days before":
      return 7;
    case "oneDayBefore":
    case "1 day before":
    default:
      return 1;
  }
}

function monthlyEquivalent(payment: Payment) {
  switch (payment.frequency) {
    case "weekly":
      return payment.amount * 4.33;
    case "quarterly":
      return payment.amount / 3;
    case "yearly":
      return payment.amount / 12;
    case "monthly":
    default:
      return payment.amount;
  }
}

function yearlyEquivalent(payment: Payment) {
  return monthlyEquivalent(payment) * 12;
}

function buildHealthScore(monthlyIncome: number, payments: Payment[]) {
  const monthlySpend = payments.reduce((sum, item) => sum + monthlyEquivalent(item), 0);
  const commitment = monthlyIncome <= 0 ? 0 : (monthlySpend / monthlyIncome) * 100;
  const duplicatePenalty = new Set(payments.map((item) => item.category)).size < payments.length ? 8 : 0;
  const trialPenalty = payments.filter((item) => item.is_trial && item.trial_end_date && daysUntil(new Date(item.trial_end_date), new Date()) <= 7).length * 6;
  const upcomingChargePenalty = payments.filter((item) => monthlyEquivalent(item) >= 100 && daysUntil(new Date(item.next_due_date), new Date()) <= 7).length * 5;

  let score = 100;
  if (commitment > 50) score -= 30;
  else if (commitment > 30) score -= 18;
  else if (commitment > 20) score -= 10;
  score -= duplicatePenalty;
  score -= trialPenalty;
  score -= upcomingChargePenalty;
  return Math.max(0, Math.min(100, score));
}

function daysUntil(target: Date, from: Date) {
  return Math.ceil((target.getTime() - from.getTime()) / (24 * 60 * 60 * 1000));
}

function weekKey(date: Date) {
  const firstDayOfYear = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const dayOfYear = Math.floor((date.getTime() - firstDayOfYear.getTime()) / (24 * 60 * 60 * 1000));
  const week = Math.floor(dayOfYear / 7) + 1;
  return `${date.getUTCFullYear()}-W${week}`;
}

function monthKey(date: Date) {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

function formatCurrency(amount: number, currency: string) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

function mapNotificationType(value: string): NotificationOpportunity["type"] {
  switch (value) {
    case "trial_ending":
    case "weekly_summary":
    case "still_using":
    case "duplicate_category":
    case "cancellation_nudge":
      return value;
    case "upcoming_payment":
    default:
      return "upcoming_payment";
  }
}

function stringifyData(data: Record<string, unknown>) {
  return Object.fromEntries(
    Object.entries(data).map(([key, value]) => [key, typeof value === "string" ? value : JSON.stringify(value)]),
  );
}

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });
}

async function getFirebaseAccessToken() {
  if (!firebaseProjectId || !firebaseClientEmail || !firebasePrivateKey) {
    throw new Error("Firebase service account secrets are missing.");
  }

  const now = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const payload = base64UrlEncode(JSON.stringify({
    iss: firebaseClientEmail,
    scope: "https://www.googleapis.com/auth/firebase.messaging",
    aud: "https://oauth2.googleapis.com/token",
    exp: now + 3600,
    iat: now,
  }));
  const unsignedJwt = `${header}.${payload}`;
  const signature = await signJwt(unsignedJwt, firebasePrivateKey);
  const assertion = `${unsignedJwt}.${signature}`;

  const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
  });

  if (!tokenResponse.ok) {
    throw new Error(`Unable to fetch Firebase access token: ${await tokenResponse.text()}`);
  }

  const tokenJson = await tokenResponse.json();
  return tokenJson.access_token as string;
}

async function signJwt(unsignedJwt: string, privateKeyPem: string) {
  const keyData = pemToArrayBuffer(privateKeyPem);
  const cryptoKey = await crypto.subtle.importKey(
    "pkcs8",
    keyData,
    {
      name: "RSASSA-PKCS1-v1_5",
      hash: "SHA-256",
    },
    false,
    ["sign"],
  );

  const signature = await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    cryptoKey,
    new TextEncoder().encode(unsignedJwt),
  );

  return base64UrlEncode(new Uint8Array(signature));
}

function pemToArrayBuffer(pem: string) {
  const cleaned = pem
    .replace("-----BEGIN PRIVATE KEY-----", "")
    .replace("-----END PRIVATE KEY-----", "")
    .replace(/\s+/g, "");

  const binary = atob(cleaned);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes.buffer;
}

function base64UrlEncode(value: string | Uint8Array) {
  const bytes = typeof value === "string" ? new TextEncoder().encode(value) : value;
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

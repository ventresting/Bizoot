import { ReminderTiming } from "@/types/forms";

export type ThemePreference = "system" | "light" | "dark";
export type FinancialGoal =
  | "Save money"
  | "Avoid surprise charges"
  | "Track bills"
  | "Control monthly spending";

export interface AppSettings {
  pushRemindersEnabled: boolean;
  emailRemindersEnabled: boolean;
  weeklySummaryEnabled: boolean;
  stillUsingAlertsEnabled: boolean;
  defaultReminderTiming: ReminderTiming;
  country: string;
  currency: string;
  monthlyIncome: number | null;
  estimatedSubscriptions: number | null;
  estimatedMonthlySpend: number | null;
  financialGoal: FinancialGoal | null;
  onboardingCompleted: boolean;
  themePreference: ThemePreference;
}

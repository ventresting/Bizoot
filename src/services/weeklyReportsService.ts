import { isPreviewMode, supabase } from "@/lib/supabase";
import { WeeklyReport } from "@/types/insights";

export const weeklyReportsService = {
  async syncLatestReport(userId: string, report: WeeklyReport) {
    if (!supabase || isPreviewMode) {
      return;
    }

    await supabase.from("weekly_reports").upsert({
      user_id: userId,
      week_start: report.weekStart,
      due_this_week: report.dueThisWeek,
      upcoming_next_week: report.upcomingNextWeek,
      potential_savings_yearly: report.potentialSavingsYearly,
      new_subscriptions_added: report.newSubscriptionsAdded,
      cancelled_subscriptions: report.cancelledSubscriptions,
      health_score: report.healthScore,
      health_score_change: report.healthScoreChange,
      biggest_upcoming_payment_name: report.biggestUpcomingPayment?.name ?? null,
      biggest_upcoming_payment_amount: report.biggestUpcomingPayment?.amount ?? null,
    });
  },
};

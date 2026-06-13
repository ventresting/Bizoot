import { isPreviewMode, supabase } from "@/lib/supabase";
import { SubscriptionIntelligence } from "@/types/insights";

export const insightEventsService = {
  async syncLatestInsights(userId: string, intelligence: SubscriptionIntelligence) {
    if (!supabase || isPreviewMode) {
      return;
    }

    const payload = intelligence.insights.slice(0, 5).map((insight) => ({
      user_id: userId,
      event_key: insight.id,
      title: insight.title,
      description: insight.description,
    }));

    await supabase.from("insight_events").delete().eq("user_id", userId);

    if (payload.length > 0) {
      await supabase.from("insight_events").insert(payload);
    }
  },
};

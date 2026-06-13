import { isPreviewMode, supabase } from "@/lib/supabase";

export interface PriceHistoryEntry {
  id: string;
  recurring_payment_id: string;
  previous_amount: number;
  new_amount: number;
  changed_at: string;
}

export const priceHistoryService = {
  async listForPayment(paymentId: string, userId: string) {
    if (!supabase || isPreviewMode) {
      return [] as PriceHistoryEntry[];
    }

    const { data, error } = await supabase
      .from("price_history")
      .select("id, recurring_payment_id, previous_amount, new_amount, changed_at")
      .eq("user_id", userId)
      .eq("recurring_payment_id", paymentId)
      .order("changed_at", { ascending: false });

    if (error) {
      throw error;
    }

    return (data ?? []) as PriceHistoryEntry[];
  },
};

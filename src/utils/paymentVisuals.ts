import { Ionicons } from "@expo/vector-icons";

import { PaymentCategory, RecurringPayment } from "@/types/payments";

export type IconName = keyof typeof Ionicons.glyphMap;

const categoryIcons: Record<PaymentCategory, IconName> = {
  Subscription: "repeat",
  Rent: "home",
  Utility: "flash",
  Bill: "receipt",
  Insurance: "shield-checkmark",
  Membership: "barbell",
  Other: "wallet",
};

export function getPaymentIcon(payment: Pick<RecurringPayment, "icon_key" | "category">) {
  return (payment.icon_key as IconName | null) ?? categoryIcons[payment.category];
}

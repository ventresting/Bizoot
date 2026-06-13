export type SubscriptionState =
  | "loading"
  | "active"
  | "trialing"
  | "expired"
  | "not_subscribed";

export interface SubscriptionOffering {
  identifier: string;
  title: string;
  description: string;
  priceString: string;
}

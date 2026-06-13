import { Platform } from "react-native";

export const subscriptionConfig = {
  entitlementId: process.env.EXPO_PUBLIC_RC_ENTITLEMENT_ID ?? "premium",
  offeringId: process.env.EXPO_PUBLIC_RC_OFFERING_ID ?? "default",
  packageId: process.env.EXPO_PUBLIC_RC_PACKAGE_ID ?? "$rc_monthly",
  trialDays: 7,
  apiKey:
    Platform.OS === "ios"
      ? process.env.EXPO_PUBLIC_REVENUECAT_APPLE_API_KEY ?? ""
      : Platform.OS === "android"
        ? process.env.EXPO_PUBLIC_REVENUECAT_GOOGLE_API_KEY ?? ""
        : "",
} as const;

export function getRevenueCatApiKey() {
  return subscriptionConfig.apiKey;
}

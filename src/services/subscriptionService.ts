import { Platform } from "react-native";

import { subscriptionConfig, getRevenueCatApiKey } from "@/config/subscription";
import { isPreviewMode } from "@/lib/supabase";
import { SubscriptionOffering, SubscriptionState } from "@/types/subscription";

type RevenueCatModule = typeof import("react-native-purchases");

let configured = false;

function getPreviewOffering(): SubscriptionOffering {
  return {
    identifier: subscriptionConfig.packageId,
    title: "Monthly Premium",
    description: "7-day free trial, then monthly subscription.",
    priceString: "$4.99/month",
  };
}

async function getPurchasesModule(): Promise<RevenueCatModule | null> {
  if (Platform.OS === "web" || !getRevenueCatApiKey()) {
    return null;
  }

  const module = await import("react-native-purchases");
  return module;
}

function mapState(customerInfo: any): SubscriptionState {
  const entitlement =
    customerInfo.entitlements.active[subscriptionConfig.entitlementId] ??
    customerInfo.entitlements.all[subscriptionConfig.entitlementId];

  if (!entitlement) {
    return "not_subscribed";
  }

  if (entitlement.isActive) {
    const periodType = entitlement.periodType?.toUpperCase?.() ?? "";
    return periodType === "TRIAL" ? "trialing" : "active";
  }

  return "expired";
}

function mapOffering(offering: any): SubscriptionOffering | null {
  if (!offering) {
    return null;
  }

  const monthlyPackage =
    offering.availablePackages.find((item: any) => item.identifier === subscriptionConfig.packageId) ??
    offering.monthly ??
    offering.availablePackages[0];

  if (!monthlyPackage) {
    return null;
  }

  return {
    identifier: monthlyPackage.identifier,
    title: monthlyPackage.product.title,
    description: monthlyPackage.product.description,
    priceString: monthlyPackage.product.priceString,
  };
}

export const subscriptionService = {
  async configure(appUserId?: string) {
    const purchases = await getPurchasesModule();

    if (!purchases) {
      return;
    }

    if (!configured) {
      purchases.default.setLogLevel(purchases.LOG_LEVEL.WARN);
      purchases.default.configure({ apiKey: getRevenueCatApiKey(), appUserID: appUserId });
      configured = true;
      return;
    }

    const current = await purchases.default.getAppUserID();
    if (appUserId && current !== appUserId) {
      await purchases.default.logIn(appUserId);
    }
  },

  async logOut() {
    const purchases = await getPurchasesModule();

    if (!purchases || !configured) {
      return;
    }

    await purchases.default.logOut();
  },

  async getSubscriptionSnapshot() {
    const purchases = await getPurchasesModule();

    if (!purchases) {
      return {
        offering: getPreviewOffering(),
        state: isPreviewMode ? ("active" as SubscriptionState) : ("not_subscribed" as SubscriptionState),
      };
    }

    const offerings = await purchases.default.getOfferings();
    const selectedOffering =
      offerings.all[subscriptionConfig.offeringId] ?? offerings.current ?? null;
    const customerInfo = await purchases.default.getCustomerInfo();

    return {
      offering: mapOffering(selectedOffering),
      state: mapState(customerInfo),
    };
  },

  async purchaseSelectedPackage() {
    const purchases = await getPurchasesModule();

    if (!purchases) {
      if (isPreviewMode) {
        return {
          state: "trialing" as SubscriptionState,
        };
      }

      throw new Error("RevenueCat purchase flow is only available on iOS and Android after setup.");
    }

    const offerings = await purchases.default.getOfferings();
    const selectedOffering =
      offerings.all[subscriptionConfig.offeringId] ?? offerings.current ?? null;

    if (!selectedOffering) {
      throw new Error("No RevenueCat offering is configured yet.");
    }

    const pkg =
      selectedOffering.availablePackages.find(
        (item: any) => item.identifier === subscriptionConfig.packageId
      ) ??
      selectedOffering.monthly ??
      selectedOffering.availablePackages[0];

    if (!pkg) {
      throw new Error("No subscription package is configured yet.");
    }

    const result = await purchases.default.purchasePackage(pkg);

    return {
      state: mapState(result.customerInfo),
    };
  },

  async restorePurchases() {
    const purchases = await getPurchasesModule();

    if (!purchases) {
      if (isPreviewMode) {
        return {
          state: "active" as SubscriptionState,
        };
      }

      throw new Error("Restore purchases is only available on iOS and Android after setup.");
    }

    const customerInfo = await purchases.default.restorePurchases();

    return {
      state: mapState(customerInfo),
    };
  },
};

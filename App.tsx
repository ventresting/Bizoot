import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useColorScheme } from "react-native";

import { AuthProvider } from "@/context/AuthProvider";
import { PaymentsProvider } from "@/context/PaymentsProvider";
import { SubscriptionProvider } from "@/context/SubscriptionProvider";
import { AppNavigator } from "@/navigation/AppNavigator";
import { notificationService } from "@/services/notificationService";
import { settingsService } from "@/services/settingsService";
import { ThemeProvider } from "@/theme/ThemeProvider";
import { usePayments } from "@/context/PaymentsProvider";
import { useSubscription } from "@/context/SubscriptionProvider";
import { useAuth } from "@/context/AuthProvider";
import { insightEventsService } from "@/services/insightEventsService";
import { buildSubscriptionIntelligence, buildWeeklyReport } from "@/utils/intelligence";
import { weeklyReportsService } from "@/services/weeklyReportsService";

function PremiumNotificationManager() {
  const { initialized, payments } = usePayments();
  const { hasAccess, initialized: subscriptionInitialized } = useSubscription();
  const { user } = useAuth();

  useEffect(() => {
    if (!initialized || !subscriptionInitialized) {
      return;
    }

    let active = true;

    settingsService.getSettings().then((settings) => {
      if (!active) {
        return;
      }

      const report = buildWeeklyReport(payments, settings.monthlyIncome);
      const intelligence = buildSubscriptionIntelligence(payments, settings.monthlyIncome);

      void notificationService.syncPremiumNotifications(
        payments,
        settings,
        report,
        intelligence,
        hasAccess
      );

      if (user?.id) {
        void weeklyReportsService.syncLatestReport(user.id, report);
        void insightEventsService.syncLatestInsights(user.id, intelligence);
      }
    });

    return () => {
      active = false;
    };
  }, [hasAccess, initialized, payments, subscriptionInitialized, user]);

  return null;
}

export default function App() {
  const colorScheme = useColorScheme();

  useEffect(() => {
    void notificationService.initialize();
  }, []);

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <PaymentsProvider>
            <SubscriptionProvider>
              <StatusBar style={colorScheme === "dark" ? "light" : "dark"} />
              <PremiumNotificationManager />
              <AppNavigator />
            </SubscriptionProvider>
          </PaymentsProvider>
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

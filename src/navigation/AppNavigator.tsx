import { DarkTheme, DefaultTheme, NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { useAuth } from "@/context/AuthProvider";
import { useSubscription } from "@/context/SubscriptionProvider";
import { AuthNavigator } from "@/navigation/AuthNavigator";
import { MainTabNavigator } from "@/navigation/MainTabNavigator";
import { AddPaymentScreen } from "@/screens/AddPaymentScreen";
import { AuthLoadingScreen } from "@/screens/AuthLoadingScreen";
import { PaymentDetailScreen } from "@/screens/PaymentDetailScreen";
import { PaywallScreen } from "@/screens/PaywallScreen";
import { SubscriptionLoadingScreen } from "@/screens/SubscriptionLoadingScreen";
import { WeeklyReportScreen } from "@/screens/WeeklyReportScreen";
import { RootStackParamList } from "@/navigation/types";
import { useTheme } from "@/theme/ThemeProvider";

const RootStack = createNativeStackNavigator<RootStackParamList>();

export function AppNavigator() {
  const { colors, mode } = useTheme();
  const { initialized, isAuthenticated } = useAuth();
  const {
    initialized: subscriptionInitialized,
  } = useSubscription();
  const baseTheme = mode === "dark" ? DarkTheme : DefaultTheme;

  if (!initialized) {
    return <AuthLoadingScreen />;
  }

  if (isAuthenticated && !subscriptionInitialized) {
    return <SubscriptionLoadingScreen />;
  }

  return (
    <NavigationContainer
      theme={{
        ...baseTheme,
        colors: {
          ...baseTheme.colors,
          background: colors.background,
          card: colors.surface,
          border: colors.border,
          primary: colors.primary,
          text: colors.text,
          notification: colors.accent,
        },
      }}
    >
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          <RootStack.Screen name="AuthFlow" component={AuthNavigator} />
        ) : (
          <>
            <RootStack.Screen name="MainTabs" component={MainTabNavigator} />
            <RootStack.Screen
              name="AddPayment"
              component={AddPaymentScreen}
              options={{ presentation: "modal" }}
            />
            <RootStack.Screen
              name="PaymentDetail"
              component={PaymentDetailScreen}
              options={{ presentation: "modal" }}
            />
            <RootStack.Screen
              name="WeeklyReport"
              component={WeeklyReportScreen}
              options={{ presentation: "modal" }}
            />
            <RootStack.Screen
              name="Paywall"
              component={PaywallScreen}
              options={{ presentation: "modal" }}
            />
          </>
        )}
      </RootStack.Navigator>
    </NavigationContainer>
  );
}

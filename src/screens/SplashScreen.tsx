import { useEffect, useState } from "react";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, View } from "react-native";

import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Screen } from "@/components/Screen";
import { Text } from "@/components/Text";
import { AuthStackParamList } from "@/navigation/types";
import { settingsService } from "@/services/settingsService";
import { useTheme } from "@/theme/ThemeProvider";

type Props = NativeStackScreenProps<AuthStackParamList, "Splash">;

export function SplashScreen({ navigation }: Props) {
  const { colors, radius, spacing } = useTheme();
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);

  useEffect(() => {
    let active = true;

    settingsService.getSettings().then((settings) => {
      if (active) {
        setHasCompletedOnboarding(settings.onboardingCompleted);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  return (
    <Screen scrollable={false} contentStyle={{ gap: spacing.lg }}>
      <LinearGradient
        colors={[colors.backgroundSecondary, colors.surface]}
        style={[styles.hero, { borderRadius: radius.xl, marginBottom: spacing.xl }]}
      >
        <Text variant="caption" color={colors.primary}>
          RECURRING PAYMENTS
        </Text>
        <Text variant="display">Control every recurring charge before it controls you.</Text>
        <Text color={colors.textMuted}>
          Track subscriptions, rent, utilities, insurance, and memberships with reminders, insights, and safe-to-spend clarity.
        </Text>
      </LinearGradient>

      <Card muted>
        <View style={{ gap: spacing.xs }}>
          <Text variant="title">Value in under a minute</Text>
          <Text color={colors.textMuted}>
            Add a few payments, instantly see monthly and yearly totals, and uncover the real cost of your fixed expenses.
          </Text>
        </View>
      </Card>

      <View style={{ gap: spacing.md, marginTop: "auto" }}>
        <Button onPress={() => navigation.navigate(hasCompletedOnboarding ? "Auth" : "Onboarding")}>
          {hasCompletedOnboarding ? "Continue" : "Get Started"}
        </Button>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    flex: 1,
    gap: 12,
    justifyContent: "flex-end",
    minHeight: 340,
    padding: 24,
  },
});

import { ActivityIndicator, View } from "react-native";

import { Screen } from "@/components/Screen";
import { Text } from "@/components/Text";
import { useTheme } from "@/theme/ThemeProvider";

export function SubscriptionLoadingScreen() {
  const { colors, spacing } = useTheme();

  return (
    <Screen scrollable={false}>
      <View
        style={{
          alignItems: "center",
          flex: 1,
          gap: spacing.lg,
          justifyContent: "center",
        }}
      >
        <ActivityIndicator color={colors.primary} size="large" />
        <Text variant="title">Checking your plan</Text>
        <Text color={colors.textMuted}>
          Restoring your free trial or subscription access.
        </Text>
      </View>
    </Screen>
  );
}

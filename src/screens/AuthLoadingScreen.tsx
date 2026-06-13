import { ActivityIndicator, View } from "react-native";

import { Screen } from "@/components/Screen";
import { Text } from "@/components/Text";
import { useTheme } from "@/theme/ThemeProvider";

export function AuthLoadingScreen() {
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
        <Text variant="title">Loading your account</Text>
        <Text color={colors.textMuted}>Restoring your session and preparing the app.</Text>
      </View>
    </Screen>
  );
}

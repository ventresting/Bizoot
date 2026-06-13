import { Ionicons } from "@expo/vector-icons";
import { View } from "react-native";

import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Text } from "@/components/Text";
import { useTheme } from "@/theme/ThemeProvider";

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  const { colors, spacing } = useTheme();

  return (
    <Card muted>
      <View style={{ alignItems: "center", gap: spacing.md }}>
        <View
          style={{
            alignItems: "center",
            backgroundColor: colors.primarySoft,
            borderRadius: 999,
            height: 56,
            justifyContent: "center",
            width: 56,
          }}
        >
          <Ionicons name="wallet-outline" size={24} color={colors.primary} />
        </View>
        <View style={{ alignItems: "center", gap: spacing.xs }}>
          <Text variant="title" style={{ textAlign: "center" }}>
            {title}
          </Text>
          <Text color={colors.textMuted} style={{ textAlign: "center" }}>
            {description}
          </Text>
        </View>
        {actionLabel ? <Button onPress={onAction}>{actionLabel}</Button> : null}
      </View>
    </Card>
  );
}

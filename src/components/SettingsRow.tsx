import { ReactNode } from "react";
import { Pressable, View } from "react-native";

import { Text } from "@/components/Text";
import { useTheme } from "@/theme/ThemeProvider";

interface SettingsRowProps {
  title: string;
  description?: string;
  value?: string;
  onPress?: () => void;
  rightSlot?: ReactNode;
  destructive?: boolean;
}

export function SettingsRow({
  title,
  description,
  value,
  onPress,
  rightSlot,
  destructive = false,
}: SettingsRowProps) {
  const { colors, spacing } = useTheme();
  const titleColor = destructive ? colors.danger : colors.text;

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={{
        alignItems: "center",
        flexDirection: "row",
        gap: spacing.md,
        justifyContent: "space-between",
        minHeight: 60,
        opacity: onPress ? 1 : 0.96,
      }}
    >
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="title" color={titleColor}>
          {title}
        </Text>
        {description ? <Text color={colors.textMuted}>{description}</Text> : null}
      </View>
      {rightSlot ?? (value ? <Text color={colors.textMuted}>{value}</Text> : null)}
    </Pressable>
  );
}

import { Pressable, Switch, View } from "react-native";

import { Text } from "@/components/Text";
import { useTheme } from "@/theme/ThemeProvider";

interface ToggleRowProps {
  title: string;
  description?: string;
  value: boolean;
  onValueChange: (nextValue: boolean) => void;
}

export function ToggleRow({
  title,
  description,
  value,
  onValueChange,
}: ToggleRowProps) {
  const { colors, radius, spacing } = useTheme();

  return (
    <Pressable
      onPress={() => onValueChange(!value)}
      style={{
        alignItems: "center",
        backgroundColor: colors.surfaceElevated,
        borderColor: colors.border,
        borderRadius: radius.md,
        borderWidth: 1,
        flexDirection: "row",
        gap: spacing.md,
        justifyContent: "space-between",
        minHeight: 64,
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
      }}
    >
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="title">{title}</Text>
        {description ? <Text color={colors.textMuted}>{description}</Text> : null}
      </View>
      <Switch
        thumbColor={colors.surfaceElevated}
        trackColor={{ false: colors.border, true: colors.primary }}
        value={value}
        onValueChange={onValueChange}
      />
    </Pressable>
  );
}

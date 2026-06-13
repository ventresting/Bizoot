import { PropsWithChildren } from "react";
import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";

import { useTheme } from "@/theme/ThemeProvider";

interface CardProps extends PropsWithChildren {
  style?: StyleProp<ViewStyle>;
  muted?: boolean;
}

export function Card({ children, style, muted = false }: CardProps) {
  const { colors, radius, shadows, spacing } = useTheme();

  return (
    <View
      style={[
        styles.base,
        shadows.card,
        {
          backgroundColor: muted ? colors.surfaceMuted : colors.surfaceElevated,
          borderColor: colors.border,
          borderRadius: radius.md,
          padding: spacing.xl,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderWidth: 1,
  },
});

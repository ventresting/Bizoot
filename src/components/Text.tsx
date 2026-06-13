import { PropsWithChildren } from "react";
import { StyleProp, StyleSheet, Text as RNText, TextStyle } from "react-native";

import { useTheme } from "@/theme/ThemeProvider";

type TextVariant = "display" | "heading" | "title" | "body" | "caption";

interface TextProps extends PropsWithChildren {
  variant?: TextVariant;
  color?: string;
  style?: StyleProp<TextStyle>;
}

export function Text({
  children,
  variant = "body",
  color,
  style,
}: TextProps) {
  const { colors, typography } = useTheme();

  const variantStyles: Record<TextVariant, TextStyle> = {
    display: {
      fontSize: typography.display,
      lineHeight: 42,
      fontWeight: "700",
      letterSpacing: -1.1,
    },
    heading: {
      fontSize: typography.heading,
      lineHeight: 32,
      fontWeight: "700",
      letterSpacing: -0.6,
    },
    title: {
      fontSize: typography.title,
      lineHeight: 24,
      fontWeight: "600",
    },
    body: {
      fontSize: typography.body,
      lineHeight: 22,
      fontWeight: "400",
    },
    caption: {
      fontSize: typography.caption,
      lineHeight: 18,
      fontWeight: "500",
      letterSpacing: 0.2,
    },
  };

  return (
    <RNText style={[styles.base, variantStyles[variant], { color: color ?? colors.text }, style]}>
      {children}
    </RNText>
  );
}

const styles = StyleSheet.create({
  base: {
    includeFontPadding: false,
  },
});

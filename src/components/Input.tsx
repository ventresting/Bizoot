import { forwardRef } from "react";
import {
  StyleSheet,
  TextInput,
  TextInputProps,
  View,
} from "react-native";

import { Text } from "@/components/Text";
import { useTheme } from "@/theme/ThemeProvider";

interface InputProps extends TextInputProps {
  error?: string;
  label?: string;
  hint?: string;
}

export const Input = forwardRef<TextInput, InputProps>(function Input(
  { error, label, hint, style, ...props },
  ref
) {
  const { colors, radius, spacing } = useTheme();

  return (
    <View style={{ gap: spacing.sm }}>
      {label ? <Text variant="caption">{label.toUpperCase()}</Text> : null}
      <TextInput
        ref={ref}
        placeholderTextColor={colors.textMuted}
        style={[
          styles.input,
          {
            backgroundColor: colors.input,
            borderColor: error ? colors.danger : colors.border,
            borderRadius: radius.md,
            color: colors.text,
            paddingHorizontal: spacing.lg,
            paddingVertical: spacing.lg,
          },
          style,
        ]}
        {...props}
      />
      {error ? <Text color={colors.danger}>{error}</Text> : null}
      {!error && hint ? <Text color={colors.textMuted}>{hint}</Text> : null}
    </View>
  );
});

const styles = StyleSheet.create({
  input: {
    borderWidth: 1,
    fontSize: 16,
  },
});

import { Ionicons } from "@expo/vector-icons";
import { Pressable } from "react-native";

import { useTheme } from "@/theme/ThemeProvider";

interface FloatingActionButtonProps {
  onPress?: () => void;
}

export function FloatingActionButton({ onPress }: FloatingActionButtonProps) {
  const { colors, mode, radius, shadows } = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Add recurring payment"
      onPress={onPress}
      style={({ pressed }) => [
        shadows.floating,
        {
          alignItems: "center",
          backgroundColor: colors.fab,
          borderRadius: radius.pill,
          bottom: 24,
          height: 60,
          justifyContent: "center",
          opacity: pressed ? 0.92 : 1,
          position: "absolute",
          right: 20,
          width: 60,
        },
      ]}
    >
      <Ionicons
        name="add"
        size={28}
        color={mode === "dark" ? "#0E1714" : colors.textInverse}
      />
    </Pressable>
  );
}

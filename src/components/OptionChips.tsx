import { Pressable, View } from "react-native";

import { Text } from "@/components/Text";
import { useTheme } from "@/theme/ThemeProvider";

interface OptionChipsProps<T extends string> {
  label: string;
  options: readonly T[];
  selected: T;
  onSelect: (value: T) => void;
}

export function OptionChips<T extends string>({
  label,
  options,
  selected,
  onSelect,
}: OptionChipsProps<T>) {
  const { colors, radius, spacing } = useTheme();

  return (
    <View style={{ gap: spacing.sm }}>
      <Text variant="caption">{label.toUpperCase()}</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
        {options.map((option) => {
          const isSelected = option === selected;

          return (
            <Pressable
              key={option}
              onPress={() => onSelect(option)}
              style={{
                backgroundColor: isSelected ? colors.primary : colors.surfaceElevated,
                borderColor: isSelected ? colors.primary : colors.border,
                borderRadius: radius.pill,
                borderWidth: 1,
                minHeight: 46,
                justifyContent: "center",
                paddingHorizontal: spacing.lg,
                paddingVertical: spacing.md,
              }}
            >
              <Text color={isSelected ? colors.textInverse : colors.text}>{option}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

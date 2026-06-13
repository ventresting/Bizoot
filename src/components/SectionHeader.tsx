import { View } from "react-native";

import { Text } from "@/components/Text";
import { useTheme } from "@/theme/ThemeProvider";

interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
}

export function SectionHeader({
  eyebrow,
  title,
  description,
}: SectionHeaderProps) {
  const { colors } = useTheme();

  return (
    <View style={{ gap: 6 }}>
      {eyebrow ? <Text variant="caption">{eyebrow.toUpperCase()}</Text> : null}
      <Text variant="heading">{title}</Text>
      {description ? <Text color={colors.textMuted}>{description}</Text> : null}
    </View>
  );
}

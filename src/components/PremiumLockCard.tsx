import { View } from "react-native";

import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Text } from "@/components/Text";
import { useTheme } from "@/theme/ThemeProvider";

interface PremiumLockCardProps {
  title: string;
  description: string;
  ctaLabel?: string;
  onPress?: () => void;
}

export function PremiumLockCard({
  title,
  description,
  ctaLabel = "Unlock premium",
  onPress,
}: PremiumLockCardProps) {
  const { colors, spacing } = useTheme();

  return (
    <Card muted style={{ borderColor: colors.accent }}>
      <View style={{ gap: spacing.md }}>
        <Text variant="title">{title}</Text>
        <Text color={colors.textMuted}>{description}</Text>
        {onPress ? (
          <Button fullWidth={false} onPress={onPress}>
            {ctaLabel}
          </Button>
        ) : null}
      </View>
    </Card>
  );
}

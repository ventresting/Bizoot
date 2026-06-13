import { View } from "react-native";

import { Text } from "@/components/Text";
import { useTheme } from "@/theme/ThemeProvider";
import { formatCurrency } from "@/utils/currency";

interface CurrencyDisplayProps {
  amount: number;
  currency?: string;
  label?: string;
  size?: "large" | "medium";
}

export function CurrencyDisplay({
  amount,
  currency = "USD",
  label,
  size = "medium",
}: CurrencyDisplayProps) {
  const { colors } = useTheme();

  return (
    <View style={{ gap: 4 }}>
      {label ? (
        <Text variant="caption" color={colors.textMuted}>
          {label.toUpperCase()}
        </Text>
      ) : null}
      <Text variant={size === "large" ? "display" : "title"}>
        {formatCurrency(amount, currency)}
      </Text>
    </View>
  );
}

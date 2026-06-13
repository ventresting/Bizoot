import { useMemo, useState } from "react";
import { LayoutAnimation, Platform, UIManager, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Input } from "@/components/Input";
import { OptionChips } from "@/components/OptionChips";
import { Screen } from "@/components/Screen";
import { SectionHeader } from "@/components/SectionHeader";
import { Text } from "@/components/Text";
import { AuthStackParamList } from "@/navigation/types";
import { settingsService } from "@/services/settingsService";
import { FinancialGoal } from "@/types/settings";
import { useTheme } from "@/theme/ThemeProvider";

type Props = NativeStackScreenProps<AuthStackParamList, "Onboarding">;

const subscriptionEstimateOptions = ["3", "5", "8", "12+"] as const;
const currencyOptions = ["USD", "EUR", "GBP", "DKK", "CAD"] as const;
const countryOptions = ["United States", "United Kingdom", "Denmark", "Canada", "Germany"] as const;
const goals: FinancialGoal[] = [
  "Save money",
  "Avoid surprise charges",
  "Track bills",
  "Control monthly spending",
];
const AVG_SUBSCRIPTION_COST = 14.99;

if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export function OnboardingScreen({ navigation }: Props) {
  const { colors, spacing } = useTheme();
  const [step, setStep] = useState(0);
  const [monthlyIncome, setMonthlyIncome] = useState("");
  const [country, setCountry] = useState<(typeof countryOptions)[number]>("United States");
  const [currency, setCurrency] = useState<(typeof currencyOptions)[number]>("USD");
  const [estimatedSubscriptions, setEstimatedSubscriptions] = useState<(typeof subscriptionEstimateOptions)[number]>("5");
  const [goal, setGoal] = useState<FinancialGoal>("Save money");
  const [saving, setSaving] = useState(false);

  const estimatedCount = estimatedSubscriptions === "12+" ? 12 : Number(estimatedSubscriptions);
  const estimatedMonthlySpend = useMemo(
    () => estimatedCount * AVG_SUBSCRIPTION_COST,
    [estimatedCount]
  );

  function nextStep() {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setStep((current) => Math.min(current + 1, 2));
  }

  function previousStep() {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setStep((current) => Math.max(current - 1, 0));
  }

  async function handleContinue() {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setSaving(true);

    const parsedIncome = monthlyIncome.trim() ? Number(monthlyIncome) : null;

    await settingsService.updateSettings({
      monthlyIncome:
        parsedIncome !== null && !Number.isNaN(parsedIncome) && parsedIncome >= 0
          ? parsedIncome
          : null,
      country,
      currency,
      estimatedSubscriptions: estimatedCount,
      estimatedMonthlySpend,
      financialGoal: goal,
      onboardingCompleted: true,
    });

    setSaving(false);
    navigation.navigate("Auth");
  }

  return (
    <Screen>
      <View style={{ flex: 1, gap: spacing["2xl"] }}>
        {step === 0 ? (
          <>
            <SectionHeader
              eyebrow="Onboarding"
              title="Let’s set your recurring money baseline."
              description="A few fast inputs help us personalize your first dashboard and estimate how much recurring spending may already be hiding."
            />

            <Card>
              <View style={{ gap: spacing.lg }}>
                <Input
                  hint="Optional, but it unlocks safe-to-spend and a better health score."
                  keyboardType="decimal-pad"
                  label="Monthly income"
                  onChangeText={setMonthlyIncome}
                  placeholder="5000"
                  value={monthlyIncome}
                />
                <OptionChips
                  label="Country"
                  onSelect={setCountry}
                  options={countryOptions}
                  selected={country}
                />
                <OptionChips
                  label="Currency"
                  onSelect={setCurrency}
                  options={currencyOptions}
                  selected={currency}
                />
              </View>
            </Card>

            <View style={{ gap: spacing.md, marginTop: "auto" }}>
              <Button onPress={nextStep}>Continue</Button>
              <Button variant="ghost" onPress={() => navigation.navigate("Splash")}>
                Back
              </Button>
            </View>
          </>
        ) : null}

        {step === 1 ? (
          <>
            <SectionHeader
              eyebrow="Your habits"
              title="What are you trying to fix?"
              description="This gives the app a better sense of what matters most to you from day one."
            />

            <Card>
              <View style={{ gap: spacing.lg }}>
                <OptionChips
                  label="How many subscriptions do you expect?"
                  onSelect={setEstimatedSubscriptions}
                  options={subscriptionEstimateOptions}
                  selected={estimatedSubscriptions}
                />
                <OptionChips
                  label="Main goal"
                  onSelect={setGoal}
                  options={goals}
                  selected={goal}
                />
              </View>
            </Card>

            <View style={{ gap: spacing.md, marginTop: "auto" }}>
              <Button onPress={nextStep}>See estimate</Button>
              <Button variant="ghost" onPress={previousStep}>
                Back
              </Button>
            </View>
          </>
        ) : null}

        {step === 2 ? (
          <>
            <SectionHeader
              eyebrow="Your result"
              title={`You may be spending ${currency} ${estimatedMonthlySpend.toFixed(0)} per month on recurring costs.`}
              description="That’s only a starting estimate, but it’s usually enough to show why forgotten renewals and overlapping subscriptions add up fast."
            />

            <Card muted>
              <View style={{ gap: spacing.md }}>
                <Text variant="title">What happens next</Text>
                <Text color={colors.textMuted}>
                  We’ll guide you to add your first subscription so your dashboard can replace the estimate with real numbers.
                </Text>
                <Text color={colors.textMuted}>Main goal: {goal}</Text>
                <Text color={colors.textMuted}>
                  Estimated subscriptions: {estimatedCount}
                </Text>
              </View>
            </Card>

            <View style={{ gap: spacing.md, marginTop: "auto" }}>
              <Button disabled={saving} onPress={() => void handleContinue()}>
                {saving ? "Saving..." : "Create account and add first subscription"}
              </Button>
              <Button variant="ghost" onPress={previousStep}>
                Back
              </Button>
            </View>
          </>
        ) : null}
      </View>
    </Screen>
  );
}

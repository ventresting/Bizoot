import { useMemo, useState } from "react";
import { Alert, Pressable, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Input } from "@/components/Input";
import { Screen } from "@/components/Screen";
import { SectionHeader } from "@/components/SectionHeader";
import { Text } from "@/components/Text";
import { useAuth } from "@/context/AuthProvider";
import { authService } from "@/services/authService";
import { AuthStackParamList } from "@/navigation/types";
import { useTheme } from "@/theme/ThemeProvider";

type Props = NativeStackScreenProps<AuthStackParamList, "Auth">;
type AuthMode = "login" | "signup";

function validateEmail(email: string) {
  return /\S+@\S+\.\S+/.test(email);
}

export function AuthScreen(_: Props) {
  const { clearError, error, signIn, signUp } = useAuth();
  const { colors, spacing } = useTheme();
  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const fieldErrors = useMemo(() => {
    const trimmedEmail = email.trim();

    return {
      email:
        trimmedEmail.length === 0
          ? "Email is required."
          : !validateEmail(trimmedEmail)
            ? "Enter a valid email address."
            : undefined,
      password:
        password.length === 0
          ? "Password is required."
          : password.length < 8
            ? "Password must be at least 8 characters."
            : undefined,
      confirmPassword:
        mode === "signup" && confirmPassword !== password
          ? "Passwords do not match."
          : undefined,
    };
  }, [confirmPassword, email, mode, password]);

  async function handleSubmit() {
    clearError();
    setFormError(null);
    setInfoMessage(null);

    if (fieldErrors.email || fieldErrors.password || fieldErrors.confirmPassword) {
      setFormError("Please fix the highlighted fields and try again.");
      return;
    }

    setLoading(true);

    try {
      if (mode === "login") {
        await signIn({ email: email.trim(), password });
      } else {
        const result = await signUp({ email: email.trim(), password });

        if (result.needsEmailConfirmation) {
          setInfoMessage("Check your inbox to confirm your email, then come back and log in.");
        } else {
          setInfoMessage("Your account is ready. Redirecting into the app.");
        }
      }
    } catch {
      // Context already captures the user-facing auth error.
    } finally {
      setLoading(false);
    }
  }

  async function handleDeferredSocial(provider: "Apple" | "Google") {
    try {
      if (provider === "Apple") {
        await authService.signInWithApple();
      } else {
        await authService.signInWithGoogle();
      }
    } catch (socialError) {
      Alert.alert(`${provider} sign-in`, socialError instanceof Error ? socialError.message : "Coming soon.");
    }
  }

  return (
    <Screen>
      <View style={{ flex: 1, gap: spacing.xl }}>
        <SectionHeader
          eyebrow="Account"
          title="Welcome back"
          description="Create an account or log in to keep your recurring payments synced securely."
        />

        <View
          style={{
            backgroundColor: colors.surfaceMuted,
            borderColor: colors.border,
            borderRadius: 999,
            borderWidth: 1,
            flexDirection: "row",
            padding: 4,
          }}
        >
          {(["login", "signup"] as AuthMode[]).map((item) => {
            const selected = item === mode;

            return (
              <Pressable
                key={item}
                onPress={() => {
                  clearError();
                  setFormError(null);
                  setInfoMessage(null);
                  setMode(item);
                }}
                style={{
                  backgroundColor: selected ? colors.surfaceElevated : "transparent",
                  borderRadius: 999,
                  flex: 1,
                  paddingVertical: spacing.md,
                }}
              >
                <Text
                  variant="title"
                  color={selected ? colors.text : colors.textMuted}
                  style={{ textAlign: "center" }}
                >
                  {item === "login" ? "Log In" : "Sign Up"}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Card>
          <View style={{ gap: spacing.lg }}>
            <Input
              autoCapitalize="none"
              autoCorrect={false}
              error={formError ? fieldErrors.email : undefined}
              keyboardType="email-address"
              label="Email"
              onChangeText={setEmail}
              placeholder="jordan@example.com"
              value={email}
            />
            <Input
              error={formError ? fieldErrors.password : undefined}
              label="Password"
              onChangeText={setPassword}
              placeholder="At least 8 characters"
              secureTextEntry
              value={password}
            />
            {mode === "signup" ? (
              <Input
                error={formError ? fieldErrors.confirmPassword : undefined}
                label="Confirm password"
                onChangeText={setConfirmPassword}
                placeholder="Re-enter your password"
                secureTextEntry
                value={confirmPassword}
              />
            ) : null}
          </View>
        </Card>

        {formError || error ? (
          <Card muted style={{ borderColor: colors.danger }}>
            <Text color={colors.danger}>{formError ?? error}</Text>
          </Card>
        ) : null}

        {infoMessage ? (
          <Card muted style={{ borderColor: colors.success }}>
            <Text color={colors.success}>{infoMessage}</Text>
          </Card>
        ) : null}

        <View style={{ gap: spacing.md }}>
          <Button disabled={loading} onPress={handleSubmit}>
            {loading ? "Please wait..." : mode === "login" ? "Log In" : "Create Account"}
          </Button>

          <Text color={colors.textMuted} style={{ textAlign: "center" }}>
            Or continue with
          </Text>

          <Button
            disabled={loading}
            onPress={() => handleDeferredSocial("Apple")}
            variant="secondary"
          >
            Continue with Apple
          </Button>
          <Button
            disabled={loading}
            onPress={() => handleDeferredSocial("Google")}
            variant="secondary"
          >
            Continue with Google
          </Button>
        </View>

        <View style={{ gap: spacing.sm, marginTop: "auto" }}>
          <Text color={colors.textMuted} style={{ textAlign: "center" }}>
            {mode === "login"
              ? "New here? Switch to Sign Up above to create your account."
              : "Already have an account? Switch to Log In above."}
          </Text>
        </View>
      </View>
    </Screen>
  );
}

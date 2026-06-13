import { PropsWithChildren, createContext, useContext, useEffect, useMemo, useState } from "react";
import { Session, User } from "@supabase/supabase-js";

import { AuthCredentials, authService } from "@/services/authService";
import { isPreviewMode, supabase } from "@/lib/supabase";
import { subscriptionService } from "@/services/subscriptionService";

interface AuthContextValue {
  error: string | null;
  initialized: boolean;
  isAuthenticated: boolean;
  session: Session | null;
  user: User | null;
  clearError: () => void;
  signIn: (credentials: AuthCredentials) => Promise<void>;
  signOut: () => Promise<void>;
  signUp: (credentials: AuthCredentials) => Promise<{ needsEmailConfirmation: boolean }>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function toMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message;
  }

  return "Something went wrong. Please try again.";
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [initialized, setInitialized] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) {
      if (isPreviewMode) {
        setSession({
          access_token: "preview-access-token",
          expires_at: 0,
          expires_in: 0,
          refresh_token: "preview-refresh-token",
          token_type: "bearer",
          user: {
            app_metadata: {},
            aud: "authenticated",
            confirmation_sent_at: "",
            created_at: "",
            email: "preview@recurringpayments.app",
            id: "preview-user",
            identities: [],
            role: "authenticated",
            updated_at: "",
            user_metadata: {},
          } as User,
        } as Session);
      } else {
        setError("Supabase is not configured yet. Add your environment variables to continue.");
      }

      setInitialized(true);
      return;
    }

    let mounted = true;

    supabase.auth
      .getSession()
      .then(({ data, error: sessionError }) => {
        if (!mounted) {
          return;
        }

        if (sessionError) {
          setError(toMessage(sessionError));
        }

        setSession(data.session ?? null);
        setInitialized(true);
      })
      .catch((sessionError: unknown) => {
        if (!mounted) {
          return;
        }

        setError(toMessage(sessionError));
        setInitialized(true);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setInitialized(true);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      error,
      initialized,
      isAuthenticated: Boolean(session?.user),
      session,
      user: session?.user ?? null,
      clearError: () => setError(null),
      signIn: async (credentials) => {
        setError(null);

        try {
          await authService.signIn(credentials);
        } catch (authError) {
          setError(toMessage(authError));
          throw authError;
        }
      },
      signOut: async () => {
        setError(null);

        try {
          await subscriptionService.logOut();
          await authService.signOut();
        } catch (authError) {
          setError(toMessage(authError));
          throw authError;
        }
      },
      signUp: async (credentials) => {
        setError(null);

        try {
          const data = await authService.signUp(credentials);
          const needsEmailConfirmation = !data.session;
          return { needsEmailConfirmation };
        } catch (authError) {
          setError(toMessage(authError));
          throw authError;
        }
      },
    }),
    [error, initialized, session]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
}

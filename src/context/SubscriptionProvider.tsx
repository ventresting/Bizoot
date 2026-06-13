import {
  PropsWithChildren,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { useAuth } from "@/context/AuthProvider";
import { subscriptionService } from "@/services/subscriptionService";
import { SubscriptionOffering, SubscriptionState } from "@/types/subscription";

interface SubscriptionContextValue {
  error: string | null;
  hasAccess: boolean;
  initialized: boolean;
  isTrialing: boolean;
  offering: SubscriptionOffering | null;
  restorePurchases: () => Promise<void>;
  state: SubscriptionState;
  purchase: () => Promise<void>;
  refresh: () => Promise<void>;
}

const SubscriptionContext = createContext<SubscriptionContextValue | undefined>(undefined);

function toMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message;
  }

  return "Something went wrong while checking your subscription.";
}

export function SubscriptionProvider({ children }: PropsWithChildren) {
  const { isAuthenticated, user } = useAuth();
  const [initialized, setInitialized] = useState(false);
  const [state, setState] = useState<SubscriptionState>("loading");
  const [offering, setOffering] = useState<SubscriptionOffering | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setError(null);
      const snapshot = await subscriptionService.getSubscriptionSnapshot();
      setOffering(snapshot.offering);
      setState(snapshot.state);
    } catch (subscriptionError) {
      setError(toMessage(subscriptionError));
      setState("not_subscribed");
    } finally {
      setInitialized(true);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      if (!isAuthenticated || !user) {
        setInitialized(true);
        setState("not_subscribed");
        setOffering(null);
        setError(null);
        return;
      }

      setInitialized(false);
      setState("loading");

      try {
        await subscriptionService.configure(user.id);
        if (!cancelled) {
          await refresh();
        }
      } catch (subscriptionError) {
        if (!cancelled) {
          setError(toMessage(subscriptionError));
          setState("not_subscribed");
          setInitialized(true);
        }
      }
    }

    void bootstrap();

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, refresh, user]);

  const purchase = useCallback(async () => {
    try {
      setError(null);
      const result = await subscriptionService.purchaseSelectedPackage();
      setState(result.state);
      await refresh();
    } catch (subscriptionError) {
      setError(toMessage(subscriptionError));
      throw subscriptionError;
    }
  }, [refresh]);

  const restorePurchases = useCallback(async () => {
    try {
      setError(null);
      const result = await subscriptionService.restorePurchases();
      setState(result.state);
      await refresh();
    } catch (subscriptionError) {
      setError(toMessage(subscriptionError));
      throw subscriptionError;
    }
  }, [refresh]);

  const value = useMemo<SubscriptionContextValue>(
    () => ({
      error,
      hasAccess: state === "active" || state === "trialing",
      initialized,
      isTrialing: state === "trialing",
      offering,
      purchase,
      refresh,
      restorePurchases,
      state,
    }),
    [error, initialized, offering, purchase, refresh, restorePurchases, state]
  );

  return <SubscriptionContext.Provider value={value}>{children}</SubscriptionContext.Provider>;
}

export function useSubscription() {
  const context = useContext(SubscriptionContext);

  if (!context) {
    throw new Error("useSubscription must be used within a SubscriptionProvider");
  }

  return context;
}

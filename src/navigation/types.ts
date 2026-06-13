export type AuthStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  Auth: undefined;
};

export type AppTabParamList = {
  Dashboard: undefined;
  Calendar: undefined;
  Settings: undefined;
};

export type RootStackParamList = {
  AuthFlow: undefined;
  MainTabs: undefined;
  Paywall: { source?: string } | undefined;
  AddPayment: undefined;
  PaymentDetail: { paymentId: string } | undefined;
  WeeklyReport: undefined;
};

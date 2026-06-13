# Recurring Payments

Minimal premium recurring payments tracker built with Expo, React Native, and TypeScript.

## Setup

1. Create a `.env` file from `.env.example` and add:

```bash
EXPO_PUBLIC_SUPABASE_URL=your-supabase-project-url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
EXPO_PUBLIC_REVENUECAT_APPLE_API_KEY=your-ios-revenuecat-public-sdk-key
EXPO_PUBLIC_REVENUECAT_GOOGLE_API_KEY=your-android-revenuecat-public-sdk-key
EXPO_PUBLIC_RC_ENTITLEMENT_ID=premium
EXPO_PUBLIC_RC_OFFERING_ID=default
EXPO_PUBLIC_RC_PACKAGE_ID=$rc_monthly
```

2. Install dependencies:

```bash
npm install
```

3. Start Expo:

```bash
npm run start
```

4. Run on a device or simulator:

```bash
npm run android
npm run ios
```

## Current shell includes

- Root navigation with auth-aware session routing
- Light and dark theme structure
- Reusable UI components for buttons, cards, inputs, empty states, currency, and section headers
- Supabase email/password sign up and sign in flow
- Placeholder Apple and Google sign-in entry points for later native setup
- RevenueCat subscription architecture with entitlement gating and paywall flow
- Supabase-backed recurring payment CRUD
- Expo local reminder scheduling hooks for recurring payments

## Next integration steps

- Polish notification copy and edge cases for past-due dates
- Add server-backed profile/default settings

## RevenueCat notes

- The paywall is gated through `SubscriptionProvider` and `subscriptionService`.
- Package identifiers and entitlement names are abstracted in [src/config/subscription.ts](C:\Users\Dell\Desktop\Subscription App\src\config\subscription.ts).
- `react-native-purchases` requires a native build for real purchases. Expo Go and web can show the paywall shell, but purchase and restore actions need an iOS or Android development build.
- Configure one monthly package in RevenueCat and attach it to the entitlement referenced by `EXPO_PUBLIC_RC_ENTITLEMENT_ID`.

## Supabase payments schema

- Run the SQL in [supabase/recurring_payments.sql](C:\Users\Dell\Desktop\Subscription App\supabase\recurring_payments.sql) inside the Supabase SQL editor before testing live recurring payment CRUD.
- The table uses row level security so each user can only read and mutate their own payment rows.

## Notifications notes

- Install the new dependency with `npm.cmd install`.
- `expo-notifications` local reminders are scheduled per device, so notification identifiers are stored locally instead of in Supabase.
- Reminder scheduling is isolated in [src/services/notificationService.ts](C:\Users\Dell\Desktop\Subscription App\src\services\notificationService.ts).
- Real reminder delivery requires a native build on iOS or Android. Web preview won’t schedule local notifications.

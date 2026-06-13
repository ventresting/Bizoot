# Bizoot Push Notifications Setup

This project now supports a Phase 2 production notification architecture:

- Local notifications remain active as the on-device fallback
- Firebase Cloud Messaging (FCM) powers production push notifications
- Supabase stores device tokens and notification logs
- A Supabase Edge Function generates and sends smart push notifications

## What is implemented

- Flutter client Firebase push bootstrap with safe fallback when Firebase is not configured
- FCM token sync to `user_devices`
- Foreground push handling via local notifications
- Push test + token re-sync tools in Settings
- Supabase migration for `user_devices` and `notification_logs`
- Supabase Edge Function: `send-smart-notifications`
- Duplicate-prevention using `notification_logs`

## Flutter packages

Added to `flutter_subscription_app/pubspec.yaml`:

- `firebase_core`
- `firebase_messaging`
- `package_info_plus`

Run:

```bash
cd flutter_subscription_app
flutter pub get
```

## Android setup

1. Create a Firebase project in [Firebase Console](https://console.firebase.google.com/).
2. Add an Android app that matches your Flutter `applicationId`.
3. Download `google-services.json`.
4. Place it here:

`flutter_subscription_app/android/app/google-services.json`

5. The Android Gradle plugin is already prepared and only applies if the file exists.

Notes:

- The Android manifest already includes `POST_NOTIFICATIONS`
- The Firebase default channel is set to `bizoot_smart_notifications`
- Local notifications still work even if Firebase is missing

## iOS setup

iOS is structured for later production testing, but you still need Apple-side setup.

1. Add an iOS app in Firebase Console
2. Download `GoogleService-Info.plist`
3. Place it in:

`flutter_subscription_app/ios/Runner/GoogleService-Info.plist`

4. Enable Push Notifications and Background Modes in Xcode
5. Configure APNs in Firebase Console
6. Use an Apple Developer account for real iOS push testing

Notes:

- The Flutter service requests alert, badge, and sound permissions
- If iOS Firebase files are missing, the app should stay safe and fall back instead of crashing

## Optional Dart-define Firebase config

If you do not want to rely on native Firebase config files during development, the app also supports public Firebase config through Dart defines:

- `FIREBASE_API_KEY`
- `FIREBASE_MESSAGING_SENDER_ID`
- `FIREBASE_PROJECT_ID`
- `FIREBASE_STORAGE_BUCKET`
- `FIREBASE_ANDROID_APP_ID`
- `FIREBASE_IOS_APP_ID`
- `FIREBASE_IOS_BUNDLE_ID`

Example:

```bash
flutter run ^
  --dart-define=SUPABASE_URL=... ^
  --dart-define=SUPABASE_ANON_KEY=... ^
  --dart-define=FIREBASE_API_KEY=... ^
  --dart-define=FIREBASE_MESSAGING_SENDER_ID=... ^
  --dart-define=FIREBASE_PROJECT_ID=... ^
  --dart-define=FIREBASE_ANDROID_APP_ID=...
```

## Supabase migration

Run:

`supabase/2026_05_05_push_notifications_phase2.sql`

This migration:

- extends `notification_preferences`
- creates `user_devices`
- creates `notification_logs`
- adds indexes, triggers, and RLS policies

## Supabase secrets

The Edge Function needs these secrets:

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `FIREBASE_PROJECT_ID`
- `FIREBASE_CLIENT_EMAIL`
- `FIREBASE_PRIVATE_KEY`

Set them with the Supabase CLI:

```bash
supabase secrets set SUPABASE_SERVICE_ROLE_KEY="..."
supabase secrets set FIREBASE_PROJECT_ID="..."
supabase secrets set FIREBASE_CLIENT_EMAIL="..."
supabase secrets set FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

Important:

- Never store the Firebase private key in the Flutter client
- Never store the Supabase service role key in the Flutter client

## Edge Function deployment

Function path:

`supabase/functions/send-smart-notifications/index.ts`

Deploy:

```bash
supabase functions deploy send-smart-notifications
```

## How to test from the app

1. Sign in
2. Open Settings
3. Check the Smart Push Notifications section
4. Tap `Re-sync device token`
5. Tap `Send test push notification`

This calls the Edge Function in test mode:

- `send_test_notification: true`
- `user_id: current user`
- `notification_type: upcoming_payment`

## Scheduled push delivery

The Edge Function supports production scheduling later through cron.

Example cron strategy:

- every hour for upcoming payments, trial alerts, still-using alerts, duplicate alerts, cancellation nudges
- Sunday evening for weekly summaries

Example:

```bash
supabase functions schedule create bizoot-smart-push \
  --cron "0 * * * *" \
  --function send-smart-notifications
```

You can also create a second Sunday-only schedule for weekly summaries if you want tighter control.

## Smart push rules implemented

- Upcoming payment reminders
- Trial ending reminders
- Weekly summary pushes
- Still-using alerts
- Duplicate category savings alerts
- Cancellation nudges

## Duplicate prevention

The Edge Function checks `notification_logs` before sending.

Cooldowns:

- `upcoming_payment`: 24 hours
- `trial_ending`: 24 hours
- `weekly_summary`: 6 days
- `still_using`: 30 days
- `duplicate_category`: 7 days
- `cancellation_nudge`: 7 days

## Known limitations

- Premium gating on the server currently depends on `notification_preferences.premium_access`, which the app syncs from client subscription state
- Weekly summary timing is server-run based; final production timing should be aligned with your cron schedule
- iOS push still requires APNs and Apple Developer configuration before real delivery testing
- Local notifications remain the fallback path and should not be removed yet

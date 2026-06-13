# Bizoot iOS Setup

Bizoot is structurally prepared for iOS, but final iPhone/iPad validation still requires a Mac with Xcode.

## What is already prepared

- iOS project folder exists at `flutter_subscription_app/ios/`
- app display name is set to `Bizoot`
- bundle identifier is prepared as `com.bizoot.app`
- Info.plist includes user-facing descriptions for:
  - notifications
  - photo library profile-image selection
- Flutter assets such as:
  - `assets/images/bizoot_logo.png`
  - `assets/images/bizoot_app_icon.png`
  - `assets/brand_icons/`
  are bundled through Flutter and are available to iOS builds the same way they are on Android

## Mac / Xcode required

You need all of the following for final iOS setup:

1. A Mac
2. The latest stable Xcode
3. CocoaPods
4. An Apple Developer account

## Open the iOS project

From the Flutter project:

1. Run `flutter pub get`
2. Open `flutter_subscription_app/ios/Runner.xcworkspace` in Xcode

Use the `.xcworkspace` file, not `.xcodeproj`, so Flutter plugins load correctly.

## Bundle identifier

Bizoot is currently prepared with:

- `com.bizoot.app`

Verify this in Xcode:

1. Select the `Runner` target
2. Open the `Signing & Capabilities` tab
3. Confirm the bundle identifier is `com.bizoot.app`

If you need a different production identifier later, update it in Xcode and keep Flutter/service configs aligned.

## Signing

In Xcode:

1. Select the `Runner` target
2. Open `Signing & Capabilities`
3. Choose your Apple Team
4. Enable automatic signing unless you have a manual provisioning workflow

You may need to let Xcode create provisioning profiles.

## Notifications

Bizoot uses local reminders and is structured for push integrations later.

For iOS:

1. Keep the notification permission flow enabled in-app
2. If you plan to use APNs / Firebase Messaging later:
   - add the Push Notifications capability
   - add Background Modes if required for your final push design
   - add `GoogleService-Info.plist` if Firebase is enabled on iOS

Current `Info.plist` text is already prepared for notification permission prompts.

## Photo / profile image upload

Bizoot already supports profile-image selection from the gallery.

Prepared permission:

- `NSPhotoLibraryUsageDescription`

No extra Android-only logic is required for this feature on iOS.

## TestFlight readiness flow

Once Xcode signing is working:

1. Connect an iPhone or use an iOS Simulator for UI validation
2. Run the app from Xcode once
3. Archive via `Product > Archive`
4. Validate the archive
5. Upload to App Store Connect
6. Configure the app record in App Store Connect
7. Add internal testers
8. Distribute through TestFlight

## RevenueCat later

RevenueCat is intentionally not wired yet.

When you add it later for iOS:

1. Create the iOS app in RevenueCat
2. Add the iOS API key to the app config layer, never hardcoded in public code
3. Create the `premium` entitlement
4. Mirror the App Store products in RevenueCat
5. Replace the temporary premium override logic in the entitlement layer with live RevenueCat entitlement checks

## Risks before TestFlight

- Real iOS signing and provisioning have not been verified without a Mac
- APNs / Firebase Messaging for iOS still needs live Xcode-side validation if push is required
- Gallery permission prompt wording is prepared, but should still be tested on-device
- Safe-area behavior should be checked on:
  - notched iPhones
  - smaller iPhones
  - larger Pro/Max devices
- Store icon and launch visuals should be visually verified in a fresh install

## Recommended local commands before Xcode work

From `flutter_subscription_app/`:

```bash
flutter clean
flutter pub get
flutter analyze
flutter run
```

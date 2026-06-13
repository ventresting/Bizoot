# Bizoot Subscription Services Database

This project includes a centralized subscription services database for the Flutter app at:

- `flutter_subscription_app/assets/data/subscription_services.json`

It is loaded by:

- `flutter_subscription_app/lib/services/subscription_database_service.dart`

## What It Powers

- Auto service recognition while typing on Add Payment
- Suggested category mapping
- Suggested cancellation URL filling
- Suggested icon placeholder mapping
- Common billing frequency suggestions
- Duplicate-subscription intelligence support
- Future compatibility for smart notifications and insight generation

## Data Shape

Each entry follows this structure:

```json
{
  "id": "spotify",
  "name": "Spotify",
  "category": "Music & Audio",
  "aliases": ["spotify premium", "spotify family"],
  "website": "https://spotify.com",
  "cancelUrl": "https://www.spotify.com/account/subscription",
  "icon": "spotify",
  "color": "#1DB954",
  "commonBilling": "monthly",
  "averageMonthlyCost": 10.99,
  "tags": ["music", "streaming", "audio"]
}
```

## Lookup Helpers

`SubscriptionDatabaseService` provides:

- `loadDatabase()`
- `findServiceByName()`
- `fuzzyMatchService()`
- `findBestMatch()`
- `getCancelUrl()`
- `getCategory()`
- `getSuggestedIcon()`
- `getSuggestedPaymentCategory()`
- `getSuggestedFrequency()`

## Matching Strategy

The service database uses:

- lowercase normalization
- whitespace and punctuation stripping
- direct name matching
- alias matching
- lightweight fuzzy matching
- tag-aware scoring

If no service is recognized, Bizoot safely falls back to manual entry.

## Categories Covered

The dataset includes 200+ curated services across:

- Video Streaming
- Music & Audio
- AI Tools
- Productivity & Software
- Cloud Storage
- Fitness & Health
- Learning & Education
- Gaming
- VPN & Security
- Shopping & Delivery
- Finance & Business
- Social / Creator
- News & Media
- Developer Tools
- Utilities

## App Integration

Current integration is active on:

- Add Payment screen

When a known service is recognized, Bizoot can auto-suggest:

- payment category
- icon key
- common billing frequency
- cancellation URL
- average monthly cost

The same centralized service can also be reused later by:

- Dashboard grouping
- Cancellation Assistant
- Smart Notifications
- Money Insights
- Duplicate subscription detection

## Updating the Database

1. Add or edit entries inside `subscription_services.json`
2. Keep `id` values unique
3. Add aliases for common search phrases
4. Prefer official billing/account cancellation links where possible
5. Restart the app after changing the asset file

## Validation

After updating the database:

```bash
cd flutter_subscription_app
flutter pub get
flutter analyze
flutter run
```

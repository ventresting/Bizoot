# Bizoot Sync Audit

## Current Local-Only Risk Before Hardening

- `user_profiles`: local fallback existed, but no centralized conflict resolution.
- `user_settings`: local fallback existed, but no `updated_at` model field in app code for newest-wins merging.
- `notification_preferences`: local fallback existed, but no `updated_at` model field in app code for newest-wins merging.
- `recurring_payments`: local cache existed, but when Supabase was enabled the service still preferred direct cloud writes and could fail hard offline.
- `custom_subscription_services`: local cache existed, but there was no tombstone/deletion sync strategy.
- sync metadata: no unified `last synced`, `pending sync`, or `offline mode` status layer.

## Already Supabase-Backed

- `user_profiles`
- `user_settings`
- `notification_preferences`
- `recurring_payments`
- `custom_subscription_services`
- `price_history`
- push-notification device tables/functions

## Duplicate / Temporary Storage

- SharedPreferences keeps per-user local snapshots for:
  - profile
  - settings
  - notification preferences
  - recurring payments
  - custom services
- Supabase keeps the account-backed copies when configured.
- This duplicated storage is intentional for offline safety.

## Persistence Gaps Before Hardening

- no orchestration layer to merge local and remote consistently
- no centralized retry flow for offline writes
- deleted records could be at risk of reappearing without tombstones
- no user-facing sync status
- delete-account flow cleared local state but did not remove all remote data

## Hardening Added

- centralized `SyncService`
- newest-update-wins merge strategy using `updated_at`
- local-first persistence for offline safety
- tombstones for deleted payments and custom services
- sync status tracking:
  - syncing
  - offline mode
  - pending sync
  - last synced time
- stronger delete-account data removal for Bizoot-owned records

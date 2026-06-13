# Bizoot Final Device QA Checklist

## Purpose

Use this checklist to validate Bizoot on real devices before launch. It is focused on:

- iPhone small
- iPhone large / Pro Max
- iPad portrait
- iPad landscape
- Android small phones
- Android large phones
- Android tablets

This checklist is designed to catch:

- overflow
- clipped text
- broken localization
- awkward spacing
- dead actions
- incorrect trial and premium behavior
- misleading financial copy
- inconsistent responsive layouts

## Recommended Test Devices

### Apple

- iPhone SE / mini-size class
- iPhone 13/14/15 standard size class
- iPhone Pro Max / Plus size class
- iPad portrait
- iPad landscape

### Android

- Samsung A04 / A05 small-phone class
- standard Android mid-size phone
- large Android phone
- Android tablet portrait
- Android tablet landscape

## Global Checks

Run these on every device and in every supported language:

- English
- Danish
- German
- Spanish

### App-wide checks

- App launches without layout jump or broken first frame.
- No screen has bottom overflow.
- No title, button, or pill is clipped.
- Bottom navigation is fully visible and not cramped.
- Floating actions do not overlap important content.
- Cards do not stretch awkwardly on tablets.
- Long text wraps cleanly.
- No raw localization keys appear.
- No visible English remains in non-English modes except company names and user-entered text.
- Dates and month names localize correctly.
- Currency layout remains readable.
- No debug, payload, future-feature, or placeholder wording is visible.

## Authentication and Onboarding

### Auth screen

- Logo scales nicely on small phones.
- Hero text is readable on iPhones and Android small screens.
- Email and password fields fit cleanly.
- Create account / log in toggle is not clipped.
- Error snackbars display correctly in all languages.

### Onboarding

- Progress header fits on small phones.
- Step labels show real text, not localization keys.
- Country autocomplete is readable.
- Currency auto-selection helper does not truncate badly.
- Estimated subscriptions dropdown shows:
  - 2
  - 4
  - 6
  - 8
  - 10
- Finish setup button stays visible above the keyboard and safe area.

## Dashboard

### Hero card

- Monthly recurring spend fits on one visual block.
- Trend chip wraps cleanly if localized text becomes longer.
- Safe-to-spend wording is believable.
- If value is negative, wording should not imply money is safely available.
- Trial usage card should not show over-limit states incorrectly.
- Upgrade CTA fits on small phones.

### Health score card

- Score ring is not cropped.
- Score value and explanation fit in all languages.
- Risk line does not mix languages.
- CTA remains centered and readable.

### Alerts and Smart Insights

- Title and amount do not collide.
- Amount sits on its own line where needed.
- Insight titles are not truncated badly.
- Buttons remain aligned and tappable.
- Similar card patterns match visually across Dashboard and Reports.

### Life Essentials and Smart Control

- Stats fit cleanly in their cards.
- Labels do not break awkwardly on Samsung-size screens.
- Tablet layout does not look too wide or sparse.

## Calendar

### Calendar grid

- Dots/markers are visible but not overcrowded.
- Today highlight remains clear.
- Selected day highlight is visually obvious.
- Month switching is smooth.

### Selected-day event list

- Payment events show:
  - Balance Due
  - Upcoming Payment
- Status and date layout matches Subscriptions style.
- Red and green status treatment is visible.
- Buttons for View / Edit / Mark paid / Remind me fit correctly.

### Timeline

- Overdue and upcoming items both appear when expected.
- Timeline cards do not clip on small phones.
- Filters remain scrollable and readable.

## Subscriptions and Life Essentials

### Main list

- Service logo stays inside its glowing box.
- Long names like YouTube Premium display fully.
- Mark as paid button stays top-right and does not collide with names.
- Amount stays visually aligned.
- Due-state label uses two-line status/date rhythm.

### Trial limit behavior

- Trial users cannot add more than 5 active recurring items total.
- This includes:
  - subscriptions
  - rent
  - insurance
  - internet
  - phone
  - utilities
  - gym
  - loan
  - contract
- If limit is reached, upgrade flow opens instead of saving a 6th active item.
- Existing over-limit trial data should not linger incorrectly.

### Life Essentials

- House Rent and Apartment Rent appear under Rent.
- Essential tabs fit and scroll correctly.
- Renewals section only shows real renewal-style items.

## Add / Edit Payment

- Billing section appears before Basic details.
- Next payment date is the only main recurring billing date shown.
- Form fields remain readable on small phones and iPhones.
- Dropdowns open cleanly and are not clipped by safe areas.
- Save flow behaves correctly when trial limit is hit.
- Login details section uses polished wording:
  - Login Email
  - Username / Account Name
  - Sign-in Method
  - Password Hint
  - Recovery Email
  - Private Notes

## Payment Detail

- Mark as paid advances to the next cycle correctly.
- Due status is shown clearly.
- Documents section looks integrated and not tacked on.
- No backend-style notes appear.

## Reports

### Main report screen

- Screen opens at the top.
- Report range chips work and visibly update the responsive sections.
- Monthly spending trend does not show absurd percentages.
- Change chips disappear when there is no reliable comparison.
- Health score matches Dashboard current score.

### Insight cards

- Title and amount layout matches Dashboard.
- Buttons open real actions and are not dead.
- Category breakdown opens.
- Improve score opens the health detail flow.

### Visuals

- Donut chart colors remain readable.
- Legend labels fit.
- Trend chart does not overflow.
- Tablet layout remains centered and not overly stretched.

## Settings

### General settings

- Settings header and cards scale well on tablets.
- Language dropdown opens and displays correctly.
- Switching language updates the visible screen immediately.
- Logging out keeps the selected language on the auth screen.

### Premium section

- Trial status shows real text, not raw keys.
- Usage wording matches the actual app-wide active-item rule.
- Comparison bullets are readable.
- No backend wording remains.

### Cleanup checks

- No localization debug entry is visible.
- No duplicate privacy rows remain.
- No duplicate support rows remain.
- No preference rows remain that feel internal or unnecessary.

## Paywall and Premium

### Paywall visual checks

- No region-specific hardcoded price block is shown if pricing is not live.
- Get Premium button is centered and readable.
- Trial explanation is clear and consistent with the 5-item cap.
- Billing explanation reads naturally.

### Premium flow checks

- Purchase CTA does not feel broken or overly technical.
- Restore purchases message is user-facing and calm.
- If live billing is not connected, fallback messaging is understandable and non-technical.

## Document Vault

### Vault screen

- Document stat card is centered and symmetrical.
- Search and category filters fit on smaller devices.
- Document cards have enough spacing.
- Vault feels visually integrated with the rest of Bizoot.

### Document actions

- Open
- Replace
- Delete
- Link item
- View item

All actions should be tappable and not clipped.

## Localization Sweep

For each language:

- English
- Danish
- German
- Spanish

Check:

- Dashboard
- Calendar
- Subscriptions
- Reports
- Settings
- Auth
- Onboarding
- Paywall
- Add Payment
- Payment Detail
- Document Vault

Confirm:

- no raw localization keys
- no leftover English
- no broken plural strings
- no clipped translated pills
- no overlapping CTA text

## Insight Trust Audit

Use realistic data and edge cases:

- previous score exists
- no previous score exists
- recurring burden low
- recurring burden moderate
- recurring burden high
- safe to spend positive
- safe to spend negative
- one category dominates
- duplicate services exist
- no duplicates exist
- renewal risk exists
- no renewal risk exists

Confirm:

- percentages feel believable
- warning copy matches the actual condition
- savings copy is understandable
- no impossible score delta appears
- no impossible trend delta appears

## Final Launch Decision Gate

Bizoot is launch-ready when all of the below are true:

- No visual overflow on small Android phones.
- No broken or stretched layout on iPhones.
- No awkward wide empty layout on iPads or Android tablets.
- No untranslated or mixed-language boxes remain.
- Trial and premium messaging are consistent everywhere.
- No misleading safe-to-spend or score wording remains.
- No dead CTAs remain.
- No backend/debug/placeholder text remains visible.
- Purchase flow behavior is understood and acceptable for the current release state.

## Final Notes

If an issue is found, capture:

- device type
- orientation
- language
- screen name
- screenshot
- expected behavior
- actual behavior

That makes the final cleanup pass much faster and much more precise.


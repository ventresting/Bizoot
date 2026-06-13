# Bizoot Product Requirements Document

## 1. Product Overview

**Product name:** Bizoot  
**Category:** Premium recurring life management platform  
**Platforms:** Flutter mobile app, designed for Android first and structured for iOS parity  
**Primary positioning:** Bizoot helps people manage everything that recurs in their financial life, not just entertainment subscriptions.

Bizoot combines subscription tracking, life-essential bill management, smart financial analysis, renewal awareness, lightweight document storage, recurring calendar planning, and premium upgrade paths into one premium dark-fintech mobile experience.

The product is designed to feel more serious than a typical subscription tracker. Its role is to become the user's control center for:

- subscriptions
- rent
- utilities
- internet and phone bills
- insurance payments and renewals
- gym and memberships
- loans
- contracts
- free trials
- recurring account and sign-in details
- related documents

## 2. Vision

Bizoot should become the most elegant and practical recurring-life control app for modern consumers: one place to understand, organize, and improve every recurring obligation that quietly shapes monthly finances.

## 3. Core Product Promise

Bizoot helps users:

- see everything recurring in one place
- know what is due, overdue, renewing, or ending soon
- understand recurring financial pressure instantly
- reduce waste through smart insights and smart control
- store supporting details and documents cleanly
- move from reactive bill tracking to confident recurring-life management

## 4. Target Users

### Primary users

- young professionals managing many digital subscriptions
- renters handling monthly life obligations beyond streaming services
- international users who want a clean and premium recurring-expense app
- users with multiple recurring products who want reminders, clarity, and control

### Secondary users

- students managing tight budgets
- families tracking multiple household recurring charges
- expats and mobile professionals handling services across regions

## 5. Problem Statement

Most people do not struggle with one subscription. They struggle with the accumulation of recurring obligations spread across apps, invoices, email reminders, bank statements, screenshots, and memory.

Users commonly lose clarity around:

- how much they truly commit each month
- which services are wasteful
- which trials are about to convert
- when life-essential bills are due
- what contracts and renewals are approaching
- which documents belong to which recurring item
- how financially healthy their recurring setup actually is

## 6. Product Goals

### Business goals

- position Bizoot as more than a subscription app
- create a high-perceived-value premium product
- improve upgrade conversion through real value, not artificial restriction
- support international adoption through localization and flexible currencies

### User goals

- track all recurring obligations in one place
- reduce forgotten renewals, trial conversions, and hidden waste
- gain a stronger sense of control over recurring spending

## 7. Non-Goals

Bizoot is not intended to be:

- a full banking app
- a transactional bill-payment processor
- a personal chat assistant product
- a generic file vault
- a budgeting app for every category of day-to-day spending

## 8. Product Pillars

### 8.1 Recurring life visibility

Users should immediately understand what exists, what is due, and what matters.

### 8.2 Actionable financial control

Bizoot should do more than display data. It should point to savings, pressure, overlap, and risk.

### 8.3 Premium trust and polish

The product should feel elite, calm, and intentional, with strong visual hierarchy and no exposed backend-style clutter.

### 8.4 Local-first privacy

Sensitive user information should be handled conservatively, with transparent privacy messaging and local-first insight framing.

## 9. Core Navigation Structure

The app uses five primary tabs:

1. Dashboard
2. Calendar
3. Subscriptions
4. Reports
5. Settings

These tabs represent Bizoot's daily control loop:

- see current status
- check upcoming obligations
- manage recurring items
- analyze deeper trends and risks
- control account, premium, privacy, and preferences

## 10. Authentication and Entry Flow

### 10.1 Splash screen

Bizoot starts with a branded splash/loading experience while app state is initialized.

### 10.2 Authentication

Users can:

- sign in
- create an account

The authentication flow is integrated with localized copy and leads into onboarding for new accounts.

### 10.3 Onboarding

Onboarding establishes the user's baseline financial context:

- country
- currency
- monthly income
- estimated recurring item count
- financial goal

Onboarding configures dashboard and analysis behaviour and starts the trial state for new users.

## 11. Dashboard

The Dashboard is the home command center of Bizoot.

### 11.1 Monthly recurring spend hero

Displays:

- current monthly recurring spend total
- income commitment percentage
- trend vs previous period
- safe-to-spend amount
- next upcoming recurring item
- trial or premium usage summary

Purpose:

- gives an immediate top-level picture of recurring financial pressure

### 11.2 Health score preview

Displays:

- current health score out of 100
- distance from ideal score
- top risk driver
- CTA to view deeper analysis

Purpose:

- offers an easy-to-read measure of recurring financial health

### 11.3 Critical alerts and reminders

Shows high-priority items such as:

- high recurring burden
- duplicate services
- renewal risks
- urgent reminder states

Purpose:

- helps users quickly understand what deserves attention now

### 11.4 Life Essentials preview

Shows a compact summary of essential recurring obligations outside normal subscriptions, including:

- total essentials burden
- renewal count
- upcoming critical bill

Purpose:

- reinforces Bizoot's wider recurring-life value proposition

### 11.5 Smart Control preview

Shows a compact snapshot of:

- smart control score
- expected savings
- top control risk
- link to full Smart Control Center

Purpose:

- gives premium-feeling financial optimization visibility without overwhelming the home screen

### 11.6 Smart Insights preview

Shows top recommended actions such as:

- high recurring burden
- duplicate category overlap
- inactive or wasteful subscription opportunities
- cost concentration warnings

Purpose:

- turns passive tracking into actionable improvement

### 11.7 Upcoming Life Events preview

Shows the next few upcoming recurring events with a CTA to view the full calendar.

## 12. Calendar

Bizoot includes a unified recurring-life calendar, not just a subscription due-date view.

### 12.1 Monthly calendar view

The calendar displays event markers for:

- payment due dates
- overdue payments
- renewal dates
- contract end dates
- trial expirations
- reminder events

### 12.2 Event color system

Events use category-aware colors to improve scanability:

- subscriptions
- rent
- utilities
- insurance
- internet
- phone
- gym
- contracts

### 12.3 Selected-day event list

When a user taps a day, the app shows all events for that day with:

- service icon
- title
- amount
- event type
- status
- priority cues

### 12.4 Event actions

Available quick actions include:

- View
- Edit
- Mark as paid
- Remind me

### 12.5 Upcoming life events timeline

Below the calendar, Bizoot shows a rolling upcoming timeline for the next relevant recurring events.

### 12.6 Filters

Users can filter by event type group, such as:

- All
- Payments
- Renewals
- Trials
- Contracts
- Essentials
- Subscriptions

Purpose:

- the Calendar turns Bizoot into a recurring-life timeline rather than only a list manager

## 13. Subscriptions Tab and Life Essentials Hub

This tab is the main management center for recurring items.

### 13.1 Two-mode management structure

The area supports:

- standard subscriptions
- life essentials

### 13.2 Supported recurring item categories

Bizoot supports:

- Subscription
- Rent
- Utilities
- Insurance
- Internet
- Phone
- Gym
- Loan
- Membership
- Contract
- Other

### 13.3 Subscription cards

Each item card displays:

- premium brand or category icon
- service name
- category/frequency pills
- due status
- amount
- quick paid action

### 13.4 Due-state language

Recurring payment cards clearly differentiate:

- Balance Due
- Upcoming Payment

This improves urgency and reduces ambiguity.

### 13.5 Quick payment completion

Users can mark an item as paid directly from the card or detail flow, after which Bizoot advances the next due date based on billing frequency.

### 13.6 Life Essentials categorization

Examples:

- House Rent and Apartment Rent normalize into Rent
- essential bills are grouped clearly
- recurring obligations beyond streaming are first-class citizens

### 13.7 Document Vault integration

Documents related to recurring items can be linked from this area and browsed through the document system.

## 14. Add / Edit Recurring Item Flow

Bizoot's add/edit flow is designed to support both simple subscriptions and more serious recurring-life entries.

### 14.1 Basic item details

Fields include:

- service name
- amount
- category
- billing frequency
- next billing date
- status

### 14.2 Trial support

Users can configure:

- trial state
- trial end date
- conversion amount
- trial notes
- trial reminders

### 14.3 Renewal and contract support

Supported fields include:

- contract end date
- renewal-related information

### 14.4 Login details

For services where sign-in context matters, Bizoot supports:

- login email
- username / account name
- sign-in method
- password hint
- recovery email
- private notes

### 14.5 Cancellation and management

Users can save:

- cancellation URL
- management URL
- cancellation notes
- cancellation status

### 14.6 Document linking

Users can attach related files while creating or editing an item.

### 14.7 Brand and icon intelligence

Known services automatically map to uploaded logos through the shared brand icon system. Unknown services use premium fallback initials or category visuals.

## 15. Payment Detail Screen

Each recurring item has a rich detail view with:

- overview information
- billing details
- due-date status
- login details
- cancellation details
- document links
- edit access
- mark-as-paid action

Purpose:

- centralizes the full context of one recurring obligation

## 16. Reports

Reports provides deeper analysis than the Dashboard.

### 16.1 Range selection

Users can analyze data across:

- 3 months
- 6 months
- 12 months

### 16.2 Monthly spending trend

Shows:

- monthly recurring total movement
- latest value
- peak value
- relevant change indicators only when baseline comparisons are trustworthy

### 16.3 Category distribution

Provides a premium segmented donut visualization of recurring spend concentration by category.

### 16.4 Category comparison bars

Shows dominant categories side by side with amounts.

### 16.5 Financial intelligence center

Summarizes deeper recurring spending patterns and category pressure.

### 16.6 Health score analysis

Reports contains a deeper health score area with:

- current score
- explanation of risk driver
- health evolution chart
- improve-score flow

### 16.7 Smart insights in reports

Insight-style cards in Reports provide richer context for:

- burden pressure
- duplication
- biggest cost drivers
- savings opportunities
- category intelligence

### 16.8 Bottom sheets and deeper actions

Interactive CTAs open structured detail sheets instead of dead buttons.

## 17. Health Score System

The Bizoot Health Score is a recurring-financial-health score out of 100.

### 17.1 Purpose

It helps users understand whether their current recurring obligations are manageable, risky, or unhealthy.

### 17.2 Score behaviour

The score:

- is clamped between 0 and 100
- shows distance from ideal when no true history exists
- uses cleaner historical delta logic when comparisons are real

### 17.3 Inputs

The score is influenced by factors such as:

- recurring burden vs income
- concentration risk
- duplication
- trial pressure
- control and optimization opportunities

## 18. Smart Insights

Smart Insights is the recommendation layer of Bizoot.

### 18.1 Function

It identifies meaningful issues or opportunities from the user's recurring setup.

### 18.2 Example insight types

- high recurring burden
- duplicate category overlap
- dormant or underused subscriptions
- high concentration in one category
- largest recurring cost warnings

### 18.3 UX

Insight cards are used on:

- Dashboard
- Reports

Each includes:

- icon
- title
- amount or impact
- explanation
- relevant CTA

## 19. Smart Control

Smart Control is Bizoot's more advanced optimization layer.

### 19.1 Purpose

It gives users a higher-level control score and identifies where recurring obligations create structural pressure.

### 19.2 Components

- smart control score
- expected savings
- renewal risk detection
- overlap detection
- burden analysis
- yearly savings estimates

### 19.3 Smart Control Center

The full Smart Control Center expands this into a dedicated analysis screen.

### 19.4 Premium role

Smart Control is part of Bizoot's high-value premium identity and is a major differentiation layer.

## 20. Document Vault

Bizoot includes a document feature designed around recurring-life context, not generic file storage.

### 20.1 Purpose

Users can store and access files related to recurring obligations such as:

- rental documents
- insurance papers
- contract files
- membership documents
- billing-related files

### 20.2 Document actions

Supported actions include:

- attach
- view
- replace
- delete
- link to recurring item

### 20.3 Vault panel

The vault presents a premium-styled documents overview inside the management area.

### 20.4 Detail screen integration

Documents can be accessed directly from item detail screens.

## 21. Notifications and Reminders

Bizoot supports both system notifications and recurring-specific reminder logic.

### 21.1 Standard reminders

Users can configure reminder timing such as:

- same day
- one day before
- three days before
- seven days before

### 21.2 Supported reminder cases

- upcoming payment due
- overdue recurring item
- trial ending soon
- renewal risk
- contract end date
- selected calendar reminders

### 21.3 Notification settings

Settings allow users to control reminder behavior without exposing backend-style technical details.

## 22. Brand Logo and Icon System

Bizoot includes a premium brand identity system for known services.

### 22.1 Known brand support

Known providers can display premium visual brand logos from local assets.

### 22.2 Alias matching

The resolver supports aliases such as:

- Netflix / Netflix Premium
- Spotify / Spotify Family
- YouTube / YouTube Premium / YouTube Music
- Amazon Prime / Prime Video
- ChatGPT / OpenAI
- Google One / Google storage
- Microsoft 365 / Office 365

### 22.3 Fallbacks

If a logo does not exist, Bizoot shows:

- initials
- category-based fallback styling
- premium glow and border treatment

### 22.4 Generic recurring icons

Non-company categories such as Rent, Utilities, Gym, Insurance, and Contract are also supported through uploaded icons and color mapping.

## 23. Premium and Monetization

Bizoot uses a premium model with a visible but not overly hostile trial experience.

### 23.1 Trial model

- trial length: 7 days
- during trial: premium features are visible and usable
- trial users still have a cap of 5 active recurring items total

### 23.2 Item limit

The 5-item cap applies across all active recurring items, including:

- subscriptions
- rent
- insurance
- internet
- utilities
- phone
- gym
- other recurring items

### 23.3 Premium unlock

Premium unlocks:

- unlimited recurring items
- premium analysis depth
- broader control features
- stronger long-term value proposition

### 23.4 Post-trial behaviour

Non-premium users remain limited, while the paywall and subscription-limit flows encourage upgrade.

## 24. Subscription Limit Experience

When the cap is reached:

- users see upgrade prompts
- add flow is blocked from adding more than the allowed number
- the UI reflects usage against the limit

This exists to create a clear monetization path while preserving product value during the trial.

## 25. Localization

Bizoot supports full-app localization with:

- English
- Danish
- German
- Spanish

### 25.1 Principles

- the whole app should change language, not only surface-level labels
- company names remain untranslated
- user-entered content remains untranslated
- device language is used on first launch when supported
- the selected language persists after restart

### 25.2 Localized content areas

Localization covers:

- navigation
- onboarding
- dashboard
- calendar
- subscriptions
- reports
- settings
- smart control
- legal and privacy screens
- document areas
- notifications text where applicable

## 26. Privacy, Security, and AI Positioning

Bizoot intentionally avoids alarming or overly technical privacy UX.

### 26.1 User-facing privacy stance

The app communicates that Bizoot uses local insights to help analyze recurring spending and that sensitive account details are not used casually for insights.

### 26.2 Simplified privacy settings

Settings consolidate privacy-related areas into a cleaner combined experience rather than exposing scattered internal-style sections.

### 26.3 AI handling

Roadmap-style or backend payload wording is removed from normal user-facing UI.

## 27. Support and Legal

Bizoot includes user-facing support and legal coverage through:

- contact support
- privacy policy
- terms of service
- about Bizoot
- subscription terms

These screens are designed to be polished and readable rather than feeling like raw placeholders.

## 28. Data and Sync Architecture

Bizoot supports local-first behavior with optional cloud-backed syncing.

### 28.1 Core data entities

Primary entities include:

- user profile
- user settings
- recurring payment
- notification preferences
- calendar event
- custom subscription service
- user document
- weekly report snapshot

### 28.2 Local persistence

Shared preferences and local caches support offline-friendly behavior.

### 28.3 Cloud sync

Supabase-backed structures support:

- recurring items
- settings
- profile data
- documents
- custom services

### 28.4 Push and local notifications

The app integrates local notifications and Firebase messaging.

## 29. Recurring Item State Logic

Bizoot distinguishes between:

- active
- inactive
- cancelled

This is important for:

- limits
- calendar appearance
- health score
- reminders
- smart insights

## 30. Paid-State Logic

Users can explicitly mark items as paid.

When this happens:

- the item remains controlled by its billing frequency
- the next due date advances automatically
- overdue items remain visible until the user confirms payment

This protects trust and avoids silent date shifting.

## 31. UX Principles

The Bizoot UX system should remain:

- premium
- dark-fintech
- calm
- non-technical in public UI
- highly scannable
- mobile-safe on smaller Android screens

### 31.1 Visual style

- glowing cards
- rounded premium containers
- strong hierarchy
- clean button language
- consistent icon treatment

### 31.2 Interaction style

- important actions should be obvious
- no dead buttons
- no roadmap clutter
- no raw data previews
- no placeholder features shown to normal users

## 32. Performance and Device Requirements

Bizoot should behave cleanly on smaller devices such as Samsung A04/A05 class screens.

Requirements include:

- no bottom overflow
- no clipped labels
- no floating-nav obstruction
- responsive text treatment for long titles and amounts
- safe spacing for localized strings

## 33. Success Criteria

Bizoot is successful when a user can:

- understand their recurring financial exposure within seconds
- add both subscriptions and essentials cleanly
- trust the due and renewal timeline
- see what to cut, improve, or watch
- feel the app is premium enough to justify upgrading

## 34. Key Product Differentiators

Bizoot is differentiated by combining:

- subscriptions and life essentials in one product
- recurring calendar intelligence
- health score plus smart control
- premium recurring-item detail storage
- document support
- strong localization
- polished premium UI instead of generic utility-app presentation

## 35. Risks and Product Watchouts

### 35.1 Over-complexity

Because Bizoot is broader than a simple subscription app, the interface must remain clean and not feel enterprise-heavy.

### 35.2 Trust

Features like password hint storage, AI messaging, and notifications must stay calm, privacy-aware, and non-alarming.

### 35.3 Monetization tension

The 5-item trial cap must feel fair rather than punitive.

### 35.4 Insight credibility

Financial percentages, score changes, and savings claims must remain believable and technically accurate.

## 36. Premium 10/10 Product Standard

The elite version of Bizoot should be judged by whether it feels:

- beautiful enough to impress at first glance
- useful enough to keep open weekly
- trustworthy enough to hold important recurring information
- smart enough to uncover waste
- broad enough to manage real life, not just streaming services

If Bizoot delivers those five outcomes consistently, it becomes more than a subscription tracker. It becomes a recurring life operating system.

# Web → Mobile Feature Parity Plan

Status: **In Progress**
Created: 2026-03-16

## Legend
- [ ] Not started
- [~] In progress
- [x] Done

---

## 1. Subscriptions & Billing (CRITICAL)

The mobile app has **zero** subscription/billing infrastructure. This is the biggest gap.

### 1.1 API Layer
- [x] Create `src/api/subscriptions/index.ts` — fetch subscription status, checkout, cancel, reactivate, retry payment
- [x] Create `src/api/subscriptions/types.ts` — `SubscriptionStatus`, `PlanTier` types
- [x] Add subscription status endpoint call (`GET /subscriptions/status`)

### 1.2 Subscription Store
- [x] Create `src/stores/useSubscriptionStore.ts` (Zustand) — planTier, swipesRemaining, swipesLimit, status
- [x] Fetch subscription status on app start (after auth)
- [ ] Re-fetch after checkout completion

### 1.3 Upgrade Flow (RevenueCat or direct Paddle)
- [x] Decide approach: RevenueCat (IAP) vs Paddle checkout webview vs deep link to web billing → **deep link to web billing**
- [x] Implement upgrade/checkout screen or modal → `UpgradeModal` opens web billing via `Linking.openURL`
- [ ] Handle purchase verification callback

### 1.4 Plan Tier Awareness
- [x] Expose `planTier` and `isFreePlan` from subscription store
- [x] Wire into discover, matches, notifications

---

## 2. Swipe Quota Enforcement

Web enforces swipe limits for free-tier users (5/day). Mobile has no limit.

### 2.1 Backend Already Ready
- [x] Backend `MatchesController.swipe()` enforces quota (patched in web session)
- [x] Backend returns `swipesRemaining` in swipe response

### 2.2 Mobile Client
- [x] Read `swipesRemaining` from swipe API response and update subscription store
- [x] Show swipe counter UI (e.g. `3/5 swipes left` pill above card stack)
- [x] When `swipesRemaining === 0`: show upgrade modal on swipe attempt
- [x] Handle 429 (rate limit) response — show rate limit message
- [ ] Keyboard/gesture still works but triggers snap-back when depleted (card snap-back animation not yet implemented — swipe is blocked instead)

### 2.3 Upgrade Modal (Discover)
- [x] Create `UpgradeModal` component (reusable)
- [x] Show on: depleted swipe attempt, locked match tap
- [x] Content: lock icon, title, description, "Upgrade Now" button, "Maybe Later" dismiss
- [x] "Upgrade Now" navigates to billing/checkout flow (web deep link)

---

## 3. Matches Plan-Gating

Web blurs all match cards for free-tier users. Mobile shows everything.

### 3.1 Match List Screen
- [x] Check `planTier` from subscription store
- [x] If `free`: render all MatchCards with blur (locked prop — blurred avatar, hidden name, lock icon)
- [x] Add lock overlay on blurred cards (lock icon + "Upgrade to see matches" badge)
- [x] Tap on blurred card → open UpgradeModal instead of navigating to detail

### 3.2 Match Detail Screen
- [x] If `free` plan: block navigation, show upgrade modal instead
- [x] (Backend already blocks via `@RequiresPlan('pro', 'business')`)

---

## 4. Notifications Plan-Gating

Web blurs business name in "new_match" notifications for free users.

### 4.1 Notification Rendering
- [x] Check — no notification list UI on mobile (SSE only, no screen to gate)
- [x] Documented as N/A — notifications are SSE-based with toast, no list screen

---

## 5. Settings (Partial)

Mobile has only language switcher. Web has password change + profile editing.

### 5.1 Password Change Screen
- [x] Create `app/settings/password.tsx`
- [x] Form: current password, new password, confirm password
- [x] API call: `PATCH /users/settings/password` (already exists in backend)
- [x] Validation: min 12 chars, match confirmation (Zod + React Hook Form)
- [x] Success/error feedback (Alert)

### 5.2 Profile Settings Screen
- [x] Create `app/settings/profile.tsx`
- [x] Form: name (editable), email (read-only)
- [x] API call: `PATCH /users/settings/profile` (already exists in backend)

### 5.3 Settings Navigation
- [x] Add "Change Password" and "Edit Profile" links in `app/(tabs)/more.tsx`

---

## 6. Push Notifications (Enhancement)

Web uses SSE only. Mobile also uses SSE but should add native push.

### 6.1 Expo Push Notifications
- [ ] Register for push notifications via `expo-notifications`
- [ ] Send push token to backend (`POST /notifications/register-device`)
- [ ] Handle notification tap (deep link to relevant screen)
- [ ] Background notification handling

---

## 7. CSRF Token (NOT NEEDED)

Mobile uses Bearer token auth via SecureStore. CSRF is a browser-specific concern.
Native apps are not vulnerable to CSRF attacks.

- [x] Not applicable — no action needed

---

## 8. Centralized API Fetch Wrapper

Web created `apiFetch()` with auto CSRF. Mobile already has interceptor-based auth.

- [x] Mobile already has `_token.ts` interceptor for Bearer token + auto-refresh on 401

---

## 9. Admin Panel (DEFERRED)

Web has admin panel for user/business management. Not typical for mobile apps.

- [x] Defer — admin functionality stays web-only (standard practice)

---

## 10. i18n Keys Sync

Web added new keys for upgrade prompts. Mobile needs matching keys.

### 10.1 New Keys to Add
- [x] `discover.swipesLeft` / `discover.noSwipesLeft` / `discover.upgradeForMore`
- [x] `discover.upgradeToContinue` / `discover.upgradeModalDesc`
- [x] `discover.upgradeNow` / `discover.maybeLater`
- [x] `matches.upgradeToSeeMatches` / `matches.upgradeMatchesDesc`
- [x] `matches.upgradeNow` / `matches.maybeLater`
- [x] Add to all 6 locale files: en, uk, it, es, fr, bg

---

## Priority Order

| Priority | Feature | Effort | Impact | Status |
|----------|---------|--------|--------|--------|
| P0 | Subscription API layer + store | Medium | Unlocks everything | **Done** |
| P0 | Swipe quota enforcement | Medium | Revenue protection | **Done** |
| P0 | Matches plan-gating (blur) | Small | Revenue protection | **Done** |
| P1 | Upgrade modal (reusable) | Small | Conversion | **Done** |
| P1 | Notifications blur | Small | Consistency | **N/A** (no UI) |
| P1 | i18n keys sync | Small | Consistency | **Done** |
| P2 | Settings screens | Medium | Completeness | **Done** |
| P3 | Push notifications | Large | UX improvement | Not started |
| Deferred | Admin panel | Large | Not typical for mobile | Deferred |

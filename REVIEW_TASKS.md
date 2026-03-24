# Code Review Tasks -- Notifications Feature (Mobile) -- 2026-03-23

## Legend
- [ ] Pending
- [~] In Progress
- [x] Done

---

## P0 Critical
- [ ] **[CR-N01]** Fix duplicate `AppNotification` type -- store version missing `body` field (`src/stores/useNotificationStore.ts:3` vs `src/shared/api/notifications.ts:3`)
  - Risk: type drift, `body` silently absent from store-typed consumers
  - Assignee: --
  - Due: before merge

- [ ] **[CR-N02]** Add error handling to `handleMarkAllRead` -- API failure is silently swallowed (`app/(tabs)/notifications.tsx:107-111`)
  - Risk: user presses button, nothing happens, no feedback
  - Assignee: --
  - Due: before merge

- [ ] **[CR-N03]** Add error handling to `handleNotificationPress` -- API failure blocks navigation (`app/(tabs)/notifications.tsx:113-133`)
  - Risk: user taps notification, mark-read fails, navigation never fires
  - Assignee: --
  - Due: before merge

## P1 Warning
- [ ] **[CR-N04]** Type `notification.type` as union instead of `string` (`src/stores/useNotificationStore.ts:4`)
  - Risk: no exhaustive type checking on switch statements

- [ ] **[CR-N05]** Add runtime validation for `metadata.entityId` cast (`app/(tabs)/notifications.tsx:119`)
  - Risk: non-string entityId could break router.push

- [ ] **[CR-N06]** Extract shared `formatRelativeTime` -- duplicated 3rd time (`app/(tabs)/notifications.tsx:13-21`)
  - Risk: DRY violation, existing copy at `src/features/chat/utils/formatRelativeTime.ts`

- [ ] **[CR-N07]** Rename `count` interpolation variable in i18n calls to avoid i18next reserved word (`app/(tabs)/notifications.tsx:17-20`)
  - Risk: pluralization logic triggered unexpectedly

- [ ] **[CR-N08]** Pass `t` function as prop to `NotificationRow` instead of calling `useTranslation()` per row (`app/(tabs)/notifications.tsx:38`)
  - Risk: performance overhead in FlashList

- [ ] **[CR-N09]** Add `overrideItemLayout` to FlashList per v2 convention (`app/(tabs)/notifications.tsx:161`)
  - Risk: visual glitches during fast scroll

- [ ] **[CR-N10]** Extract `renderItem` to `useCallback` to prevent FlashList re-renders (`app/(tabs)/notifications.tsx:164`)
  - Risk: unnecessary re-renders of all visible items

- [ ] **[CR-N11]** Use individual Zustand selectors instead of destructuring full store (`app/(tabs)/notifications.tsx:96`)
  - Risk: unnecessary re-renders on unrelated store changes (e.g., isConnected)

- [ ] **[CR-N12]** Verify `BackButton` has accessibility props (`app/(tabs)/notifications.tsx:139`)
  - Risk: inaccessible navigation

- [ ] **[CR-N13]** Expand test coverage -- missing `isAuthenticated=false`, `Platform.OS='web'`, cleanup scenarios (`src/shared/hooks/__tests__/useNotificationSSE.test.ts`)
  - Risk: untested edge cases

- [ ] **[CR-N14]** Replace hardcoded colors `#2563EB` and `#9ca3af` with theme constants (`app/(tabs)/notifications.tsx:56,82`)
  - Risk: colors don't adapt to dark/light mode for icon elements

## P2 Suggestion
- [ ] **[CR-N15]** Wrap `NotificationRow` in `React.memo` for FlashList optimization (`app/(tabs)/notifications.tsx:37`)

- [ ] **[CR-N16]** Extract inline components to `src/features/notifications/components/` (`app/(tabs)/notifications.tsx`)
  - 5 definitions in one file violates one-component-per-file rule

- [ ] **[CR-N17]** Clarify badge intent -- `unreadCount` badge is on chat tab but notifications are a hidden tab (`app/(tabs)/_layout.tsx:52`)

- [ ] **[CR-N18]** Replace `as never` casts on `router.push` with typed routes (`app/(tabs)/notifications.tsx:122,125,127`)

---

## Previously Open (from prior reviews)

- [ ] **[CR-M10]** Avatar 112dp too large for list card
- [ ] **[CR-M11]** Redundant opacity (NativeWind + inline style)
- [ ] **[CR-M12]** Hardcoded English fallback `'Business logo'` in accessibilityLabel
- [ ] **[CR-M13]** Reorder logout: clear cache before clearing tokens
- [ ] **[CR-M02]** Hardcoded `placeholderTextColor="#9ca3af"` in settings screens
- [ ] **[CR-M03]** `fetchStatus` in useSubscriptionStore has no error handling
- [ ] **[CR-M04]** API error messages shown to user are always English
- [ ] **[CR-M05]** Settings screens share ~40 lines of identical layout boilerplate
- [ ] **[CR-M06]** MenuRow touch target may be under 48px
- [ ] **[CR-M07]** Magic number `10_000` in bounds check
- [ ] **[CR-M08]** `discoverService.swipe` monkey-patches Error with `status`

## Good Practices Observed

- [x] Zustand store uses O(1) delta-based unreadCount tracking
- [x] SSE hook handles auth refresh, exponential backoff, Last-Event-ID reconnection
- [x] `accessibilityRole` and `accessibilityLabel` consistently applied on interactive elements
- [x] Dark mode NativeWind classes used throughout
- [x] Unread badge caps at 99+ in DashboardHeader
- [x] `useCallback` properly applied on async handlers in NotificationsScreen
- [x] `testID` attributes present on DashboardHeader for E2E testing
- [x] `prependNotification` deduplicates by ID to prevent SSE duplicate events

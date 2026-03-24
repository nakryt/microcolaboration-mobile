# Implementation Plan: Push Notifications Screen & SSE Integration

**Status:** In Progress
**Started:** 2026-03-23
**Task:** Implement push notifications on mobile device — connect SSE real-time stream, build notifications list screen, wire up DashboardHeader navigation
**Branch:** main

---

## Progress

- Phase 0: Planning [x]
- Phase 1: Implementation [x]
- Phase 2: Code Review + Security Audit (parallel) [x]
- Phase 3: Fixes [x] (P0 all fixed)

---

## What already exists (do NOT rebuild)

| File | Status |
|------|--------|
| `src/shared/services/pushNotifications.ts` | ✅ Complete — permission request, Expo token, Android channel, deviceId |
| `src/shared/hooks/usePushNotifications.ts` | ✅ Complete — token registration, AppState re-register, badge clear, tap handler, killed-state |
| `src/shared/api/notifications.ts` | ✅ Complete — list, markRead, markAllRead, registerDevice, unregisterDevice |
| `src/stores/useNotificationStore.ts` | ✅ Complete — notifications[], unreadCount, prependNotification, markAsRead, setConnected |
| `src/shared/hooks/useSSE.ts` | ✅ Complete — fetch-based SSE, auth headers, exponential backoff, Last-Event-ID |
| `app/_layout.tsx` | ✅ Already calls `usePushNotifications()` |
| `app/(tabs)/_layout.tsx` | ✅ Already shows badge on chat tab from store |
| `app.config.ts` | ✅ expo-notifications plugin, EAS projectId from env |
| `src/features/dashboard/components/DashboardHeader.tsx` | ⚠️ Has bell icon + badge but `onPress` shows "coming soon" toast |

---

## Phase 1: Implementation Tasks

### 1. `useNotificationSSE` hook
**File:** `src/shared/hooks/useNotificationSSE.ts`

- Wraps `useSSE('/notifications/stream')` with `enabled: isAuthenticated`
- On each SSE message: calls `prependNotification(notification)` on the store
- Syncs `setConnected(isConnected)` to the store
- Skips on web (`Platform.OS !== 'ios' && Platform.OS !== 'android'`)

### 2. Mount `useNotificationSSE` in dashboard screen
**File:** `app/(tabs)/dashboard.tsx`

- Add `useNotificationSSE()` call

### 3. Notifications screen
**File:** `app/(tabs)/notifications.tsx` (hidden tab — not shown in tab bar)

- `SafeAreaView` with header "Notifications" + "Mark all read" button (only visible when unread > 0)
- `FlashList` of notification rows:
  - Unread: white bg + left blue border accent
  - Read: gray-50 bg
  - `title`, relative timestamp (e.g. "2h ago"), type icon
  - Tap → `markRead(id)` → navigate based on `type` (match, chat, collaboration)
- Empty state: bell icon + "No notifications yet" text
- `notificationsApi.list()` on mount to hydrate initial data, store for local state

### 4. Update DashboardHeader navigation
**File:** `src/features/dashboard/components/DashboardHeader.tsx`

- Change `onPress` from "coming soon" toast to `router.push('/(tabs)/notifications')`

### 5. Register notifications tab in `(tabs)/_layout.tsx`
**File:** `app/(tabs)/_layout.tsx`

- Add `<Tabs.Screen name="notifications" options={{ href: null }} />` — hidden from tab bar but accessible via push navigation

### 6. i18n keys (all 6 locales)
Add to `notifications` namespace: `title`, `empty`, `emptySubtitle`, `markAllRead`, `loadError`, `retry`, `justNow`, `minutesAgo`, `hoursAgo`, `daysAgo`

### 7. Tests
- `src/shared/hooks/__tests__/useNotificationSSE.test.ts`
- `src/features/notifications/__tests__/NotificationsScreen.test.tsx`

---

## Phase 2: Review Findings

| Priority | Issue | File:Line | Status |
| -------- | ----- | --------- | ------ |
| P0 | Duplicate `AppNotification` type — `body` field missing in store vs API | `useNotificationStore.ts:3` vs `notifications.ts:3` | Pending |
| P0 | `handleMarkAllRead` has no error handling — silent failure, no user feedback | `notifications.tsx:107-111` | Pending |
| P0 | `handleNotificationPress` no error handling — API failure blocks navigation | `notifications.tsx:113-133` | Pending |
| P0 (security) | Open redirect via unvalidated `entityId` in `router.push` | `notifications.tsx:125,128` | Pending |
| P1 | `metadata` cast to `{entityId?:string}` without runtime type check | `notifications.tsx:119` | Pending |
| P1 | `count` is reserved in i18next — triggers pluralization; missing plural keys | `notifications.tsx:17-20` | Pending |
| P1 | Zustand store destructured without selector — unnecessary re-renders | `notifications.tsx:96` | Pending |
| P1 | Inline `renderItem` creates new closure on every render — all rows re-render | `notifications.tsx:164` | Pending |
| P1 | FlashList v2 missing `overrideItemLayout` — visual glitches on fast scroll | `notifications.tsx:161` | Pending |
| P1 | `useTranslation()` called per FlashList row | `notifications.tsx:38` | Pending |
| P1 | Hardcoded colors `#2563EB`, `#9ca3af` bypass theme system | `notifications.tsx:56,82` | Pending |
| P1 | Test coverage minimal — missing `isAuthenticated=false`, `Platform=web`, cleanup | `useNotificationSSE.test.ts` | Pending |
| P1 (security) | `handleMarkAllRead`: store mutated before API success — state diverges on failure | `notifications.tsx:107-111` | (covered by P0 fix) |
| P1 (security) | SSE `eventId` not sanitized before use as `Last-Event-ID` header | `useSSE.ts:173` | Pre-existing |
| P2 | `formatRelativeTime` duplicated (3rd copy in codebase) | `notifications.tsx:13-21` | Pending |
| P2 | `NotificationRow` not wrapped with `React.memo` | `notifications.tsx:37` | Pending |
| P2 | `as never` casts on `router.push` hide type errors | `notifications.tsx:122,125,127` | Pending |

---

## Files Created/Modified

| File | Action | Status |
| ---- | ------ | ------ |
| `src/shared/hooks/useNotificationSSE.ts` | Create | [ ] |
| `src/shared/hooks/__tests__/useNotificationSSE.test.ts` | Create | [ ] |
| `app/(tabs)/notifications.tsx` | Create | [ ] |
| `app/(tabs)/_layout.tsx` | Modify — add hidden notifications tab | [ ] |
| `app/(tabs)/dashboard.tsx` | Modify — mount useNotificationSSE | [ ] |
| `src/features/dashboard/components/DashboardHeader.tsx` | Modify — onPress navigates | [ ] |
| `src/shared/i18n/locales/*.json` | Modify — add notifications keys (6 files) | [ ] |

---

## Completion Checklist

- [ ] All screens/components implemented
- [ ] TypeScript compiles clean (`npx tsc --noEmit`)
- [ ] No P0 issues
- [ ] P1 issues resolved or accepted by user
- [ ] Tests written and passing
- [ ] Accessibility verified

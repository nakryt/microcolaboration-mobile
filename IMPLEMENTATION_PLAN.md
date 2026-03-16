# Implementation Plan: Push Notifications

**Status:** In Progress
**Started:** 2026-03-16
**Task:** Implement native push notifications — permission request, token registration, notification tap handling, background handling (WEB_PARITY_PLAN section 6)
**Branch:** main

---

## Progress

- Phase 0: Planning [x]
- Phase 1: Implementation [ ]
- Phase 2: Code Review + Security Audit (parallel) [ ]
- Phase 3: Fixes [ ]

---

## Context

- `expo-notifications` already installed and in `app.config.ts` plugins
- SSE notifications already working (real-time via `useNotificationStore` + EventSource)
- Backend has `GET /notifications`, `POST /notifications/read`, `GET /notifications/stream`
- Backend does NOT have a push token registration endpoint — needs `POST /notifications/register-device`
- Existing store: `useNotificationStore` with AppNotification type

## Phase 1: Implementation Tasks

### Backend (NestJS — separate repo `api/`)

- [ ] Create `push_tokens` table (device_id, push_token, platform, business_id, created_at, updated_at)
- [ ] Add `POST /notifications/register-device` endpoint — upsert push token by device_id
- [ ] Add `DELETE /notifications/unregister-device` endpoint — remove token on logout
- [ ] Integrate Expo Push API (`expo-server-sdk`) — send push when creating notification
- [ ] Add push sending logic to existing notification creation flow (alongside SSE)

### Mobile Setup & Permissions

- [ ] Create `src/shared/services/pushNotifications.ts` — permission request, token retrieval, listeners
- [ ] Request notification permission on first app launch (after auth)
- [ ] Get Expo push token via `Notifications.getExpoPushTokenAsync()`
- [ ] Register token with backend via `POST /notifications/register-device`
- [ ] Re-register token on app foreground (token can rotate)

### Notification Handling

- [ ] Handle foreground notifications — show in-app (already handled by SSE, suppress duplicate)
- [ ] Handle background/killed notification tap — deep link to relevant screen
- [ ] Parse notification data payload for navigation: `{ type, entityId }` → route mapping
- [ ] Route mapping: match → `/matches`, chat → `/chat/{id}`, collaboration → `/collaborations/{id}`

### Lifecycle & Cleanup

- [ ] Unregister push token on logout (`DELETE /notifications/unregister-device`)
- [ ] Handle token refresh (Expo token can change)
- [ ] Badge count management (set/clear)

### Styling & Theme

- [ ] No new UI components needed — push uses system notification tray
- [ ] In-app notifications already styled via existing notification UI

### Accessibility

- [ ] Permission request uses clear explanatory text (i18n)
- [ ] Deep-linked screens maintain existing accessibility

### i18n

- [ ] Add keys: `notifications.pushPermissionTitle`, `notifications.pushPermissionMessage` (6 locales)

### Testing

- [ ] Unit test: push token registration API call
- [ ] Unit test: notification tap deep link routing logic
- [ ] Manual test: receive push when app backgrounded

---

## Phase 2: Review Findings

| Priority | Issue | File:Line | Status |
| -------- | ----- | --------- | ------ |
| —        | —     | —         | —      |

---

## Files Created/Modified

| File | Action | Status |
| ---- | ------ | ------ |
| `api/src/notifications/notifications.controller.ts` | Modify — add register/unregister endpoints | — |
| `api/src/notifications/notifications.service.ts` | Modify — add push sending logic | — |
| `api/src/notifications/dto/register-device.dto.ts` | Create — DTO for push token registration | — |
| `api/prisma/schema.prisma` (or equivalent) | Modify — add push_tokens table | — |
| `src/shared/services/pushNotifications.ts` | Create — push notification service | — |
| `src/shared/api/notifications.ts` | Modify — add registerDevice/unregisterDevice | — |
| `src/shared/hooks/usePushNotifications.ts` | Create — hook for setup + listeners | — |
| `app/_layout.tsx` | Modify — mount usePushNotifications | — |
| `src/stores/useAuthStore.ts` | Modify — unregister on logout | — |
| `src/i18n/locales/*.json` (x6) | Modify — add push permission keys | — |
| `WEB_PARITY_PLAN.md` | Modify — mark section 6 done | — |

---

## Completion Checklist

- [ ] All push notification infrastructure implemented
- [ ] TypeScript compiles clean (`npx tsc --noEmit`)
- [ ] No P0 issues
- [ ] P1 issues resolved or accepted by user
- [ ] Tests written and passing
- [ ] Accessibility verified

# Implementation Plan: Phase 1 Architecture

**Status:** In Progress
**Started:** 2026-03-09
**Task:** Phase 1 Architecture — fix CR-M01..CR-M20
**Branch:** main

---

## Progress

- Phase 0: Planning [x]
- Phase 1: Implementation [ ]
- Phase 2: Code Review + Security Audit (parallel) [x] ← prior session
- Phase 3: Fixes [ ]

---

## Existing Implementation Status

### Already resolved (no action needed)
- [x] CR-M01: Duplicate types — client.ts re-exports from `types/api`; useAuthStore imports from `types/auth`
- [x] CR-M02: `buildStreamUrl` token leak — already returns URL only, comment explains header auth
- [x] CR-M03: AuthProvider silently clears user — already only clears on 401, keeps state on network errors
- [x] CR-M05: Token refresh passes stale token — already passes `_freshToken` directly in retry
- [x] CR-M06: Hardcoded hex in tab layout — uses `tabColors.*` constants throughout
- [x] CR-M07: Hardcoded hex in Button — uses `buttonColors.*` constants

### Fixed in this phase

#### P1 — Important (8 fixes)
- [ ] CR-M04: Add `noUncheckedIndexedAccess: true` to `tsconfig.json`; fix any resulting type errors
- [ ] CR-M08: Migrate `Skeleton` from `react-native` `Animated` → `react-native-reanimated` `useSharedValue` + `withRepeat` + `withSequence` + `withTiming`
- [ ] CR-M09: `Button.children` typed `string` → `React.ReactNode` (allows icon buttons, composed content)
- [ ] CR-M10: Delete dead `useNetworkStatus.ts` + `useAppStore.ts` (isOnline never read anywhere)
- [ ] CR-M11: Add `accessibilityRole="header"` to screen-title `Text` elements in `chat.tsx`, `more.tsx`, `discover.tsx`, `matches.tsx`
- [ ] CR-M12: `NotificationStore.prependNotification` unreadCount O(n) → O(1) incremental update; same for `markAsRead`
- [ ] CR-M13: Create `ApiCallError` class with `status` field; throw from `apiCallUnwrap`; fix `QueryClient` retry to use `instanceof ApiCallError` + check `.status`
- [ ] CR-M14: Fix `Input` spread — move `{...props}` before `accessibilityLabel`/`accessibilityHint` so they can't be overridden

#### P2 — Suggestions (5 fixes)
- [ ] CR-M16: Add `transition={200}` + `placeholder={PLACEHOLDER_BLURHASH}` to `Avatar` `expo-image`
- [ ] CR-M17: Make `Skeleton` `width`/`height` props functional (apply via `style` prop)
- [ ] CR-M18: `biome.json` `noExplicitAny: "warn"` → `"error"`
- [ ] CR-M19: Remove duplicate `UserProfileResponse` inline type from `AuthProvider.tsx`; import from `@/shared/types/auth`
- [ ] CR-M20: Extract `AuthGate` component from `app/_layout.tsx` to `src/shared/providers/AuthGate.tsx`

#### P2 — Skipped (too large for this pass)
- [ ] CR-M15: Extract `ScreenLayout` — affects many screens, too broad for now

---

## Phase 2: Review Findings

| Priority | Issue | File:Line | Status |
| -------- | ----- | --------- | ------ |
| P0 | CR-M01: Duplicate type defs | client.ts, useAuthStore.ts | Already fixed |
| P0 | CR-M02: buildStreamUrl token leak | client.ts:178 | Already fixed |
| P0 | CR-M03: AuthProvider clears user on network err | AuthProvider.tsx:42-43 | Already fixed |
| P0 | CR-M04: tsconfig missing strict flags | tsconfig.json | Fixed |
| P0 | CR-M05: Token refresh stale token | client.ts:102 | Already fixed |
| P1 | CR-M06: Hardcoded hex in tab layout | _layout.tsx | Already fixed |
| P1 | CR-M07: Hardcoded hex in Button | Button.tsx | Already fixed |
| P1 | CR-M08: Skeleton uses Animated (JS thread) | Skeleton.tsx | Fixed |
| P1 | CR-M09: Button.children: string only | Button.tsx:47 | Fixed |
| P1 | CR-M10: useNetworkStatus dead code | useNetworkStatus.ts | Fixed (deleted) |
| P1 | CR-M11: No accessibilityRole="header" | placeholder screens | Fixed |
| P1 | CR-M12: prependNotification O(n) filter | useNotificationStore.ts:32 | Fixed |
| P1 | CR-M13: QueryClient brittle retry | query-client.ts:9-11 | Fixed |
| P1 | CR-M14: Input spreads props over accessibilityLabel | Input.tsx:28 | Fixed |
| P2 | CR-M15: Placeholder ScreenLayout duplication | various | Skipped |
| P2 | CR-M16: Avatar missing transition/placeholder | Avatar.tsx:44 | Fixed |
| P2 | CR-M17: Skeleton ignores width/height props | Skeleton.tsx:7-8 | Fixed |
| P2 | CR-M18: biome.json noExplicitAny warn | biome.json:16 | Fixed |
| P2 | CR-M19: UserProfileResponse inline | AuthProvider.tsx:11-16 | Fixed |
| P2 | CR-M20: AuthGate inside _layout.tsx | _layout.tsx:19-54 | Fixed |

---

## Files Created/Modified

| File | Action | Status |
| ---- | ------ | ------ |
| `tsconfig.json` | Modify (noUncheckedIndexedAccess) | — |
| `src/components/ui/Skeleton.tsx` | Modify (Reanimated, fix width/height) | — |
| `src/components/ui/Button.tsx` | Modify (ReactNode children) | — |
| `src/components/ui/Input.tsx` | Modify (spread order) | — |
| `src/components/ui/Avatar.tsx` | Modify (transition/placeholder) | — |
| `src/stores/useNotificationStore.ts` | Modify (O(1) unreadCount) | — |
| `src/stores/useAppStore.ts` | Delete (dead code) | — |
| `src/stores/index.ts` | Modify (remove useAppStore export) | — |
| `src/shared/hooks/useNetworkStatus.ts` | Delete (dead code) | — |
| `src/shared/api/client.ts` | Modify (add ApiCallError class) | — |
| `src/shared/lib/query-client.ts` | Modify (use ApiCallError instanceof) | — |
| `src/shared/providers/AuthProvider.tsx` | Modify (remove duplicate type) | — |
| `src/shared/providers/AuthGate.tsx` | Create (extract from _layout.tsx) | — |
| `app/_layout.tsx` | Modify (import AuthGate) | — |
| `app/(tabs)/chat.tsx` | Modify (accessibilityRole="header") | — |
| `app/(tabs)/more.tsx` | Modify (accessibilityRole="header") | — |
| `app/(tabs)/discover.tsx` | Modify (accessibilityRole="header") | — |
| `app/(tabs)/matches.tsx` | Modify (accessibilityRole="header") | — |
| `biome.json` | Modify (noExplicitAny → error) | — |
| `src/components/ui/__tests__/Skeleton.test.tsx` | Create | — |
| `src/components/ui/__tests__/Button.test.tsx` | Create | — |
| `src/stores/__tests__/useNotificationStore.test.tsx` | Create | — |

---

## Completion Checklist

- [ ] All CR-M fixes applied
- [ ] TypeScript compiles clean (`npx tsc --noEmit`)
- [ ] No P0 issues
- [ ] P1 issues resolved
- [ ] Tests written and passing
- [ ] Accessibility verified

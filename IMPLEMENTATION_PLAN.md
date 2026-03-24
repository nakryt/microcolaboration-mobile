# Implementation Plan: Tinder-Style Push Notification Soft Prompt

**Status:** Complete
**Started:** 2026-03-24
**Task:** Implement a soft prompt modal for push notifications with persistence, notification channels, and MIUI/Xiaomi manual settings fallback
**Branch:** current working branch

---

## Progress

- Phase 0: Planning [x]
- Phase 1: Implementation [x]
- Phase 2: Code Review + Security Audit (parallel) [x]
- Phase 3: Fixes [x]

---

## Phase 2: Review Findings

| Priority | Issue | Source | Status |
| -------- | ----- | ------ | ------ |
| P0 | `shouldShowPrompt` not reactive (uses `get()`) | CR-PP01 | Fixed |
| P0 | No double-tap guard on `onAccept` | CR-PP02 | Fixed |
| P0 | Push token logged in production | CR-PP03 | Fixed |
| P1 | i18n: hardcoded English strings | CR-PP05 | Fixed (6 locales) |
| P1 | MIUI: no auto-recheck after Settings return | CR-PP08 | Fixed (AppState listener) |
| P1 | Missing testID props | CR-PP09 | Fixed |
| P1 | Navigation without auth guard | CR-PP10 | Fixed |
| P1 | Device ID fallback predictable | SA-P1-1 | Fixed (crypto UUID) |
| P1 | entityId not validated | SA-P1-3 | Fixed (regex guard) |
| P1 | Error objects logged in production | SA-P1-4 | Fixed (__DEV__ guard) |

---

## Files Created/Modified

| File | Action | Status |
| ---- | ------ | ------ |
| `src/features/push-prompt/components/PushPromptModal.tsx` | Create | Done |
| `src/features/push-prompt/components/MiuiInstructionModal.tsx` | Create | Done |
| `src/features/push-prompt/hooks/usePushPrompt.ts` | Create | Done |
| `src/features/push-prompt/stores/usePushPromptStore.ts` | Create | Done |
| `src/features/push-prompt/index.ts` | Create | Done |
| `src/shared/services/pushNotifications.ts` | Modify — channels, split, secure deviceId | Done |
| `src/shared/hooks/usePushNotifications.ts` | Modify — tap-only, auth guard, entityId validation | Done |
| `app/(tabs)/_layout.tsx` | Modify — add usePushPrompt | Done |
| `src/shared/i18n/locales/en.json` | Modify — pushPrompt keys | Done |
| `src/shared/i18n/locales/uk.json` | Modify — pushPrompt keys | Done |
| `src/shared/i18n/locales/es.json` | Modify — pushPrompt keys | Done |
| `src/shared/i18n/locales/fr.json` | Modify — pushPrompt keys | Done |
| `src/shared/i18n/locales/it.json` | Modify — pushPrompt keys | Done |
| `src/shared/i18n/locales/bg.json` | Modify — pushPrompt keys | Done |

---

## Completion Checklist

- [x] Soft prompt modal implemented with animations
- [x] MIUI instruction modal implemented (Android)
- [x] MMKV persistence for prompt state
- [x] 3 notification channels created (matches, messages, default)
- [x] 7-day re-prompt logic working
- [x] Integration: prompt only shows after authentication
- [x] Notification tap handling preserved in root layout
- [x] TypeScript compiles clean (`npx tsc --noEmit`)
- [x] No P0 issues
- [x] P1 issues resolved
- [x] Accessibility verified (accessibilityRole, accessibilityLabel, testID)
- [x] Dark/light mode verified
- [x] i18n — 6 locales (en, uk, es, fr, it, bg)

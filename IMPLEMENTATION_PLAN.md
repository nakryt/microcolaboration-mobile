# Implementation Plan: Web Parity — Freemium Gating + Settings

**Status:** In Progress
**Started:** 2026-03-16
**Task:** Implement subscription-based freemium gating on mobile to match web, fix review issues, add Settings screens (password change + profile edit)
**Branch:** main

---

## Progress

- Phase 0: Planning [x]
- Phase 1: Freemium Gating Implementation [x]
- Phase 2: Code Review + Security Audit [x]
- Phase 3: P0 + P1 Fixes [x]
- Phase 4: Settings Screens [ ]

---

## Phase 1: Freemium Gating (DONE)

- [x] Subscription API layer (`src/api/subscriptions/`)
- [x] Subscription store (`src/stores/useSubscriptionStore.ts`)
- [x] UpgradeModal component (`src/components/shared/UpgradeModal.tsx`)
- [x] Swipe quota enforcement in discover
- [x] Matches plan-gating (blur + lock)
- [x] i18n keys in all 6 locales

## Phase 2: Review Findings

| Priority | Issue | File:Line | Status |
| -------- | ----- | --------- | ------ |
| P0 | Open redirect in UpgradeModal | UpgradeModal.tsx:25 | Fixed — hostname validation |
| P0 | Hardcoded color hex values | UpgradeModal.tsx, MatchCard.tsx | Fixed — `upgradeColors` constants |
| P0 | No zod validation on subscription API | subscriptions/index.ts | Fixed — zod schema |
| P1 | Screen reader leaks partner name (opacity-0) | MatchCard.tsx:70 | Fixed — text replaced + a11y hidden |
| P1 | discover.service.ts coupled to store | discover.service.ts:2 | Fixed — moved to useSwipe onSuccess |
| P1 | No language allowlist in UpgradeModal | UpgradeModal.tsx:26 | Fixed — SUPPORTED_LANGUAGES check |
| P1 | setSwipesRemaining no bounds check | useSubscriptionStore.ts:38 | Fixed — range guard |
| P1 | reactotron in prod dependencies | package.json:74 | Fixed — moved to devDependencies |

## Phase 4: Settings Screens

### 4.1 Password Change Screen
- [ ] Create `app/settings/password.tsx`
- [ ] Form: current password, new password, confirm password
- [ ] Zod validation: currentPassword min 1, newPassword min 12 max 128
- [ ] API call: `PATCH /users/settings/password`
- [ ] Success/error feedback (Alert)
- [ ] accessibilityRole + accessibilityLabel on all elements

### 4.2 Profile Settings Screen
- [ ] Create `app/settings/profile.tsx`
- [ ] Form: name (editable), email (read-only)
- [ ] Zod validation: name min 2 max 100
- [ ] API call: `PATCH /users/settings/profile`
- [ ] Success/error feedback

### 4.3 Settings Navigation
- [ ] Add "Change Password" and "Edit Profile" menu rows in `app/(tabs)/more.tsx`

### 4.4 i18n Keys
- [ ] Add settings.changePassword, settings.editProfile, settings.currentPassword, settings.newPassword, settings.confirmPassword, settings.passwordChanged, settings.profileUpdated, settings.passwordMinLength, settings.passwordsDoNotMatch to all 6 locale files

---

## Files Created/Modified

| File | Action | Status |
| ---- | ------ | ------ |
| `src/api/subscriptions/index.ts` | Create | [x] |
| `src/api/subscriptions/types.ts` | Create | [x] |
| `src/stores/useSubscriptionStore.ts` | Create | [x] |
| `src/components/shared/UpgradeModal.tsx` | Create | [x] |
| `src/features/discover/types/discover.types.ts` | Modify | [x] |
| `src/features/discover/services/discover.service.ts` | Modify | [x] |
| `src/features/discover/queries/useSwipe.ts` | Modify | [x] |
| `app/(tabs)/discover.tsx` | Modify | [x] |
| `app/(tabs)/matches.tsx` | Modify | [x] |
| `src/features/matches/components/MatchCard.tsx` | Modify | [x] |
| `src/shared/i18n/locales/*.json` (6 files) | Modify | [x] |
| `src/shared/constants/colors.ts` | Modify | [x] |
| `app/_layout.tsx` | Modify | [x] |
| `app/settings/password.tsx` | Create | [ ] |
| `app/settings/profile.tsx` | Create | [ ] |
| `app/(tabs)/more.tsx` | Modify | [ ] |

---

## Completion Checklist

- [x] Freemium gating implemented
- [x] TypeScript compiles clean (`npx tsc --noEmit`)
- [x] No P0 issues
- [x] P1 issues resolved
- [x] Accessibility verified (locked cards)
- [x] Dark mode verified (upgradeColors constants)
- [x] i18n keys in all 6 locales
- [ ] Settings screens implemented
- [ ] Settings i18n keys added

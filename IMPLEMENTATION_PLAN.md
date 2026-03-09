# Implementation Plan: Onboarding Wizard (Phase 3)

**Status:** Complete
**Started:** 2026-03-09
**Task:** Phase 3 -- Onboarding Wizard
**Branch:** main

---

## Progress

- Phase 0: Planning [x]
- Phase 1: Implementation [x]
- Phase 2: Code Review + Security Audit (parallel) [x]
- Phase 3: Fixes [x]

---

## Existing Implementation Status

### Already resolved (no action needed)
- [x] CR-RN02: Single atomic POST — no sequential writes
- [x] CR-RN04: MapView uses NativeWind `h-[180px]`
- [x] CR-RN05: Step7 uses `.map()`, not FlatList
- [x] CR-RN07: `ONBOARDING_TOTAL_STEPS` in `constants.ts`
- [x] CR-RN09: `handleConfirmPlace` saves `placeId` to store
- [x] CR-RN12: All steps use `placeholderColor` constant
- [x] CR-RN13: Steps 1, 5, 6 have error + retry
- [x] CR-RN14: `queryKeys.business.*` factory already in use
- [x] CR-RN20: `_isStep7Verified` removed already

### Fixed in this phase

#### P0 — Critical
- [x] CR-RN01: `transformOrigin: 'left'` removed; replaced with `useSharedValue(containerWidth)` + `onLayout` + `width: withTiming(containerWidth * progress)`
- [x] CR-RN03: All truthy checks replaced with direct assignment + `?? null` so optional fields can be cleared

#### P1 — Important
- [x] CR-RN06: Added `keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 0}` to `KeyboardAvoidingView`
- [x] CR-RN08: All 7 `useImperativeHandle` calls now have `[handleSubmit, onValidSubmit]` dependency arrays (Step7 uses `[]`)

#### P2 — Suggestions
- [x] CR-RN15: `<SafeAreaView edges={['top', 'bottom']}>` added inside Step1 category Modal
- [x] CR-RN16: `LayoutAnimation` removed from Step6; replaced with `<Reanimated.View entering={FadeIn} exiting={FadeOut}>`
- [x] CR-RN17: `accessibilityState={{ selected: categoryId === cat.id }}` added to Step1 category items
- [x] CR-RN19: 5 new test files — Step2Location (7), Step3BusinessDetails (6), Step7Verification (7), useOnboardingStore (5), useCompleteOnboarding (5)

---

## Phase 2: Review Findings

| Priority | Issue | File:Line | Status |
| -------- | ----- | --------- | ------ |
| P0 | CR-RN01: transformOrigin animation | OnboardingProgress.tsx | Fixed |
| P0 | CR-RN02: Sequential API writes | useCompleteOnboarding.ts | Already fixed |
| P0 | CR-RN03: Truthy checks block clearing | useCompleteOnboarding.ts | Fixed |
| P1 | CR-RN04: MapView inline style | Step2Location.tsx | Already fixed |
| P1 | CR-RN05: FlatList in ScrollView | Step7Verification.tsx | Already fixed |
| P1 | CR-RN06: No keyboardVerticalOffset | (onboarding)/index.tsx | Fixed |
| P1 | CR-RN07: TOTAL_STEPS duplication | constants.ts | Already fixed |
| P1 | CR-RN08: useImperativeHandle no deps | Steps 1–7 | Fixed |
| P1 | CR-RN09: placeId not saved | Step7Verification.tsx | Already fixed |
| P1 | CR-RN12: Hardcoded placeholderColor | Steps | Already fixed |
| P1 | CR-RN13: No error states | Steps 1,5,6 | Already fixed |
| P2 | CR-RN14: Query key factory | queries/ | Already fixed |
| P2 | CR-RN15: Modal SafeAreaView | Step1BasicInfo.tsx | Fixed |
| P2 | CR-RN16: LayoutAnimation conflicts | Step6Resources.tsx | Fixed |
| P2 | CR-RN17: Category accessibilityState | Step1BasicInfo.tsx | Fixed |
| P2 | CR-RN19: Missing tests | __tests__/ | Fixed |
| P2 | CR-RN20: Unused _isStep7Verified | index.tsx | Already fixed |

---

## Files Created/Modified

| File | Action | Status |
| ---- | ------ | ------ |
| `src/features/onboarding/components/OnboardingProgress.tsx` | Modify | Done |
| `src/features/onboarding/queries/useCompleteOnboarding.ts` | Modify | Done |
| `app/(onboarding)/index.tsx` | Modify | Done |
| `src/features/onboarding/components/steps/Step1BasicInfo.tsx` | Modify | Done |
| `src/features/onboarding/components/steps/Step2Location.tsx` | Modify | Done |
| `src/features/onboarding/components/steps/Step3BusinessDetails.tsx` | Modify | Done |
| `src/features/onboarding/components/steps/Step4Social.tsx` | Modify | Done |
| `src/features/onboarding/components/steps/Step5Audience.tsx` | Modify | Done |
| `src/features/onboarding/components/steps/Step6Resources.tsx` | Modify | Done |
| `src/features/onboarding/components/steps/Step7Verification.tsx` | Modify | Done |
| `src/features/onboarding/__tests__/Step2Location.test.tsx` | Create | Done |
| `src/features/onboarding/__tests__/Step3BusinessDetails.test.tsx` | Create | Done |
| `src/features/onboarding/__tests__/Step7Verification.test.tsx` | Create | Done |
| `src/features/onboarding/__tests__/useOnboardingStore.test.tsx` | Create | Done |
| `src/features/onboarding/__tests__/useCompleteOnboarding.test.tsx` | Create | Done |

---

## Completion Checklist

- [x] All CR-RN fixes applied
- [x] TypeScript compiles clean (`npx tsc --noEmit`)
- [x] No P0 issues
- [x] P1 issues resolved
- [x] Tests written and passing (76 total in onboarding suite)
- [x] Accessibility verified

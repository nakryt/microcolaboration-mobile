# Implementation Plan: Onboarding Wizard (7 Steps)

**Status:** In Progress
**Started:** 2026-03-07
**Task:** Implement Phase 3 — Onboarding (7-step wizard for new users without a business profile)
**Branch:** main

---

## Progress

- Phase 0: Planning [x]
- Phase 1: Implementation [ ]
- Phase 2: Code Review + Security Audit (parallel) [ ]
- Phase 3: Fixes [ ]

---

## Context

- Onboarding shows for authenticated users whose `user.businessId === null`
- After completion → redirect to `(tabs)/discover`
- Wizard draft saved locally in MMKV (survives app close)
- Wizard state managed by Zustand store (`useOnboardingStore`)
- 7 steps: BasicInfo → Location → BusinessDetails → Social → Audience → Resources → Verification
- API endpoints used:
  - `GET /categories` → categories list (Step 1)
  - `GET /audience-types` → audience chips (Step 5)
  - `GET /resource-types` → resource chips (Step 6)
  - `GET /businesses/me/verify/search?q=&lat=&lng=` → Google Places search (Step 7)
  - `PATCH /businesses/me` → save all fields
  - `POST /businesses/me/audiences` → save selected audience types
  - `POST /businesses/me/resources` → save selected resources
  - `POST /businesses/me/verify` → verify with placeId (Step 7)

---

## Phase 1: Implementation Tasks

### Services & API layer
- [ ] `src/features/onboarding/services/onboarding.service.ts`
  - `getCategories()` → `GET /categories`
  - `getAudienceTypes()` → `GET /audience-types`
  - `getResourceTypes()` → `GET /resource-types`
  - `updateBusiness(data)` → `PATCH /businesses/me`
  - `saveAudiences(audienceTypeIds)` → `POST /businesses/me/audiences`
  - `saveResources(resources)` → `POST /businesses/me/resources`
  - `searchGooglePlaces(q, lat, lng)` → `GET /businesses/me/verify/search`
  - `verifyBusiness(placeId)` → `POST /businesses/me/verify`

### Zod schemas
- [ ] `src/features/onboarding/utils/validation.ts`
  - `Step1Schema`: name (required, max 200), description (optional, max 2000), categoryId (optional)
  - `Step2Schema`: location (string), city (string), latitude (number), longitude (number)
  - `Step3Schema`: priceRange (enum), averageCheckCents (number, optional), audienceSize (enum, optional)
  - `Step4Schema`: instagramHandle (optional, @handle format), instagramFollowers (optional, number), website (URL optional), phone (optional)
  - `Step5Schema`: audienceTypeIds (array of strings, min 1)
  - `Step6Schema`: resourceTypeIds (array of strings, min 1)
  - `Step7Schema`: placeId (optional string) — verification step

### Zustand store
- [ ] `src/features/onboarding/stores/useOnboardingStore.ts`
  - State: `currentStep` (1–7), form data for all steps, `isCompleted`
  - Actions: `setStep`, `updateStepData`, `reset`, `markCompleted`
  - Persisted in MMKV (key: `onboarding-draft`) — survives app close
  - Cleared after successful completion

### TanStack Query
- [ ] `src/features/onboarding/queries/useCategories.ts` — `useQuery`
- [ ] `src/features/onboarding/queries/useAudienceTypes.ts` — `useQuery`
- [ ] `src/features/onboarding/queries/useResourceTypes.ts` — `useQuery`
- [ ] `src/features/onboarding/queries/usePlacesSearch.ts` — `useQuery` with debounce
- [ ] `src/features/onboarding/queries/useCompleteOnboarding.ts` — `useMutation`, calls all save endpoints sequentially, updates `useAuthStore` user on success

### Components
- [ ] `src/features/onboarding/components/OnboardingProgress.tsx`
  - Animated step indicators (1–7), current step highlighted
  - Animated progress bar with Reanimated

- [ ] `src/features/onboarding/components/OnboardingNavButtons.tsx`
  - "Назад" / "Далі" / "Завершити" buttons
  - Disable "Далі" while validating

- [ ] `src/features/onboarding/components/steps/Step1BasicInfo.tsx`
  - React Hook Form + zodResolver(Step1Schema)
  - Business name TextInput (required, maxLength 200)
  - Description TextInput (multiline, maxLength 2000, optional)
  - Category — custom Picker/Select from categories list (from useCategories)

- [ ] `src/features/onboarding/components/steps/Step2Location.tsx`
  - "Визначити геолокацію" button → `expo-location` requestForegroundPermissionsAsync + getCurrentPositionAsync
  - Reverse geocode result fills `location` and `city` fields
  - Manual text input for location + city
  - `react-native-maps` MapView with a draggable marker (lat/lng)
  - Uses `GET /geocode/forward?q=...` for address → coords if needed (simple fallback: Expo Location)

- [ ] `src/features/onboarding/components/steps/Step3BusinessDetails.tsx`
  - Price Range: 4-option radio (budget/mid/premium/luxury)
  - Average Check: numeric TextInput (displayed in UAH, stored as cents)
  - Audience Size: 5-option Picker (micro/small/medium/large/enterprise)

- [ ] `src/features/onboarding/components/steps/Step4Social.tsx`
  - Instagram Handle: TextInput with `@` prefix display
  - Instagram Followers: numeric TextInput
  - Website: URL TextInput (https:// hint)
  - Phone: phone TextInput

- [ ] `src/features/onboarding/components/steps/Step5Audience.tsx`
  - Multi-select chip grid from `useAudienceTypes`
  - Chips toggle selected/unselected with color change
  - Skeleton loading state

- [ ] `src/features/onboarding/components/steps/Step6Resources.tsx`
  - Multi-select chip grid from `useResourceTypes`
  - For each selected resource: expandable row with title, description (optional), quantity (number), unit (string)
  - Animated expand/collapse with Reanimated LayoutAnimation

- [ ] `src/features/onboarding/components/steps/Step7Verification.tsx`
  - Search input with debounce (300ms) → `usePlacesSearch`
  - Results list: place name + address
  - Select a place → show confirmation card with "Верифікувати" button
  - "Пропустити" option (verification is optional)
  - Success state: "Верифіковано ✓" badge

### Screen
- [ ] `app/(onboarding)/index.tsx` — rewrite stub
  - Renders `OnboardingProgress` + current step component + `OnboardingNavButtons`
  - `KeyboardAvoidingView` + `ScrollView` for each step
  - Safe area handling (top + bottom)
  - Step validation before advancing (RHF `trigger()`)
  - On last step "Завершити": calls `useCompleteOnboarding` mutation → on success: `router.replace('/(tabs)/discover')`
  - On "Назад" from step 1: nothing (or Alert "Онбординг обов'язковий")

### Navigation
- [ ] `app/(onboarding)/_layout.tsx` — already exists, verify headerShown: false
- [ ] `app/_layout.tsx` — verify redirect logic:
  - `isAuthenticated && !user.businessId && !user.hasCompletedOnboarding` → `/(onboarding)`

### Styling & Theme
- [ ] All components: `bg-white dark:bg-gray-950`
- [ ] Step progress: animated colored indicators (blue active, gray inactive, green completed)
- [ ] Chip selected state: `bg-blue-100 border-blue-500 dark:bg-blue-900 dark:border-blue-400`
- [ ] Map: `h-48 rounded-xl overflow-hidden` container
- [ ] No inline styles — NativeWind only
- [ ] Safe area insets (top + bottom)

### Accessibility
- [ ] `accessibilityRole="button"` on all chips and pressables
- [ ] `accessibilityState={{ selected }}` on chips
- [ ] `accessibilityLabel` on icon-only buttons
- [ ] `accessibilityState={{ disabled, busy }}` on submit buttons
- [ ] Min 48×48 touch targets for chips and navigation buttons
- [ ] `autoCapitalize="none"` on handle/URL/email fields
- [ ] Progress: `accessibilityLabel="Крок 3 з 7"` on stepper

### Testing
- [ ] `src/features/onboarding/__tests__/validation.test.ts` — Zod schema tests (all 7 schemas)
- [ ] `src/features/onboarding/__tests__/Step1BasicInfo.test.tsx` — renders, validates empty, max length

---

## Phase 2: Review Findings

| Priority | Issue | File:Line | Status |
| -------- | ----- | --------- | ------ |
| —        | —     | —         | —      |

---

## Files Created/Modified

| File | Action | Status |
| ---- | ------ | ------ |
| `src/features/onboarding/services/onboarding.service.ts` | Create | [ ] |
| `src/features/onboarding/utils/validation.ts` | Create | [ ] |
| `src/features/onboarding/stores/useOnboardingStore.ts` | Create | [ ] |
| `src/features/onboarding/queries/useCategories.ts` | Create | [ ] |
| `src/features/onboarding/queries/useAudienceTypes.ts` | Create | [ ] |
| `src/features/onboarding/queries/useResourceTypes.ts` | Create | [ ] |
| `src/features/onboarding/queries/usePlacesSearch.ts` | Create | [ ] |
| `src/features/onboarding/queries/useCompleteOnboarding.ts` | Create | [ ] |
| `src/features/onboarding/components/OnboardingProgress.tsx` | Create | [ ] |
| `src/features/onboarding/components/OnboardingNavButtons.tsx` | Create | [ ] |
| `src/features/onboarding/components/steps/Step1BasicInfo.tsx` | Create | [ ] |
| `src/features/onboarding/components/steps/Step2Location.tsx` | Create | [ ] |
| `src/features/onboarding/components/steps/Step3BusinessDetails.tsx` | Create | [ ] |
| `src/features/onboarding/components/steps/Step4Social.tsx` | Create | [ ] |
| `src/features/onboarding/components/steps/Step5Audience.tsx` | Create | [ ] |
| `src/features/onboarding/components/steps/Step6Resources.tsx` | Create | [ ] |
| `src/features/onboarding/components/steps/Step7Verification.tsx` | Create | [ ] |
| `app/(onboarding)/index.tsx` | Rewrite | [ ] |
| `app/_layout.tsx` | Update (onboarding redirect) | [ ] |
| `src/features/onboarding/__tests__/validation.test.ts` | Create | [ ] |
| `src/features/onboarding/__tests__/Step1BasicInfo.test.tsx` | Create | [ ] |

---

## Completion Checklist

- [ ] All 7 step components implemented
- [ ] Wizard navigation works (forward + back + validation)
- [ ] MMKV draft persistence works
- [ ] TypeScript compiles clean (`npx tsc --noEmit`)
- [ ] No P0 issues
- [ ] P1 issues resolved or accepted by user
- [ ] Tests written and passing
- [ ] Accessibility verified

# Review Progress -- Phase 1 Architecture + Phase 2 Authentication

| ID      | Severity      | Description                                           | Status  | Assignee | Sentry |
|---------|---------------|-------------------------------------------------------|---------|----------|--------|
| CR-M01  | P0 Critical   | Duplicate type definitions in client.ts / useAuthStore | Pending | --       | --     |
| CR-M02  | P0 Critical   | Token leaked in URL query param (buildStreamUrl)       | Pending | --       | --     |
| CR-M03  | P0 Critical   | Silent logout on network failure in AuthProvider       | Pending | --       | --     |
| CR-M04  | P0 Critical   | tsconfig missing strict flags per styleguide           | Pending | --       | --     |
| CR-M05  | P0 Critical   | Token refresh retry race condition                     | Pending | --       | --     |
| CR-M06  | P1 Important  | Hardcoded colors in tabs layout                        | Pending | --       | --     |
| CR-M07  | P1 Important  | Hardcoded colors in Button ActivityIndicator           | Pending | --       | --     |
| CR-M08  | P1 Important  | Skeleton uses legacy Animated (not Reanimated)         | Pending | --       | --     |
| CR-M09  | P1 Important  | Button children typed string-only                      | Pending | --       | --     |
| CR-M10  | P1 Important  | useNetworkStatus never called (dead code)              | Pending | --       | --     |
| CR-M11  | P1 Important  | Missing a11y roles on heading Text elements            | Pending | --       | --     |
| CR-M12  | P1 Important  | O(n) unreadCount recalculation on every notification   | Pending | --       | --     |
| CR-M13  | P1 Important  | Brittle string-based retry logic in QueryClient        | Pending | --       | --     |
| CR-M14  | P1 Important  | Input spreads props after accessibilityLabel            | Pending | --       | --     |
| CR-M15  | P2 Suggestion | Placeholder screens not using ScreenLayout             | Pending | --       | --     |
| CR-M16  | P2 Suggestion | Avatar missing expo-image transition/placeholder       | Pending | --       | --     |
| CR-M17  | P2 Suggestion | Skeleton width/height props declared but unused        | Pending | --       | --     |
| CR-M18  | P2 Suggestion | biome noExplicitAny should be error not warn           | Pending | --       | --     |
| CR-M19  | P2 Suggestion | UserProfileResponse inline -- move to shared types     | Pending | --       | --     |
| CR-M20  | P2 Suggestion | AuthGate should be extracted from _layout.tsx           | Pending | --       | --     |

## Phase 2 -- Authentication

| ID      | Severity      | Description                                      | Status  | Assignee | Sentry |
|---------|---------------|--------------------------------------------------|---------|----------|--------|
| CR-M21  | P0 Critical   | Password min-length mismatch (6 vs 8)            | Pending | --       | --     |
| CR-M22  | P0 Critical   | Blanket queryClient.invalidateQueries()          | Pending | --       | --     |
| CR-M23  | P0 Critical   | BiometricButton broken UX flow                   | Pending | --       | --     |
| CR-M24  | P0 Critical   | No navigation after login success                | Pending | --       | --     |
| CR-M25  | P1 Important  | Hardcoded icon color bypasses dark mode           | Pending | --       | --     |
| CR-M26  | P1 Important  | Inline style on Google logo                       | Pending | --       | --     |
| CR-M27  | P1 Important  | Password toggle touch target < 48px              | Pending | --       | --     |
| CR-M28  | P1 Important  | Direct apiCall in verify-email bypasses service   | Pending | --       | --     |
| CR-M29  | P1 Important  | Inline type duplicates AuthUser                   | Pending | --       | --     |
| CR-M30  | P1 Important  | PasswordStrengthIndicator not accessible          | Pending | --       | --     |
| CR-M31  | P1 Important  | Silent server logout failure                      | Pending | --       | --     |
| CR-M32  | P1 Important  | No form reset after failed submission             | Pending | --       | --     |
| CR-M33  | P1 Important  | Duplicate divider/footer across screens           | Pending | --       | --     |
| CR-M34  | P1 Important  | Zero test files for auth feature                  | Pending | --       | --     |
| CR-M35  | P2 Suggestion | Cache expo-local-authentication module            | Pending | --       | --     |
| CR-M36  | P2 Suggestion | Remove unnecessary handleSubmit wrapper           | Pending | --       | --     |
| CR-M37  | P2 Suggestion | Mixed language labels                             | Pending | --       | --     |
| CR-M38  | P2 Suggestion | Hardcoded logo color                              | Pending | --       | --     |
| CR-M39  | P2 Suggestion | No onError callback on mutations                  | Pending | --       | --     |

## Phase 3 -- Onboarding Wizard

| ID       | Severity      | Description                                              | Status  | Assignee | Sentry |
|----------|---------------|----------------------------------------------------------|---------|----------|--------|
| CR-RN01  | P0 Critical   | Reanimated withTiming receives string, not number        | Pending | --       | --     |
| CR-RN02  | P0 Critical   | No rollback on sequential completeOnboarding API calls   | Pending | --       | --     |
| CR-RN03  | P0 Critical   | Truthy checks drop empty-string field clears             | Pending | --       | --     |
| CR-RN04  | P1 Important  | Inline style on MapView                                  | Pending | --       | --     |
| CR-RN05  | P1 Important  | FlatList inside ScrollView warning                       | Pending | --       | --     |
| CR-RN06  | P1 Important  | Keyboard offset for Step2 map                            | Pending | --       | --     |
| CR-RN07  | P1 Important  | TOTAL_STEPS duplicated                                   | Pending | --       | --     |
| CR-RN08  | P1 Important  | Missing useImperativeHandle dep arrays                   | Pending | --       | --     |
| CR-RN09  | P1 Important  | Step7 placeId not saved to store                         | Pending | --       | --     |
| CR-RN12  | P1 Important  | Hardcoded placeholderTextColor                           | Pending | --       | --     |
| CR-RN13  | P1 Important  | No error state for failed queries                        | Pending | --       | --     |
| CR-RN14  | P2 Suggestion | Query key factory pattern                                | Pending | --       | --     |
| CR-RN15  | P2 Suggestion | SafeAreaView inside Step1 Modal                          | Pending | --       | --     |
| CR-RN16  | P2 Suggestion | LayoutAnimation vs Reanimated conflict                   | Pending | --       | --     |
| CR-RN17  | P2 Suggestion | Missing accessibilityState on category items             | Pending | --       | --     |
| CR-RN19  | P2 Suggestion | Test coverage for Steps 2-7, store, mutation             | Pending | --       | --     |
| CR-RN20  | P2 Suggestion | Remove unused _isStep7Verified state                     | Pending | --       | --     |

## Phase 4 -- Dashboard

| ID      | Severity      | Description                                      | Status  | Assignee | Sentry |
|---------|---------------|--------------------------------------------------|---------|----------|--------|
| CR-D01  | P0 Critical   | Hardcoded icon colors ignore dark mode           | Pending | --       | --     |
| CR-D02  | P0 Critical   | `as never` casts hide invalid routes             | Pending | --       | --     |
| CR-D03  | P0 Critical   | Untyped string fields on ActiveCollaboration     | Pending | --       | --     |
| CR-D04  | P1 Important  | Bell Pressable missing onPress                   | Pending | --       | --     |
| CR-D05  | P1 Important  | Shadow style objects re-created per render        | Pending | --       | --     |
| CR-D06  | P1 Important  | formatDate should be shared utility              | Pending | --       | --     |
| CR-D07  | P1 Important  | BLURHASH constant duplicated                     | Pending | --       | --     |
| CR-D08  | P1 Important  | RecentMatchCard navigates to list not detail     | Pending | --       | --     |
| CR-D09  | P1 Important  | "See all" touch targets under 48x48             | Pending | --       | --     |
| CR-D10  | P1 Important  | Mixed Ukrainian/English labels                   | Pending | --       | --     |
| CR-D11  | P1 Important  | Missing React.memo on list item components       | Pending | --       | --     |
| CR-D12  | P1 Important  | Missing test coverage for most components        | Pending | --       | --     |
| CR-D13  | P2 Suggestion | expo-image undefined source fallback             | Pending | --       | --     |
| CR-D14  | P2 Suggestion | Loading skeleton missing a11y label              | Pending | --       | --     |
| CR-D15  | P2 Suggestion | ErrorState needs visual icon                     | Pending | --       | --     |

## Phase 5 -- Discover + Matches

| ID       | Severity      | Description                                      | Status  | Assignee | Sentry |
|----------|---------------|--------------------------------------------------|---------|----------|--------|
| CR-DM01  | P0 Critical   | SwipeCard no exit animation before removal       | Pending | --       | --     |
| CR-DM02  | P0 Critical   | Button swipe targets wrong/stale card            | Pending | --       | --     |
| CR-DM03  | P0 Critical   | BottomSheet ref mismatch, never opens            | Pending | --       | --     |
| CR-DM04  | P1 Important  | Swiped cards re-enter queue                      | Pending | --       | --     |
| CR-DM05  | P1 Important  | Bottom overlay obscures card content             | Pending | --       | --     |
| CR-DM06  | P1 Important  | FlatList -> FlashList for matches                | Pending | --       | --     |
| CR-DM07  | P1 Important  | No onError on swipe mutation                     | Pending | --       | --     |
| CR-DM08  | P1 Important  | instagramHandle not validated                    | Pending | --       | --     |
| CR-DM09  | P1 Important  | Missing tests for critical paths                 | Pending | --       | --     |
| CR-DM10  | P1 Important  | Stale Dimensions at module level                 | Pending | --       | --     |
| CR-DM11  | P2 Suggestion | Duplicated getScoreClass                         | Pending | --       | --     |
| CR-DM12  | P2 Suggestion | Unnecessary pageParam cast                       | Pending | --       | --     |
| CR-DM13  | P2 Suggestion | BusinessCard missing React.memo                  | Pending | --       | --     |
| CR-DM14  | P2 Suggestion | Text input for dates, no picker                  | Pending | --       | --     |
| CR-DM15  | P2 Suggestion | Inconsistent button sizes                        | Pending | --       | --     |
| CR-DM16  | P2 Suggestion | handlePress defeats React.memo                   | Pending | --       | --     |

## Phase 6 -- UI Kit Components

| ID       | Severity      | Description                                      | Status  | Assignee | Sentry |
|----------|---------------|--------------------------------------------------|---------|----------|--------|
| CR-UI01  | P0 Critical   | DatePicker hardcoded English error strings       | Pending | --       | --     |
| CR-UI02  | P0 Critical   | DatePicker hardcoded English a11y labels         | Pending | --       | --     |
| CR-UI03  | P1 Important  | Switch hardcoded hex colors (no dark mode)       | Pending | --       | --     |
| CR-UI04  | P1 Important  | Modal/Select close button < 48px touch target    | Pending | --       | --     |
| CR-UI05  | P1 Important  | Tabs touch targets < 48px                        | Pending | --       | --     |
| CR-UI06  | P1 Important  | Toast not dismissible, no exit animation         | Pending | --       | --     |
| CR-UI07  | P1 Important  | MultiSelect missing accessibilityLabel prop      | Pending | --       | --     |
| CR-UI08  | P1 Important  | DatePicker min/max compares time, not just date  | Pending | --       | --     |
| CR-UI09  | P1 Important  | Select uses invalid menuitem a11y role           | Pending | --       | --     |
| CR-UI10  | P1 Important  | StatusBadge unsafe type assertion                | Pending | --       | --     |
| CR-UI11  | P2 Suggestion | Extract shared ModalHeader                       | Pending | --       | --     |
| CR-UI12  | P2 Suggestion | Extract shared FormError component               | Pending | --       | --     |
| CR-UI13  | P2 Suggestion | ToastStore ID generation improvement             | Pending | --       | --     |
| CR-UI14  | P2 Suggestion | ToastStore setTimeout not cancelable             | Pending | --       | --     |
| CR-UI15  | P2 Suggestion | 5 components missing tests                       | Pending | --       | --     |
| CR-UI16  | P2 Suggestion | Checkbox/Select tests missing disabled cases     | Pending | --       | --     |

## Phase 7 -- API Layer & useSSE Hook

| ID       | Severity      | Description                                          | Status  | Assignee | Sentry |
|----------|---------------|------------------------------------------------------|---------|----------|--------|
| CR-API01 | P0 Critical   | ApiResult vs throw inconsistency                     | Pending | --       | --     |
| CR-API02 | P0 Critical   | useSSE no token refresh on 401                       | Pending | --       | --     |
| CR-API03 | P0 Critical   | useSSE auth mechanism unclear (Bearer vs ticket)     | Pending | --       | --     |
| CR-API04 | P1 Important  | queryKeys business.byId collision risk               | Pending | --       | --     |
| CR-API05 | P1 Important  | collaborations/vouchers detail key collision          | Pending | --       | --     |
| CR-API06 | P1 Important  | Duplicate categories/audienceTypes/resourceTypes keys | Pending | --       | --     |
| CR-API07 | P1 Important  | useSSE enabled=false test is tautology               | Pending | --       | --     |
| CR-API08 | P1 Important  | uploadToS3 no timeout/retry                          | Pending | --       | --     |
| CR-API09 | P1 Important  | Unsafe `as` casts on query params                    | Pending | --       | --     |
| CR-API10 | P2 Suggestion | Hardcoded Ukrainian error messages                   | Pending | --       | --     |
| CR-API11 | P2 Suggestion | Inline types -- consolidate to shared/types          | Pending | --       | --     |
| CR-API12 | P2 Suggestion | queryKeys snapshot test missing                      | Pending | --       | --     |
| CR-API13 | P2 Suggestion | SSE ignores id:/retry: fields                        | Pending | --       | --     |
| CR-API14 | P2 Suggestion | refetchOnWindowFocus no-op in RN                     | Pending | --       | --     |
| CR-API15 | P2 Suggestion | useCandidates pageParam cast                         | Pending | --       | --     |

**Total (all phases)**: 118 open | 0 resolved | 0 in progress

**Blocker count**: 23 total (5 Phase 1 + 4 Phase 2 + 3 Phase 3 + 3 Phase 4 + 3 Phase 5 + 2 Phase 6 + 3 Phase 7 -- must fix before merge)

No related Sentry issues found (Sentry tools unavailable in this environment).

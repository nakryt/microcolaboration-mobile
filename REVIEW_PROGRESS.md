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

## Phase 8 -- Real-Time Chat

| ID       | Severity      | Description                                          | Status  | Assignee | Sentry |
|----------|---------------|------------------------------------------------------|---------|----------|--------|
| CR-CH01  | P0 Critical   | FlashList missing estimatedItemSize                  | Pending | --       | --     |
| CR-CH02  | P0 Critical   | Optimistic + SSE duplicate message race condition    | Pending | --       | --     |
| CR-CH03  | P0 Critical   | Hardcoded Ukrainian strings bypass i18n (9+ places)  | Pending | --       | --     |
| CR-CH04  | P0 Critical   | onEndReached fires wrong direction for pagination    | Pending | --       | --     |
| CR-CH05  | P1 Important  | messages array not memoized (.reverse() every render)| Pending | --       | --     |
| CR-CH06  | P1 Important  | ChatRoomItem missing React.memo                      | Pending | --       | --     |
| CR-CH07  | P1 Important  | Back button touch target 44px < 48px minimum         | Pending | --       | --     |
| CR-CH08  | P1 Important  | KAV behavior="height" clips on Android               | Pending | --       | --     |
| CR-CH09  | P1 Important  | reconnect setTimeout leak on unmount                 | Pending | --       | --     |
| CR-CH10  | P1 Important  | MessagesPage interface duplicated (DRY)              | Pending | --       | --     |
| CR-CH11  | P1 Important  | markRead fires unconditionally on every focus         | Pending | --       | --     |
| CR-CH12  | P1 Important  | Deep-link shows empty partner name (no cache)        | Pending | --       | --     |
| CR-CH13  | P2 Suggestion | No tests for useSendMessage/useRealtimeChat          | Pending | --       | --     |
| CR-CH14  | P2 Suggestion | MessageBubble missing React.memo                     | Pending | --       | --     |
| CR-CH15  | P2 Suggestion | formatRelativeTime should return i18n keys           | Pending | --       | --     |
| CR-CH16  | P2 Suggestion | renderItem closure defeats useCallback               | Pending | --       | --     |

## Phase 9 -- QrCodeSection (Save to Gallery + Scan Stats)

| ID       | Severity      | Description                                          | Status  | Assignee | Sentry |
|----------|---------------|------------------------------------------------------|---------|----------|--------|
| CR-QR01  | P0 Critical   | Double-tap race condition on temp file save          | Pending | --       | --     |
| CR-QR02  | P0 Critical   | handleCopyCode does not actually copy to clipboard   | Pending | --       | --     |
| CR-QR03  | P1 Important  | Button size="sm" touch targets below 48dp            | Pending | --       | --     |
| CR-QR04  | P1 Important  | Permission denial returns silently                   | Pending | --       | --     |
| CR-QR05  | P1 Important  | Scan stats lack null guard                           | Pending | --       | --     |
| CR-QR06  | P1 Important  | Unnecessary manual base64 decode                     | Pending | --       | --     |
| CR-QR07  | P1 Important  | extractBase64Payload only matches PNG                | Pending | --       | --     |
| CR-QR08  | P2 Suggestion | SVG fallback empty -- show placeholder               | Pending | --       | --     |
| CR-QR09  | P2 Suggestion | Scan stats missing grouped a11y labels               | Pending | --       | --     |
| CR-QR10  | P2 Suggestion | Extract SVG/URL safety utils to shared lib           | Pending | --       | --     |
| CR-QR11  | P2 Suggestion | SvgXml missing accessibilityRole="image"             | Pending | --       | --     |

## Phase 10 -- Vouchers Feature

| ID      | Severity      | Description                                          | Status  | Assignee | Sentry |
|---------|---------------|------------------------------------------------------|---------|----------|--------|
| CR-V01  | P0 Critical   | Hardcoded English a11y label in VoucherCodeDisplay   | Pending | --       | --     |
| CR-V02  | P0 Critical   | TOKEN_REGEX duplicated (2 files, divergence risk)    | Pending | --       | --     |
| CR-V03  | P0 Critical   | Unsafe `error as Error` cast in claim screen         | Pending | --       | --     |
| CR-V04  | P1 Important  | FlatList used instead of FlashList (perf)            | Pending | --       | --     |
| CR-V05  | P1 Important  | Both tabs fetch simultaneously (battery/network)     | Pending | --       | --     |
| CR-V06  | P1 Important  | Missing staleTime on voucher list queries            | Pending | --       | --     |
| CR-V07  | P1 Important  | Hardcoded #6366f1 color in 2 files                   | Pending | --       | --     |
| CR-V08  | P1 Important  | Raw ISO date displayed (missing formatDate)          | Pending | --       | --     |
| CR-V09  | P1 Important  | No email validation before claim submission          | Pending | --       | --     |
| CR-V10  | P1 Important  | Redeem mutation error not shown to user              | Pending | --       | --     |
| CR-V11  | P1 Important  | Floating button obscured by system gesture bar       | Pending | --       | --     |
| CR-V12  | P1 Important  | Code display a11y: VoiceOver reads char-by-char      | Pending | --       | --     |
| CR-V13  | P2 Suggestion | VoucherListParams cast -- use satisfies              | Pending | --       | --     |
| CR-V14  | P2 Suggestion | useClaimVoucher should invalidate preview query      | Pending | --       | --     |
| CR-V15  | P2 Suggestion | STATUS_LABELS recreated every render                 | Pending | --       | --     |
| CR-V16  | P2 Suggestion | No pagination/infinite scroll for voucher lists      | Pending | --       | --     |
| CR-V17  | P2 Suggestion | Touch targets -- add hitSlop                         | Pending | --       | --     |
| CR-V18  | P2 Suggestion | No test files for vouchers feature                   | Pending | --       | --     |
| CR-V19  | P2 Suggestion | Stale validation data flash in redeem sheet          | Pending | --       | --     |
| CR-V20  | P2 Suggestion | Unused queryKeys.vouchers.list definition            | Pending | --       | --     |

## Phase 11 -- Analytics Feature

| ID      | Severity      | Description                                          | Status  | Assignee | Sentry |
|---------|---------------|------------------------------------------------------|---------|----------|--------|
| CR-AN01 | P0 Critical   | Hardcoded hex colors in DailyChart (4 violations)    | Pending | --       | --     |
| CR-AN02 | P0 Critical   | Revenue formatting ignores user locale + hardcoded $ | Pending | --       | --     |
| CR-AN03 | P1 Important  | PeriodSelector touch targets below 48dp              | Pending | --       | --     |
| CR-AN04 | P1 Important  | StatCard missing accessible + accessibilityLabel     | Pending | --       | --     |
| CR-AN05 | P1 Important  | DailyChart a11y label has no data summary            | Pending | --       | --     |
| CR-AN06 | P1 Important  | bg-indigo-* hardcoded (not from design token)        | Pending | --       | --     |
| CR-AN07 | P1 Important  | Zero test files for analytics feature                | Pending | --       | --     |
| CR-AN08 | P1 Important  | Numeric fields crash on null/undefined from API      | Pending | --       | --     |
| CR-AN09 | P1 Important  | Inconsistent callback patterns in AnalyticsScreen    | Pending | --       | --     |
| CR-AN10 | P2 Suggestion | PeriodSelector labels memoization                    | Pending | --       | --     |
| CR-AN11 | P2 Suggestion | TopPartnersList .map() -- document max items         | Pending | --       | --     |
| CR-AN12 | P2 Suggestion | Extract AnalyticsSkeleton to feature layer           | Pending | --       | --     |
| CR-AN13 | P2 Suggestion | Increase staleTime to 5 minutes                      | Pending | --       | --     |
| CR-AN14 | P2 Suggestion | StatCard icon prop: string -> ReactNode              | Pending | --       | --     |
| CR-AN15 | P2 Suggestion | Add explicit gcTime to analytics query               | Pending | --       | --     |

## Phase 12 -- Business Profile Feature

| ID      | Severity      | Description                                           | Status  | Assignee | Sentry |
|---------|---------------|-------------------------------------------------------|---------|----------|--------|
| CR-B01  | P0 Critical   | Validation messages hardcoded English (not i18n)       | Pending | --       | --     |
| CR-B02  | P0 Critical   | verifyMutation in useCallback deps (infinite recreate) | Pending | --       | --     |
| CR-B03  | P0 Critical   | Hardcoded Kyiv coordinates for Places search           | Pending | --       | --     |
| CR-B04  | P0 Critical   | No file size validation on logo upload                 | Pending | --       | --     |
| CR-B05  | P1 Important  | setTimeout leak on unmount (location onBlur)           | Pending | --       | --     |
| CR-B06  | P1 Important  | Select options re-created every render                 | Pending | --       | --     |
| CR-B07  | P1 Important  | Unsafe `as` cast in toFormDefaults                     | Pending | --       | --     |
| CR-B08  | P1 Important  | Redundant `as` cast in onSubmit                        | Pending | --       | --     |
| CR-B09  | P1 Important  | No success feedback after profile save                 | Pending | --       | --     |
| CR-B10  | P1 Important  | No success feedback after verification                 | Pending | --       | --     |
| CR-B11  | P1 Important  | Query key not using shared factory                     | Pending | --       | --     |
| CR-B12  | P1 Important  | Missing a11y role on logo container                    | Pending | --       | --     |
| CR-B13  | P1 Important  | Text character used as back button icon                | Pending | --       | --     |
| CR-B14  | P1 Important  | Back button touch target 36x36 < 48x48                | Pending | --       | --     |
| CR-B15  | P1 Important  | Raw TextInput bypasses shared Input component          | Pending | --       | --     |
| CR-B16  | P1 Important  | Logo upload error not shown to user                    | Pending | --       | --     |
| CR-B17  | P2 Suggestion | InfoRow last: pseudo-class NativeWind support          | Pending | --       | --     |
| CR-B18  | P2 Suggestion | Redundant type aliases                                 | Pending | --       | --     |
| CR-B19  | P2 Suggestion | Extract location search to separate component          | Pending | --       | --     |
| CR-B20  | P2 Suggestion | Duplicate Pressable elements in LogoUploader           | Pending | --       | --     |
| CR-B21  | P2 Suggestion | z.nan() in followers schema                            | Pending | --       | --     |
| CR-B22  | P2 Suggestion | toLocaleString without explicit locale                 | Pending | --       | --     |
| CR-B23  | P2 Suggestion | Duplicate import paths from same module                | Pending | --       | --     |
| CR-B24  | P2 Suggestion | autoFocus jank on Android                              | Pending | --       | --     |
| CR-B25  | P2 Suggestion | Extract MenuRow component from more.tsx                | Pending | --       | --     |
| CR-B26  | P2 Suggestion | React.memo with no props (no benefit)                  | Pending | --       | --     |
| CR-B27  | P2 Suggestion | Consider optimistic update for profile save            | Pending | --       | --     |

**Total (all phases)**: 207 open | 0 resolved | 0 in progress

**Blocker count**: 38 total (5 Phase 1 + 4 Phase 2 + 3 Phase 3 + 3 Phase 4 + 3 Phase 5 + 2 Phase 6 + 3 Phase 7 + 4 Phase 8 + 2 Phase 9 + 3 Phase 10 + 2 Phase 11 + 4 Phase 12 -- must fix before merge)

No related Sentry issues found (Sentry tools unavailable in this environment).

---

## Security Audit — Real-Time Chat Feature

**Auditor:** Senior Application Security Engineer (Automated)
**Date:** 2026-03-07
**Standards:** OWASP Mobile Top 10 (2024), OWASP Top 10 (2025), CWE/SANS Top 25

### Files Reviewed

`app/(tabs)/chat.tsx`, `app/chat/[roomId].tsx`, `src/features/chat/components/*`, `src/features/chat/hooks/*`, `src/shared/hooks/useSSE.ts`, `src/shared/api/chat.ts`, `src/shared/api/client.ts`, `src/shared/api/token.ts`, `src/shared/lib/images.ts`, `src/shared/lib/storage.ts`, `src/shared/config/env.ts`, `src/stores/useAuthStore.ts`, `src/shared/types/chat.ts`, `src/shared/providers/AuthProvider.tsx`

### Security Findings Summary

| ID | Severity | Description | Status |
|---|---|---|---|
| SEC-CH01 | P0 Critical | No API-boundary validation on message content (length, schema) | Pending |
| SEC-CH02 | P0 Critical | `roomId` not validated inside `useRealtimeChat` or `useSSE` — path traversal risk | Pending |
| SEC-CH03 | P0 Critical | SSE events injected into query cache without full structural validation or room isolation check | Pending |
| SEC-CH04 | P1 Important | Empty `businessId` causes all messages to render as "own" — ownership spoofing | Pending |
| SEC-CH05 | P1 Important | No client-side send rate limiting — burst sends unrestricted | Pending |
| SEC-CH06 | P1 Important | Refresh token sent in request body; duplicate refresh logic in `useSSE.ts` has no coalescing; no certificate pinning | Pending |
| SEC-CH07 | P1 Important | `metadata` field (`Record<string, unknown>`) used for non-text message types without type narrowing | Pending |
| SEC-CH08 | P1 Important | `markRead` fires without `businessId` guard — unauthorized API calls possible when onboarding incomplete | Pending |
| SEC-CH09 | P2 Suggestion | Manual SSE reconnect has no backoff guard — rapid taps cause connection burst | Pending |
| SEC-CH10 | P2 Suggestion | API URL fallback to `http://localhost:3001` leaks config details in crash reporter error message | Pending |
| SEC-CH11 | P2 Suggestion | `partner.name` has no JS-layer length cap before React Native layout measurement | Pending |
| SEC-CH12 | P2 Suggestion | Persisted `isAuthenticated: true` in MMKV may grant premature access before `initAuth` completes | Pending |
| SEC-CH13 | P2 Suggestion | No deduplication of SSE events by `id` before cache insertion — duplicate messages possible | Pending |
| SEC-CH14 | P2 Suggestion | Deprecated `token` field in `ApiCallOptions` remains functional — unsafe usage possible by future callers | Pending |

---

### SEC-CH01 — P0 Critical: No API-Boundary Message Content Validation

**CWE:** CWE-20 (Improper Input Validation)
**OWASP Mobile:** M4 — Insufficient Input/Output Validation
**Files:** `src/features/chat/components/ChatInput.tsx` line 18, `src/shared/api/chat.ts` lines 28-32, `app/chat/[roomId].tsx` lines 99-101

`ChatInput` enforces `maxLength={4000}` on the `TextInput` component only. This is a UI-layer control that can be bypassed programmatically via instrumentation (Frida, Objection) or a patched JS bundle on a jailbroken device. `chatApi.sendMessage` passes the payload directly to the API with no schema validation — no length, no minimum, no character set enforcement.

Any code path that calls `chatApi.sendMessage` directly (e.g., a future feature calling it outside the UI) has zero content constraints.

**Attack scenario:** An attacker calls `chatApi.sendMessage` with a `content` field of several megabytes. If the backend also lacks validation, this leads to database bloat and SSE broadcast overload for all room subscribers.

**Fix — add Zod validation at the API call boundary:**

```typescript
// src/shared/api/chat.ts
import { z } from 'zod';

const sendMessageSchema = z.object({
  content: z.string().min(1).max(4000).trim(),
  messageType: z.enum(['text', 'image']).optional().default('text'),
});

export const chatApi = {
  sendMessage: (roomId: string, payload: SendMessagePayload): Promise<ChatMessage> => {
    const validated = sendMessageSchema.parse(payload);
    return apiCallUnwrap<ChatMessage>(`/chat/rooms/${roomId}/messages`, {
      method: 'POST',
      body: validated,
    });
  },
};
```

---

### SEC-CH02 — P0 Critical: `roomId` Not Validated Inside SSE Hook — Path Traversal Risk

**CWE:** CWE-73 (External Control of File Name or Path)
**OWASP Mobile:** M4 — Insufficient Input/Output Validation
**Files:** `src/features/chat/hooks/useRealtimeChat.ts` line 53, `src/shared/hooks/useSSE.ts` line 258

`useRealtimeChat` constructs the SSE URL as `` `/chat/rooms/${roomId}/events` `` and passes it to `useSSE`, which concatenates it with `ENV.API_URL` via string interpolation. Neither `useRealtimeChat` nor `useSSE` validates the `roomId` internally. The validation regex in `app/chat/[roomId].tsx` (line 35) protects only that one entry point.

Any future caller of `useRealtimeChat` that sources `roomId` from a push notification payload, deep link, or other external input without its own guard bypasses all validation. A `roomId` containing `../` or URL-encoded path separators would cause the SSE hook to connect to an unintended API endpoint.

**Attack scenario:** A push notification payload delivers `roomId: "../../../../admin/events"`. A new screen calling `useRealtimeChat(roomId)` without validation subscribes to a privileged admin event stream.

**Fix — validate `roomId` inside the hook and sanitize the SSE path:**

```typescript
// src/features/chat/hooks/useRealtimeChat.ts
const ROOM_ID_REGEX = /^[a-zA-Z0-9_-]{1,64}$/;

export function useRealtimeChat(roomId: string) {
  if (!ROOM_ID_REGEX.test(roomId)) {
    throw new Error(`[useRealtimeChat] Invalid roomId: "${roomId}"`);
  }
  // ...
}

// src/shared/hooks/useSSE.ts — add path guard in useSSE
if (!path.startsWith('/') || path.includes('..')) {
  throw new Error(`[useSSE] Invalid path: "${path}"`);
}
```

---

### SEC-CH03 — P0 Critical: SSE Events Injected Into Cache Without Full Validation or Room Isolation

**CWE:** CWE-20 (Improper Input Validation), CWE-349 (Acceptance of Extraneous Untrusted Data With Trusted Data)
**OWASP Mobile:** M4 — Insufficient Input/Output Validation
**File:** `src/features/chat/hooks/useRealtimeChat.ts` lines 13-44

The `isChatMessage` type guard checks only `id`, `content`, and `chatRoomId` — three fields out of eight. Fields `senderBusinessId`, `messageType`, `metadata`, `isRead`, and `createdAt` are unchecked. The `metadata: Record<string, unknown> | null` field carries arbitrary key-value data.

There is no check that `event.chatRoomId === roomId`. A server-side bug or a compromised SSE stream could inject messages belonging to a different room into the current room's cache.

**Attack scenario:** A crafted SSE event arrives with `chatRoomId` of a different room the user belongs to. It is silently accepted into the current room's cache. The user sees messages attributed to the wrong conversation partner — an information leak between rooms at the UI layer. A `messageType: 'collab_card'` event with arbitrary `metadata` could trigger unintended rendering paths.

**Fix — replace the weak type guard with full Zod validation including a room isolation check:**

```typescript
// src/features/chat/hooks/useRealtimeChat.ts
import { z } from 'zod';

const chatMessageEventSchema = z.object({
  id: z.string().min(1),
  chatRoomId: z.string().min(1),
  senderBusinessId: z.string().min(1),
  content: z.string().max(4000),
  messageType: z.enum(['text', 'image', 'template_proposal', 'collab_card']),
  metadata: z.record(z.unknown()).nullable(),
  isRead: z.boolean(),
  createdAt: z.string().datetime(),
});

function parseChatMessage(event: unknown, expectedRoomId: string): ChatMessage | null {
  const result = chatMessageEventSchema.safeParse(event);
  if (!result.success) return null;
  if (result.data.chatRoomId !== expectedRoomId) return null; // room isolation
  return result.data as ChatMessage;
}

const handleMessage = useCallback(
  (event: SSEChatEvent) => {
    const message = parseChatMessage(event, roomId);
    if (!message) return;
    // inject into cache
  },
  [queryClient, roomId],
);
```

---

### SEC-CH04 — P1 Important: Empty `businessId` Causes All Messages to Render as "Own"

**CWE:** CWE-345 (Insufficient Verification of Data Authenticity)
**Files:** `app/chat/[roomId].tsx` lines 57, 75, 114-117, `src/features/chat/hooks/useSendMessage.ts` lines 27-36

`businessId` is sourced as `user?.businessId ?? ''`. When the user has not completed onboarding, `businessId` is an empty string. The optimistic message gets `senderBusinessId: ''`. The `isOwn` check — `item.senderBusinessId === businessId` — evaluates to `'' === ''` (true) for any message also carrying an empty `senderBusinessId`, causing all such messages to render on the "own" side regardless of their true sender.

**Fix — reject sends and guard rendering when `businessId` is empty:**

```typescript
// app/chat/[roomId].tsx
function handleSend(text: string) {
  if (!businessId) return; // or show a user-facing error toast
  sendMessage({ content: text, messageType: 'text' });
}

// useSendMessage.ts
mutationFn: (payload: SendMessagePayload) => {
  if (!senderBusinessId) throw new Error('Cannot send: business identity unknown');
  return chatApi.sendMessage(roomId, payload);
},
```

---

### SEC-CH05 — P1 Important: No Client-Side Send Rate Limiting

**CWE:** CWE-770 (Allocation of Resources Without Limits or Throttling)
**Files:** `src/features/chat/components/ChatInput.tsx`, `app/chat/[roomId].tsx`

`disabled={isSending}` blocks concurrent sends but not sequential rapid sends. `onSubmitEditing` fires on every Return key press. A user or automation can hold Return or call `handleSend` in a tight loop, producing a continuous burst of API calls once each mutation completes.

**Fix — add a timestamp-based cooldown in `handleSend`:**

```typescript
// app/chat/[roomId].tsx
const lastSentAt = useRef<number>(0);
const SEND_COOLDOWN_MS = 500;

function handleSend(text: string) {
  const now = Date.now();
  if (now - lastSentAt.current < SEND_COOLDOWN_MS) return;
  lastSentAt.current = now;
  sendMessage({ content: text, messageType: 'text' });
}
```

---

### SEC-CH06 — P1 Important: Duplicate Refresh Logic in `useSSE.ts` Lacks Coalescing; No Certificate Pinning

**CWE:** CWE-319 (Cleartext Transmission of Sensitive Information), CWE-295 (Improper Certificate Validation)
**OWASP Mobile:** M3 — Insecure Communication
**Files:** `src/shared/hooks/useSSE.ts` lines 23-44, `src/shared/api/client.ts` lines 28-48

The `refreshSSEToken` function in `useSSE.ts` is a full duplicate of `refreshAccessToken` in `client.ts` but without the `isRefreshing`/`refreshQueue` coalescing pattern. If multiple SSE connections hit 401 simultaneously, each fires an independent refresh request, which can exhaust the refresh token rotation and log the user out.

The refresh token is sent in the JSON request body over TLS. No certificate pinning is configured. On a device with an attacker-installed custom root CA (managed MDM device, rooted device with proxy), the TLS session is terminated at the proxy, exposing the long-lived refresh token (7-day lifetime).

**Fix:**

1. Consolidate token refresh into a single shared module:

```typescript
// src/shared/api/token.ts
let _refreshPromise: Promise<string | null> | null = null;

export async function refreshTokens(): Promise<string | null> {
  if (_refreshPromise) return _refreshPromise;
  _refreshPromise = _doRefresh().finally(() => { _refreshPromise = null; });
  return _refreshPromise;
}
```

2. Remove `refreshSSEToken` from `useSSE.ts` and use the shared function via `onUnauthorized: refreshTokens`.

3. Add certificate pinning via `react-native-ssl-pinning` or OkHttp/NSPinnedDomains configuration.

---

### SEC-CH07 — P1 Important: `metadata` Field Not Type-Narrowed for Non-Text Messages

**CWE:** CWE-116 (Improper Encoding or Escaping of Output)
**Files:** `src/features/chat/components/MessageBubble.tsx`, `src/shared/types/chat.ts` line 21

`ChatMessage.metadata` is `Record<string, unknown> | null`. Non-text `messageType` values (`template_proposal`, `collab_card`) imply `metadata`-driven rendering. When that rendering is implemented without Zod schema validation, arbitrary server-controlled data drives UI logic. If `metadata` fields include navigation targets (deep links, route names), this becomes an open redirect / deep link injection vector.

**Fix — define per-messageType schemas and narrow before accessing `metadata`:**

```typescript
export const collabCardMetadataSchema = z.object({
  collaborationId: z.string().uuid(),
  title: z.string().max(200),
});

// MessageBubble.tsx
if (message.messageType === 'collab_card') {
  const parsed = collabCardMetadataSchema.safeParse(message.metadata);
  if (!parsed.success) return <Text>Invalid message</Text>;
  // render with parsed.data only
}
```

---

### SEC-CH08 — P1 Important: `markRead` Fires Without Authentication Guard

**CWE:** CWE-862 (Missing Authorization)
**File:** `app/chat/[roomId].tsx` lines 83-87

`chatApi.markRead(roomId)` fires on every screen focus including initial mount, with no check that `businessId` is non-empty. When the user has not completed onboarding, `businessId` is `''`. The call still proceeds and attaches whatever token is in SecureStore — or sends no Authorization header if the token read fails silently.

**Fix:**

```typescript
useFocusEffect(
  useCallback(() => {
    if (!businessId) return;
    void chatApi.markRead(roomId);
  }, [roomId, businessId]),
);
```

---

### SEC-CH09 — P2 Suggestion: Manual Reconnect Has No Backoff Guard

**File:** `src/features/chat/hooks/useRealtimeChat.ts` lines 58-63

The manual `reconnect` function resets `enabled` with a hardcoded 100ms delay, bypassing the hook's exponential backoff. Rapid user taps on the "Reconnect" banner generate a burst of connection attempts.

**Recommendation:** Track last reconnect time and enforce a minimum 3-second cooldown:

```typescript
const lastReconnectAt = useRef<number>(0);
const reconnect = useCallback(() => {
  if (Date.now() - lastReconnectAt.current < 3000) return;
  lastReconnectAt.current = Date.now();
  disconnect();
  setEnabled(false);
  setTimeout(() => setEnabled(true), 100);
}, [disconnect]);
```

---

### SEC-CH10 — P2 Suggestion: API URL Fallback Exposes Config in Crash Reporter

**File:** `src/shared/config/env.ts` lines 9, 12-14

The error thrown when a non-HTTPS URL is detected in production includes the raw URL value: `` `[ENV] API_URL must use HTTPS in production. Got: ${rawUrl}` ``. Crash reporters (Sentry, Crashlytics) capture this. If the URL contains credentials, internal hostnames, or non-public environment names, they are leaked to the crash reporting service.

**Recommendation:** Redact the raw URL from the error message and remove the `localhost` fallback:

```typescript
if (!rawUrl) throw new Error('[ENV] EXPO_PUBLIC_API_URL is not configured.');
if (!__DEV__ && !rawUrl.startsWith('https://')) {
  throw new Error('[ENV] API_URL must use HTTPS in production. Check build configuration.');
}
```

---

### SEC-CH11 — P2 Suggestion: `partner.name` Has No JS-Layer Length Cap

**File:** `src/features/chat/components/ChatHeader.tsx` line 49

`numberOfLines={1}` truncates display but React Native measures and lays out the full string before truncating. A very long `partner.name` from the server (e.g., 10,000 characters) can cause layout jank on low-end devices.

**Recommendation:** Truncate in JavaScript before rendering: `{partner.name.slice(0, 100)}`, or validate the name length when parsing the API response with a Zod schema.

---

### SEC-CH12 — P2 Suggestion: Persisted `isAuthenticated` May Grant Premature Access

**File:** `src/stores/useAuthStore.ts` lines 38-40

`isAuthenticated: true` is persisted to MMKV and rehydrated before `AuthProvider.initAuth()` completes. Components that read `isAuthenticated` without also checking `isLoading` may render authenticated content or skip auth-gated navigation checks during the async initialization window.

**Recommendation:** Ensure all auth-gated screens check both flags:

```typescript
const { isAuthenticated, isLoading } = useAuthStore();
if (isLoading) return <SplashScreen />;
if (!isAuthenticated) return <Redirect href="/login" />;
```

---

### SEC-CH13 — P2 Suggestion: No SSE Event Deduplication Before Cache Insertion

**File:** `src/features/chat/hooks/useRealtimeChat.ts` line 39

SSE messages are prepended using the server-supplied `id` field as the cache key. A server bug or duplicate SSE delivery can insert two messages with the same `id`, causing duplicate visible messages and `FlashList` key collisions.

**Recommendation:** Check for existing `id` before inserting:

```typescript
const existingIds = new Set(old.pages.flatMap((p) => p.messages.map((m) => m.id)));
if (existingIds.has(event.id)) return old;
```

---

### SEC-CH14 — P2 Suggestion: Deprecated `token` Field in `ApiCallOptions` Remains Functional

**File:** `src/shared/api/client.ts` lines 15-17, 93

The `@deprecated token` field is still read in the token resolution chain. A future caller could pass a token from an insecure source (AsyncStorage, URL param) and it would be silently accepted.

**Recommendation:** Remove the field from `ApiCallOptions` in the next minor release. Add an ESLint `no-restricted-syntax` rule to prevent its use in the interim.

---

### GOOD — Correctly Implemented Security Patterns (Chat Feature)

These patterns are correctly implemented and must be preserved:

1. **Tokens in SecureStore** (`src/shared/api/token.ts`) — Access and refresh tokens use `expo-secure-store` exclusively, backed by Keychain (iOS) and Keystore (Android).
2. **MMKV encrypted with a SecureStore-backed key** (`src/shared/lib/storage.ts`) — 32-byte CSPRNG key stored with `WHEN_UNLOCKED_THIS_DEVICE_ONLY`.
3. **`isSafeImageUrl` allowlist** (`src/shared/lib/images.ts`) — Partner logo URLs validated against an explicit CDN allowlist with HTTPS-only enforcement.
4. **Deep link `roomId` validation at route entry** (`app/chat/[roomId].tsx` lines 28-43) — Regex guard short-circuits to an error screen before any hook invocation.
5. **Error message sanitization** (`src/shared/api/client.ts` lines 51-68) — Raw server messages mapped to a controlled set of safe user-facing strings.
6. **Authorization header on every API call** (`src/shared/api/client.ts` lines 93-98) — Bearer token attached unconditionally unless `skipAuth` is explicitly set.
7. **401 auto-refresh with queue coalescing** (`src/shared/api/client.ts` lines 113-136) — Concurrent 401s coalesced into a single refresh, preventing token exhaustion.
8. **HTTPS enforcement at startup** (`src/shared/config/env.ts` lines 12-14) — Non-HTTPS API URLs rejected at startup in production.
9. **Plain `Text`-only message rendering** (`src/features/chat/components/MessageBubble.tsx`) — No `dangerouslySetInnerHTML` equivalent, no `WebView`, no markdown-to-HTML pipeline. React Native `Text` does not interpret HTML.

### Security Remediation Priority

| ID | Finding | Effort | Target |
|---|---|---|---|
| SEC-CH01 | No API-boundary message validation | Low | Immediate |
| SEC-CH02 | `roomId` not validated inside SSE hook | Low | Immediate |
| SEC-CH03 | SSE events not fully validated before cache injection | Medium | Immediate |
| SEC-CH04 | Empty `businessId` ownership spoofing | Low | This sprint |
| SEC-CH05 | No client-side send rate limiting | Low | This sprint |
| SEC-CH06 | Duplicate refresh logic + no certificate pinning | High | This sprint |
| SEC-CH07 | `metadata` not type-narrowed for non-text messages | Medium | This sprint |
| SEC-CH08 | `markRead` fires without auth guard | Low | This sprint |
| SEC-CH09 | Reconnect no backoff guard | Low | Next sprint |
| SEC-CH10 | URL leak in crash reporter error message | Low | Next sprint |
| SEC-CH11 | `partner.name` no length cap | Low | Next sprint |
| SEC-CH12 | Persisted `isAuthenticated` premature trust | Low | Next sprint |
| SEC-CH13 | No SSE event deduplication | Low | Next sprint |
| SEC-CH14 | Deprecated `token` field still functional | Low | Next sprint |

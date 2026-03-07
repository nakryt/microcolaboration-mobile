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

**Total (all phases)**: 39 open | 0 resolved | 0 in progress

**Blocker count**: 9 total (5 Phase 1 + 4 Phase 2 -- must fix before merge)

No related Sentry issues found (Sentry tools unavailable in this environment).

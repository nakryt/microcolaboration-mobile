# Code Review Tasks -- Phase 1 Architecture + Phase 2 Authentication -- 2026-03-07

## Legend
- [ ] Pending
- [~] In Progress
- [x] Done

---

## P0 Critical

- [ ] **[CR-M01]** Remove duplicate type definitions (`ApiSuccess`/`ApiError`/`ApiResult` in `src/shared/api/client.ts:4-6` and `AuthUser` in `src/stores/useAuthStore.ts:6-12`). Import from `src/shared/types/` instead.
  - Risk: type divergence across codebase
  - Assignee: --

- [ ] **[CR-M02]** `buildStreamUrl` leaks auth token as URL query parameter (`src/shared/api/client.ts:129-133`). Replace with header-based auth or short-lived ticket.
  - Risk: token exposure in server logs, CDN caches, Referer headers
  - Assignee: --

- [ ] **[CR-M03]** `AuthProvider` silently clears user on network failure with no user feedback (`src/shared/providers/AuthProvider.tsx:42-43`). Add error state or retry prompt.
  - Risk: users silently logged out on transient network issues
  - Assignee: --

- [ ] **[CR-M04]** `tsconfig.json` missing `noUncheckedIndexedAccess`, `noImplicitReturns`, `noFallthroughCasesInSwitch`, `noUnusedLocals`, `noUnusedParameters` per styleguide.
  - Risk: unsafe indexed access, missed return paths
  - Assignee: --

- [ ] **[CR-M05]** Token refresh retry does not pass `newToken` explicitly (`src/shared/api/client.ts:102`). Potential race if SecureStore write has not flushed.
  - Risk: infinite 401 loop on slow storage
  - Assignee: --

## P1 Important

- [ ] **[CR-M06]** Hardcoded color hex values in `app/(tabs)/_layout.tsx:11-13`. Use theme tokens.
  - Assignee: --

- [ ] **[CR-M07]** Hardcoded color hex in `Button` ActivityIndicator (`src/components/ui/Button.tsx:74`).
  - Assignee: --

- [ ] **[CR-M08]** `Skeleton` uses legacy `Animated` API instead of `react-native-reanimated` (`src/components/ui/Skeleton.tsx:2`).
  - Risk: JS thread animation jank during scrolling
  - Assignee: --

- [ ] **[CR-M09]** `Button.children` typed as `string` only (`src/components/ui/Button.tsx:47`). Blocks icon buttons / composed content.
  - Assignee: --

- [ ] **[CR-M10]** `useNetworkStatus` hook is never called -- dead code (`src/shared/hooks/useNetworkStatus.ts`).
  - Assignee: --

- [ ] **[CR-M11]** No `accessibilityRole="header"` on heading Text elements in placeholder screens.
  - Assignee: --

- [ ] **[CR-M12]** `NotificationStore.prependNotification` recalculates unreadCount via O(n) filter on every push (`src/stores/useNotificationStore.ts:32`).
  - Assignee: --

- [ ] **[CR-M13]** `QueryClient` retry logic matches errors by string inclusion -- brittle (`src/shared/lib/query-client.ts:9-11`).
  - Assignee: --

- [ ] **[CR-M14]** `Input` spreads `...props` after `accessibilityLabel` allowing accidental override (`src/components/ui/Input.tsx:28`).
  - Assignee: --

## P2 Suggestions

- [ ] **[CR-M15]** Placeholder screens duplicate `SafeAreaView` pattern instead of using `ScreenLayout` component.
  - Assignee: --

- [ ] **[CR-M16]** `Avatar` `expo-image` missing `transition` and `placeholder` props for smoother loading (`src/components/ui/Avatar.tsx:44`).
  - Assignee: --

- [ ] **[CR-M17]** `Skeleton` declares `width`/`height` props but ignores them (`src/components/ui/Skeleton.tsx:7-8`).
  - Assignee: --

- [ ] **[CR-M18]** `biome.json` sets `noExplicitAny` to `"warn"` -- should be `"error"` per styleguide (`biome.json:16`).
  - Assignee: --

- [ ] **[CR-M19]** `UserProfileResponse` type inline in `AuthProvider.tsx:11-16` -- move to `types/auth.ts`.
  - Assignee: --

- [ ] **[CR-M20]** `AuthGate` component defined inside `_layout.tsx:16-51` -- extract for testability.
  - Assignee: --

---

## Phase 2 -- Authentication

## P0 Critical

- [ ] **[CR-M21]** Password min-length mismatch: LoginSchema allows 6 chars, RegisterSchema requires 8 (`src/features/auth/utils/validation.ts:5`)
  - Risk: client validation inconsistency, confusing API errors
  - Assignee: --

- [ ] **[CR-M22]** `queryClient.invalidateQueries()` called with no queryKey -- invalidates ALL cached queries (`src/features/auth/queries/useLoginMutation.ts:16`, `useRegisterMutation.ts:17`)
  - Risk: thundering herd of refetches after login/register
  - Assignee: --

- [ ] **[CR-M23]** BiometricButton authenticates then shows "enter your password" alert -- broken UX flow (`app/(auth)/sign-in.tsx:27-31`)
  - Risk: users perceive biometric auth as broken
  - Assignee: --

- [ ] **[CR-M24]** No explicit navigation after successful login -- relies on layout redirect causing potential flash (`src/features/auth/queries/useLoginMutation.ts:12-17`)
  - Risk: visual flash of auth screen; inconsistent with register flow which calls router.replace
  - Assignee: --

## P1 Important

- [ ] **[CR-M25]** Hardcoded `color="#9ca3af"` on Eye/EyeOff icons bypasses dark mode (`LoginForm.tsx:80,83`, `RegisterForm.tsx:149,152`)
  - Assignee: --

- [ ] **[CR-M26]** Inline `style={{ color: '#4285F4' }}` on Google logo -- use NativeWind (`GoogleSignInButton.tsx:24`)
  - Assignee: --

- [ ] **[CR-M27]** Password toggle touch target ~36px, below 48px a11y minimum (`LoginForm.tsx:72-84`, `RegisterForm.tsx:141-153`)
  - Assignee: --

- [ ] **[CR-M28]** `verify-email.tsx` imports `apiCall` directly bypassing authService abstraction (`verify-email.tsx:8,61-67`)
  - Assignee: --

- [ ] **[CR-M29]** Inline type for profile response duplicates AuthUser -- extract to shared type (`verify-email.tsx:61-67`)
  - Assignee: --

- [ ] **[CR-M30]** PasswordStrengthIndicator has no accessibilityLabel for screen readers (`RegisterForm.tsx:47-59`)
  - Assignee: --

- [ ] **[CR-M31]** Server logout failure silently swallowed -- document design decision (`useLogoutMutation.ts:15`)
  - Assignee: --

- [ ] **[CR-M32]** No form reset or password field clear after failed API submission (LoginForm, RegisterForm)
  - Assignee: --

- [ ] **[CR-M33]** Divider and footer UI patterns duplicated between sign-in.tsx and sign-up.tsx
  - Assignee: --

- [ ] **[CR-M34]** Zero test files for auth feature -- critical gap for authentication module
  - Assignee: --

## P2 Suggestions

- [ ] **[CR-M35]** Cache `expo-local-authentication` module after first import in useBiometric (`useBiometric.ts:74-75`)
  - Assignee: --

- [ ] **[CR-M36]** Remove unnecessary `handleSubmit` wrapper in sign-in.tsx (`sign-in.tsx:19-21`)
  - Assignee: --

- [ ] **[CR-M37]** Mixed English/Ukrainian labels (Email vs Пароль) -- consider i18n consistency
  - Assignee: --

- [ ] **[CR-M38]** AuthHeader logo hardcodes `bg-indigo-500` -- use theme variable (`AuthHeader.tsx:13`)
  - Assignee: --

- [ ] **[CR-M39]** No `onError` callback on login/register mutations for haptic/toast feedback
  - Assignee: --

# Implementation Plan: Authentication Screens

**Status:** In Progress
**Started:** 2026-03-07
**Task:** Implement Phase 2 — Authentication (sign-in, sign-up, verify-email, Google OAuth, biometric)
**Branch:** main

---

## Progress

- Phase 0: Planning [x]
- Phase 1: Implementation [x]
- Phase 2: Code Review + Security Audit (parallel) [x]
- Phase 3: Fixes [x] (P0 auto-fixed)

---

## Context

Already done in Phase 1:
- `useAuthStore` (Zustand + MMKV) — `user`, `isAuthenticated`, `isLoading`, `setUser`, `clearUser`, `logout`
- `src/shared/api/client.ts` — `apiCall()` з авто-refresh queue
- `src/shared/api/token.ts` — expo-secure-store backed token storage
- `src/shared/types/auth.ts` — `AuthUser`, `LoginPayload`, `RegisterPayload`, `AuthResponse`
- `src/shared/providers/AuthProvider.tsx` — bootstrap auth on startup
- Auth screens: стаби (лише "Coming soon")
- `src/features/auth/` — директорії створені, але порожні

---

## Phase 1: Implementation Tasks

### Services & API layer
- [ ] `src/features/auth/services/auth.service.ts`
  - `login(payload)` → `POST /auth/login` → returns `AuthResponse`
  - `register(payload)` → `POST /auth/register` → returns `AuthResponse`
  - `resendVerification(email)` → `POST /auth/resend-verification`
  - `verifyEmail(token)` → `POST /auth/verify-email`
  - `googleAuth(idToken)` → `POST /auth/google` → returns `AuthResponse`
  - `logout()` → `POST /auth/logout` (invalidate refresh token on server)

### Zod schemas
- [ ] `src/features/auth/utils/validation.ts`
  - `LoginSchema`: email (valid email) + password (min 6)
  - `RegisterSchema`: name (optional, max 100) + email + password (min 8, 1 upper, 1 digit) + confirmPassword (match)
  - `VerifyEmailSchema`: token (string, min 6)

### TanStack Query mutations
- [ ] `src/features/auth/queries/useLoginMutation.ts`
  - `useMutation` → calls `authService.login()`
  - `onSuccess`: `setToken()` + `setUser()` → router redirects via AuthGate
- [ ] `src/features/auth/queries/useRegisterMutation.ts`
  - `useMutation` → calls `authService.register()`
  - `onSuccess`: `setToken()` + `setUser()`
- [ ] `src/features/auth/queries/useLogoutMutation.ts`
  - Calls server logout + local `clearTokens()` + `queryClient.clear()`

### Hooks
- [ ] `src/features/auth/hooks/useLogin.ts` — wraps mutation + form handling
- [ ] `src/features/auth/hooks/useRegister.ts` — wraps mutation + form handling
- [ ] `src/features/auth/hooks/useBiometric.ts`
  - `expo-local-authentication`: `hasHardware()`, `isEnrolled()`, `authenticate()`
  - `isBiometricAvailable`, `authenticate()` → returns boolean
  - Stores preference in MMKV: `biometric_enabled`

### Feature components
- [ ] `src/features/auth/components/AuthHeader.tsx`
  - Logo + tagline; used in all auth screens
- [ ] `src/features/auth/components/LoginForm.tsx`
  - `react-hook-form` + `zodResolver(LoginSchema)`
  - Email field (email keyboard, autoComplete="email")
  - Password field (secureTextEntry, show/hide toggle)
  - "Forgot password?" link (placeholder)
  - Submit button with loading state
  - Error display (API errors)
- [ ] `src/features/auth/components/RegisterForm.tsx`
  - Name field (optional)
  - Email field
  - Password field + confirmPassword field
  - Password strength indicator
  - Submit button with loading state
- [ ] `src/features/auth/components/GoogleSignInButton.tsx`
  - `expo-auth-session` + Google OAuth (web client ID from env)
  - Calls `authService.googleAuth(idToken)` on success
  - Haptic feedback on press
- [ ] `src/features/auth/components/BiometricButton.tsx`
  - Shows only when `isBiometricAvailable && biometric_enabled`
  - Face ID / Touch ID icon (platform-aware)
  - Triggers `useBiometric.authenticate()`
  - On success: reads stored credentials from SecureStore, calls login

### Screens (rewrite stubs)
- [ ] `app/(auth)/sign-in.tsx`
  - `AuthHeader` (logo + "Sign in to MicroCollab")
  - `LoginForm`
  - `BiometricButton` (conditional)
  - Divider "або"
  - `GoogleSignInButton`
  - Footer: "Немає акаунту?" → sign-up link
  - `KeyboardAvoidingView` + `ScrollView`
  - Dark/light mode

- [ ] `app/(auth)/sign-up.tsx`
  - `AuthHeader` (logo + "Створіть акаунт")
  - `RegisterForm`
  - Divider "або"
  - `GoogleSignInButton`
  - Footer: "Вже є акаунт?" → sign-in link
  - `KeyboardAvoidingView` + `ScrollView`

- [ ] `app/(auth)/verify-email.tsx`
  - Email icon / illustration
  - "Перевірте пошту" + description
  - Resend button (with 60s cooldown countdown)
  - "Я вже підтвердив" → re-check profile button
  - Deep link handler for `?token=...` → auto-verify

- [ ] `app/(auth)/_layout.tsx`
  - Ensure redirect if already authenticated

### Styling & Theme
- [ ] All screens: `bg-white dark:bg-gray-950`
- [ ] Form inputs: border styling, focus states, error states
- [ ] Consistent spacing with Tailwind utilities (no inline styles)
- [ ] Safe area insets (top/bottom)
- [ ] Keyboard-aware scrolling (`KeyboardAvoidingView`)

### Accessibility
- [ ] `accessibilityRole="button"` on all Pressables
- [ ] `accessibilityLabel` on icon-only buttons (show/hide password, biometric)
- [ ] `accessibilityState={{ disabled, busy }}` on submit buttons
- [ ] `autoCapitalize="none"` on email fields
- [ ] `textContentType` for iOS autofill (email, password, newPassword)
- [ ] Minimum 48×48 touch targets
- [ ] Error messages linked via `accessibilityHint`

### Testing
- [ ] `src/features/auth/__tests__/LoginForm.test.tsx`
  - Renders fields, validates empty submission, shows API error
- [ ] `src/features/auth/__tests__/RegisterForm.test.tsx`
  - Password mismatch validation
- [ ] `src/features/auth/__tests__/useLoginMutation.test.ts`
  - Success path, error path

---

## Phase 2: Review Findings

### P0 — Fixed automatically

| ID | Issue | File:Line | Status |
| -- | ----- | --------- | ------ |
| CR-M21 | LoginSchema min password 6 vs RegisterSchema min 8 | validation.ts:5 | [x] Fixed |
| CR-M23 | BiometricButton показував Alert "введіть пароль" — broken UX | sign-in.tsx:27 | [x] Removed |
| CR-M24 | Після login не відбувалась навігація (mutate замість mutateAsync) | sign-in.tsx | [x] Fixed |
| P0-1 | Math.random() fallback у generateRandomHex — слабка крипто | storage.ts:21 | [x] Throws now |
| P0-2 | getMMKV() fallback — незашифрований MMKV instance | storage.ts:40 | [x] Throws now |
| P1-5sec | Refresh queue без finally — постійний lock при throw | client.ts:94 | [x] Fixed |
| P1-4sec | email з URL param без валідації → API injection | verify-email.tsx:15 | [x] Zod validated |

### P1 — Important (pending user decision)

| ID | Issue | File:Line |
| -- | ----- | --------- |
| CR-M22 | `queryClient.invalidateQueries()` без ключа — скидає всі запити | useLoginMutation.ts:16 |
| P1-1 | Сирі backend error messages у UI (розкриває внутрішні деталі) | client.ts:126 |
| P1-2 | Мін. пароль 8 символів (NIST рекомендує 12+) | validation.ts |
| P1-3 | Server logout best-effort — refresh token не завжди відкликається | useLogoutMutation.ts:14 |
| P1-6 | user object з PII (email, businessId) персистується в MMKV | useAuthStore.ts:33 |
| CR-P1a | Dark mode hardcoded кольори в деяких компонентах | components |
| CR-P1b | 0 тестів для auth feature | features/auth/__tests__/ |

### P2 — Suggestions

| ID | Issue |
| -- | ----- |
| P2-1 | Certificate pinning for auth endpoints |
| P2-2 | Password strength indicator threshold too low (8 = "strong") |
| P2-3 | No screenshot protection on auth screens |
| P2-4 | No jailbreak/root detection |
| P2-5 | Resend cooldown client-side only (resets on navigation) |

---

## Files Created/Modified

| File | Action | Status |
| ---- | ------ | ------ |
| `src/features/auth/services/auth.service.ts` | Create | [ ] |
| `src/features/auth/utils/validation.ts` | Create | [ ] |
| `src/features/auth/queries/useLoginMutation.ts` | Create | [ ] |
| `src/features/auth/queries/useRegisterMutation.ts` | Create | [ ] |
| `src/features/auth/queries/useLogoutMutation.ts` | Create | [ ] |
| `src/features/auth/hooks/useLogin.ts` | Create | [ ] |
| `src/features/auth/hooks/useRegister.ts` | Create | [ ] |
| `src/features/auth/hooks/useBiometric.ts` | Create | [ ] |
| `src/features/auth/components/AuthHeader.tsx` | Create | [ ] |
| `src/features/auth/components/LoginForm.tsx` | Create | [ ] |
| `src/features/auth/components/RegisterForm.tsx` | Create | [ ] |
| `src/features/auth/components/GoogleSignInButton.tsx` | Create | [ ] |
| `src/features/auth/components/BiometricButton.tsx` | Create | [ ] |
| `app/(auth)/sign-in.tsx` | Rewrite | [ ] |
| `app/(auth)/sign-up.tsx` | Rewrite | [ ] |
| `app/(auth)/verify-email.tsx` | Rewrite | [ ] |
| `app/(auth)/_layout.tsx` | Update | [ ] |

---

## Completion Checklist

- [ ] All screens/components implemented
- [ ] TypeScript compiles clean (`npx tsc --noEmit`)
- [ ] No P0 issues
- [ ] P1 issues resolved or accepted by user
- [ ] Tests written and passing
- [ ] Accessibility verified

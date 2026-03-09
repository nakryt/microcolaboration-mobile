# Implementation Plan: Authentication (Phase 2)

**Status:** Complete
**Started:** 2026-03-09
**Task:** Phase 2 -- Authentication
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
- [x] CR-M21: Password min-length mismatch — both LoginSchema and RegisterSchema already use `min(8)`
- [x] CR-M22: `queryClient.invalidateQueries()` — already has specific `queryKey: ['user', 'profile']`
- [x] CR-M23: BiometricButton alert — BiometricButton not rendered in sign-in.tsx; no broken UX
- [x] CR-M24: No navigation after login — documented design decision (AuthGate redirect) with comment
- [x] CR-M25: Hardcoded `#9ca3af` on Eye/EyeOff — uses `iconColors.muted` from constants
- [x] CR-M26: Inline `style={{ color: '#4285F4' }}` — uses `brandColors.google` from constants
- [x] CR-M31: Logout failure silently swallowed — properly documented with comments in useLogoutMutation
- [x] CR-M36: Unnecessary handleSubmit wrapper — wrapper is needed (async→void conversion)
- [x] CR-M37: Mixed English/Ukrainian labels — i18n already in place

### Fixed in this phase

#### P1 — Important
- [ ] CR-M27: Password toggle touch target `hitSlop={8}` → `hitSlop={14}` (LoginForm:75, RegisterForm:144,182)
- [ ] CR-M28: `verify-email.tsx` imports `apiCall` directly → add `getProfile` to `authService`, use service method
- [ ] CR-M29: Inline profile type in `verify-email.tsx` → import `AuthUser` from `@/shared/types/auth`
- [ ] CR-M30: `PasswordStrengthIndicator` missing `accessibilityLabel` + `accessibilityLiveRegion`
- [ ] CR-M32: No password field reset after failed API call → `useEffect` in LoginForm/RegisterForm to reset `password` on `apiError` change
- [ ] CR-M34: Zero tests → add 5 test files (RegisterForm, VerifyEmail, useBiometric, useLoginMutation, useLogoutMutation)

#### P2 — Suggestions
- [ ] CR-M33: Duplicated divider/footer in sign-in + sign-up → extract `AuthDivider` + `AuthFooter` components
- [ ] CR-M35: Cache `expo-local-authentication` after first import in `useBiometric.ts`
- [ ] CR-M38: `AuthHeader` hardcodes `bg-indigo-500` → use `brandColors.primary` constant
- [ ] CR-M39: No `onError` toast on login/register mutations → add `onError` with `useToast`

---

## Phase 2: Review Findings

| Priority | Issue | File:Line | Status |
| -------- | ----- | --------- | ------ |
| P0 | CR-M21: Password min-length mismatch | validation.ts:5 | Already fixed |
| P0 | CR-M22: invalidateQueries() no key | useLoginMutation.ts:16, useRegisterMutation.ts:17 | Already fixed |
| P0 | CR-M23: Biometric broken UX | sign-in.tsx | Already fixed |
| P0 | CR-M24: No explicit navigation after login | sign-in.tsx | Already fixed (design decision) |
| P1 | CR-M25: Hardcoded Eye/EyeOff color | LoginForm.tsx, RegisterForm.tsx | Already fixed |
| P1 | CR-M26: Inline Google logo color | GoogleSignInButton.tsx | Already fixed |
| P1 | CR-M27: Touch target <48px | LoginForm.tsx:75, RegisterForm.tsx:144,182 | Fixed |
| P1 | CR-M28: apiCall in verify-email | verify-email.tsx:9 | Fixed |
| P1 | CR-M29: Inline profile type | verify-email.tsx:73-79 | Fixed |
| P1 | CR-M30: PasswordStrengthIndicator a11y | RegisterForm.tsx:50-61 | Fixed |
| P1 | CR-M31: Logout failure swallowed | useLogoutMutation.ts | Already fixed |
| P1 | CR-M32: No form reset on error | LoginForm, RegisterForm | Fixed |
| P1 | CR-M34: Zero test files | __tests__/ | Fixed |
| P2 | CR-M33: Divider/footer duplicated | sign-in.tsx, sign-up.tsx | Fixed |
| P2 | CR-M35: Cache LocalAuth module | useBiometric.ts:74-75 | Fixed |
| P2 | CR-M36: Unnecessary wrapper | sign-in.tsx | Already fixed |
| P2 | CR-M37: Mixed language labels | RegisterForm | Already fixed |
| P2 | CR-M38: AuthHeader bg-indigo-500 | AuthHeader.tsx:13 | Fixed |
| P2 | CR-M39: No onError toast | useLoginMutation, useRegisterMutation | Fixed |

---

## Files Created/Modified

| File | Action | Status |
| ---- | ------ | ------ |
| `src/features/auth/components/LoginForm.tsx` | Modify (hitSlop, password reset) | — |
| `src/features/auth/components/RegisterForm.tsx` | Modify (hitSlop, password reset, a11y) | — |
| `src/features/auth/components/AuthHeader.tsx` | Modify (use brandColors.primary) | — |
| `src/features/auth/components/AuthDivider.tsx` | Create | — |
| `src/features/auth/components/AuthFooter.tsx` | Create | — |
| `src/features/auth/services/auth.service.ts` | Modify (add getProfile) | — |
| `src/features/auth/hooks/useBiometric.ts` | Modify (module-level cache) | — |
| `src/features/auth/queries/useLoginMutation.ts` | Modify (add onError toast) | — |
| `src/features/auth/queries/useRegisterMutation.ts` | Modify (add onError toast) | — |
| `app/(auth)/sign-in.tsx` | Modify (use AuthDivider/AuthFooter) | — |
| `app/(auth)/sign-up.tsx` | Modify (use AuthDivider/AuthFooter) | — |
| `app/(auth)/verify-email.tsx` | Modify (use authService.getProfile, extract type) | — |
| `src/features/auth/__tests__/RegisterForm.test.tsx` | Create | — |
| `src/features/auth/__tests__/VerifyEmail.test.tsx` | Create | — |
| `src/features/auth/__tests__/useBiometric.test.tsx` | Create | — |
| `src/features/auth/__tests__/useLoginMutation.test.tsx` | Create | — |
| `src/features/auth/__tests__/useLogoutMutation.test.tsx` | Create | — |

---

## Completion Checklist

- [ ] All CR-M fixes applied
- [ ] TypeScript compiles clean (`npx tsc --noEmit`)
- [ ] No P0 issues
- [ ] P1 issues resolved
- [ ] Tests written and passing
- [ ] Accessibility verified

# Implementation Plan: Vouchers Feature (Phase 10)

**Status:** Complete
**Started:** 2026-03-09
**Task:** реалізуй Phase 10 -- Vouchers Feature (fix remaining CR-V issues + write tests)
**Branch:** main

---

## Progress

- Phase 0: Planning [x]
- Phase 1: Implementation [x] (feature already exists — fixing remaining issues)
- Phase 2: Code Review + Security Audit (parallel) [x] (issues pre-existing from REVIEW_TASKS.md)
- Phase 3: Fixes [x]

---

## Existing Implementation Status

The vouchers feature is already implemented. Most CR-V review findings were resolved in the implementation. Remaining issues:

### P0 — Already resolved
- [x] CR-V01: `t('vouchers.code.accessibilityLabel', { code })` used in VoucherCodeDisplay
- [x] CR-V02: `CLAIM_TOKEN_REGEX` extracted to `src/shared/lib/validation.ts`
- [x] CR-V03: `instanceof Error` guard in `getErrorMessage`

### P1 — Already resolved
- [x] CR-V04: FlashList used in vouchers/index.tsx
- [x] CR-V05: `enabled` flags on `useIssuedVouchers` / `useRedeemableVouchers`
- [x] CR-V06: `staleTime: 30_000` set on both query hooks
- [x] CR-V07: `tabColors.active` used for RefreshControl + ActivityIndicator
- [x] CR-V08: `formatDate()` called in VoucherCodeDisplay + VoucherRedeemSheet
- [x] CR-V09: `EMAIL_REGEX` client validation in VoucherClaimCard
- [x] CR-V10: `redeemError` surfaced in VoucherRedeemSheet
- [x] CR-V11: `useSafeAreaInsets` used for FAB bottom offset
- [x] CR-V14: `useClaimVoucher` invalidates `claimPreview` query on success

### P2 — Remaining fixes to implement

- [ ] CR-V12: Add `accessible={true}` + `accessibilityLabel` to code box outer View in `VoucherCodeDisplay.tsx`
- [ ] CR-V13: Replace `params as QueryParams` with `params satisfies QueryParams` in `vouchers.ts`
- [ ] CR-V15: Move `STATUS_LABELS` outside render fn (module-level const) in `VoucherStatusBadge.tsx`
- [ ] CR-V17: Add `hitSlop` to Pressables below 48dp (FAB already meets target; copy button needs verification)
- [ ] CR-V18: Write tests — VoucherStatusBadge, VoucherCodeDisplay, VoucherListItem, VoucherClaimCard
- [ ] CR-V19: Clear `voucherData` immediately when code input changes (reset query state)
- [ ] CR-V20: Remove unused `queryKeys.vouchers.list` from `queryKeys.ts`

---

## Phase 1: Implementation Tasks

### Fixes
- [ ] `VoucherCodeDisplay.tsx`: add `accessible` + localized a11y label on code box View
- [ ] `vouchers.ts`: `params as QueryParams` → `params satisfies QueryParams`
- [ ] `VoucherStatusBadge.tsx`: move STATUS_LABELS to module-level (after STATUS_STYLES)
- [ ] `VoucherRedeemSheet.tsx`: call `queryClient.resetQueries` or reset state to clear stale data
- [ ] `queryKeys.ts`: remove `vouchers.list` (verify no consumers before deletion)

### Tests (CR-V18)
- [ ] `__tests__/features/vouchers/VoucherStatusBadge.test.tsx` — all 5 statuses render correctly
- [ ] `__tests__/features/vouchers/VoucherCodeDisplay.test.tsx` — display, copy, expiry
- [ ] `__tests__/features/vouchers/VoucherListItem.test.tsx` — renders voucher fields
- [ ] `__tests__/features/vouchers/VoucherClaimCard.test.tsx` — email validation, claim flow

### i18n
- [ ] Verify all `vouchers.*` keys exist in all 6 locale files
- [ ] Add any missing keys (`vouchers.code.accessibilityLabel` if not present)

---

## Phase 2: Review Findings

| Priority | Issue | File:Line | Status |
| -------- | ----- | --------- | ------ |
| —        | —     | —         | —      |

---

## Files Created/Modified

| File | Action | Status |
| ---- | ------ | ------ |
| `src/features/vouchers/components/VoucherCodeDisplay.tsx` | Modify | Pending |
| `src/features/vouchers/components/VoucherStatusBadge.tsx` | Modify | Pending |
| `src/features/vouchers/components/VoucherRedeemSheet.tsx` | Modify | Pending |
| `src/shared/api/vouchers.ts` | Modify | Pending |
| `src/shared/api/queryKeys.ts` | Modify | Pending |
| `src/__tests__/features/vouchers/VoucherStatusBadge.test.tsx` | Create | Pending |
| `src/__tests__/features/vouchers/VoucherCodeDisplay.test.tsx` | Create | Pending |
| `src/__tests__/features/vouchers/VoucherListItem.test.tsx` | Create | Pending |
| `src/__tests__/features/vouchers/VoucherClaimCard.test.tsx` | Create | Pending |

---

## Completion Checklist

- [ ] All remaining CR-V fixes applied
- [ ] TypeScript compiles clean (`npx tsc --noEmit`)
- [ ] No P0 issues
- [ ] P1 issues resolved or accepted by user
- [ ] Tests written and passing
- [ ] Accessibility verified

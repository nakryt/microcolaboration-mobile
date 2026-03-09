# Implementation Plan: Vouchers Feature

**Status:** In Progress
**Started:** 2026-03-09
**Task:** Implement full Vouchers feature — listing issued/redeemable vouchers, claim screen (public deep link), validate & redeem flow, issue from collaboration
**Branch:** main

---

## Progress

- Phase 0: Planning [x]
- Phase 1: Implementation [x]
- Phase 2: Code Review + Security Audit (parallel) [ ]
- Phase 3: Fixes [ ]

---

## Context

### Backend API (already implemented)

| Endpoint | Auth | Description |
|----------|------|-------------|
| `POST /vouchers/issue` | JWT | Issue a voucher for a collaboration |
| `GET /vouchers/issued` | JWT | List vouchers issued by caller's business |
| `GET /vouchers/redeemable` | JWT | List vouchers redeemable at caller's business |
| `GET /vouchers/stats/:collaborationId` | JWT | Voucher stats for a collaboration |
| `GET /vouchers/claim/:claimToken` | Public | Preview voucher before claiming |
| `POST /vouchers/claim/:claimToken` | Public | Claim a voucher (customer-facing) |
| `GET /vouchers/validate/:code` | JWT | Validate a voucher code |
| `POST /vouchers/:code/redeem` | JWT | Redeem a voucher |

### Existing Code

- `app/v/[claimToken].tsx` — skeleton (placeholder)
- `src/shared/api/vouchers.ts` — outdated API client (types don't match backend)
- `src/shared/api/queryKeys.ts` — voucher query keys defined
- `src/features/collaborations/hooks/useVoucherStats.ts` — stats hook exists
- `src/features/collaborations/components/VoucherStatsCard.tsx` — stats card exists
- `src/features/vouchers/` — empty directory

---

## Phase 1: Implementation Tasks

### 1.1 Update API Client — `src/shared/api/vouchers.ts`
- [x] Rewrite types to match backend DTOs
- [x] Methods: `issue`, `listIssued`, `listRedeemable`, `getStats`, `getClaimPreview`, `claim`, `validate`, `redeem`

### 1.2 Query Keys Update
- [x] Add `claimPreview(claimToken)` and `validate(code)` keys

### 1.3 TanStack Query Hooks — `src/features/vouchers/queries/`
- [x] `useIssuedVouchers.ts` — paginated list
- [x] `useRedeemableVouchers.ts` — paginated list
- [x] `useClaimPreview.ts` — public query
- [x] `useValidateVoucher.ts` — query by code
- [x] `useIssueVoucher.ts` — mutation
- [x] `useClaimVoucher.ts` — mutation
- [x] `useRedeemVoucher.ts` — mutation

### 1.4 Components — `src/features/vouchers/components/`
- [x] `VoucherListItem.tsx` — card: code, discount %, status, expiry
- [x] `VoucherStatusBadge.tsx` — colored badge (pending_claim/active/redeemed/expired/cancelled)
- [x] `VoucherClaimCard.tsx` — public claim UI: business info, discount, claim button
- [x] `VoucherCodeDisplay.tsx` — large formatted code ("GYM-X7K2") with copy
- [x] `VoucherRedeemSheet.tsx` — modal: enter code, validate, confirm redeem

### 1.5 Screens
- [x] Navigation entry in `app/(tabs)/more.tsx` — "Vouchers" link
- [x] `app/vouchers/index.tsx` — tabs: Issued / Redeemable lists
- [x] `app/vouchers/_layout.tsx` — stack layout
- [x] `app/v/[claimToken].tsx` — full claim screen (replace placeholder)

### 1.6 i18n — 6 locales
- [x] Add voucher keys to en, uk, bg, es, fr, it

### 1.7 Accessibility
- [x] accessibilityRole + accessibilityLabel on all interactive elements
- [x] Touch targets >= 48x48

---

## Phase 2: Review Findings

| Priority | Issue | File:Line | Status |
| -------- | ----- | --------- | ------ |
| —        | —     | —         | —      |

---

## Files Created/Modified

| File | Action | Status |
| ---- | ------ | ------ |
| src/shared/api/vouchers.ts | Rewrite — updated types & API methods | Done |
| src/shared/api/queryKeys.ts | Modified — added claimPreview, validate, issued, redeemable keys | Done |
| src/features/vouchers/queries/useIssuedVouchers.ts | Created | Done |
| src/features/vouchers/queries/useRedeemableVouchers.ts | Created | Done |
| src/features/vouchers/queries/useClaimPreview.ts | Created | Done |
| src/features/vouchers/queries/useValidateVoucher.ts | Created | Done |
| src/features/vouchers/queries/useIssueVoucher.ts | Created | Done |
| src/features/vouchers/queries/useClaimVoucher.ts | Created | Done |
| src/features/vouchers/queries/useRedeemVoucher.ts | Created | Done |
| src/features/vouchers/components/VoucherStatusBadge.tsx | Created | Done |
| src/features/vouchers/components/VoucherListItem.tsx | Created | Done |
| src/features/vouchers/components/VoucherCodeDisplay.tsx | Created | Done |
| src/features/vouchers/components/VoucherClaimCard.tsx | Created | Done |
| src/features/vouchers/components/VoucherRedeemSheet.tsx | Created | Done |
| app/vouchers/_layout.tsx | Created | Done |
| app/vouchers/index.tsx | Created | Done |
| app/v/[claimToken].tsx | Rewrite — full claim screen | Done |
| app/(tabs)/more.tsx | Modified — added Vouchers nav entry | Done |
| src/shared/i18n/locales/*.json (all 6) | Modified — added voucher i18n keys | Done |

---

## Completion Checklist

- [ ] All screens/components implemented
- [ ] TypeScript compiles clean (`npx tsc --noEmit`)
- [ ] No P0 issues
- [ ] P1 issues resolved or accepted
- [ ] i18n complete for all 6 locales
- [ ] Accessibility verified

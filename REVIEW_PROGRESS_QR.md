# Review Progress -- Section 9 QR Codes -- 2026-03-08

## Files Reviewed

**Created:**
- `src/shared/api/qr.ts`
- `src/features/qr/hooks/useQrLanding.ts`
- `src/features/qr/hooks/useRecordScan.ts`
- `src/features/qr/hooks/useMarkConversion.ts`
- `src/features/qr/components/ScannerOverlay.tsx`
- `app/qr-scanner.tsx`
- `app/qr-result.tsx`
- `app/r/[code].tsx`

**Modified:**
- `src/shared/api/queryKeys.ts`
- `src/features/collaborations/components/QrCodeSection.tsx`
- `app/campaigns/[id].tsx`
- `app/(tabs)/more.tsx`
- `app/campaigns/index.tsx`
- All 6 i18n locale files (en, uk, bg, es, fr, it)

---

## Summary Table

| ID     | Severity      | Description                                                | Status  | Assignee |
|--------|---------------|------------------------------------------------------------|---------|----------|
| CR-Q01 | P0 Critical   | `handleOpenWebsite` no URL protocol validation             | Pending | --       |
| CR-Q02 | P0 Critical   | `.env` contains backend secrets in mobile project          | Pending | --       |
| CR-Q03 | P0 Critical   | `scannedRef` never resets on nav back (screen caching)     | Pending | --       |
| CR-Q04 | P0 Critical   | `qr-scanner`/`qr-result` missing from Stack in `_layout`  | Pending | --       |
| CR-Q05 | P1 Important  | `SAFE_CODE_REGEX` duplicated in 5 files                    | Pending | --       |
| CR-Q06 | P1 Important  | `handleOpenInstagram` no handle sanitization               | Pending | --       |
| CR-Q07 | P1 Important  | ScannerOverlay hardcoded colors, no NativeWind             | Pending | --       |
| CR-Q08 | P1 Important  | Scanner button touch targets 44px < 48px                   | Pending | --       |
| CR-Q09 | P1 Important  | Unicode/emoji icons render inconsistently                  | Pending | --       |
| CR-Q10 | P1 Important  | Instagram/website Pressable no min-height                  | Pending | --       |
| CR-Q11 | P1 Important  | `apiCallPublic` duplicates `client.ts` logic               | Pending | --       |
| CR-Q12 | P1 Important  | `handleShare`/`handleSaveToGallery` identical (DRY)        | Pending | --       |
| CR-Q13 | P1 Important  | Scan recording mutation has no error handling              | Pending | --       |
| CR-Q14 | P1 Important  | Mutations don't invalidate related queries                 | Pending | --       |
| CR-Q15 | P1 Important  | `qr.scanResult` query key unused (dead code)               | Pending | --       |
| CR-Q16 | P1 Important  | No HTTP 429 rate-limit handling in public API              | Pending | --       |
| CR-Q17 | P1 Important  | `handleCopyCode` doesn't actually copy to clipboard        | Pending | --       |
| CR-Q18 | P2 Suggestion | `extractQrCode` could be shared utility                    | Pending | --       |
| CR-Q19 | P2 Suggestion | Skeleton components could be generalized                   | Pending | --       |
| CR-Q20 | P2 Suggestion | Non-null assertions could use optional chaining            | Pending | --       |
| CR-Q21 | P2 Suggestion | `collaborationType` displayed raw (no i18n)                | Pending | --       |
| CR-Q22 | P2 Suggestion | ScannerOverlay hint uses inline styles                     | Pending | --       |
| CR-Q23 | P2 Suggestion | No test files for QR feature                               | Pending | --       |

**Total**: 23 findings | 0 resolved | 0 in progress

**Blocker count**: 4 P0 (must fix before merge)

**i18n status**: All 6 locale files verified complete and consistent for `qr.*` keys.

No related Sentry issues found (Sentry tools unavailable in this environment).

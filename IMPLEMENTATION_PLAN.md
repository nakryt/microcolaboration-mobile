# Implementation Plan: Section 9 — QR Codes (Completion)

**Status:** Complete
**Started:** 2026-03-09
**Task:** Дороби 9. QR-коди — реалізувати "Save to Gallery" та додати scan stats в QrCodeSection
**Branch:** main

---

## Progress

- Phase 0: Planning [x]
- Phase 1: Implementation [x]
- Phase 2: Code Review + Security Audit (parallel) [x]
- Phase 3: Fixes [x]

---

## Already Complete (~95%)

- [x] QR Scanner screen (`app/qr-scanner.tsx`) — camera, permissions, flash, vibration
- [x] QR Result screen (`app/qr-result.tsx`) — landing data, scan recording, conversion
- [x] Deep link handler (`app/r/[code].tsx`) — branded public landing page
- [x] QR Code display (`QrCodeSection.tsx`) — SVG render, share, copy code
- [x] Scan stats (`VoucherStatsCard.tsx`) — totalScans, uniqueScans
- [x] Scanner overlay (`ScannerOverlay.tsx`) — corner markers, hint
- [x] API client (`shared/api/qr.ts`) — getLanding, recordScan, markConversion
- [x] All hooks — useQrLanding, useRecordScan, useMarkConversion, useQrSvg
- [x] i18n keys for all screens
- [x] Dark mode, accessibility, input validation

---

## Phase 1: Implementation Tasks (Remaining Gaps)

### 1. Save QR to Gallery (`QrCodeSection.tsx`)
- [x] Install `expo-media-library` and `expo-file-system`
- [x] Implement `handleSaveToGallery()` — convert base64 PNG to file, save to gallery
- [x] Request media library write permissions
- [x] Show success/error feedback (Alert)
- [x] Replace current "Save to Gallery" fallback

### 2. QR Scan Stats inline in QrCodeSection
- [x] Show totalScans / uniqueScans below QR code image in `QrCodeSection.tsx`
- [x] Use existing `qrCodes` prop data (already available)

---

## Phase 2: Review Findings

| Priority | Issue | File:Line | Status |
| -------- | ----- | --------- | ------ |
| P0 | Double-tap race condition on Save to Gallery | QrCodeSection.tsx:116 | Fixed |
| P0 | handleCopyCode doesn't copy to clipboard (only shows Alert) | QrCodeSection.tsx:108 | Fixed |
| P1 | Button size too small (36px vs 48px min touch target) | QrCodeSection.tsx:237 | Fixed |
| P1 | Permission denial silent — no user feedback | QrCodeSection.tsx:134 | Fixed |
| P1 | Null guard missing on totalScans/uniqueScans display | QrCodeSection.tsx:189 | Fixed |
| P1 | Manual base64 decode — kept (expo-file-system v19 OO API) | QrCodeSection.tsx:47 | Accepted |
| P1 | Missing encodeURIComponent on collaborations API path params | shared/api/collaborations.ts | Fixed |
| P1 | No base64 payload size limit before decode | QrCodeSection.tsx:120 | Fixed |
| P2 | SVG fallback when API returns null | QrCodeSection.tsx:169 | Fixed |
| P2 | Accessibility roles on scan stats | QrCodeSection.tsx:180 | Fixed |
| P2 | Temp filename sanitization | QrCodeSection.tsx:139 | Fixed |
| P2 | Expanded SVG sanitization patterns | QrCodeSection.tsx:25 | Fixed |
| P2 | 429 rate-limit handling on QR SVG query | useQrSvg.ts:14 | Fixed |

---

## Files Created/Modified

| File | Action | Status |
| ---- | ------ | ------ |
| mobile/package.json | Add expo-media-library, expo-file-system, expo-clipboard | Done |
| mobile/src/features/collaborations/components/QrCodeSection.tsx | Save-to-gallery + scan stats + all fixes | Done |
| mobile/src/features/collaborations/hooks/useQrSvg.ts | 429 retry logic | Done |
| mobile/src/shared/api/collaborations.ts | encodeURIComponent on path params | Done |
| mobile/src/shared/i18n/locales/*.json (all 6) | permissionDenied key | Done |

---

## Completion Checklist

- [x] Save to gallery works
- [x] Scan stats visible in QrCodeSection
- [x] TypeScript compiles clean (`npx tsc --noEmit`)
- [x] No P0 issues
- [x] P1 issues resolved or accepted
- [x] P2 issues resolved
- [x] Accessibility verified

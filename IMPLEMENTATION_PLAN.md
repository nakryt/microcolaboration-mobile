# Implementation Plan: QrCodeSection Feature (Phase 9)

**Status:** Complete
**Started:** 2026-03-09
**Task:** реалізуй Phase 9 -- QrCodeSection
**Branch:** main

---

## Progress

- Phase 0: Planning [x]
- Phase 1: Implementation [x]
- Phase 2: Code Review + Security Audit (parallel) [x] (issues pre-existing from REVIEW_TASKS.md)
- Phase 3: Fixes [x]

---

## Existing Implementation Status

The QrCodeSection component was already implemented. Most CR-QR review findings were resolved. Remaining issues were fixed in this phase.

### Already resolved
- [x] CR-QR01: `isSaving` guard prevents double-tap
- [x] CR-QR02: `Clipboard.setStringAsync` used
- [x] CR-QR03: `size="md"` on buttons (≥48dp)
- [x] CR-QR04: Alert shown on permission denial
- [x] CR-QR05: `?? 0` guards on `totalScans` / `uniqueScans`
- [x] CR-QR08: Fallback View shown when SVG unavailable
- [x] CR-QR09: `accessibilityLabel` on scan stats container

### Fixed in this phase

#### P0 — Critical
- [x] **Hooks violation**: Moved `useState(isSaving)` to before `if (!activeQr) return null` conditional

#### P1 — Important
- [x] CR-QR06: Removed `base64ToUint8Array` helper; inlined `Uint8Array.from(atob(...), c => c.charCodeAt(0))`
- [x] CR-QR07: Broadened `extractBase64Payload` regex to `image/(png|jpeg|webp)`, derives `ext` from MIME type

#### P2 — Suggestions
- [x] CR-QR10: Extracted `DANGEROUS_SVG_PATTERNS`, `isSafeShareUrl`, `isSafeSvgString` to `src/shared/lib/svgSecurity.ts`
- [x] CR-QR11: Added `accessibilityRole="image"` to `SvgXml`

---

## Phase 2: Review Findings

| Priority | Issue | File:Line | Status |
| -------- | ----- | --------- | ------ |
| P0 | Hooks violation: useState after conditional return | QrCodeSection.tsx:123 | Fixed |
| P1 | CR-QR06: manual base64ToUint8Array decode | QrCodeSection.tsx:57-64 | Fixed |
| P1 | CR-QR07: PNG-only MIME regex | QrCodeSection.tsx:50 | Fixed |
| P2 | CR-QR10: SVG utils in component file | QrCodeSection.tsx:14-43 | Fixed |
| P2 | CR-QR11: SvgXml missing accessibilityRole | QrCodeSection.tsx:192 | Fixed |

---

## Files Created/Modified

| File | Action | Status |
| ---- | ------ | ------ |
| `src/features/collaborations/components/QrCodeSection.tsx` | Modify | Done |
| `src/shared/lib/svgSecurity.ts` | Create | Done |
| `src/features/collaborations/components/__tests__/QrCodeSection.test.tsx` | Create | Done |

---

## Completion Checklist

- [x] React hooks violation fixed
- [x] All CR-QR fixes applied
- [x] TypeScript compiles clean (`npx tsc --noEmit`)
- [x] No P0 issues
- [x] P1 issues resolved
- [x] 29 tests written and passing
- [x] Accessibility verified

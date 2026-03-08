# Implementation Plan: Section 9 — QR Codes

**Status:** In Progress
**Started:** 2026-03-08
**Task:** Implement Section 9 (QR Codes) from MOBILE_PLAN.md — SVG display, camera scanning, public QR landing page
**Branch:** main

---

## Progress

- Phase 0: Planning [x]
- Phase 1: Implementation [ ]
- Phase 2: Code Review + Security Audit (parallel) [ ]
- Phase 3: Fixes [ ]

---

## Phase 1: Implementation Tasks

### Setup & Structure
- [ ] Install `expo-media-library` and `expo-file-system` (for save-to-gallery)
- [ ] Create QR API module (`src/shared/api/qr.ts`) with landing + scan + conversion endpoints
- [ ] Add QR query keys to `queryKeys.ts`

### 9.1 — QR Display Enhancement
- [ ] Enhance `QrCodeSection.tsx` — add SVG rendering with `react-native-svg` `SvgXml`
- [ ] Add "Save to Gallery" button with `expo-media-library`
- [ ] Enhance share with SVG/image export

### 9.2 — QR Scanner
- [ ] Create `app/qr-scanner.tsx` — full-screen camera with QR barcode scanning via `expo-camera`
- [ ] Create `app/qr-result.tsx` — scan result screen showing business data + convert button
- [ ] Add "Scan QR" entry points in `more.tsx` and `campaigns/index.tsx`

### 9.3 — Public QR Landing
- [ ] Create `app/r/[code].tsx` — deep link landing page
- [ ] Fetch landing data + record scan on mount
- [ ] Display business info, discount, CTA

### Hooks
- [ ] `useQrLanding(code)` — fetch landing data
- [ ] `useRecordScan(code)` — mutation to record scan
- [ ] `useMarkConversion(visitId)` — mutation to mark conversion

### i18n
- [ ] Add `qr` namespace to all 6 locale files

### Accessibility
- [ ] accessibilityRole/accessibilityLabel on all interactive elements
- [ ] Camera permission denied state
- [ ] Touch targets minimum 48x48

---

## Phase 2: Review Findings

| Priority | Issue | File:Line | Status |
| -------- | ----- | --------- | ------ |
| —        | —     | —         | —      |

---

## Files Created/Modified

| File | Action | Status |
| ---- | ------ | ------ |
| — | — | — |

---

## Completion Checklist

- [ ] All screens/components implemented
- [ ] TypeScript compiles clean (`npx tsc --noEmit`)
- [ ] No P0 issues
- [ ] P1 issues resolved or accepted by user
- [ ] Accessibility verified

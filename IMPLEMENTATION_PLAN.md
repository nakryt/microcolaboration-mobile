# Implementation Plan: Business Profile (Section 12)

**Status:** Complete
**Started:** 2026-03-09
**Task:** Implement business profile screen with edit form, logo upload, and verification
**Branch:** main

---

## Progress

- Phase 0: Planning [x]
- Phase 1: Implementation [x]
- Phase 2: Code Review + Security Audit (parallel) [x]
- Phase 3: Fixes [x]

---

## Phase 1: Implementation Tasks

### Setup & Structure
- [x] Create `src/features/business/` feature directory structure
- [x] Create route `app/business.tsx` (profile view/edit screen)
- [x] Add "Business Profile" menu item to `app/(tabs)/more.tsx`
- [x] Add i18n translations for all 6 locales

### Screen: Business Profile (`app/business.tsx`)
- [x] **View mode**: Display all business fields in a read-only card layout
- [x] **Edit mode**: Toggle to editable form (React Hook Form + Zod)
- [x] **Save**: `PATCH /businesses/me`

### Components (Feature-Sliced Design)
- [x] `BusinessProfileHeader.tsx` — logo + name + verification badge
- [x] `BusinessProfileForm.tsx` — edit form with all fields
- [x] `BusinessInfoSection.tsx` — read-only info display
- [x] `LogoUploader.tsx` — image picker + upload flow
- [x] `VerificationSection.tsx` — verify button + search + badge
- [x] `BusinessProfileSkeleton.tsx` — loading state

### Queries & Mutations
- [x] `useMyBusiness.ts` — `GET /businesses/me` via TanStack Query
- [x] `useUpdateBusiness.ts` — `PATCH /businesses/me` mutation
- [x] `useUploadLogo.ts` — presign + upload + update logo mutation
- [x] `useVerifyBusiness.ts` — search + verify mutation

### Validation
- [x] `validation.ts` — Zod schema factory with i18n support

### Logo Upload Flow
- [x] expo-image-picker + presigned S3 upload + PATCH /businesses/me/logo

### Verification Flow
- [x] Google Places search → select → POST /businesses/me/verify → badge

### Styling & Theme
- [x] NativeWind (dark/light mode), SafeAreaView, consistent card patterns

### Accessibility
- [x] accessibilityRole/accessibilityLabel on all interactive elements
- [x] Touch targets minimum 48x48

---

## Phase 2: Review Findings

| Priority | Issue | File:Line | Status |
| -------- | ----- | --------- | ------ |
| P0 | CR-B01: Hardcoded validation messages (no i18n) | validation.ts | Fixed |
| P0 | CR-B02: verifyMutation in useCallback deps (unstable) | VerificationSection.tsx | Fixed |
| P0 | CR-B03: Hardcoded Kyiv coordinates for Places search | useVerifyBusiness.ts | Fixed |
| P0 | CR-B04: No MIME type or file size validation for logo | useUploadLogo.ts | Fixed |
| P1 | CR-B05: setTimeout leak in form | BusinessProfileForm.tsx | Fixed |
| P1 | CR-B06: Unmemoized option arrays | BusinessProfileForm.tsx | Fixed |
| P1 | CR-B07: Unsafe `as` cast for priceRange | BusinessProfileForm.tsx | Fixed |
| P1 | CR-B08: Unsafe `as` cast in onSubmit | BusinessProfileForm.tsx | Fixed |
| P1 | CR-B09: No success toast on save | BusinessProfileForm.tsx | Fixed |
| P1 | CR-B10: No success toast on verify | VerificationSection.tsx | Fixed |
| P1 | CR-B11: Inline query key for placesSearch | useVerifyBusiness.ts | Fixed |
| P1 | CR-B12: Missing a11y on logo fallback | BusinessProfileHeader.tsx | Fixed |
| P1 | CR-B13: Custom SVG back icon | business.tsx | Fixed (Ionicons) |
| P1 | CR-B14: Back button < 48x48 | business.tsx | Fixed |
| P1 | CR-B15: No error display on location input | BusinessProfileForm.tsx | Fixed |
| P1 | CR-B16: No error display on logo upload | LogoUploader.tsx | Fixed |
| P1 | P1-2: S3 URL validation too permissive | upload.ts | Fixed |
| P1 | P1-3: isSafeImageUrl missing S3 patterns | images.ts | Fixed |
| P2 | CR-B17: NativeWind last: pseudo-class → explicit isLast prop | BusinessInfoSection.tsx | Fixed |
| P2 | CR-B18: Redundant type aliases | BusinessInfoSection.tsx | Fixed |
| P2 | CR-B19: TODO for LocationSearchInput extraction | BusinessProfileForm.tsx | Fixed |
| P2 | CR-B20: Duplicate Pressables in LogoUploader | LogoUploader.tsx | Fixed |
| P2 | CR-B21: .or(z.nan()) on instagramFollowers | validation.ts | Fixed |
| P2 | CR-B22: Missing locale in toLocaleString | BusinessInfoSection.tsx | Fixed |
| P2 | CR-B23: Separate import lines for same module | BusinessProfileHeader.tsx | Fixed |
| P2 | CR-B24: autoFocus → InteractionManager | VerificationSection.tsx | Fixed |
| P2 | CR-B25: Extract MenuRow component | more.tsx | Fixed |
| P2 | CR-B26: Unnecessary React.memo on skeleton | BusinessProfileSkeleton.tsx | Fixed |
| P2 | CR-B27: TODO for optimistic update | useUpdateBusiness.ts | Fixed |

---

## Files Created/Modified

| File | Action | Status |
| ---- | ------ | ------ |
| `app/business.tsx` | Create | Done |
| `app/(tabs)/more.tsx` | Modify | Done |
| `src/features/business/components/BusinessProfileHeader.tsx` | Create | Done |
| `src/features/business/components/BusinessProfileForm.tsx` | Create | Done |
| `src/features/business/components/BusinessInfoSection.tsx` | Create | Done |
| `src/features/business/components/LogoUploader.tsx` | Create | Done |
| `src/features/business/components/VerificationSection.tsx` | Create | Done |
| `src/features/business/components/BusinessProfileSkeleton.tsx` | Create | Done |
| `src/features/business/queries/useMyBusiness.ts` | Create | Done |
| `src/features/business/queries/useUpdateBusiness.ts` | Create | Done |
| `src/features/business/queries/useUploadLogo.ts` | Create | Done |
| `src/features/business/queries/useVerifyBusiness.ts` | Create | Done |
| `src/features/business/utils/validation.ts` | Create | Done |
| `src/shared/api/queryKeys.ts` | Modify | Done |
| `src/shared/api/upload.ts` | Modify | Done |
| `src/shared/lib/images.ts` | Modify | Done |
| `src/shared/i18n/locales/en.json` | Modify | Done |
| `src/shared/i18n/locales/uk.json` | Modify | Done |
| `src/shared/i18n/locales/es.json` | Modify | Done |
| `src/shared/i18n/locales/fr.json` | Modify | Done |
| `src/shared/i18n/locales/it.json` | Modify | Done |
| `src/shared/i18n/locales/bg.json` | Modify | Done |

---

## Completion Checklist

- [x] All screens/components implemented
- [x] TypeScript compiles clean (`npx tsc --noEmit`)
- [x] No P0 issues
- [x] P1 issues resolved
- [x] P2 suggestions applied
- [x] Accessibility verified

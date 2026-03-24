# Implementation Plan: Profile + Password + Avatar

**Status:** In Progress
**Started:** 2026-03-24
**Task:** Move password change into profile edit screen; add avatar upload capability
**Branch:** main

---

## Progress

- Phase 0: Planning [x]
- Phase 1: Implementation [ ]
- Phase 2: Code Review + Security Audit (parallel) [ ]
- Phase 3: Fixes [ ]

---

## Phase 1: Implementation Tasks

### Analysis
- [x] Read existing `app/settings/profile.tsx` — name edit + SettingsLayout
- [x] Read existing `app/settings/password.tsx` — 3-field password form + SettingsLayout
- [x] Read `src/features/business/components/LogoUploader.tsx` — pattern for avatar upload
- [x] Read `src/features/business/queries/useUploadLogo.ts` — image picker + upload hook pattern
- [x] Read `src/shared/api/upload.ts` — FormData multipart upload via `/upload/logo`
- [x] Read `src/shared/types/auth.ts` — `AuthUser` missing `avatarUrl`; `UserProfileResponse` has it
- [x] Read `app/(tabs)/more.tsx` — has two separate nav items: profile + password

### Screens/Components
- [ ] **`app/settings/profile.tsx`** — Full rework into 3 sections:
  1. Avatar section: circle avatar/initials, tap-to-upload badge, loading overlay
  2. Profile section: name (editable), email (read-only), Save button
  3. Change Password section: current/new/confirm password, Save button
  All inside existing `SettingsLayout` → `ScrollView`
- [ ] **`app/(tabs)/more.tsx`** — Remove "Change Password" `MenuRow` item
- [ ] **`app/settings/password.tsx`** — DELETE (functionality moved to profile)

### Types
- [ ] **`src/shared/types/auth.ts`** — Add `avatarUrl?: string | null` to `AuthUser` interface

### API Layer
- [ ] **`src/shared/api/upload.ts`** — Add `uploadAvatar(uri, fileName, contentType)` function
  - Endpoint: `POST /upload/avatar`
  - Same FormData pattern as `uploadLogo`
  - Returns `{ publicUrl: string }`

### Hooks
- [ ] **`src/features/settings/queries/useUploadAvatar.ts`** (NEW)
  - `usePickAndUploadAvatar()` hook
  - Opens image picker (1:1 aspect, quality 0.85)
  - Validates MIME (jpeg/png/webp) and size (max 5MB)
  - Calls `uploadApi.uploadAvatar`
  - On success: calls `setUser({ ...user, avatarUrl: publicUrl })`
  - Returns `{ pickAndUpload, isUploading, isError, reset }`

### i18n (6 locale files)
- [ ] Add to `settings` namespace:
  - `changeAvatar` — "Change Avatar" / "Змінити аватар" / ...
  - `avatarUploading` — "Uploading..." / "Завантаження..." / ...
  - `avatarUpdated` — "Avatar updated successfully" / ...
  - `avatarError` — "Failed to update avatar. Please try again." / ...
  - `changePasswordSection` — "Change Password" / "Змінити пароль" / ... (section header)

### Styling & Theme
- [ ] NativeWind classes throughout (no inline styles)
- [ ] Dark/light mode on all new elements
- [ ] Safe area via existing `SettingsLayout`
- [ ] Avatar circle: `h-24 w-24 rounded-full` with `+` badge overlay (indigo-500)
- [ ] Section headers: `text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400`

### Accessibility
- [ ] Avatar Pressable: `accessibilityRole="button"`, `accessibilityLabel={t('settings.changeAvatar')}`, `accessibilityState={{ busy: isUploading }}`
- [ ] All TextInputs: `accessibilityLabel` present
- [ ] All submit Pressables: `accessibilityRole="button"`, `accessibilityState={{ disabled, busy }}`

### Testing
- [ ] **`src/features/settings/__tests__/useUploadAvatar.test.ts`** — hook unit test:
  - Calls `ImagePicker.requestMediaLibraryPermissionsAsync` — granted
  - Calls `ImagePicker.launchImageLibraryAsync`
  - On valid image: calls `uploadApi.uploadAvatar` and updates auth store
  - Permission denied: returns early without upload
  - Picker canceled: returns early
  - Invalid MIME type: throws / does not call upload
  - File too large: throws / does not call upload

---

## Phase 2: Review Findings

| Priority | Issue | File:Line | Status |
| -------- | ----- | --------- | ------ |
| —        | —     | —         | —      |

---

## Files Created/Modified

| File | Action | Status |
| ---- | ------ | ------ |
| `src/shared/types/auth.ts` | Modify — add `avatarUrl?` to `AuthUser` | [ ] |
| `src/shared/api/upload.ts` | Modify — add `uploadAvatar` | [ ] |
| `src/features/settings/queries/useUploadAvatar.ts` | Create | [ ] |
| `app/settings/profile.tsx` | Modify — merge avatar + password sections | [ ] |
| `app/settings/password.tsx` | Delete | [ ] |
| `app/(tabs)/more.tsx` | Modify — remove Change Password row | [ ] |
| `src/shared/i18n/locales/*.json` | Modify — add 5 keys (6 files) | [ ] |
| `src/features/settings/__tests__/useUploadAvatar.test.ts` | Create | [ ] |

---

## Completion Checklist

- [ ] All screens/components implemented
- [ ] TypeScript compiles clean (`npx tsc --noEmit`)
- [ ] No P0 issues
- [ ] P1 issues resolved or accepted by user
- [ ] Tests written and passing
- [ ] Accessibility verified

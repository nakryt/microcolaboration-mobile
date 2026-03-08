# Code Review Tasks -- Collaborations/Campaigns Feature -- 2026-03-08

## Legend
- [ ] Pending
- [~] In Progress
- [x] Done

---

## P0 Critical

- [ ] **[CR-CP01]** FlashList missing `estimatedItemSize` -- disables cell recycling, falls back to ScrollView
  - File: `app/campaigns/index.tsx:93`
  - Fix: Add `estimatedItemSize={88}` to the FlashList
  - Assignee: --
  - Due: before merge

- [ ] **[CR-CP02]** `useUpdateCollaboration` has no `onError` handler -- user gets zero feedback on failed status transitions
  - File: `src/features/collaborations/hooks/useUpdateCollaboration.ts:8-14`
  - Fix: Add `onError` callback that shows Alert or toast with error message
  - Assignee: --
  - Due: before merge

- [ ] **[CR-CP03]** `qrDataUrl` rendered as image source without URL validation -- bypasses `isSafeImageUrl` pattern
  - File: `src/features/collaborations/components/QrCodeSection.tsx:53`
  - Fix: Create `isSafeQrImageUrl()` that allows `data:image/` URIs and HTTPS CDN URLs, apply before rendering
  - Assignee: --
  - Due: before merge

---

## P1 Important

- [ ] **[CR-CP04]** `toStatusType()` duplicated identically in two files
  - Files: `src/features/collaborations/components/CollaborationListItem.tsx:17-33`, `app/campaigns/[id].tsx:22-38`
  - Fix: Extract to `src/features/collaborations/utils/statusMapping.ts`
  - Assignee: --

- [ ] **[CR-CP05]** `SAFE_ID_REGEX` duplicated in 5 files
  - Files: CollaborationListItem, [id].tsx, useCollaborationDetail, useQrSvg, useVoucherStats
  - Fix: Extract to `src/shared/lib/validation.ts`
  - Assignee: --

- [ ] **[CR-CP06]** Inline arrow function for `ItemSeparatorComponent` creates new component on every render
  - File: `app/campaigns/index.tsx:98`
  - Fix: Extract to a named component outside the render function
  - Assignee: --

- [ ] **[CR-CP07]** `useQrSvg` uses inline query key instead of centralized `queryKeys` factory
  - File: `src/features/collaborations/hooks/useQrSvg.ts:11`
  - Fix: Add `qrSvg` key to `queryKeys.collaborations` and reference it
  - Assignee: --

- [ ] **[CR-CP08]** "Resume" button skips confirmation dialog -- inconsistent with all other action buttons
  - File: `src/features/collaborations/components/CollaborationActions.tsx:115`
  - Fix: Use `confirmAndUpdate()` and add `confirmResume` translation key to all 6 locale files
  - Assignee: --

- [ ] **[CR-CP09]** `handleCopyCode` shows Alert but does NOT actually copy to clipboard
  - File: `src/features/collaborations/components/QrCodeSection.tsx:39-42`
  - Fix: Use `expo-clipboard` to copy, then show feedback toast/alert
  - Assignee: --

- [ ] **[CR-CP10]** API path interpolation does not use `encodeURIComponent` (old API did)
  - File: `src/shared/api/collaborations.ts:88,93-94,100`
  - Fix: Add `encodeURIComponent(id)` to all template literal paths
  - Assignee: --

- [ ] **[CR-CP11]** Detail screen uses `matches.detail.invalidId` i18n key -- should use own namespace
  - File: `app/campaigns/[id].tsx:92`
  - Fix: Add `collaborations.detail.invalidId` to all 6 locale files and reference it
  - Assignee: --

- [ ] **[CR-CP12]** `StatusBadge` lacks `accessibilityLabel` -- screen readers miss status context
  - File: `src/components/ui/StatusBadge.tsx:62-73`
  - Fix: Add `accessibilityRole="text"` and `accessibilityLabel` with semantic prefix
  - Assignee: --

---

## P2 Suggestions

- [ ] **[CR-CP13]** `Collaboration.type` typed as `string | null` -- consider a union type when backend stabilizes
  - File: `src/shared/api/collaborations.ts:28`

- [ ] **[CR-CP14]** `statusLabel` computed via 6-level nested ternary -- use an object map
  - File: `src/features/collaborations/components/CollaborationListItem.tsx:55-66`

- [ ] **[CR-CP15]** `useQrSvg` hook defined but never imported -- dead code
  - File: `src/features/collaborations/hooks/useQrSvg.ts`
  - Fix: Remove or integrate into QrCodeSection

- [ ] **[CR-CP16]** Legacy `src/api/collaborations/index.ts` still exists alongside new module -- dead code
  - File: `src/api/collaborations/index.ts`
  - Fix: Delete the legacy file

- [ ] **[CR-CP17]** `VoucherStatsCard` receives full `qrCodes[]` just to compute two sums -- pass precomputed values
  - File: `src/features/collaborations/components/VoucherStatsCard.tsx:30`

- [ ] **[CR-CP18]** `CollaborationActions` shows Pause/Complete/Resume for both parties on active/paused -- confirm with product
  - File: `src/features/collaborations/components/CollaborationActions.tsx:84-136`

---

## Good Practices Observed
- [x] Defense-in-depth ID validation at navigation, hook, and screen levels
- [x] `isSafeImageUrl` used consistently for partner logos
- [x] All 6 locale files updated with complete translation keys
- [x] `React.memo` on list item component
- [x] `useCallback` for FlashList callbacks with stable deps
- [x] Clean TypeScript -- zero `any` usage in new files
- [x] Dark mode classes on every styled element
- [x] No console.log or debug code
- [x] Confirmation dialogs with destructive styling on dangerous actions
- [x] Centralized query key factory pattern followed (except CR-CP07)

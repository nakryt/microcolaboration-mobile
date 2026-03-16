# Code Review Tasks -- Settings Screens + P1 Fixes -- 2026-03-16

## Legend
- [ ] Pending
- [~] In Progress
- [x] Done

---

## Resolved by P1 Fixes (previously open)

- [x] **[FG-01]** Open redirect via unvalidated billing URL -- FIXED in `UpgradeModal.tsx:29-36` (hostname validation added)
- [x] **[FG-02]** Hardcoded hex colors -- FIXED, `upgradeColors` extracted to `src/shared/constants/colors.ts`
- [x] **[FG-10]** Partner name leaks via opacity-0 -- FIXED in `MatchCard.tsx:76-79`, now shows `'--------'` placeholder
- [x] **[FG-16]** Service imports Zustand store -- FIXED, `discover.service.ts` is now pure; store update moved to `useSwipe.ts:11`

## P1 Important -- New Findings

- [ ] **[CR-M01]** Hardcoded Ukrainian in MatchCard accessibility label (`src/features/matches/components/MatchCard.tsx:64`)
  - `accessibilityLabel={\`${match.partnerName} аватар\`}` -- "аватар" is hardcoded Ukrainian
  - **Note:** This was previously flagged as FG-09 and remains unfixed
  - Fix: use `t('matches.partnerAvatar', { name: match.partnerName })` and add key to all 6 locale files

- [ ] **[CR-M02]** Hardcoded `placeholderTextColor="#9ca3af"` in settings screens (`app/settings/password.tsx:108,139,170`, `app/settings/profile.tsx:100`)
  - Violates styleguide: "all colors must be in global variables, not hardcoded"
  - Fix: import `placeholderColor` from `@/shared/constants/colors` (already defined as `#9ca3af`)

- [ ] **[CR-M03]** `fetchStatus` in useSubscriptionStore has no error handling (`src/stores/useSubscriptionStore.ts:44-53`)
  - **Note:** Previously flagged as FG-06 and remains unfixed
  - If `fetchSubscriptionStatus()` throws, `isLoaded` stays `false` forever, blocking gated UI
  - Fix: wrap in try/catch, set `isLoaded: true` in catch (free tier fallback)

- [ ] **[CR-M04]** API error messages shown to user are always English (`app/settings/password.tsx:54`)
  - `setServerError(result.error)` displays `toSafeErrorMessage()` output which is hardcoded English
  - Fix: map `result.status` to i18n keys in the screen rather than forwarding raw error string

## P2 Suggestions

- [ ] **[CR-M05]** Settings screens share ~40 lines of identical layout boilerplate
  - Suggestion: extract `SettingsScreenLayout` component

- [ ] **[CR-M06]** MenuRow touch target may be under 48px (`app/(tabs)/more.tsx:22`)
  - `py-4` without explicit min-height. Suggestion: add `min-h-[48px]`

- [ ] **[CR-M07]** Magic number `10_000` in bounds check (`src/stores/useSubscriptionStore.ts:40`)
  - Suggestion: extract to `MAX_SWIPE_LIMIT` constant

- [ ] **[CR-M08]** `discoverService.swipe` monkey-patches Error with `status` (`src/features/discover/services/discover.service.ts:23`)
  - Suggestion: use existing `ApiCallError` class from `@/shared/api/client`

## Good Practices Observed

- [x] All 6 locale files have identical `settings.*` keys -- i18n is complete for new settings screens
- [x] Password fields use `secureTextEntry` + `autoComplete` hints -- secure and autofill-friendly
- [x] UpgradeModal now validates URL hostname before `Linking.openURL` -- open redirect prevented
- [x] `upgradeColors` centralized in `src/shared/constants/colors.ts` -- clean color architecture
- [x] MatchCard uses `React.memo` + `useCallback` appropriately
- [x] Subscription API validates with Zod + graceful free-tier fallback
- [x] Store update moved from service to `useSwipe` onSuccess -- proper separation of concerns
- [x] Settings screens use `SafeAreaView`, `keyboardShouldPersistTaps`, proper `accessibilityRole/Label/State`
- [x] MenuRow extraction in `more.tsx` eliminates DRY violation (per CR-B25)
- [x] Subscription store bounds-checks `setSwipesRemaining` -- prevents corrupt state from API

# Code Review Tasks -- Section 9 QR Codes -- 2026-03-08

## Legend
- [ ] Pending
- [~] In Progress
- [x] Done

---

## P0 Critical -- Bugs, Crashes, Security

- [ ] **[CR-Q01]** `handleOpenWebsite` passes API-sourced URL to `Linking.openURL` without protocol validation (`app/qr-result.tsx:78-79`, `app/r/[code].tsx:62-63`)
  - Risk: `javascript:`, `data:`, or custom scheme URLs from the API could trigger arbitrary behavior. React Native `Linking.openURL` does not sanitize schemes.
  - Fix: Add a `isSafeExternalUrl` guard that validates `https:` or `http:` protocol before passing to `Linking.openURL`:
    ```ts
    function isSafeExternalUrl(url: string): boolean {
      try {
        const parsed = new URL(url);
        return parsed.protocol === 'https:' || parsed.protocol === 'http:';
      } catch { return false; }
    }
    function handleOpenWebsite(url: string) {
      if (!isSafeExternalUrl(url)) return;
      void Linking.openURL(url);
    }
    ```
  - Assignee: --
  - Due: before merge

- [ ] **[CR-Q02]** `.env` contains backend-only secrets that must not exist in mobile project (`/workspace/mobile/.env`)
  - Backend secrets present: `JWT_SECRET`, `JWT_REFRESH_SECRET`, `GOOGLE_CLIENT_SECRET`, `CRON_SECRET`, `POSTGRES_PASSWORD`, `B2_APPLICATION_KEY`, `EXPO_PUBLIC_AUTH_SECRET`
  - `.gitignore` covers `.env` so they are not committed, but these secrets should never be in the mobile workspace at all. A developer running `git add .` on a fresh machine or a misconfigured CI could expose them.
  - Fix: Remove all backend-only secrets from mobile `.env`. Keep only `EXPO_PUBLIC_*`, `EAS_PROJECT_ID`, and `EXPO_PUBLIC_MAPBOX_TOKEN`.
  - Assignee: --
  - Due: before merge

- [ ] **[CR-Q03]** `scannedRef` never resets when navigating back to scanner -- blocks all future scans if screen is cached (`app/qr-scanner.tsx:44,50`)
  - Expo Router may keep the screen component mounted when navigating back. If so, `scannedRef.current` remains `true` permanently.
  - Fix: Add `useFocusEffect` to reset the ref:
    ```ts
    import { useFocusEffect } from '@react-navigation/native';
    useFocusEffect(useCallback(() => { scannedRef.current = false; }, []));
    ```
  - Assignee: --
  - Due: before merge

- [ ] **[CR-Q04]** `qr-scanner` and `qr-result` screens missing from `_layout.tsx` Stack definition (`app/_layout.tsx:75-82`)
  - Only `(auth)`, `(onboarding)`, `(tabs)`, `r/[code]`, `v/[claimToken]`, and `+not-found` are declared as `Stack.Screen` children. File-based routing still renders them, but without explicit entries, shared options (header style, transitions, gestures) cannot be centrally configured, and Expo Router may log warnings.
  - Fix: Add explicit screen entries:
    ```tsx
    <Stack.Screen name="qr-scanner" options={{ headerShown: false }} />
    <Stack.Screen name="qr-result" />
    ```
  - Assignee: --
  - Due: before merge

---

## P1 Important -- Accessibility, Patterns, Performance

- [ ] **[CR-Q05]** `SAFE_CODE_REGEX` duplicated in 5 files -- DRY violation
  - Files: `app/qr-scanner.tsx:10`, `app/qr-result.tsx:17`, `app/r/[code].tsx:14`, `src/features/qr/hooks/useRecordScan.ts:5`, `src/features/qr/hooks/useQrLanding.ts:5`
  - Fix: Extract to `src/shared/lib/validation.ts`:
    ```ts
    export const SAFE_CODE_REGEX = /^[a-zA-Z0-9_-]{1,64}$/;
    export function isValidQrCode(code: string): boolean {
      return SAFE_CODE_REGEX.test(code);
    }
    ```
  - Assignee: --

- [ ] **[CR-Q06]** `handleOpenInstagram` does not sanitize handle -- path traversal within Instagram domain (`app/qr-result.tsx:73-75`, `app/r/[code].tsx:57-59`)
  - `handle.replace('@', '')` only removes the first `@`. An API-sourced handle like `../../evil` becomes `https://instagram.com/../../evil`.
  - Fix: Strip all non-alphanumeric/underscore/dot characters:
    ```ts
    const sanitizedHandle = handle.replace(/[^a-zA-Z0-9_.]/g, '');
    ```
  - Assignee: --

- [ ] **[CR-Q07]** `ScannerOverlay` uses only inline styles with hardcoded color values -- inconsistent with NativeWind convention (`src/features/qr/components/ScannerOverlay.tsx`)
  - Styleguide: "CSS: all colors must be in global variables, not hardcoded."
  - `#FFFFFF` and `rgba(0, 0, 0, 0.65)` should use theme tokens. While inline styles are needed for dynamic positioning, color values should be constants or NativeWind classes.
  - Assignee: --

- [ ] **[CR-Q08]** Scanner control buttons (`h-11 w-11`) are 44x44px -- below 48x48px minimum touch target (`app/qr-scanner.tsx:164-171, 174-180`)
  - Fix: Change `h-11 w-11` to `h-12 w-12`.
  - Assignee: --

- [ ] **[CR-Q09]** Back button uses Unicode `<` character, flash toggle uses emoji -- inconsistent icons and platform-dependent rendering (`app/qr-scanner.tsx:170,181`)
  - Fix: Use `@expo/vector-icons` (e.g., `Ionicons`) for consistent cross-platform icon rendering.
  - Assignee: --

- [ ] **[CR-Q10]** Instagram and website `Pressable` elements have no minimum height -- touch targets may be too small on short text (`app/qr-result.tsx:198-207, 209-219`, `app/r/[code].tsx:222-233`)
  - Fix: Add `min-h-12` or `py-3` to ensure minimum 48px touch target height.
  - Assignee: --

- [ ] **[CR-Q11]** `apiCallPublic` in `qr.ts` is a near-duplicate of `apiCall` from `client.ts` -- redundant fetch wrapper (`src/shared/api/qr.ts:50-98`)
  - The shared `client.ts` already supports `skipAuth: true`. The public endpoints can use `apiCallUnwrap('/qr/${code}/landing', { skipAuth: true })` directly.
  - Fix: Remove `apiCallPublic` and use `apiCallUnwrap` with `skipAuth: true` for public QR endpoints. This also gets the benefit of the shared error sanitization logic in `toSafeErrorMessage`.
  - Assignee: --

- [ ] **[CR-Q12]** `handleShare` and `handleSaveToGallery` are identical functions -- DRY violation (`src/features/collaborations/components/QrCodeSection.tsx:66-80, 86-103`)
  - Fix: Call `handleShare()` from the "Save to Gallery" button until the TODO (expo-media-library gallery save) is implemented. Add a comment explaining the workaround.
  - Assignee: --

- [ ] **[CR-Q13]** `recordScanMutation.mutate()` in useEffect with no error handling -- silent failure (`app/qr-result.tsx:50-55`, `app/r/[code].tsx:47-52`)
  - If scan recording fails (network error, rate limit), the user sees no feedback. Consider showing a non-blocking toast on error.
  - Fix: Add `onError` to the mutation or pass error callback to `mutate()`.
  - Assignee: --

- [ ] **[CR-Q14]** `useMarkConversion` and `useRecordScan` do not invalidate related queries on success -- stale voucher stats
  - After a conversion is marked, voucher stats (`queryKeys.vouchers.stats`) may show stale data. After a scan, analytics may be stale.
  - Fix: Add `onSuccess: () => queryClient.invalidateQueries(...)` to the mutation hooks.
  - Assignee: --

- [ ] **[CR-Q15]** `qr.scanResult` query key declared but never used -- dead code (`src/shared/api/queryKeys.ts:66`)
  - Fix: Remove or document its intended future use.
  - Assignee: --

- [ ] **[CR-Q16]** No 429 rate-limit handling in `apiCallPublic` -- public scan endpoint is rate-limited but error is generic (`src/shared/api/qr.ts:89-95`)
  - Fix: Add explicit 429 handling:
    ```ts
    if (res.status === 429) {
      throw new Error('Too many requests. Please try again later.');
    }
    ```
  - Assignee: --

- [ ] **[CR-Q17]** `handleCopyCode` in `QrCodeSection` shows `Alert.alert` but does not actually copy to clipboard (`src/features/collaborations/components/QrCodeSection.tsx:82-84`)
  - Fix: Use `expo-clipboard` to actually copy the code, then show a toast confirmation.
  - Assignee: --

---

## P2 Suggestions -- Style, Nice-to-have

- [ ] **[CR-Q18]** `extractQrCode` function is only used locally -- could be extracted to `src/shared/lib/qr.ts` for reuse (`app/qr-scanner.tsx:16-37`)
  - Assignee: --

- [ ] **[CR-Q19]** `ResultSkeleton` and `LandingSkeleton` follow same pattern as `DetailSkeleton` -- consider shared generic skeleton component
  - Assignee: --

- [ ] **[CR-Q20]** Non-null assertions (`!`) used in conditional event handlers -- optional chaining or early-return guards more idiomatic (`app/qr-result.tsx:199,211`, `app/r/[code].tsx:199,210`)
  - Assignee: --

- [ ] **[CR-Q21]** `collaborationType` displayed raw from API without translation lookup (`app/qr-result.tsx:170-176`, `app/r/[code].tsx:169-179`)
  - The collaboration type string (e.g., "CROSS_PROMO") displays untranslated to the user. Add an i18n mapping.
  - Assignee: --

- [ ] **[CR-Q22]** `ScannerOverlay` hint text uses inline styles where NativeWind classes would suffice (`src/features/qr/components/ScannerOverlay.tsx:124-131`)
  - Replace `style={{ color: '#FFFFFF', fontSize: 14, ... }}` with `className="text-sm text-white text-center px-8 opacity-90"`.
  - Assignee: --

- [ ] **[CR-Q23]** No test files for any QR feature code -- hooks, components, and screen integration all untested
  - Priority files to test: `useQrLanding`, `useRecordScan`, `useMarkConversion`, `extractQrCode`, `ScannerOverlay`.
  - Assignee: --

---

## Good Practices Observed

- [x] Input validation with `SAFE_CODE_REGEX` at every entry point -- defense in depth
- [x] Proper scan lock mechanism via `useRef` prevents duplicate barcode callbacks
- [x] All 6 locale files (en, uk, bg, es, fr, it) have complete and consistent `qr.*` section with all keys matching
- [x] `isSafeImageUrl` used for all logo/image rendering -- prevents loading from untrusted domains
- [x] `isSafeShareUrl` validates HTTPS before sharing QR landing URLs
- [x] `isSafeSvgString` prefix-checks SVG content before rendering in `SvgXml`
- [x] Public endpoints properly separated from authenticated endpoints (no auth header leakage)
- [x] `expo-image` used with `placeholder` blurhash for smooth image loading
- [x] Comprehensive dark mode support via `dark:` NativeWind variant on all screens
- [x] Camera permission flow handles both "can ask again" and "permanently denied" states with appropriate CTAs
- [x] `SafeAreaView` with correct `edges` prop across all screens
- [x] All interactive elements have `accessibilityRole` and `accessibilityLabel`
- [x] Feature-Sliced Design followed: `features/qr/hooks/`, `features/qr/components/`
- [x] Skeleton loading states provide good perceived performance
- [x] Error states with retry actions in all data-dependent screens
- [x] `AuthGate` in layout correctly allows unauthenticated access to `r/` public routes
- [x] `useCallback` used for event handlers passed to child components
- [x] `ENV.API_URL` validated for HTTPS in production -- good security baseline

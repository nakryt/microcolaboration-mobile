# Code Review Tasks -- Phase 1 Architecture + Phase 2 Authentication -- 2026-03-07

## Legend
- [ ] Pending
- [~] In Progress
- [x] Done

---

## P0 Critical

- [ ] **[CR-M01]** Remove duplicate type definitions (`ApiSuccess`/`ApiError`/`ApiResult` in `src/shared/api/client.ts:4-6` and `AuthUser` in `src/stores/useAuthStore.ts:6-12`). Import from `src/shared/types/` instead.
  - Risk: type divergence across codebase
  - Assignee: --

- [ ] **[CR-M02]** `buildStreamUrl` leaks auth token as URL query parameter (`src/shared/api/client.ts:129-133`). Replace with header-based auth or short-lived ticket.
  - Risk: token exposure in server logs, CDN caches, Referer headers
  - Assignee: --

- [ ] **[CR-M03]** `AuthProvider` silently clears user on network failure with no user feedback (`src/shared/providers/AuthProvider.tsx:42-43`). Add error state or retry prompt.
  - Risk: users silently logged out on transient network issues
  - Assignee: --

- [ ] **[CR-M04]** `tsconfig.json` missing `noUncheckedIndexedAccess`, `noImplicitReturns`, `noFallthroughCasesInSwitch`, `noUnusedLocals`, `noUnusedParameters` per styleguide.
  - Risk: unsafe indexed access, missed return paths
  - Assignee: --

- [ ] **[CR-M05]** Token refresh retry does not pass `newToken` explicitly (`src/shared/api/client.ts:102`). Potential race if SecureStore write has not flushed.
  - Risk: infinite 401 loop on slow storage
  - Assignee: --

## P1 Important

- [ ] **[CR-M06]** Hardcoded color hex values in `app/(tabs)/_layout.tsx:11-13`. Use theme tokens.
  - Assignee: --

- [ ] **[CR-M07]** Hardcoded color hex in `Button` ActivityIndicator (`src/components/ui/Button.tsx:74`).
  - Assignee: --

- [ ] **[CR-M08]** `Skeleton` uses legacy `Animated` API instead of `react-native-reanimated` (`src/components/ui/Skeleton.tsx:2`).
  - Risk: JS thread animation jank during scrolling
  - Assignee: --

- [ ] **[CR-M09]** `Button.children` typed as `string` only (`src/components/ui/Button.tsx:47`). Blocks icon buttons / composed content.
  - Assignee: --

- [ ] **[CR-M10]** `useNetworkStatus` hook is never called -- dead code (`src/shared/hooks/useNetworkStatus.ts`).
  - Assignee: --

- [ ] **[CR-M11]** No `accessibilityRole="header"` on heading Text elements in placeholder screens.
  - Assignee: --

- [ ] **[CR-M12]** `NotificationStore.prependNotification` recalculates unreadCount via O(n) filter on every push (`src/stores/useNotificationStore.ts:32`).
  - Assignee: --

- [ ] **[CR-M13]** `QueryClient` retry logic matches errors by string inclusion -- brittle (`src/shared/lib/query-client.ts:9-11`).
  - Assignee: --

- [ ] **[CR-M14]** `Input` spreads `...props` after `accessibilityLabel` allowing accidental override (`src/components/ui/Input.tsx:28`).
  - Assignee: --

## P2 Suggestions

- [ ] **[CR-M15]** Placeholder screens duplicate `SafeAreaView` pattern instead of using `ScreenLayout` component.
  - Assignee: --

- [ ] **[CR-M16]** `Avatar` `expo-image` missing `transition` and `placeholder` props for smoother loading (`src/components/ui/Avatar.tsx:44`).
  - Assignee: --

- [ ] **[CR-M17]** `Skeleton` declares `width`/`height` props but ignores them (`src/components/ui/Skeleton.tsx:7-8`).
  - Assignee: --

- [ ] **[CR-M18]** `biome.json` sets `noExplicitAny` to `"warn"` -- should be `"error"` per styleguide (`biome.json:16`).
  - Assignee: --

- [ ] **[CR-M19]** `UserProfileResponse` type inline in `AuthProvider.tsx:11-16` -- move to `types/auth.ts`.
  - Assignee: --

- [ ] **[CR-M20]** `AuthGate` component defined inside `_layout.tsx:16-51` -- extract for testability.
  - Assignee: --

---

## Phase 2 -- Authentication

## P0 Critical

- [ ] **[CR-M21]** Password min-length mismatch: LoginSchema allows 6 chars, RegisterSchema requires 8 (`src/features/auth/utils/validation.ts:5`)
  - Risk: client validation inconsistency, confusing API errors
  - Assignee: --

- [ ] **[CR-M22]** `queryClient.invalidateQueries()` called with no queryKey -- invalidates ALL cached queries (`src/features/auth/queries/useLoginMutation.ts:16`, `useRegisterMutation.ts:17`)
  - Risk: thundering herd of refetches after login/register
  - Assignee: --

- [ ] **[CR-M23]** BiometricButton authenticates then shows "enter your password" alert -- broken UX flow (`app/(auth)/sign-in.tsx:27-31`)
  - Risk: users perceive biometric auth as broken
  - Assignee: --

- [ ] **[CR-M24]** No explicit navigation after successful login -- relies on layout redirect causing potential flash (`src/features/auth/queries/useLoginMutation.ts:12-17`)
  - Risk: visual flash of auth screen; inconsistent with register flow which calls router.replace
  - Assignee: --

## P1 Important

- [ ] **[CR-M25]** Hardcoded `color="#9ca3af"` on Eye/EyeOff icons bypasses dark mode (`LoginForm.tsx:80,83`, `RegisterForm.tsx:149,152`)
  - Assignee: --

- [ ] **[CR-M26]** Inline `style={{ color: '#4285F4' }}` on Google logo -- use NativeWind (`GoogleSignInButton.tsx:24`)
  - Assignee: --

- [ ] **[CR-M27]** Password toggle touch target ~36px, below 48px a11y minimum (`LoginForm.tsx:72-84`, `RegisterForm.tsx:141-153`)
  - Assignee: --

- [ ] **[CR-M28]** `verify-email.tsx` imports `apiCall` directly bypassing authService abstraction (`verify-email.tsx:8,61-67`)
  - Assignee: --

- [ ] **[CR-M29]** Inline type for profile response duplicates AuthUser -- extract to shared type (`verify-email.tsx:61-67`)
  - Assignee: --

- [ ] **[CR-M30]** PasswordStrengthIndicator has no accessibilityLabel for screen readers (`RegisterForm.tsx:47-59`)
  - Assignee: --

- [ ] **[CR-M31]** Server logout failure silently swallowed -- document design decision (`useLogoutMutation.ts:15`)
  - Assignee: --

- [ ] **[CR-M32]** No form reset or password field clear after failed API submission (LoginForm, RegisterForm)
  - Assignee: --

- [ ] **[CR-M33]** Divider and footer UI patterns duplicated between sign-in.tsx and sign-up.tsx
  - Assignee: --

- [ ] **[CR-M34]** Zero test files for auth feature -- critical gap for authentication module
  - Assignee: --

## P2 Suggestions

- [ ] **[CR-M35]** Cache `expo-local-authentication` module after first import in useBiometric (`useBiometric.ts:74-75`)
  - Assignee: --

- [ ] **[CR-M36]** Remove unnecessary `handleSubmit` wrapper in sign-in.tsx (`sign-in.tsx:19-21`)
  - Assignee: --

- [ ] **[CR-M37]** Mixed English/Ukrainian labels (Email vs Пароль) -- consider i18n consistency
  - Assignee: --

- [ ] **[CR-M38]** AuthHeader logo hardcodes `bg-indigo-500` -- use theme variable (`AuthHeader.tsx:13`)
  - Assignee: --

- [ ] **[CR-M39]** No `onError` callback on login/register mutations for haptic/toast feedback
  - Assignee: --

---

## Phase 3 -- Onboarding Wizard

## P0 Critical
- [ ] **[CR-RN01]** Fix Reanimated `withTiming` receiving string percentage instead of number (`src/features/onboarding/components/OnboardingProgress.tsx:15`)
  - Impact: Progress bar animation broken on all devices; unsafe `as unknown as number` cast
  - Assignee: --
  - Due: before next deploy

- [ ] **[CR-RN02]** Add rollback/idempotency to `completeOnboarding` sequential API calls (`src/features/onboarding/queries/useCompleteOnboarding.ts:57-69`)
  - Impact: Partial writes corrupt business data on network failure mid-submission
  - Assignee: --
  - Due: before next deploy

- [ ] **[CR-RN03]** Replace truthy checks with direct assignment for optional fields in `completeOnboarding` (`src/features/onboarding/queries/useCompleteOnboarding.ts:30-55`)
  - Impact: Users cannot clear previously-set optional fields (description, instagram, website, phone)
  - Assignee: --
  - Due: before next deploy

## P1 Important
- [ ] **[CR-RN04]** Replace inline `style={{ height: 180 }}` on MapView with NativeWind or add justification comment (`src/features/onboarding/components/steps/Step2Location.tsx:141`)

- [ ] **[CR-RN05]** Replace `FlatList` with `.map()` in Step7 to avoid VirtualizedList-inside-ScrollView warning (`src/features/onboarding/components/steps/Step7Verification.tsx:97-123`)

- [ ] **[CR-RN06]** Add `keyboardVerticalOffset` for Step2 map + input layout on short devices

- [ ] **[CR-RN07]** Extract `TOTAL_STEPS` to shared constant -- duplicated in OnboardingProgress.tsx and index.tsx

- [ ] **[CR-RN08]** Add dependency arrays to `useImperativeHandle` in all Step components

- [ ] **[CR-RN09]** Save `placeId` to Zustand store in Step7 after verification so it persists across navigation (`src/features/onboarding/components/steps/Step7Verification.tsx`)

- [ ] **[CR-RN12]** Replace hardcoded `placeholderTextColor="#9ca3af"` with themed color constant (6 occurrences across steps)

- [ ] **[CR-RN13]** Add error states with retry buttons when category/audience/resource queries fail (Steps 1, 5, 6)

## P2 Suggestions
- [ ] **[CR-RN14]** Adopt query key factory pattern for onboarding queries

- [ ] **[CR-RN15]** Add `SafeAreaView` inside Step1 category Modal for notch devices

- [ ] **[CR-RN16]** Replace `LayoutAnimation` with Reanimated Layout animations in Step6 to avoid conflicts

- [ ] **[CR-RN17]** Add `accessibilityState={{ selected }}` to category items in Step1 Modal

- [ ] **[CR-RN19]** Add test coverage for Steps 2-7 components, Zustand store, and `useCompleteOnboarding` mutation

- [ ] **[CR-RN20]** Remove unused `_isStep7Verified` state variable (`app/(onboarding)/index.tsx:41`)

---

## Phase 4 -- Dashboard

## P0 Critical
- [ ] **[CR-D01]** Hardcoded icon colors ignore dark mode (`DashboardHeader.tsx:18`, `QuickAccessButtons.tsx:33-48`)
  - Use `useColorScheme()` to select color or NativeWind-compatible approach
  - Assignee: --
- [ ] **[CR-D02]** `as never` type casts on `router.push` hide invalid routes (`CollabCard.tsx:52`, `ActiveCollabsSection.tsx:22`, `QuickAccessButtons.tsx:48`)
  - Risk: runtime crash if route does not exist; add routes to typed config or fix paths
  - Assignee: --
- [ ] **[CR-D03]** `type` and `status` on `ActiveCollaboration` are untyped `string` (`dashboard.types.ts:21-22`)
  - Risk: `StatusBadge` silently falls through to "pending" for unknown values; use union types
  - Assignee: --

## P1 Important
- [ ] **[CR-D04]** Notification bell `Pressable` has no `onPress` handler (`DashboardHeader.tsx:12-25`)
- [ ] **[CR-D05]** Shadow style objects re-created every render (`StatsCard.tsx:30,41`, `RecentMatchCard.tsx:21`, `CollabCard.tsx:56-62`) -- extract to module-level constant
- [ ] **[CR-D06]** `formatDate` in `CollabCard.tsx:8-14` should be extracted to `src/shared/lib/format.ts`
- [ ] **[CR-D07]** `BLURHASH` constant duplicated in `RecentMatchCard.tsx:6` and `CollabCard.tsx:7`
- [ ] **[CR-D08]** `RecentMatchCard` navigates to matches list instead of match detail (`RecentMatchCard.tsx:17`)
- [ ] **[CR-D09]** "See all" Pressable touch targets under 48x48 (`RecentMatchesSection.tsx:21`, `ActiveCollabsSection.tsx:21`)
- [ ] **[CR-D10]** Mixed Ukrainian/English labels in `QuickAccessButtons.tsx:34-48`
- [ ] **[CR-D11]** `RecentMatchCard` and `CollabCard` not wrapped in `React.memo` -- re-render on every parent state change
- [ ] **[CR-D12]** Missing test coverage for DashboardHeader, RecentMatchesSection, ActiveCollabsSection, QuickAccessButtons, DashboardScreen

## P2 Suggestions
- [ ] **[CR-D13]** `expo-image` source `undefined` fallback -- consider default avatar URI
- [ ] **[CR-D14]** Loading skeleton missing `accessibilityLabel` (`StatsCard.tsx:28-35`)
- [ ] **[CR-D15]** `ErrorState` could use an error icon for visibility

---

## Phase 5 -- Discover + Matches

## P0 Critical
- [ ] **[CR-DM01]** SwipeCard does not animate off-screen before removal -- card visually pops (`src/features/discover/components/SwipeCard.tsx:59-66`)
  - Fix: animate translateX/Y to screen edge with `withTiming`, call `runOnJS(triggerSwipe)` in completion callback
  - Assignee: --
  - Due: before next deploy

- [ ] **[CR-DM02]** `handleActionSwipe` uses stale `allCandidates[0]` instead of queue top card (`app/(tabs)/discover.tsx:57-65`)
  - Risk: button swipe targets already-swiped candidate, sends duplicate API request
  - Fix: expose SwipeStack top card via `useImperativeHandle` ref or lift queue state
  - Assignee: --

- [ ] **[CR-DM03]** `StartCollaborationModal` BottomSheet ref mismatch -- sheet never opens (`app/matches/[partnerId].tsx:47,56,257`)
  - `bottomSheetRef` in parent is never connected to the BottomSheet inside `StartCollaborationModal` (which has its own `sheetRef`)
  - Fix: accept ref via `forwardRef` or pass ref as prop
  - Assignee: --

## P1 Important
- [ ] **[CR-DM04]** Swiped cards re-enter queue because `allCandidates` is never pruned (`src/features/discover/components/SwipeStack.tsx:49-56`, `app/(tabs)/discover.tsx:30-33`)
  - Fix: track swiped IDs in a `Set<string>` and filter them out
  - Assignee: --

- [ ] **[CR-DM05]** BusinessCard bottom overlay (`h-24 bg-black/50`) obscures collab types content (`src/features/discover/components/BusinessCard.tsx:123`)
  - Appears to be leftover from image-background design -- remove or reposition
  - Assignee: --

- [ ] **[CR-DM06]** FlatList used for matches list -- use FlashList for better scroll perf (`app/(tabs)/matches.tsx:68`)
  - Assignee: --

- [ ] **[CR-DM07]** No `onError` on swipe mutation -- card is lost from queue on API failure with no recovery (`app/(tabs)/discover.tsx:43-52`)
  - Fix: re-insert card into queue on error or show retry toast
  - Assignee: --

- [ ] **[CR-DM08]** `instagramHandle` not validated before URL construction (`app/matches/[partnerId].tsx:126-128`)
  - `../../admin` handle produces path traversal within instagram.com domain
  - Fix: validate `^[a-zA-Z0-9_.]{1,30}$`
  - Assignee: --

- [ ] **[CR-DM09]** Missing test coverage for: SwipeStack, SwipeCard gestures, useSwipe, MatchModal, StartCollaborationModal, DiscoverScreen integration
  - Only 2 test files per feature covering basic rendering
  - Assignee: --

- [ ] **[CR-DM10]** `Dimensions.get('window')` at module level is stale on rotation/split-screen (`src/features/discover/components/SwipeStack.tsx:6`)
  - Fix: use `useWindowDimensions()` hook
  - Assignee: --

## P2 Suggestions
- [ ] **[CR-DM11]** `getScoreClass` duplicated in BusinessCard.tsx:13 and MatchCard.tsx:17 -- extract to shared util
- [ ] **[CR-DM12]** Unnecessary `pageParam as number` cast in useCandidates.ts:7
- [ ] **[CR-DM13]** BusinessCard not wrapped in React.memo
- [ ] **[CR-DM14]** Date input is plain text -- use `@react-native-community/datetimepicker`
- [ ] **[CR-DM15]** SwipeActionButtons inconsistent button sizes (52 vs 60)
- [ ] **[CR-DM16]** MatchCard handlePress not in useCallback, defeats React.memo

---

## Phase 6 -- UI Kit Components (TextArea, Select, Checkbox, Switch, EmptyState, ErrorState, Tabs, Toast, Divider, StatusBadge, Modal, DatePicker, MultiSelect)

## P0 Critical
- [ ] **[CR-UI01]** DatePicker hardcoded English error strings bypass i18n (`DatePicker.tsx:72,74,87,141`)
  - Strings: 'Invalid date', 'Date is too early', 'Date is too late', 'Select date'
  - Assignee: --
  - Due: before merge
- [ ] **[CR-UI02]** DatePicker hardcoded English accessibility labels (`DatePicker.tsx:165,178,191`)
  - Strings: "Day", "Month", "Year"
  - Assignee: --
  - Due: before merge

## P1 Important
- [ ] **[CR-UI03]** Switch hardcoded hex colors ignore dark mode (`Switch.tsx:30-32`)
- [ ] **[CR-UI04]** Modal/Select close button touch target 32x32, below 48x48 minimum (`Modal.tsx:39`, `Select.tsx:92`)
- [ ] **[CR-UI05]** Tabs touch targets below 48px height (`Tabs.tsx:34`)
- [ ] **[CR-UI06]** Toast not user-dismissible, no exit animation (`Toast.tsx:66`)
- [ ] **[CR-UI07]** MultiSelect missing accessibilityLabel prop (`MultiSelect.tsx:9-18`)
- [ ] **[CR-UI08]** DatePicker min/max date comparison includes time component (`DatePicker.tsx:82-88`)
- [ ] **[CR-UI09]** Select uses invalid `menuitem` accessibilityRole (`Select.tsx:110`)
- [ ] **[CR-UI10]** StatusBadge unsafe type assertion on translation key (`StatusBadge.tsx:48`)

## P2 Suggestions
- [ ] **[CR-UI11]** Extract shared ModalHeader subcomponent (DRY across Select, Modal, DatePicker)
- [ ] **[CR-UI12]** Extract shared FormError component (DRY across 4 components)
- [ ] **[CR-UI13]** ToastStore ID generation could use incrementing counter
- [ ] **[CR-UI14]** ToastStore setTimeout not cancelable on dismiss
- [ ] **[CR-UI15]** Missing tests for Toast, Divider, Switch, Modal, DatePicker (5 components untested)
- [ ] **[CR-UI16]** Checkbox/Select tests missing disabled-state assertions

---

## Phase 7 -- API Layer & useSSE Hook

## P0 Critical
- [ ] **[CR-API01]** New API modules return `ApiResult<T>` but existing services throw on `!ok` -- inconsistent error contract causes silent failures in hooks
  - Files: `src/shared/api/business.ts`, `chat.ts`, `collaborations.ts`, `vouchers.ts`, `analytics.ts`, `notifications.ts`, `upload.ts`, `geocode.ts`
  - Fix: add shared `unwrap<T>(result: ApiResult<T>): T` helper or make API modules throw
  - Assignee: --
  - Due: before merge

- [ ] **[CR-API02]** `useSSE` does not refresh token on 401 -- burns through maxRetries with stale token, permanently disconnects
  - File: `src/shared/hooks/useSSE.ts:82-85`
  - Fix: detect 401, trigger token refresh, reconnect with new token
  - Assignee: --
  - Due: before merge

- [ ] **[CR-API03]** `useSSE` auth mechanism contradicts `client.ts` stream-ticket comment -- unclear if Bearer or stream-ticket is required
  - File: `src/shared/hooks/useSSE.ts:164-166`
  - Fix: implement stream-ticket flow or remove misleading JSDoc
  - Assignee: --
  - Due: before merge

## P1 Important
- [ ] **[CR-API04]** `queryKeys.business.byId` can collide with `myProfile`/`categories`/`audienceTypes`/`resourceTypes` -- missing `'detail'` discriminator
  - File: `src/shared/api/queryKeys.ts:9-12`
  - Assignee: --

- [ ] **[CR-API05]** `collaborations.detail` and `vouchers.detail` keys lack discriminator -- collision risk with `list` segment
  - File: `src/shared/api/queryKeys.ts:36-37`
  - Assignee: --

- [ ] **[CR-API06]** Duplicate query key domains: `business.categories` vs `onboarding.categories` (same data, cached twice)
  - File: `src/shared/api/queryKeys.ts:10-12` and `62-64`
  - Assignee: --

- [ ] **[CR-API07]** `useSSE` test for `enabled=false` is a tautology -- never renders hook or calls `createSSEConnection`
  - File: `src/shared/hooks/__tests__/useSSE.test.ts:369-377`
  - Assignee: --

- [ ] **[CR-API08]** `uploadApi.uploadToS3` uses raw `fetch` with no timeout, no retry, exposes raw HTTP status
  - File: `src/shared/api/upload.ts:20-27`
  - Assignee: --

- [ ] **[CR-API09]** Unsafe `as Record<...>` casts on query params suppress type checking in chat, collaborations, vouchers, notifications
  - Files: `chat.ts:20-21`, `collaborations.ts:39`, `vouchers.ts:31`, `notifications.ts:22`
  - Assignee: --

## P2 Suggestions
- [ ] **[CR-API10]** Hardcoded Ukrainian error messages in `client.ts:52-64` -- use i18n keys
- [ ] **[CR-API11]** Inline type declarations in API modules -- consolidate to `src/shared/types/`
- [ ] **[CR-API12]** queryKeys tests lack snapshot test to catch accidental key renames
- [ ] **[CR-API13]** SSE ignores `id:`/`retry:` SSE fields -- no `Last-Event-ID` on reconnect
- [ ] **[CR-API14]** `refetchOnWindowFocus: true` is no-op in React Native (`useDashboardSummary.ts:11`)
- [ ] **[CR-API15]** `useCandidates` unnecessary `pageParam as number` cast

---

## Phase 8 -- Real-Time Chat

## P0 Critical

- [ ] **[CR-CH01]** FlashList missing `estimatedItemSize` -- disables recycling, falls back to ScrollView behavior
  - Location: `app/(tabs)/chat.tsx:58`, `app/chat/[roomId].tsx:155`
  - Fix: Add `estimatedItemSize={72}` on rooms list, `estimatedItemSize={56}` on messages list

- [ ] **[CR-CH02]** Optimistic message + SSE race condition causes duplicate messages in cache
  - Location: `src/features/chat/hooks/useSendMessage.ts:62-76`, `src/features/chat/hooks/useRealtimeChat.ts:30-44`
  - `onSuccess` replaces optimistic msg with real msg, but SSE `handleMessage` may have already inserted the same real msg
  - Fix: In `handleMessage`, add `if (allMessages.some(m => m.id === event.id)) return old;` before inserting

- [ ] **[CR-CH03]** Hardcoded Ukrainian strings in 9+ locations bypass i18n system
  - Locations: `ChatInput.tsx:33,38,48`, `ChatHeader.tsx:27,54,55`, `MessageBubble.tsx:14,45`, `ChatRoomItem.tsx:20`, `formatRelativeTime.ts:14,16,27`
  - Fix: Use `t()` from `useTranslation` for all user-facing text

- [ ] **[CR-CH04]** `onEndReached` fires at list bottom, not top -- pagination loads older messages in wrong direction
  - Location: `app/chat/[roomId].tsx:161`
  - Users scrolling up to read history never trigger pagination
  - Fix: Use `inverted={true}` with newest-first data order (standard chat pattern)

## P1 Important

- [ ] **[CR-CH05]** `messages` array recreated with `.reverse()` every render -- triggers full FlashList diff
  - Location: `app/chat/[roomId].tsx:78-80`
  - Fix: Wrap in `useMemo(() => ..., [data])`

- [ ] **[CR-CH06]** `ChatRoomItem` not wrapped in `React.memo`
  - Location: `src/features/chat/components/ChatRoomItem.tsx`

- [ ] **[CR-CH07]** `ChatHeader` back button touch target 44x44, below 48x48 a11y minimum
  - Location: `src/features/chat/components/ChatHeader.tsx:28`
  - Fix: Change to `min-h-[48px] min-w-[48px]`

- [ ] **[CR-CH08]** `KeyboardAvoidingView` `behavior="height"` on Android causes clipping
  - Location: `app/chat/[roomId].tsx:152`
  - Fix: Use `behavior={Platform.OS === 'ios' ? 'padding' : undefined}` + `adjustResize`

- [ ] **[CR-CH09]** `reconnect` setTimeout not cleaned up on unmount
  - Location: `src/features/chat/hooks/useRealtimeChat.ts:59-62`
  - Fix: Store timeout ID in ref, clear in useEffect cleanup

- [ ] **[CR-CH10]** `MessagesPage` interface duplicated in `useRealtimeChat.ts` and `useSendMessage.ts`
  - Fix: Extract to `src/shared/types/chat.ts`

- [ ] **[CR-CH11]** `markRead` fires on every screen focus even when unreadCount is 0
  - Location: `app/chat/[roomId].tsx:84-86`

- [ ] **[CR-CH12]** Deep-link to chat shows empty partner name when rooms cache is cold
  - Location: `app/chat/[roomId].tsx:60-62`
  - Fix: Add fallback useQuery for room detail

## P2 Suggestions

- [ ] **[CR-CH13]** No test coverage for `useSendMessage`, `useRealtimeChat`, or `ChatRoomScreen`
- [ ] **[CR-CH14]** `MessageBubble` not wrapped in `React.memo`
- [ ] **[CR-CH15]** `formatRelativeTime` should return i18n keys instead of hardcoded strings
- [ ] **[CR-CH16]** `renderItem` closure in chat.tsx defeats `useCallback` memoization

## Good Practices Observed
- [x] Proper optimistic update with snapshot + rollback + replacement in `useSendMessage`
- [x] SSE retry with configurable `maxRetries` and `initialRetryDelay`
- [x] `roomId` regex validation before rendering
- [x] `isSafeImageUrl` guard on all image sources
- [x] Accessibility roles/labels on all interactive elements
- [x] FlashList, `useCallback` for list helpers, dark mode consistency
- [x] Good component test coverage (ChatInput, ChatRoomItem, MessageBubble, formatRelativeTime)

---

## Phase 9 -- QrCodeSection (Save to Gallery + Scan Stats)

## P0 Critical

- [ ] **[CR-QR01]** Concurrent `handleSaveToGallery` double-tap race condition on same temp file (`QrCodeSection.tsx:112-151`)
  - Risk: File overwrite/deletion during concurrent `saveToLibraryAsync` calls
  - Fix: Add `isSaving` state guard + pass `loading={isSaving}` to Button
  - Assignee: --
  - Due: before next deploy

- [ ] **[CR-QR02]** `handleCopyCode` does NOT copy to clipboard -- only shows Alert (`QrCodeSection.tsx:108-110`)
  - Risk: User-facing "copy" feature completely non-functional; no `expo-clipboard` in project
  - Fix: Install `expo-clipboard`, use `Clipboard.setStringAsync(activeQr.code)`
  - Assignee: --
  - Due: before next deploy

## P1 Important

- [ ] **[CR-QR03]** Button `size="sm"` touch targets 36px, below 48dp WCAG minimum (`QrCodeSection.tsx:231, 241`)
  - Fix: Change to `size="md"` (44px)
  - Assignee: --

- [ ] **[CR-QR04]** Permission denial silently returns with no user feedback (`QrCodeSection.tsx:127-129`)
  - Risk: iOS prompts only once; users think feature is broken
  - Fix: Show Alert explaining why permission is needed + add 2 translation keys to all 6 locales
  - Assignee: --

- [ ] **[CR-QR05]** Scan statistics lack null guard on `totalScans`/`uniqueScans` (`QrCodeSection.tsx:183, 190`)
  - Fix: Add `?? 0` fallback
  - Assignee: --

- [ ] **[CR-QR06]** Manual `atob` + `charCodeAt` base64 decode is unnecessary (`QrCodeSection.tsx:47-54, 136`)
  - `File.write()` accepts `string` + `{ encoding: EncodingType.Base64 }` natively
  - Fix: Remove `base64ToUint8Array`; pass base64 string with encoding option
  - Assignee: --

- [ ] **[CR-QR07]** `extractBase64Payload` only matches `image/png` -- silently rejects JPEG/WebP (`QrCodeSection.tsx:42`)
  - Fix: Broaden regex to accept `image/(png|jpeg|webp)` and derive file extension from MIME type
  - Assignee: --

## P2 Suggestions

- [ ] **[CR-QR08]** SVG fallback renders nothing when API returns error -- show placeholder (`QrCodeSection.tsx:169-176`)
- [ ] **[CR-QR09]** Scan stats lack grouped `accessibilityLabel` for screen readers (`QrCodeSection.tsx:180-197`)
- [ ] **[CR-QR10]** Extract `DANGEROUS_SVG_PATTERNS` and `isSafeShareUrl` to shared utility (`QrCodeSection.tsx:14-38`)
- [ ] **[CR-QR11]** `SvgXml` missing `accessibilityRole="image"` for proper screen reader semantics (`QrCodeSection.tsx:170-175`)

---

## Phase 10 -- Vouchers Feature

## P0 Critical

- [ ] **[CR-V01]** Hardcoded English accessibility label `"Voucher code: ${code}"` in VoucherCodeDisplay (`src/features/vouchers/components/VoucherCodeDisplay.tsx:51`)
  - All 6 locales need a new translation key `vouchers.code.accessibilityLabel`
  - Assignee: --
  - Due: before merge

- [ ] **[CR-V02]** TOKEN_REGEX duplicated in `app/v/[claimToken].tsx:9` and `src/features/vouchers/queries/useClaimPreview.ts:5`
  - Extract to `src/shared/lib/validation.ts` as `CLAIM_TOKEN_REGEX`
  - Risk: divergent validation if only one copy is updated
  - Assignee: --
  - Due: before merge

- [ ] **[CR-V03]** Unsafe `error as Error` cast in claim screen (`app/v/[claimToken].tsx:69`)
  - Should guard with `instanceof Error` or accept `unknown`
  - Assignee: --
  - Due: before merge

## P1 Important

- [ ] **[CR-V04]** FlatList used instead of FlashList (`app/vouchers/index.tsx:92`)
  - Project uses `@shopify/flash-list` v2.0.2 in campaigns -- should be consistent
  - Risk: performance degradation with large voucher lists
  - Assignee: --

- [ ] **[CR-V05]** Both tabs fetch data simultaneously even when inactive (`app/vouchers/index.tsx:27-28`)
  - Add `enabled` flag to defer inactive tab query
  - Risk: unnecessary network + battery usage on mobile
  - Assignee: --

- [ ] **[CR-V06]** Missing explicit `staleTime` on voucher list queries
  - `src/features/vouchers/queries/useIssuedVouchers.ts`
  - `src/features/vouchers/queries/useRedeemableVouchers.ts`
  - Recommend 30-60 seconds for voucher data
  - Assignee: --

- [ ] **[CR-V07]** Hardcoded `#6366f1` color in two files
  - `app/vouchers/index.tsx:102` (RefreshControl tintColor)
  - `app/v/[claimToken].tsx:57` (ActivityIndicator color)
  - Violates styleguide: colors must use theme variables
  - Assignee: --

- [ ] **[CR-V08]** VoucherCodeDisplay renders raw ISO date for expiresAt (`src/features/vouchers/components/VoucherCodeDisplay.tsx:73`)
  - Missing `formatDate()` call -- user sees raw ISO timestamp
  - Assignee: --

- [ ] **[CR-V09]** VoucherClaimCard accepts invalid email without client validation (`src/features/vouchers/components/VoucherClaimCard.tsx:22-34`)
  - Add basic email format check before enabling claim button
  - Assignee: --

- [ ] **[CR-V10]** No redeem error feedback in VoucherRedeemSheet (`src/features/vouchers/components/VoucherRedeemSheet.tsx`)
  - Mutation error from `useRedeemVoucher` is not surfaced to user
  - Assignee: --

- [ ] **[CR-V11]** Floating button may be obscured by system UI / gesture bar (`app/vouchers/index.tsx:109-116`)
  - Use `useSafeAreaInsets` for dynamic bottom offset
  - Assignee: --

- [ ] **[CR-V12]** Accessibility: code display outer View needs `accessible={true}` + localized label (`src/features/vouchers/components/VoucherCodeDisplay.tsx:44-55`)
  - Prevents VoiceOver from reading code character-by-character
  - Assignee: --

## P2 Suggestions

- [ ] **[CR-V13]** `VoucherListParams` cast to `QueryParams` -- use `satisfies` instead (`src/shared/api/vouchers.ts:119`)

- [ ] **[CR-V14]** `useClaimVoucher` should invalidate claim preview query on success (`src/features/vouchers/queries/useClaimVoucher.ts`)

- [ ] **[CR-V15]** STATUS_LABELS object recreated every render in VoucherStatusBadge -- minor optimization opportunity

- [ ] **[CR-V16]** No pagination / infinite scroll for voucher lists (`app/vouchers/index.tsx`)
  - Consider `useInfiniteQuery` for large datasets

- [ ] **[CR-V17]** Touch target sizes not explicitly enforced -- add `hitSlop` to Pressables

- [ ] **[CR-V18]** No test files for the entire vouchers feature
  - Minimum: unit tests for VoucherStatusBadge, integration test for redeem flow

- [ ] **[CR-V19]** Stale validation data briefly visible in VoucherRedeemSheet when code changes

- [ ] **[CR-V20]** Unused `queryKeys.vouchers.list` key definition (`src/shared/api/queryKeys.ts:43-44`)

## Notes

- [ ] **[CR-V21]** `VoucherStats` interface and `getStats` API exist but no query hook -- confirm if planned for future screen
- [ ] **[CR-V22]** VoucherRedeemSheet uses Modal but name suggests bottom sheet pattern -- clarify design intent

---

## Phase 11 -- Analytics Feature

## P0 Critical

- [ ] **[CR-AN01]** Replace hardcoded hex colors in DailyChart with design tokens from `@/shared/constants/colors`
  - Location: `src/features/analytics/components/DailyChart.tsx:25-26,59,88`
  - Four hex values (`#6b7280`, `#9ca3af`, `#1f2937`, `#f3f4f6`, `#3b82f6`) bypass the single-source-of-truth colors.ts
  - colors.ts header comment: "All components must import from here -- no hardcoded hex values anywhere else."
  - Fix: Add `chartColors` export to `src/shared/constants/colors.ts`, import in DailyChart
  - Assignee: --
  - Due: before merge

- [ ] **[CR-AN02]** Fix hardcoded `toLocaleString('en-US')` and `$` currency symbol in StatsGrid
  - Location: `src/features/analytics/components/StatsGrid.tsx:14,68`
  - Revenue formatting ignores user locale, hardcodes USD symbol for all 6 locales
  - Fix: Use `Intl.NumberFormat(i18n.language, { style: 'currency', currency: 'USD' })`
  - Assignee: --
  - Due: before merge

## P1 Important

- [ ] **[CR-AN03]** Increase touch target size for PeriodSelector buttons to minimum 48x48dp
  - Location: `src/features/analytics/components/PeriodSelector.tsx:39`
  - Current `py-2` gives approx 30dp height, below WCAG 2.5.5 minimum
  - Fix: Add `min-h-[48px] items-center justify-center`
  - Assignee: --

- [ ] **[CR-AN04]** Add `accessible` and `accessibilityLabel` to StatCard
  - Location: `src/features/analytics/components/StatCard.tsx:17-37`
  - Screen readers read icon, value, and label as separate unrelated elements
  - Fix: Add `accessible accessibilityLabel={...}` to parent View
  - Assignee: --

- [ ] **[CR-AN05]** Provide data summary in DailyChart accessibility label
  - Location: `src/features/analytics/components/DailyChart.tsx:47`
  - Generic "Referral chart for 30 days" gives screen readers zero actual data
  - Fix: Compute and append totals for incoming/outgoing
  - Assignee: --

- [x] **[CR-AN06]** Replace hardcoded Tailwind `bg-indigo-*` classes with design token styles
  - Location: `src/features/analytics/components/PeriodSelector.tsx:41`, `src/features/analytics/components/TopPartnerItem.tsx:31-33,61`
  - Should derive from `tabColors.active` or a dedicated accent token
  - Assignee: -- ✅ Fixed: already resolved prior to this session

- [x] **[CR-AN07]** Add unit tests for analytics feature (zero test files exist)
  - Location: `src/features/analytics/` (entire directory)
  - Minimum: useAnalytics hook, StatsGrid formatting, PeriodSelector interaction, DailyChart empty state
  - Assignee: -- ✅ Fixed: 30 tests written across 3 files

- [ ] **[CR-AN08]** Add defensive null guards for numeric fields in StatsGrid and TopPartnerItem
  - Location: `src/features/analytics/components/StatsGrid.tsx:14,18`, `src/features/analytics/components/TopPartnerItem.tsx:21`
  - `toLocaleString()` and `toFixed()` crash if API returns null/undefined
  - Fix: Use `(value ?? 0)` pattern or add Zod validation at API layer
  - Assignee: --

- [ ] **[CR-AN09]** Fix inconsistent callback patterns in AnalyticsScreen
  - Location: `app/analytics/index.tsx:58`
  - ErrorState retry uses inline arrow while other callbacks use useCallback
  - Fix: Pass `handleRefresh` directly to `onRetry`
  - Assignee: --

## P2 Suggestions

- [x] **[CR-AN10]** Consider memoizing labels in PeriodSelector (low priority)
  - Location: `src/features/analytics/components/PeriodSelector.tsx:22-25`
  - ✅ Fixed: useMemo applied

- [x] **[CR-AN11]** Document or enforce TopPartnersList max items (`.map()` vs FlatList)
  - Location: `src/features/analytics/components/TopPartnersList.tsx:31`
  - ✅ Fixed: bounded list comment added

- [x] **[CR-AN12]** Extract AnalyticsSkeleton to feature components directory
  - Location: `app/analytics/index.tsx:77-114`
  - Move to `src/features/analytics/components/AnalyticsSkeleton.tsx`
  - ✅ Fixed: extracted to `src/features/analytics/components/AnalyticsSkeleton.tsx`

- [~] **[CR-AN13]** Increase staleTime from 60s to 5 minutes
  - Location: `src/features/analytics/queries/useAnalytics.ts:9`
  - ⚠️ Not applicable: analytics screen is a Next.js Server Component, no React Query

- [x] **[CR-AN14]** Consider typing `icon` prop as `React.ReactNode` instead of `string`
  - Location: `src/features/analytics/components/StatCard.tsx:8`
  - ✅ Already done prior to this session

- [~] **[CR-AN15]** Add explicit `gcTime` to analytics query
  - Location: `src/features/analytics/queries/useAnalytics.ts`
  - ⚠️ Not applicable: Server Component — no React Query

---

## Phase 12 -- Business Profile Feature

## P0 Critical
- [x] **[CR-B01]** Validation messages in `BusinessProfileSchema` are hardcoded English, not using i18n translation keys (`src/features/business/utils/validation.ts:9-70`)
  - Zod messages like `'Business name is required'`, `'Enter a valid Instagram handle'` appear in English regardless of locale
  - Translation keys already exist under `businessProfile.validation.*` in all 6 locale files but are unused
  - Fix: Use a factory function that accepts `t()` to build the schema, or resolve error keys at render time
  - Assignee: --
  - Due: before merge

- [x] **[CR-B02]** `verifyMutation` included in `handleVerify` dependency array causes infinite re-creation (`src/features/business/components/VerificationSection.tsx:43-51`)
  - `useMutation` returns a new object reference every render; including it in `useCallback` deps defeats memoization
  - Fix: Remove `verifyMutation` from deps -- the `.mutate` function is captured via closure and is stable enough

- [x] **[CR-B03]** `useSearchPlaces` uses hardcoded Kyiv coordinates (50.4501, 30.5234) for all users globally (`src/features/business/queries/useVerifyBusiness.ts:13-15`)
  - Users outside Ukraine get irrelevant Google Places results
  - Fix: Use `business.latitude`/`business.longitude` if available, or device location via `expo-location`, Kyiv as last resort

- [x] **[CR-B04]** Logo upload has no file size validation -- `fileSize` defaults to `0` when unavailable (`src/features/business/queries/useUploadLogo.ts:65`)
  - Users can upload 50MB+ images, causing OOM on mobile or exceeding S3 presigned URL limits
  - Fix: Add MAX_FILE_SIZE constant (e.g. 5MB), reject before `mutateAsync`, show user-facing error

## P1 Important
- [x] **[CR-B05]** Location `onBlur` uses `setTimeout` without cleanup -- timer leak on unmount (`src/features/business/components/BusinessProfileForm.tsx:264-266`)
  - Will attempt setState on unmounted component
  - Fix: Store timeout ID in ref, clear in cleanup

- [x] **[CR-B06]** `priceRangeOptions` and `audienceSizeOptions` arrays re-created every render (`src/features/business/components/BusinessProfileForm.tsx:136-149`)
  - Triggers unnecessary re-renders of Select children
  - Fix: Wrap in `useMemo` depending only on `t`

- [x] **[CR-B07]** `toFormDefaults` casts `business.priceRange` with `as` without validation (`src/features/business/components/BusinessProfileForm.tsx:43-44`)
  - If API returns unexpected enum value, cast silently bypasses type safety
  - Fix: Validate against known values or use safe coercion

- [x] **[CR-B08]** Form `onSubmit` casts `data.priceRange` and `data.audienceSize` with inline `as` assertions (`src/features/business/components/BusinessProfileForm.tsx:163-166`)
  - Redundant unsafe cast -- Zod already narrows the type
  - Fix: Remove `as` assertions, let Zod type flow through

- [x] **[CR-B09]** No success feedback after profile update -- only error state shown (`src/features/business/components/BusinessProfileForm.tsx`, `useUpdateBusiness.ts`)
  - `saveSuccess` translation key exists but is never used; user returns to view mode silently
  - Fix: Add toast/alert on `onSuccess`

- [x] **[CR-B10]** No success feedback after business verification (`src/features/business/components/VerificationSection.tsx:46-49`)
  - `verifySuccess` translation key exists but unused
  - Fix: Show toast on mutation success

- [x] **[CR-B11]** `useSearchPlaces` query key does not use shared `queryKeys` factory (`src/features/business/queries/useVerifyBusiness.ts:18`)
  - Inline `['business', 'places-search', query, user?.businessId]` breaks centralized pattern
  - Fix: Add `placesSearch` to `queryKeys.business`

- [x] **[CR-B12]** Missing `accessibilityRole="image"` on logo container in view mode (`src/features/business/components/BusinessProfileHeader.tsx:35-49`)
  - Initials fallback is invisible to screen readers when no logo is set
  - Fix: Add `accessibilityRole="image"` to the outer View

- [x] **[CR-B13]** Back button uses text character as navigation icon (`/workspace/mobile/app/business.tsx:66`)
  - Font-dependent rendering, no semantic meaning
  - Fix: Use proper icon from `@expo/vector-icons`

- [x] **[CR-B14]** Back button hit target is 36x36 points (`/workspace/mobile/app/business.tsx:64`)
  - Below 48x48 WCAG minimum
  - Fix: Increase to `h-12 w-12`

- [x] **[CR-B15]** Location field uses raw `TextInput` instead of shared `Input` component (`src/features/business/components/BusinessProfileForm.tsx:257-271`)
  - Bypasses shared styling, error display, and accessibility patterns
  - Fix: Extract to `LocationSearchInput` component wrapping `Input`

- [x] **[CR-B16]** Logo upload error not displayed to user (`LogoUploader.tsx`)
  - `logoUploadError` translation key exists but unused; `isError`/`error` exposed but not rendered
  - Fix: Add error text below logo in `LogoUploader`

## P2 Suggestions
- [x] **[CR-B17]** `InfoRow` uses `last:border-b-0` pseudo-class -- verify NativeWind support (`src/features/business/components/BusinessInfoSection.tsx:16`)

- [x] **[CR-B18]** Redundant type aliases `PriceRangeKey = PriceRange` and `AudienceSizeKey = AudienceSize` (`src/features/business/components/BusinessInfoSection.tsx:33-34`)
  - Fix: Use `PriceRange` and `AudienceSize` directly

- [x] **[CR-B19]** `BusinessProfileForm` is 440+ lines with location search inlined
  - Fix: Extract location section to `LocationSearchInput` component and/or `useLocationSearch` hook

- [x] **[CR-B20]** `LogoUploader` has two consecutive `Pressable` elements with identical onPress/a11y labels (`src/features/business/components/LogoUploader.tsx:27-75`)
  - Confusing for screen readers (two focusable elements doing same thing)
  - Fix: Wrap both in a single `Pressable`

- [x] **[CR-B21]** `instagramFollowers` schema uses `.or(z.nan())` (`src/features/business/utils/validation.ts:52`)
  - Fix: Use `.transform()` to convert NaN to `undefined`

- [x] **[CR-B22]** `toLocaleString()` called without locale on followers count (`src/features/business/components/BusinessInfoSection.tsx:120`)
  - Fix: Pass current app locale

- [x] **[CR-B23]** Duplicate import paths from same module (`src/features/business/components/BusinessProfileHeader.tsx:9-10`)
  - Fix: Combine into single import statement

- [x] **[CR-B24]** `autoFocus` on verification TextInput can cause layout jank on Android (`src/features/business/components/VerificationSection.tsx:102`)
  - Fix: Use ref-based focus with `InteractionManager.runAfterInteractions`

- [x] **[CR-B25]** Menu items in `more.tsx` share identical styling -- extract `MenuRow` component (`/workspace/mobile/app/(tabs)/more.tsx:72-127`)

- [x] **[CR-B26]** `BusinessProfileSkeleton` wrapped in `React.memo` with no props -- no benefit (`src/features/business/components/BusinessProfileSkeleton.tsx:5`)

- [x] **[CR-B27]** Consider adding optimistic update for `useUpdateBusiness` (`src/features/business/queries/useUpdateBusiness.ts`)

## Good Practices Observed (Phase 12)
- [x] i18n translation keys present and correct in all 6 locale files (en, uk, bg, es, fr, it)
- [x] `isSafeImageUrl` used for logo URL validation -- proper security pattern
- [x] `validateS3Url` in upload.ts prevents SSRF -- well implemented
- [x] Proper use of `expo-image` with `DEFAULT_BLURHASH` placeholder
- [x] `SafeAreaView` used correctly at screen level
- [x] Dark mode support consistent via NativeWind `dark:` variants
- [x] Debounce applied to location (350ms) and verification (300ms) searches
- [x] Proper cancellation pattern in geocode `useEffect` with `cancelled` flag
- [x] Zod schema with thorough optional field handling via `.optional().or(z.literal(''))`
- [x] Query cache invalidation on mutation success
- [x] Presigned URL upload pattern with 3-step flow
- [x] `accessibilityRole` and `accessibilityLabel` on all interactive elements
- [x] `keyboardShouldPersistTaps="handled"` on ScrollView
- [x] Proper TypeScript interfaces with no `any` types anywhere in the feature

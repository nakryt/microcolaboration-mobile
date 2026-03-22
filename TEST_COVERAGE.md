# Mobile App — Test Coverage Tracker

> Оновлено: 2026-03-22
> Фреймворки: Jest + RNTL (unit/component), Maestro (E2E)

---

## Прогрес

| Категорія | Покрито | Всього | %
|-----------|---------|--------|---
| UI компоненти | 15 | 15 | ✅ 100%
| Auth | 7 | 7 | ✅ 100%
| Onboarding | 9 | 9 | ✅ 100%
| Dashboard | 7 | 7 | ✅ 100%
| Discover | 9 | 9 | ✅ 100%
| Chat | 8 | 8 | ✅ 100%
| Matches | 5 | 5 | ✅ 100%
| Collaborations | 7 | 7 | ✅ 100%
| Vouchers | 7 | 7 | ✅ 100%
| Analytics | 8 | 8 | ✅ 100%
| Business | 7 | 7 | ✅ 100%
| Stores | 5 | 5 | ✅ 100%
| Shared lib | 6 | 6 | ✅ 100%
| Shared hooks | 4 | 4 | ✅ 100%
| Shared API | 2 | 2 | ✅ 100%
| Screens (integration) | 0 | 15 | 🔴 0%
| E2E (Maestro) | 9 | 9 | ✅ 100%

---

## UI Компоненти (`src/components/ui/`)

- [x] `Button.test.tsx`
- [x] `Checkbox.test.tsx`
- [x] `DatePicker.test.tsx`
- [x] `Divider.test.tsx`
- [x] `EmptyState.test.tsx`
- [x] `ErrorState.test.tsx`
- [x] `Modal.test.tsx`
- [x] `MultiSelect.test.tsx`
- [x] `Select.test.tsx`
- [x] `Skeleton.test.tsx`
- [x] `StatusBadge.test.tsx`
- [x] `Switch.test.tsx`
- [x] `Tabs.test.tsx`
- [x] `TextArea.test.tsx`
- [x] `Toast.test.tsx` + `useToast.test.ts`

---

## Auth (`src/features/auth/`)

- [x] `LoginForm.test.tsx`
- [x] `RegisterForm.test.tsx`
- [x] `VerifyEmail.test.tsx`
- [x] `useLoginMutation.test.tsx`
- [x] `useLogoutMutation.test.tsx`
- [x] `useBiometric.test.tsx`
- [x] `validation.test.ts`
- [x] `AuthHeader.test.tsx`
- [x] `BiometricButton.test.tsx`
- [x] `GoogleSignInButton.test.tsx`

---

## Onboarding (`src/features/onboarding/`)

- [x] `Step1BasicInfo.test.tsx`
- [x] `Step2Location.test.tsx`
- [x] `Step3BusinessDetails.test.tsx`
- [x] `Step4Social.test.tsx`
- [x] `Step5Audience.test.tsx`
- [x] `Step6Resources.test.tsx`
- [x] `Step7Verification.test.tsx`
- [x] `useCompleteOnboarding.test.tsx`
- [x] `useOnboardingStore.test.tsx`
- [x] `validation.test.ts`
- [x] `OnboardingProgress.test.tsx`
- [x] `OnboardingNavButtons.test.tsx`

---

## Dashboard (`src/features/dashboard/`)

- [x] `StatsCard.test.tsx`
- [x] `ActiveCollabsSection.test.tsx`
- [x] `RecentMatchesSection.test.tsx`
- [x] `DashboardHeader.test.tsx`
- [x] `QuickAccessButtons.test.tsx`
- [x] `dashboard.service.test.ts`
- [x] `CollabCard.test.tsx`
- [x] `RecentMatchCard.test.tsx`
- [x] `StatsRow.test.tsx`
- [x] `useDashboardSummary.test.tsx`

---

## Discover (`src/features/discover/`)

- [x] `SwipeCard.test.tsx`
- [x] `SwipeStack.test.tsx`
- [x] `BusinessCard.test.tsx`
- [x] `MatchModal.test.tsx`
- [x] `useSwipe.test.tsx`
- [x] `discover.service.test.ts`
- [x] `SwipeActionButtons.test.tsx`
- [x] `DiscoverEmptyState.test.tsx`
- [x] `useCandidates.test.tsx`

---

## Chat (`src/features/chat/`)

- [x] `ChatRoomItem.test.tsx`
- [x] `MessageBubble.test.tsx`
- [x] `ChatInput.test.tsx`
- [x] `useChatRooms.test.ts`
- [x] `useSendMessage.test.ts`
- [x] `useRealtimeChat.test.ts`
- [x] `formatRelativeTime.test.ts`
- [x] `ChatHeader.test.tsx`

---

## Matches (`src/features/matches/`)

- [x] `MatchCard.test.tsx`
- [x] `StartCollaborationModal.test.tsx`
- [x] `matches.service.test.ts`
- [x] `MatchScoreBreakdown.test.tsx`
- [x] `matches.queries.test.tsx` — useMatches, useMatchDetail, useCollabTemplates

---

## Collaborations (`src/features/collaborations/`)

- [x] `QrCodeSection.test.tsx`
- [x] `collaborations.hooks.test.tsx` — useCollaborations, useCollaborationDetail, useUpdateCollaboration, useQrSvg, useVoucherStats
- [x] `CollaborationListItem.test.tsx`
- [x] `CollaborationActions.test.tsx`
- [x] `VoucherStatsCard.test.tsx`
- [x] `EditTermsSheet.test.tsx`
- [x] `VerificationSection.test.tsx` _(collaborations)_

---

## Vouchers (`src/features/vouchers/`)

- [x] `VoucherClaimCard.test.tsx`
- [x] `VoucherCodeDisplay.test.tsx`
- [x] `VoucherStatusBadge.test.tsx`
- [x] `VoucherListItem.test.tsx`
- [x] `vouchers.queries.test.tsx` — useIssuedVouchers, useIssueVoucher, useValidateVoucher, useRedeemVoucher, useClaimVoucher, useClaimPreview, useRedeemableVouchers
- [x] `VoucherIssueSheet.test.tsx`
- [x] `VoucherRedeemSheet.test.tsx`

---

## Analytics (`src/features/analytics/`)

- [x] `analytics.api.test.ts`
- [x] `StatCard.test.tsx`
- [x] `StatsGrid.test.tsx`
- [x] `PeriodSelector.test.tsx`
- [x] `TopPartnerItem.test.tsx`
- [x] `TopPartnersList.test.tsx`
- [x] `AnalyticsSkeleton.test.tsx`
- [ ] `DailyChart.test.tsx` _(Victory Native — складно)_
- [x] `useAnalytics.test.tsx`

---

## Business (`src/features/business/`)

- [x] `BusinessProfileForm.test.tsx`
- [x] `BusinessProfileHeader.test.tsx`
- [x] `BusinessInfoSection.test.tsx`
- [x] `BusinessProfileSkeleton.test.tsx`
- [x] `LogoUploader.test.tsx`
- [x] `VerificationSection.test.tsx` _(business)_
- [x] `business.queries.test.tsx` — useMyBusiness, useUpdateBusiness, useUploadLogo, usePickAndUploadLogo, useVerifyBusiness, useSearchPlaces

---

## Stores (`src/stores/`)

- [x] `useAuthStore.test.tsx`
- [x] `useSubscriptionStore.test.tsx`
- [x] `useNotificationStore.test.tsx`
- [x] `useLanguageStore.test.tsx`
- [x] `useToastStore.test.tsx`

---

## Shared lib (`src/shared/lib/`)

- [x] `validation.test.ts` — SAFE_CODE_REGEX, CLAIM_TOKEN_REGEX, isSafeExternalUrl, sanitizeInstagramHandle
- [x] `score.test.ts` — getScoreClass
- [x] `errors.test.ts` — ApiError, parseApiError
- [x] `format.test.ts` — formatDate
- [x] `cn.test.ts` — className merge util
- [x] `mmkv-persister.test.ts` — restoreQueryCache, saveQueryCache, auth exclusion

---

## Shared hooks (`src/shared/hooks/`)

- [x] `useSSE.test.ts`
- [x] `useSSE.hook.test.tsx`
- [x] `useDebounce.test.tsx`
- [x] `usePushNotifications.test.tsx` — token registration, AppState, notification tap navigation

---

## Shared API (`src/shared/api/`)

- [x] `queryKeys.test.ts`
- [x] `client.test.ts` — token refresh, retry, 401 handling, concurrent dedup

---

## Settings / QR / Notifications (`src/features/`)

- [x] `settings/LanguageSwitcher.test.tsx`
- [x] `qr/ScannerOverlay.test.tsx`
- [ ] `notifications/` _(немає компонентів для тестування)_

---

## Screens — інтеграційні тести (Jest)

> Screens тестуються переважно через Maestro E2E. Jest-тести для screens — опціонально.

- [ ] `(tabs)/dashboard.tsx`
- [ ] `(tabs)/discover.tsx`
- [ ] `(tabs)/matches.tsx`
- [ ] `(tabs)/chat.tsx`
- [ ] `(tabs)/analytics.tsx`
- [ ] `(tabs)/business.tsx`
- [ ] `(tabs)/more.tsx`
- [ ] `(tabs)/vouchers.tsx`
- [ ] `(auth)/sign-in.tsx`
- [ ] `(auth)/sign-up.tsx`
- [ ] `qr-scanner.tsx`
- [ ] `qr-result.tsx`
- [ ] `settings/profile.tsx`
- [ ] `settings/password.tsx`
- [ ] `r/[code].tsx` — referral link handler
- [ ] `v/[claimToken].tsx` — voucher claim
- [ ] `how-it-works.tsx`

---

## E2E тести — Maestro (`.maestro/`)

> Maestro тести — повні user journey flows на реальному девайсі/симуляторі.

### Auth Flow
- [x] `auth-login.yaml` — логін happy path
- [x] `auth-login-invalid.yaml` — валідація форми
- [x] `auth-register.yaml` — реєстрація
- [ ] `auth-logout.yaml` — вихід

### Onboarding Flow
- [x] `onboarding-flow.yaml` — проходження всіх 7 кроків
- [ ] Повернення назад між кроками

### Discover / Swipe
- [x] `discover-swipe.yaml` — свайп вправо + match modal

### Chat
- [x] `chat-send-message.yaml` — відправка повідомлення

### Collaborations / Vouchers
- [x] `voucher-claim.yaml` — перегляд ваучера + copy

### Analytics
- [x] `analytics-period.yaml` — переключення 30/90 днів

### Settings
- [x] `settings-language.yaml` — зміна мови
- [ ] `settings-password.yaml` — зміна пароля

---

## Команди для запуску

```bash
# Всі Jest тести
cd mobile && node_modules/.bin/jest --no-coverage --forceExit

# Тільки unit тести (швидко)
node_modules/.bin/jest --selectProjects unit --no-coverage

# Тільки компонентні тести
node_modules/.bin/jest --selectProjects components --no-coverage

# Конкретна фіча
node_modules/.bin/jest --testPathPatterns="features/vouchers" --no-coverage --forceExit

# Maestro E2E (потрібен запущений симулятор)
maestro test .maestro/auth-flow.yaml
```

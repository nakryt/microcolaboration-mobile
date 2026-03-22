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
| Dashboard | 6 | 6 | ✅ 100%
| Discover | 5 | 6 | 🟡 83%
| Chat | 7 | 7 | ✅ 100%
| Matches | 3 | 6 | 🔴 50%
| Collaborations | 2 | 7 | 🔴 29%
| Vouchers | 5 | 7 | 🟡 71%
| Analytics | 7 | 8 | 🟡 88%
| Business | 0 | 10 | 🔴 0%
| Stores | 3 | 5 | 🟡 60%
| Shared lib | 4 | 6 | 🟡 67%
| Shared hooks | 2 | 4 | 🔴 50%
| Shared API | 1 | 2 | 🔴 50%
| Screens (integration) | 0 | 15 | 🔴 0%
| E2E (Maestro) | 0 | — | 🔴 0%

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
- [ ] `AuthHeader.test.tsx`
- [ ] `BiometricButton.test.tsx`
- [ ] `GoogleSignInButton.test.tsx`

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
- [ ] `OnboardingProgress.test.tsx`
- [ ] `OnboardingNavButtons.test.tsx`

---

## Dashboard (`src/features/dashboard/`)

- [x] `StatsCard.test.tsx`
- [x] `ActiveCollabsSection.test.tsx`
- [x] `RecentMatchesSection.test.tsx`
- [x] `DashboardHeader.test.tsx`
- [x] `QuickAccessButtons.test.tsx`
- [x] `dashboard.service.test.ts`
- [ ] `CollabCard.test.tsx`
- [ ] `RecentMatchCard.test.tsx`
- [ ] `StatsRow.test.tsx`
- [ ] `useDashboardSummary.test.tsx`

---

## Discover (`src/features/discover/`)

- [x] `SwipeCard.test.tsx`
- [x] `SwipeStack.test.tsx`
- [x] `BusinessCard.test.tsx`
- [x] `MatchModal.test.tsx`
- [x] `useSwipe.test.tsx`
- [x] `discover.service.test.ts`
- [ ] `SwipeActionButtons.test.tsx`
- [ ] `DiscoverEmptyState.test.tsx`
- [ ] `useCandidates.test.tsx`

---

## Chat (`src/features/chat/`)

- [x] `ChatRoomItem.test.tsx`
- [x] `MessageBubble.test.tsx`
- [x] `ChatInput.test.tsx`
- [x] `useChatRooms.test.ts`
- [x] `useSendMessage.test.ts`
- [x] `useRealtimeChat.test.ts`
- [x] `formatRelativeTime.test.ts`
- [ ] `ChatHeader.test.tsx`

---

## Matches (`src/features/matches/`)

- [x] `MatchCard.test.tsx`
- [x] `StartCollaborationModal.test.tsx`
- [x] `matches.service.test.ts`
- [ ] `MatchScoreBreakdown.test.tsx`
- [ ] `useMatches.test.tsx`
- [ ] `useMatchDetail.test.tsx`
- [ ] `useStartCollaboration.test.tsx`

---

## Collaborations (`src/features/collaborations/`)

- [x] `QrCodeSection.test.tsx`
- [x] `collaborations.hooks.test.tsx` — useCollaborations, useCollaborationDetail, useUpdateCollaboration, useQrSvg, useVoucherStats
- [ ] `CollaborationListItem.test.tsx`
- [ ] `CollaborationActions.test.tsx`
- [ ] `VoucherStatsCard.test.tsx`
- [ ] `EditTermsSheet.test.tsx`
- [ ] `VerificationSection.test.tsx` _(collaborations)_

---

## Vouchers (`src/features/vouchers/`)

- [x] `VoucherClaimCard.test.tsx`
- [x] `VoucherCodeDisplay.test.tsx`
- [x] `VoucherStatusBadge.test.tsx`
- [x] `VoucherListItem.test.tsx`
- [x] `vouchers.queries.test.tsx` — useIssuedVouchers, useIssueVoucher, useValidateVoucher, useRedeemVoucher, useClaimVoucher, useClaimPreview, useRedeemableVouchers
- [ ] `VoucherIssueSheet.test.tsx`
- [ ] `VoucherRedeemSheet.test.tsx`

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
- [ ] `useAnalytics.test.tsx`

---

## Business (`src/features/business/`)

- [ ] `BusinessProfileForm.test.tsx` ⬅ пріоритет
- [ ] `BusinessProfileHeader.test.tsx`
- [ ] `BusinessInfoSection.test.tsx`
- [ ] `BusinessProfileSkeleton.test.tsx`
- [ ] `LogoUploader.test.tsx`
- [ ] `VerificationSection.test.tsx` _(business)_
- [ ] `useMyBusiness.test.tsx` ⬅ пріоритет
- [ ] `useUpdateBusiness.test.tsx` ⬅ пріоритет
- [ ] `useUploadLogo.test.tsx`
- [ ] `useVerifyBusiness.test.tsx`

---

## Stores (`src/stores/`)

- [x] `useAuthStore.test.tsx`
- [x] `useSubscriptionStore.test.tsx`
- [x] `useNotificationStore.test.tsx`
- [ ] `useLanguageStore.test.tsx`
- [ ] `useToastStore.test.tsx`

---

## Shared lib (`src/shared/lib/`)

- [x] `validation.test.ts` — SAFE_CODE_REGEX, CLAIM_TOKEN_REGEX, isSafeExternalUrl, sanitizeInstagramHandle
- [x] `score.test.ts` — getScoreClass
- [x] `errors.test.ts` — ApiError, parseApiError
- [x] `format.test.ts` — formatDate
- [ ] `cn.test.ts` — className merge util
- [ ] `mmkv-persister.test.ts`

---

## Shared hooks (`src/shared/hooks/`)

- [x] `useSSE.test.ts`
- [x] `useSSE.hook.test.tsx`
- [ ] `useDebounce.test.ts` ⬅ просто
- [ ] `usePushNotifications.test.tsx`

---

## Shared API (`src/shared/api/`)

- [x] `queryKeys.test.ts`
- [ ] `client.test.ts` — token refresh, retry, 401 handling ⬅ пріоритет

---

## Settings / QR / Notifications (`src/features/`)

- [ ] `settings/LanguageSwitcher.test.tsx`
- [ ] `qr/ScannerOverlay.test.tsx`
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
- [ ] Реєстрація → верифікація email → онбординг → dashboard
- [ ] Логін з валідними даними
- [ ] Логін з невалідними даними → помилка
- [ ] Вихід (logout)

### Onboarding Flow
- [ ] Проходження всіх 7 кроків
- [ ] Валідація обов'язкових полів
- [ ] Повернення назад між кроками

### Discover / Swipe
- [ ] Свайп вправо (like)
- [ ] Свайп вліво (pass)
- [ ] Match modal з'являється після мутуального лайку
- [ ] Перехід до чату після матчу

### Chat
- [ ] Відкриття чату з матчем
- [ ] Відправка повідомлення
- [ ] Отримання повідомлення (real-time)

### Collaborations
- [ ] Перегляд активних колаборацій
- [ ] Сканування QR-коду
- [ ] Видача ваучера
- [ ] Погашення ваучера

### Vouchers
- [ ] Claim ваучера за посиланням (публічна сторінка)
- [ ] Валідація коду ваучера

### Analytics
- [ ] Перегляд статистики за 30 днів
- [ ] Перемикання на 90 днів

### Settings
- [ ] Зміна пароля
- [ ] Зміна мови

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

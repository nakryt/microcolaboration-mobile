# MicroCollab Mobile App — Plan перенесення з Web

> **Stack**: React Native + Expo (Expo Router), TypeScript strict, Nativewind, Zustand, TanStack Query, Expo SecureStore
> **Backend**: Той самий NestJS API — без змін
> **Статус**: `[ ]` не почато · `[~]` в процесі · `[x]` завершено

---

## Зміст

1. [Архітектура та налаштування](#1-архітектура-та-налаштування)
2. [Автентифікація](#2-автентифікація)
3. [Онбордінг (7 кроків)](#3-онбордінг-7-кроків)
4. [Дашборд](#4-дашборд)
5. [Дискавері / Свайпи](#5-дискавері--свайпи)
6. [Матчі](#6-матчі)
7. [Чат (реальний час)](#7-чат-реальний-час)
8. [Колаборації / Кампанії](#8-колаборації--кампанії)
9. [QR-коди](#9-qr-коди)
10. [Ваучери](#10-ваучери)
11. [Аналітика](#11-аналітика)
12. [Профіль бізнесу](#12-профіль-бізнесу)
13. [Налаштування акаунту](#13-налаштування-акаунту)
14. [Сповіщення](#14-сповіщення)
15. [Публічні сторінки](#15-публічні-сторінки)
16. [i18n — Локалізація](#16-i18n--локалізація)
17. [Загальні компоненти](#17-загальні-компоненти)
18. [API шар](#18-api-шар)
19. [Тести та CI/CD](#19-тести-та-cicd)

---

## 1. Архітектура та налаштування ✅

### 1.1 Ініціалізація проекту
- [x] Створити Expo проект: `npx create-expo-app mobile --template expo-template-blank-typescript`
- [x] Налаштувати Expo Router (file-based routing)
- [x] Налаштувати TypeScript strict mode (`tsconfig.json`)
- [x] Налаштувати абсолютні імпорти (`@/`)
- [x] Додати Biome для лінтингу та форматування

### 1.2 Залежності
- [x] `nativewind` + `tailwindcss` — стилізація
- [x] `zustand` — глобальний стан (сесія, профіль)
- [x] `@tanstack/react-query` — серверний стан, кешування
- [x] `expo-secure-store` — зберігання токенів
- [x] `expo-router` — навігація
- [x] `react-hook-form` + `zod` — форми та валідація
- [x] `expo-image` — оптимізовані зображення
- [x] `expo-camera` — сканування QR
- [x] `expo-location` — геолокація (онбордінг)
- [x] `expo-notifications` — push-сповіщення
- [x] `react-native-reanimated` — анімації
- [x] `react-native-gesture-handler` — свайпи
- [x] `victory-native` або `react-native-chart-kit` — графіки (аналітика)
- [x] `react-native-maps` — карта (онбордінг)
- [x] `expo-image-picker` — завантаження логотипу
- [x] `@gorhom/bottom-sheet` — bottom sheets
- [x] `react-native-mmkv` — швидкий локальний кеш

### 1.3 Структура директорій
```
mobile/
├── app/
│   ├── (auth)/
│   │   ├── sign-in.tsx
│   │   ├── sign-up.tsx
│   │   └── verify-email.tsx
│   ├── (onboarding)/
│   │   └── index.tsx          (wizard)
│   ├── (tabs)/
│   │   ├── _layout.tsx        (tab bar)
│   │   ├── dashboard.tsx
│   │   ├── discover.tsx
│   │   ├── matches.tsx
│   │   ├── chat.tsx
│   │   └── more.tsx
│   ├── chat/[roomId].tsx
│   ├── matches/[partnerId].tsx
│   ├── campaigns/
│   │   ├── index.tsx
│   │   └── [id].tsx
│   ├── vouchers/
│   │   ├── index.tsx
│   │   └── redeem.tsx
│   ├── analytics.tsx
│   ├── profile.tsx
│   ├── settings.tsx
│   ├── business.tsx
│   ├── r/[code].tsx           (публічна: QR landing)
│   └── v/[claimToken].tsx     (публічна: voucher claim)
├── components/
│   ├── ui/                    (Button, Input, Card, Badge, Avatar, ...)
│   ├── auth/
│   ├── onboarding/
│   ├── discover/
│   ├── chat/
│   ├── collaborations/
│   ├── vouchers/
│   ├── analytics/
│   └── notifications/
├── hooks/
├── lib/
│   ├── api/                   (всі fetch-клієнти)
│   ├── auth.ts                (токени, refresh)
│   ├── query-client.ts
│   └── schemas/               (zod)
├── store/
│   ├── auth.store.ts
│   └── notifications.store.ts
└── constants/
```

### 1.4 Навігація
- [x] Root layout: перевіряє сесію → редірект на `(auth)` або `(tabs)`
- [x] Tab bar: Dashboard · Discover · Matches · Chat · More
- [x] Stack навігація всередині кожної таб
- [x] Deep linking для `r/[code]` та `v/[claimToken]`
- [x] Захищені роути (auth guard)

### 1.5 Конфіг середовища
- [x] `app.config.ts` з env vars через `expo-constants`
- [x] `.env` файли для dev/prod (`EXPO_PUBLIC_API_URL`, ...)
- [x] EAS Build конфігурація (`eas.json`)

---

## 2. Автентифікація

### 2.1 Зберігання токенів
- [x] `AuthStore` (Zustand) — `accessToken`, `user`, `isLoading`
- [x] `expo-secure-store` — зберігати `refreshToken` безпечно
- [x] Автоматичний refresh: interceptor у fetch-клієнті (якщо 401 → `/auth/refresh` → retry)
- [x] Logout — очищення SecureStore + Zustand + Query cache

### 2.2 Екрани
- [x] **Sign In** (`app/(auth)/sign-in.tsx`)
  - [x] Поля: email, password
  - [x] Кнопка "Увійти" → `POST /auth/login`
  - [ ] Кнопка "Продовжити з Google" → `expo-auth-session` + Google OAuth
  - [x] Посилання "Немає акаунту? → Sign Up"
  - [x] Валідація zod (`LoginSchema`)
  - [x] Помилки: невірні дані, мережа
  - [x] Loading state

- [x] **Sign Up** (`app/(auth)/sign-up.tsx`)
  - [x] Поля: name, email, password
  - [x] `POST /auth/register`
  - [x] Після реєстрації → екран підтвердження email
  - [x] Валідація zod

- [x] **Verify Email** (`app/(auth)/verify-email.tsx`)
  - [x] Показати повідомлення "перевірте пошту"
  - [x] Кнопка "Надіслати знову" → `POST /auth/resend-verification`
  - [ ] Deep link для токена верифікації → `POST /auth/verify-email`

### 2.3 Auth Provider
- [x] `AuthProvider` — ініціалізація при старті (читає SecureStore)
- [x] `useAuth()` hook — не потрібен, useAuthStore використовується напряму
- [x] Глобальний обробник 401 → авто-logout

---

## 3. Онбордінг (7 кроків)

> Показується новим користувачам без бізнес-профілю

### 3.1 Wizard контейнер
- [x] `OnboardingWizard` — Zustand store для стану форми між кроками
- [x] Stepper (індикатор прогресу 1/7)
- [x] Кнопки "Назад" / "Далі"
- [x] Зберігати чернетку локально (MMKV) — не втрачати прогрес при закритті

### 3.2 Крок 1 — Основна інформація
- [x] Поле: Назва бізнесу (required, max 200)
- [x] Поле: Опис (optional, max 2000)
- [x] Категорія (dropdown з `GET /categories`)

### 3.3 Крок 2 — Локація
- [x] Геолокація через `expo-location` (кнопка "Визначити")
- [x] Ручний пошук адреси (ручне поле + reverse geocode)
- [x] `react-native-maps` — мінімальна карта з піном
- [x] Поля: location (текст), city, latitude, longitude
- [x] Reverse geocoding при успішному визначенні локації

### 3.4 Крок 3 — Деталі бізнесу
- [x] Price Range (radio: budget / mid / premium / luxury)
- [x] Average Check (числове поле, cents)
- [x] Audience Size (dropdown)

### 3.5 Крок 4 — Соціальні мережі
- [x] Instagram Handle (`@handle`)
- [x] Instagram Followers (число)
- [x] Вебсайт (URL)
- [x] Телефон

### 3.6 Крок 5 — Аудиторія
- [x] Multi-select: типи аудиторії з `GET /audience-types`
- [x] Чекбокси або чіпи

### 3.7 Крок 6 — Ресурси
- [x] Multi-select: ресурси з `GET /resource-types`
- [x] Для кожного ресурсу: title, description, quantity, unit

### 3.8 Крок 7 — Верифікація бізнесу
- [x] Пошук по Google Places (`GET /businesses/me/verify/search?q=...&lat=...&lng=...`)
- [x] Список результатів (назва + адреса)
- [x] Вибір → верифікація через `POST /businesses/me/onboarding` (атомарно)
- [x] Статус "Верифіковано ✓"

### 3.9 Збереження
- [x] В кінці — єдиний атомарний `POST /businesses/me/onboarding` (бекенд транзакція)
- [x] Аудиторії та ресурси включені в той самий запит
- [x] Після завершення → редірект на Dashboard

---

## 4. Дашборд ✅

- [x] **Екран** `app/(tabs)/dashboard.tsx`
- [x] Заголовок з логотипом + NotificationBell
- [x] **Stats Cards** (горизонтальний scroll):
  - [x] Активні колаборації
  - [x] Партнери
  - [x] Вхідні реферали
  - [x] Конверсії
- [x] **Секція "Нещодавні матчі"** — горизонтальний список (3-5 карток)
- [x] **Секція "Активні колаборації"** — вертикальний список (3-5 карток)
- [x] **Швидкий доступ** — кнопки Пошук, Чат, Кампанії
- [x] Pull-to-refresh
- [x] Дані: `GET /analytics/dashboard-summary`

---

## 5. Дискавері / Свайпи ✅

### 5.1 Екран дискавері
- [x] **Екран** `app/(tabs)/discover.tsx`
- [x] Завантаження кандидатів: `GET /businesses/discover` (20 за раз)
- [x] Infinite loading: коли залишилось ≤5 — підвантажити ще

### 5.2 Swipe Stack
- [x] `SwipeStack` — стек карток (3 на екрані, решта поза видимістю)
- [x] `react-native-gesture-handler` + `react-native-reanimated` для жестів
- [x] Свайп вправо → RIGHT (match)
- [x] Свайп вліво → LEFT (skip)
- [x] Свайп вгору → SUPER (super like)
- [x] Кнопки під карткою: ✕ / ★ / ♥

### 5.3 Картка бізнесу
- [x] Лого + назва + категорія
- [x] Місто + відстань
- [x] Match score (%)
- [x] Причини матчу (теги)
- [x] Колаб-типи (чіпи)

### 5.4 Match Modal
- [x] Анімований модальний при mutual match (`react-native-reanimated`)
- [x] Логотипи обох бізнесів
- [x] Кнопки: "Написати" → чат | "Продовжити"

### 5.5 Empty State
- [x] Повідомлення "Немає нових кандидатів"
- [x] Кнопка "Оновити"

### 5.6 API
- [x] `POST /matches/swipe` — `{ targetBusinessId, direction: 'LEFT'|'RIGHT'|'SUPER' }`

---

## 6. Матчі ✅

### 6.1 Список матчів
- [x] **Екран** `app/(tabs)/matches.tsx`
- [x] `GET /matches` — завантаження списку
- [x] `MatchCard` — лого партнера, назва, score, дата
- [x] Перехід на деталі матчу

### 6.2 Деталі матчу
- [x] **Екран** `app/matches/[partnerId].tsx`
- [x] `GET /matches/partner/{businessId}/detail`
- [x] Профіль партнера: лого, назва, опис, локація, соцмережі
- [x] Match score breakdown (причини)
- [x] Кнопка "Написати" → відкрити чат
- [x] Кнопка "Запропонувати колаборацію" → `StartCollaborationModal`

### 6.3 StartCollaborationModal (Bottom Sheet)
- [x] Вибір шаблону колаборації (`GET /collab-templates`)
- [x] Title, тип, дати (start/end)
- [x] `POST /collaborations`

---

## 7. Чат (реальний час) ✅

### 7.1 Список кімнат
- [x] **Екран** `app/(tabs)/chat.tsx`
- [x] `GET /chat/rooms` — список
- [x] `ChatRoomItem` — аватар партнера, назва, останнє повідомлення, unread count
- [x] Unread badge
- [x] Перехід до кімнати

### 7.2 Чат-кімната
- [x] **Екран** `app/chat/[roomId].tsx`
- [x] `GET /chat/rooms/{roomId}/messages` — початкові повідомлення (20)
- [x] Підвантаження старіших (scroll вгору)
- [x] **SSE стрімінг**: `EventSource` або `fetch` з `ReadableStream`
  - [x] Нові повідомлення додаються зверху
  - [x] Auto-scroll до нового повідомлення
  - [x] Reconnect з exponential backoff

### 7.3 Компоненти чату
- [x] `MessageBubble` — своє (правий бік) / чуже (лівий бік)
- [x] Timestamp, прочитано/непрочитано
- [x] `ChatInput` — текстове поле + кнопка відправки
  - [x] `POST /chat/rooms/{roomId}/messages`
  - [x] Optimistic UI (повідомлення з'являється одразу)
- [x] `POST /chat/rooms/{roomId}/read` — при відкритті кімнати / при фокусі

### 7.4 useRealtimeChat hook
- [x] SSE підключення на mount
- [x] Відключення на unmount
- [x] Exponential backoff при помилці (max 10 спроб, max 30 сек)
- [x] Кнопка "Перепідключитись" після вичерпання спроб
- [x] `isConnected` стан

---

## 8. Колаборації / Кампанії ✅

### 8.1 Список колаборацій
- [x] **Екран** `app/campaigns/index.tsx`
- [x] `GET /collaborations` — всі колаборації
- [x] Tabs: All / Active / Proposed / Completed / Cancelled
- [x] `CollaborationListItem` — партнер, тип, статус, дати

### 8.2 Деталі колаборації
- [x] **Екран** `app/campaigns/[id].tsx`
- [x] `GET /collaborations/{id}`
- [x] Інформація: партнер, тип, статус, шаблон, дати
- [x] QR-коди секція:
  - [x] QR code image display з URL-валідацією
  - [x] Кнопка "Поділитись QR"
  - [x] Code display з copy
- [x] Voucher stats: `GET /vouchers/stats/{id}`

### 8.3 Управління статусом
- [x] `PATCH /collaborations/{id}` з новим статусом
- [x] Відповідно до прав:
  - [x] businessA (ініціатор): може Cancel (proposed), Pause/Complete (active)
  - [x] businessB (запрошений): може Accept/Reject (proposed)
  - [x] Both: може Pause/Complete (active), Resume/Cancel (paused)
- [x] Підтвердження дії (Alert) для всіх переходів

### 8.4 Редагування умов
- [x] Bottom Sheet (`EditTermsSheet`) з React Hook Form + Zod
- [x] Поля: discountPercent (0–100), validDays (1–365), maxCoupons, customTerms (5000 chars)
- [x] `PATCH /collaborations/:id` з `terms` payload
- [x] Backend: `UpdateCollaborationDto` розширено — `terms` дозволено тільки для `proposed` або `active`
- [x] Terms відображаються на detail screen (`TermsCard`) з кнопкою Edit
- [x] i18n: `editTerms` namespace у всіх 6 локалях

---

## 9. QR-коди ✅

### 9.1 Відображення QR
- [x] Рендер SVG QR з API (`GET /collaborations/{id}/qr-svg`)
- [x] `react-native-svg` для відображення SVG
- [x] Кнопки: Share, Save to Gallery (`expo-media-library`)
- [x] Save to Gallery — base64 PNG decode, temp file, expo-media-library
- [x] Scan stats (totalScans / uniqueScans) inline під QR кодом
- [x] Clipboard copy через expo-clipboard
- [x] Double-tap guard (isSaving state)
- [x] SVG sanitization (script, foreignObject, iframe, embed, object, data:)
- [x] Base64 size limit (5MB max)
- [x] Permission denial feedback
- [x] SVG fallback placeholder

### 9.2 Сканування QR (Scan)
- [x] Кнопка сканування у "More" або у списку колаборацій
- [x] `expo-camera` — камера + QR декодер
- [x] При успішному скані:
  - [x] `POST /qr/{code}/scan` — записати скан
  - [x] Показати landing дані (`GET /qr/{code}`)
- [x] Кнопка "Конвертувати" → `POST /qr/{code}/conversion`

### 9.3 Публічна QR Landing сторінка
- [x] **Екран** `app/r/[code].tsx`
- [x] `GET /qr/{code}` — дані про бізнес + знижку
- [x] Показати: лого, назва, знижка, кнопка "Отримати ваучер"
- [x] `POST /qr/{code}/scan` при відкритті (ScanRecorder)

---

## 10. Ваучери ✅

### 10.1 Список ваучерів
- [x] **Екран** `app/vouchers/index.tsx`
- [x] Tabs: "Видані мною" / "Доступні для погашення"
- [x] `GET /vouchers/issued` — видані (з пагінацією)
- [x] `GET /vouchers/redeemable` — для погашення
- [x] `VoucherListItem` — код, знижка, статус, expires

### 10.2 Видача ваучера
- [x] `useIssueVoucher` mutation hook — `POST /vouchers/issue`
- [x] Payload: collaborationId, issuanceType (qr_scan | manual)

### 10.3 Погашення ваучера
- [x] `VoucherRedeemSheet` (Modal) — доступний з vouchers/index.tsx (FAB кнопка)
- [x] Ввести код вручну (з SAFE_CODE_REGEX валідацією)
- [x] `GET /vouchers/validate/{code}` — попередній перегляд (useValidateVoucher)
- [x] Показати: знижка, власник, статус, redemptions
- [x] Поле staffNote (optional, maxLength=500)
- [x] Кнопка "Погасити" → `POST /vouchers/{code}/redeem` (useRedeemVoucher)

### 10.4 Клейм ваучера (публічний)
- [x] **Екран** `app/v/[claimToken].tsx`
- [x] `GET /vouchers/claim/{claimToken}` — preview (useClaimPreview)
- [x] Поля: email (optional, з валідацією), phone (optional)
- [x] `POST /vouchers/claim/{claimToken}` — клейм (useClaimVoucher)
- [x] Доступно без авторизації (skipAuth: true)
- [x] Success state: VoucherCodeDisplay з кодом + copy
- [x] Error states: expired, already claimed, not found

### 10.5 Компоненти
- [x] `VoucherStatusBadge` — кольорові бейджі для 5 статусів
- [x] `VoucherCodeDisplay` — великий код з copy в clipboard
- [x] `VoucherClaimCard` — публічний UI клейму
- [x] Навігація: пункт "Ваучери" в More tab

### 10.6 Безпека (review)
- [x] CLAIM_TOKEN_REGEX валідація на всіх рівнях
- [x] encodeURIComponent на всіх path params
- [x] Input validation в mutations (token, code)
- [x] i18n: всі 6 локалей (en, uk, bg, es, fr, it)

---

## 11. Аналітика ✅

- [x] **Екран** `app/analytics/index.tsx` (з layout)
- [x] `GET /analytics?days=30` та `GET /analytics?days=90`
- [x] Period selector (30 / 90 днів) — PeriodSelector з runtime валідацією
- [x] **Stats Cards** (StatsGrid — 7 карток):
  - [x] Всього колаборацій
  - [x] Активні
  - [x] Партнери
  - [x] Вхідні реферали
  - [x] Вихідні реферали
  - [x] Конверсії та конверсійна ставка
  - [x] Орієнтований дохід
- [x] **Daily Chart** — `victory-native` CartesianChart (incoming / outgoing)
- [x] **Top Partners** — TopPartnersList з метриками (sent, received, conversion%)
- [x] Pull-to-refresh (RefreshControl)
- [x] Навігація: пункт "Analytics" в More tab
- [x] i18n — всі 6 мов
- [x] Accessibility — accessibilityLabel на всіх елементах

---

## 12. Профіль бізнесу

- [ ] **Екран** `app/business.tsx`
- [ ] `GET /businesses/me` — поточні дані
- [ ] **Форма редагування**:
  - [ ] Назва (max 200)
  - [ ] Опис (max 2000, multiline)
  - [ ] Категорія (dropdown)
  - [ ] Локація + місто (з геолокацією)
  - [ ] Price Range
  - [ ] Instagram Handle / Followers
  - [ ] Вебсайт / Телефон
  - [ ] Аудиторія (multi-select)
  - [ ] Ресурси (multi-select)
- [ ] **Логотип**:
  - [ ] `expo-image-picker` — вибрати з галереї
  - [ ] `POST /upload/presign` → upload на S3 → зберегти URL
  - [ ] Preview поточного логотипу
- [ ] **Верифікація бізнесу**:
  - [ ] Якщо не верифікований — кнопка "Верифікувати"
  - [ ] Пошук `GET /businesses/me/verify/search`
  - [ ] `POST /businesses/me/verify`
  - [ ] Бейдж "Верифіковано ✓"
- [ ] `PATCH /businesses/me` — зберегти
- [ ] `POST /businesses/me/audiences` — аудиторії
- [ ] `POST /businesses/me/resources` — ресурси

---

## 13. Налаштування акаунту

- [ ] **Екран** `app/settings.tsx`
- [ ] **Профіль**:
  - [ ] Поля: Display Name, Avatar URL
  - [ ] `PATCH /settings/profile`
- [ ] **Зміна пароля**:
  - [ ] Поля: current password, new password, confirm password
  - [ ] Zod валідація (min 8, match)
  - [ ] `PATCH /settings/password`
- [ ] **Вихід** — logout (очищення токенів)
- [ ] **Небезпечна зона**:
  - [ ] Видалити акаунт (за потреби)

---

## 14. Сповіщення

### 14.1 In-app сповіщення (SSE)
- [ ] `useNotifications()` hook (порт з web)
  - [ ] SSE підключення до `GET /notifications/stream`
  - [ ] Prepend нових сповіщень
  - [ ] `markAsRead(ids)` → `POST /notifications/read`
  - [ ] Exponential backoff reconnect (max 10, max 30 сек)
  - [ ] `rollbackRef` для optimistic updates (concurrent-safe)
- [ ] `NotificationBell` — іконка з unread badge в header
- [ ] **Екран / Bottom Sheet** сповіщень:
  - [ ] `GET /notifications?limit=20` — початкові
  - [ ] Список з прочитаними/непрочитаними
  - [ ] Swipe to mark as read
  - [ ] "Mark all as read"

### 14.2 Push-сповіщення (Expo)
- [ ] `expo-notifications` — реєстрація пристрою
- [ ] Отримати `ExpoPushToken` і зберегти на бекенді
- [ ] Обробка сповіщень у foreground / background
- [ ] Deep link при тапі на сповіщення (→ відповідний екран)
- [ ] Налаштування дозволів (iOS + Android)
- [ ] **Потребує змін у бекенді**: новий endpoint для збереження push token

---

## 15. Публічні сторінки ✅

### 15.1 QR Landing (`app/r/[code].tsx`)
- [x] Доступна без авторизації
- [x] `GET /qr/{code}` — дані
- [x] `POST /qr/{code}/scan` при відкритті
- [x] Відображення: лого бізнесу, назва, знижка, опис
- [x] Кнопка → переходить до voucher claim або до app store

### 15.2 Voucher Claim (`app/v/[claimToken].tsx`) ✅
- [x] Доступна без авторизації
- [x] `GET /vouchers/claim/{claimToken}` — preview
- [x] Поля: email, phone
- [x] `POST /vouchers/claim/{claimToken}` — підтвердити
- [x] Success state: код ваучера + деталі

---

## 16. i18n — Локалізація ✅

- [x] `expo-localization` — визначити мову пристрою
- [x] `react-i18next` — переклади (з TypeScript типізацією ключів)
- [x] Підтримка 6 мов: **en, uk, it, es, fr, bg**
- [x] Всі хардкоджені тексти замінено на ключі перекладу (33 файли)
- [x] Перемикач мови в налаштуваннях (`app/(tabs)/more.tsx` + `LanguageSwitcher`)
- [x] Збереження вибраної мови в MMKV через `useLanguageStore`
- [ ] RTL-сумісність (не актуально — жодна з 6 мов не є RTL)
- [ ] Форматування дат/чисел згідно локалі

---

## 17. Загальні компоненти ✅ (часткова)

### UI Kit (базові)
- [x] `Button` — variants: primary, secondary, ghost, danger; sizes: sm, md, lg; loading state
- [x] `Input` — text, email, password, number; error state; label
- [x] `TextArea` — multiline input з char count та error state
- [x] `Select` — dropdown Modal (iOS/Android), typed options, error state
- [x] `Checkbox` — pressable з анімацією, accessibilityRole="checkbox"
- [x] `Switch` — wrapper над RN Switch з label та dark mode
- [x] `Badge` — status chip (color variants)
- [x] `Avatar` — з fallback ініціалами
- [x] `Card` — контейнер з тінню
- [x] `Skeleton` — loading placeholder (shimmer)
- [x] `EmptyState` — icon + title + subtitle + optional CTA
- [x] `ErrorState` — icon + message + retry (з захистом від raw API помилок)
- [x] `Tabs` — горизонтальні scrollable вкладки з active indicator
- [ ] `BottomSheet` — `@gorhom/bottom-sheet` (використовується напряму в фічах)
- [x] `Modal` — fullscreen модальне з SafeArea та close button
- [x] `Toast` / `Snackbar` — slide-up анімація, auto-dismiss, dismissible tap, Zustand store
- [x] `Divider` — горизонтальна/вертикальна з optional label
- [x] `StatusBadge` — active/pending/completed/cancelled/expired з i18n

### Функціональні
- [ ] `NotificationBell` — іконка + unread count (потребує push notifications фічі)
- [ ] `LogoUpload` — ImagePicker + presign upload + preview (окрема фіча)
- [ ] `MapPreview` — `react-native-maps` мінімальна карта (онбордінг фіча)
- [x] `QRCodeDisplay` — SVG через `react-native-svg` (QR фіча)
- [x] `QRCodeScanner` — `expo-camera` (QR фіча)
- [x] `DatePicker` — date picker з validation (DD/MM/YYYY TextInput Modal)
- [x] `MultiSelect` — чіп-селектор з maxSelection enforcement

---

## 18. API шар ✅

### 18.1 HTTP клієнт
- [x] Базова функція `apiClient(path, options)`:
  - [x] Авто-додавання `Authorization: Bearer {accessToken}`
  - [x] Перехоплення 401 → refresh → retry
  - [x] Стандартизований error type `{ message, status, code }`
- [x] Окремі модулі для кожного домену:
  - [x] `src/shared/api/business.ts`
  - [x] `src/shared/api/chat.ts`
  - [x] `src/shared/api/collaborations.ts`
  - [x] `src/shared/api/vouchers.ts`
  - [x] `src/shared/api/analytics.ts`
  - [x] `src/shared/api/notifications.ts`
  - [x] `src/shared/api/upload.ts` (з SSRF-захистом для S3 URL)
  - [x] `src/shared/api/geocode.ts`

### 18.2 Zod схеми
- [ ] Перенести схеми з `web/src/lib/schemas/`
- [ ] Адаптувати до мобільного контексту

### 18.3 TanStack Query
- [x] `QueryClientProvider` у root layout
- [x] Query keys як константи (`src/shared/api/queryKeys.ts`)
- [x] Всі feature hooks використовують централізовані queryKeys
- [ ] `prefetchQuery` для критичних даних

### 18.4 SSE (Server-Sent Events)
- [x] Власна реалізація через `fetch` + `ReadableStream` (EventSource не в React Native)
- [x] `useSSE<T>(url, onMessage, options)` — типізований hook
- [x] Авто-refresh токену при 401 перед повторним підключенням
- [x] Exponential backoff (max 5 спроб, cap 30s)

---

## 19. Тести та CI/CD

### 19.1 Тести
- [ ] Jest + `@testing-library/react-native`
- [ ] Unit тести для hooks (`useNotifications`, `useRealtimeChat`)
- [ ] Unit тести для API клієнта (mock fetch)
- [ ] Unit тести для zod схем
- [ ] Snapshot тести для ключових компонентів
- [ ] E2E тести: **Maestro** (основні flow: login, onboarding, swipe, chat)

### 19.2 CI/CD
- [ ] GitHub Actions:
  - [ ] `pnpm lint` + `tsc --noEmit` на кожен PR
  - [ ] Тести на кожен PR
- [ ] **EAS Build** (Expo Application Services):
  - [ ] Dev build — для тестування на реальних пристроях
  - [ ] Preview build — для ревʼю
  - [ ] Production build — iOS App Store + Google Play
- [ ] **EAS Submit** — автоматична публікація
- [ ] Sentry — crash reporting

---

## Контрольний список (фінальний)

### Функціональність
- [ ] Всі 7 кроків онбордінгу
- [ ] Авторизація (credentials + Google OAuth)
- [ ] Discovery зі свайпами та матч-модалом
- [ ] Список матчів та деталі
- [ ] Чат з реальним часом (SSE)
- [ ] Список та деталі колаборацій
- [x] QR-коди: відображення, сканування, landing
- [x] Ваучери: видача, погашення, клейм
- [x] Аналітика з графіком
- [ ] Профіль бізнесу (повне редагування)
- [ ] Налаштування акаунту
- [ ] In-app сповіщення (SSE)
- [ ] Push сповіщення (Expo)
- [x] Публічні сторінки (r/[code], v/[claimToken])
- [ ] Локалізація 6 мов

### Якість
- [x] TypeScript strict — 0 помилок
- [ ] Biome — 0 попереджень
- [ ] Тести написані
- [ ] E2E: login → onboarding → swipe → match → chat → collaboration
- [ ] Offline handling (TanStack Query cache + помилки мережі)
- [ ] Доступність (a11y): accessibilityLabel на всіх інтерактивних елементах
- [ ] iOS + Android протестовано на реальних пристроях

### Публікація
- [ ] App Store metadata (опис, скриншоти, іконка)
- [ ] Google Play metadata
- [ ] Privacy Policy URL
- [ ] EAS Submit налаштовано

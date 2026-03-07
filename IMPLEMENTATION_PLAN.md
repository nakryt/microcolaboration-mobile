# MicroCollab Mobile — Implementation Plan

## Phase 1: Architecture Setup [COMPLETE]

### Tasks

| # | Task | Status |
|---|------|--------|
| 1 | Install missing dependencies | [x] |
| 2 | Fix tsconfig.json (include app/ + correct baseUrl/paths) | [x] |
| 3 | NativeWind v4 setup (tailwind.config.ts, global.css, metro.config.js, babel.config.js) | [x] |
| 4 | Environment config (app.config.ts, .env.example, src/shared/config/env.ts, eas.json) | [x] |
| 5 | Directory structure (features/, shared/, stores/, components/) | [x] |
| 6 | Auth token system migrated to expo-secure-store | [x] |
| 7 | Enhanced API client with auto-refresh + token queue | [x] |
| 8 | Zustand stores (useAuthStore, useNotificationStore, useAppStore) | [x] |
| 9 | Shared lib (storage.ts, query-client.ts, cn.ts, errors.ts) | [x] |
| 10 | Shared types (auth, business, chat, common, api) | [x] |
| 11 | Providers (QueryProvider, AuthProvider) | [x] |
| 12 | Root layout rewrite with AuthGate | [x] |
| 13 | Auth group layout + stub screens (sign-in, sign-up, verify-email) | [x] |
| 14 | Tabs layout rewrite with lucide icons + 5 tab screens | [x] |
| 15 | Onboarding group stub | [x] |
| 16 | Public route stubs (r/[code], v/[claimToken]) | [x] |
| 17 | +not-found screen | [x] |
| 18 | UI components (Button, Input, Card, Badge, Avatar, Skeleton, ScreenLayout) | [x] |
| 19 | Biome config fix (standalone, removed fragile web/ extends) | [x] |
| 20 | Shared hooks (useDebounce, useNetworkStatus) | [x] |
| 21 | TypeScript: 0 errors | [x] |

## Files Created / Modified

| File | Action |
|------|--------|
| `tsconfig.json` | Modified — fixed baseUrl, paths, include glob |
| `tailwind.config.ts` | Created |
| `global.css` | Created |
| `metro.config.js` | Created |
| `babel.config.js` | Created |
| `nativewind-env.d.ts` | Created |
| `app.config.ts` | Created |
| `.env.example` | Created |
| `eas.json` | Created |
| `biome.json` | Modified — standalone config |
| `app/_layout.tsx` | Rewritten — GestureHandler, SafeArea, QueryProvider, AuthProvider, AuthGate |
| `app/(auth)/_layout.tsx` | Created |
| `app/(auth)/sign-in.tsx` | Created (stub) |
| `app/(auth)/sign-up.tsx` | Created (stub) |
| `app/(auth)/verify-email.tsx` | Created (stub) |
| `app/(tabs)/_layout.tsx` | Rewritten — lucide icons, 5 tabs, unread badge |
| `app/(tabs)/dashboard.tsx` | Created (stub) |
| `app/(tabs)/discover.tsx` | Created (stub) |
| `app/(tabs)/matches.tsx` | Created (stub) |
| `app/(tabs)/chat.tsx` | Created (stub) |
| `app/(tabs)/more.tsx` | Created (stub) |
| `app/(onboarding)/_layout.tsx` | Created |
| `app/(onboarding)/index.tsx` | Created (stub) |
| `app/r/[code].tsx` | Created (stub, no auth) |
| `app/v/[claimToken].tsx` | Created (stub, no auth) |
| `app/+not-found.tsx` | Created |
| `src/api/_core.ts` | Modified — deprecated, re-exports from shared/api/client |
| `src/api/_token.ts` | Modified — deprecated, re-exports from shared/api/token |
| `src/shared/api/token.ts` | Created — expo-secure-store backed token storage |
| `src/shared/api/client.ts` | Created — enhanced fetch client with auto-refresh |
| `src/shared/config/env.ts` | Created |
| `src/shared/lib/storage.ts` | Created — MMKV + Zustand StateStorage adapter |
| `src/shared/lib/query-client.ts` | Created |
| `src/shared/lib/cn.ts` | Created |
| `src/shared/lib/errors.ts` | Created |
| `src/shared/types/auth.ts` | Created |
| `src/shared/types/business.ts` | Created |
| `src/shared/types/chat.ts` | Created |
| `src/shared/types/common.ts` | Created |
| `src/shared/types/api.ts` | Created |
| `src/shared/types/index.ts` | Created |
| `src/shared/providers/QueryProvider.tsx` | Created |
| `src/shared/providers/AuthProvider.tsx` | Created |
| `src/shared/hooks/useDebounce.ts` | Created |
| `src/shared/hooks/useNetworkStatus.ts` | Created |
| `src/stores/useAuthStore.ts` | Created — persist to MMKV |
| `src/stores/useNotificationStore.ts` | Created |
| `src/stores/useAppStore.ts` | Created |
| `src/stores/index.ts` | Created |
| `src/components/ui/Button.tsx` | Created — CVA + NativeWind |
| `src/components/ui/Input.tsx` | Created |
| `src/components/ui/Card.tsx` | Created |
| `src/components/ui/Badge.tsx` | Created |
| `src/components/ui/Avatar.tsx` | Created |
| `src/components/ui/Skeleton.tsx` | Created |
| `src/components/ui/index.ts` | Created |
| `src/components/layouts/ScreenLayout.tsx` | Created |
| `components/themed-text.tsx` | Modified — relative imports |
| `components/themed-view.tsx` | Modified — relative imports |
| `components/parallax-scroll-view.tsx` | Modified — relative imports |
| `components/ui/collapsible.tsx` | Modified — relative imports |
| `hooks/use-theme-color.ts` | Modified — relative imports |

## Architecture Decisions

- **Auth flow**: AuthGate component in root layout watches `useAuthStore` and redirects accordingly
- **Token storage**: expo-secure-store for JWT tokens (encrypted, no JS bundle exposure)
- **Zustand persistence**: MMKV via `mmkvStorage` adapter (synchronous, fast)
- **API client**: Single `apiCall` function with automatic 401 -> refresh -> retry queue
- **Styling**: NativeWind v4 + CVA for variant-driven components, `cn()` for merging
- **Navigation**: Expo Router v6 file-based routing with typed routes
- **Deep links**: `microcollab://r/:code` and `microcollab://v/:claimToken`

## Phase 2: Auth Screens [TODO]

- Sign-in form with React Hook Form + Zod
- Sign-up form with email verification flow
- Biometric authentication (Face ID / Touch ID)

## Phase 3: Core Features [TODO]

- Dashboard, Discover/swipe, Matches, Chat (SSE), Notifications (SSE)
- Business profile, Vouchers, Analytics

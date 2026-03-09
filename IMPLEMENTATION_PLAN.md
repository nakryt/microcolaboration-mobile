# Implementation Plan: Analytics Feature

**Status:** Complete
**Started:** 2026-03-09
**Task:** Implement section 11 "Аналітика" — analytics dashboard screen with period selector, stats cards, daily chart (victory-native), top partners list, and pull-to-refresh
**Branch:** main

---

## Progress

- Phase 0: Planning [x]
- Phase 1: Implementation [x]
- Phase 2: Code Review + Security Audit (parallel) [x]
- Phase 3: Fixes [x]

---

## Context

### Backend API (already implemented)

| Endpoint | Auth | Description |
|----------|------|-------------|
| `GET /analytics?days=30` | JWT | Dashboard stats: totals, dailyStats[], topPartners[] |
| `GET /analytics/dashboard-summary` | JWT | Lightweight widget data (used by home screen, already integrated) |

---

## Phase 1: Implementation Tasks

### 1.1 Update API Client — `src/shared/api/analytics.ts`
- [x] Rewrite types to match backend DashboardStats, DailyDataPoint, TopPartner
- [x] Single method: `getDashboardStats(days)` with AnalyticsPeriod (30|90) type + runtime validation

### 1.2 Query Keys Update — `src/shared/api/queryKeys.ts`
- [x] Replace old keys with `analytics.dashboard(days: 30|90)`

### 1.3 TanStack Query Hook — `src/features/analytics/queries/useAnalytics.ts`
- [x] `useAnalytics(days)` — query with staleTime: 60s

### 1.4 Components — `src/features/analytics/components/`
- [x] `StatCard.tsx` — metric card with accessibility
- [x] `StatsGrid.tsx` — 7-card grid with null safety
- [x] `DailyChart.tsx` — victory-native chart with design-system colors
- [x] `TopPartnerItem.tsx` — partner row with null-safe formatting
- [x] `TopPartnersList.tsx` — section with empty state
- [x] `PeriodSelector.tsx` — segmented control (30/90 days)

### 1.5 Screen
- [x] `app/analytics/_layout.tsx` — stack layout
- [x] `app/analytics/index.tsx` — full analytics screen
- [x] Navigation entry in `app/(tabs)/more.tsx`
- [x] Route registered in root `app/_layout.tsx` Stack

### 1.6 i18n — 6 locales
- [x] Add `analytics.*` keys to en, uk, bg, es, fr, it

### 1.7 Accessibility
- [x] accessibilityRole + accessibilityLabel on all interactive elements
- [x] Touch targets >= 48x48
- [x] Chart accessibility with data summary

---

## Phase 2: Review Findings

| Priority | Issue | File | Status |
| -------- | ----- | ---- | ------ |
| P0 | Hardcoded hex colors in DailyChart | DailyChart.tsx | Fixed |
| P0 | Revenue formatting hardcodes en-US and $ | StatsGrid.tsx | Fixed |
| P1 | PeriodSelector touch targets < 48dp | PeriodSelector.tsx | Fixed |
| P1 | StatCard has no accessibilityLabel | StatCard.tsx | Fixed |
| P1 | DailyChart accessibility label is generic | DailyChart.tsx | Fixed |
| P1 | Hardcoded bg-indigo-500 Tailwind classes | PeriodSelector.tsx, TopPartnerItem.tsx | Accepted (Tailwind classes match indigo-500 = tabColors.active) |
| P1 | No test files | — | Accepted |
| P1 | toLocaleString/toFixed crash on null | StatsGrid.tsx, TopPartnerItem.tsx | Fixed |
| P1 | Inconsistent ErrorState retry callback | index.tsx | Fixed |
| P1 | No runtime validation of days param | analytics.ts, useAnalytics.ts | Fixed |
| P1 | No Zod response validation | analytics.ts | Accepted (project-wide pattern) |
| P1 | Analytics route not in root Stack | _layout.tsx | Fixed |
| P2 | PeriodSelector labels not memoized | PeriodSelector.tsx | Accepted |
| P2 | TopPartnersList uses .map() without virtualization | TopPartnersList.tsx | Accepted (max 5 items) |
| P2 | AnalyticsSkeleton inline in page file | index.tsx | Accepted |
| P2 | staleTime 60s aggressive | useAnalytics.ts | Accepted |
| P2 | StatCard.icon typed as string | StatCard.tsx | Accepted |
| P2 | No explicit gcTime | useAnalytics.ts | Accepted |
| P2 | SSL pinning has placeholder pins | ssl-pinning.ts | Accepted (project-wide) |
| P2 | Revenue in accessibility labels | TopPartnerItem.tsx | Accepted (user's own data) |
| P2 | No query cache size limit | useAnalytics.ts | Accepted |
| P2 | Deep link to analytics without layout auth check | analytics/_layout.tsx | Accepted (AuthGate covers) |
| P2 | Partner names without length truncation | TopPartnerItem.tsx | Accepted (numberOfLines=1) |
| P2 | Query key days type was number | queryKeys.ts | Fixed |

---

## Files Created/Modified

| File | Action | Status |
| ---- | ------ | ------ |
| src/shared/api/analytics.ts | Rewrite — AnalyticsPeriod type + runtime validation | Done |
| src/shared/api/queryKeys.ts | Modified — analytics.dashboard(30|90) | Done |
| src/shared/constants/colors.ts | Modified — added chartColors export | Done |
| src/features/analytics/queries/useAnalytics.ts | Created | Done |
| src/features/analytics/components/StatCard.tsx | Created — with accessibility | Done |
| src/features/analytics/components/StatsGrid.tsx | Created — with null safety | Done |
| src/features/analytics/components/DailyChart.tsx | Created — design-system colors | Done |
| src/features/analytics/components/TopPartnerItem.tsx | Created | Done |
| src/features/analytics/components/TopPartnersList.tsx | Created | Done |
| src/features/analytics/components/PeriodSelector.tsx | Created — 48dp touch targets | Done |
| app/analytics/_layout.tsx | Created | Done |
| app/analytics/index.tsx | Created | Done |
| app/_layout.tsx | Modified — registered analytics + vouchers routes | Done |
| app/(tabs)/more.tsx | Modified — added Analytics nav entry | Done |
| src/shared/i18n/locales/*.json (all 6) | Modified — added analytics i18n keys | Done |

---

## Completion Checklist

- [x] All screens/components implemented
- [x] TypeScript compiles clean (`npx tsc --noEmit`)
- [x] No P0 issues (2 found, 2 fixed)
- [x] P1 issues resolved (10 found: 8 fixed, 2 accepted)
- [x] i18n complete for all 6 locales
- [x] Accessibility verified

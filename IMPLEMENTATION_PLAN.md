# Implementation Plan: Analytics Feature

**Status:** In Progress
**Started:** 2026-03-09
**Task:** Implement section 11 "Аналітика" — analytics dashboard screen with period selector, stats cards, daily chart (victory-native), top partners list, and pull-to-refresh
**Branch:** main

---

## Progress

- Phase 0: Planning [x]
- Phase 1: Implementation [ ]
- Phase 2: Code Review + Security Audit (parallel) [ ]
- Phase 3: Fixes [ ]

---

## Context

### Backend API (already implemented)

| Endpoint | Auth | Description |
|----------|------|-------------|
| `GET /analytics?days=30` | JWT | Dashboard stats: totals, dailyStats[], topPartners[] |
| `GET /analytics/dashboard-summary` | JWT | Lightweight widget data (used by home screen, already integrated) |

### Response shape (`GET /analytics?days=N`)

```typescript
interface DashboardStats {
  totalCollaborations: number;
  activeCollaborations: number;
  totalPartners: number;
  incomingReferrals: number;
  outgoingReferrals: number;
  conversions: number;
  conversionRate: number;       // percentage, e.g. 12.5
  estimatedRevenue: number;     // float, e.g. 1234.56
  dailyStats: DailyDataPoint[]; // array of { date, incoming, outgoing, conversions, revenue }
  topPartners: TopPartner[];    // array of { businessId, businessName, sentToYou, youSent, conversionRate }
}
```

### Existing Code

- `src/shared/api/analytics.ts` — outdated types (BusinessStats, ReferralStats), wrong endpoints
- `src/shared/api/queryKeys.ts` — analytics keys exist but need updating for `days` param
- `src/features/analytics/` — empty directory
- `victory-native` v41 + `react-native-svg` v15 — already installed
- No analytics screen in `app/` yet
- No analytics nav entry in `more.tsx`

---

## Phase 1: Implementation Tasks

### 1.1 Update API Client — `src/shared/api/analytics.ts`
- [ ] Rewrite types to match backend DashboardStats, DailyDataPoint, TopPartner
- [ ] Single method: `getDashboardStats(days?: number)` → `GET /analytics?days=N`

### 1.2 Query Keys Update — `src/shared/api/queryKeys.ts`
- [ ] Replace `analytics.business(period)` / `analytics.referrals()` with `analytics.dashboard(days)`

### 1.3 TanStack Query Hook — `src/features/analytics/queries/useAnalytics.ts`
- [ ] `useAnalytics(days)` — query with staleTime: 60s, enabled when days is valid

### 1.4 Components — `src/features/analytics/components/`
- [ ] `StatCard.tsx` — single metric card (icon emoji, label, value, optional suffix like "%")
- [ ] `StatsGrid.tsx` — grid layout of 7 StatCards (totalCollabs, active, partners, in/out referrals, conversions+rate, revenue)
- [ ] `DailyChart.tsx` — victory-native CartesianChart with two lines (incoming, outgoing) + optional conversions
- [ ] `TopPartnerItem.tsx` — row: partner name, sentToYou, youSent, conversionRate%
- [ ] `TopPartnersList.tsx` — section header + list of TopPartnerItem
- [ ] `PeriodSelector.tsx` — segmented control (30 / 90 days)

### 1.5 Screen
- [ ] `app/analytics/_layout.tsx` — stack layout
- [ ] `app/analytics/index.tsx` — full analytics screen with:
  - PeriodSelector at top
  - StatsGrid
  - DailyChart
  - TopPartnersList
  - Pull-to-refresh (RefreshControl)
  - Loading skeleton, error state, empty state
- [ ] Navigation entry in `app/(tabs)/more.tsx` — "Analytics" link before "Vouchers"

### 1.6 i18n — 6 locales
- [ ] Add `analytics.*` keys to en, uk, bg, es, fr, it

### 1.7 Accessibility
- [ ] accessibilityRole + accessibilityLabel on all interactive elements
- [ ] Touch targets >= 48x48
- [ ] Chart accessibility (accessibilityLabel with summary data)

---

## Phase 2: Review Findings

| Priority | Issue | File | Status |
| -------- | ----- | ---- | ------ |
| —        | —     | —    | —      |

---

## Files Created/Modified

| File | Action | Status |
| ---- | ------ | ------ |
| src/shared/api/analytics.ts | Rewrite — updated types & API method | Pending |
| src/shared/api/queryKeys.ts | Modified — update analytics keys | Pending |
| src/features/analytics/queries/useAnalytics.ts | Created | Pending |
| src/features/analytics/components/StatCard.tsx | Created | Pending |
| src/features/analytics/components/StatsGrid.tsx | Created | Pending |
| src/features/analytics/components/DailyChart.tsx | Created | Pending |
| src/features/analytics/components/TopPartnerItem.tsx | Created | Pending |
| src/features/analytics/components/TopPartnersList.tsx | Created | Pending |
| src/features/analytics/components/PeriodSelector.tsx | Created | Pending |
| app/analytics/_layout.tsx | Created | Pending |
| app/analytics/index.tsx | Created | Pending |
| app/(tabs)/more.tsx | Modified — added Analytics nav entry | Pending |
| src/shared/i18n/locales/*.json (all 6) | Modified — added analytics i18n keys | Pending |

---

## Completion Checklist

- [ ] All screens/components implemented
- [ ] TypeScript compiles clean (`npx tsc --noEmit`)
- [ ] No P0 issues
- [ ] P1 issues resolved or accepted by user
- [ ] i18n complete for all 6 locales
- [ ] Accessibility verified

# Implementation Plan: Network Tier Features for Mobile

**Status:** In Progress
**Started:** 2026-03-28
**Task:** Перенести функціонал web-застосунку для бізнесу з підпискою network на мобільний (React Native / Expo)
**Branch:** main

---

## Scope: What Web Has That Mobile Needs

The web app gates these features behind the `network` plan via `PlanGate`:

1. **Subscription types alignment** — Mobile is missing `'network'` tier entirely (has `free|pro|business` instead of `free|business|network`)
2. **Network Analytics** — Overview stats (collaborations, vouchers, revenue, ROI), by-branch table, by-member table, export
3. **Team Management** — View/invite/remove organization members, role management (owner/admin/member)
4. **White-Label Branding** — Logo upload, custom colors, subdomain, toggle badges
5. **API & Integrations** — API keys CRUD, webhooks CRUD
6. **Audit Log** — Organization activity log with table view
7. **PlanGate equivalent** — Mobile needs a gating component that shows UpgradeModal for network-only screens

---

## Progress

- Phase 0: Planning [x]
- Phase 1: Implementation [ ]
- Phase 2: Code Review + Security Audit (parallel) [ ]
- Phase 3: Fixes [ ]

---

## Phase 1: Implementation Tasks

### 1.1 Foundation — Fix Subscription Types
- [ ] Update `src/api/subscriptions/types.ts` — add `'network'` to `PlanTier`
- [ ] Update `src/api/subscriptions/index.ts` — add `'network'` to Zod schema
- [ ] Create `src/types/subscription.ts` — port `PLAN_LIMITS`, `PLAN_PRICES` from web
- [ ] Update `UpgradeModal` to support network tier messaging

### 1.2 Shared: PlanGate Hook & Component
- [ ] Create `src/shared/hooks/usePlanGate.ts` — hook that checks current plan vs required plan, returns `{ hasAccess, showUpgrade, dismiss }`
- [ ] Create `src/components/shared/PlanGateScreen.tsx` — full-screen wrapper that shows UpgradeModal when plan is insufficient

### 1.3 API Clients (new domain modules)
- [ ] Create `src/api/organizations/index.ts` + `types.ts` — listOrganizations, getOrganization, inviteMember, removeMember
- [ ] Create `src/api/branding/index.ts` + `types.ts` — getBranding, updateBranding
- [ ] Create `src/api/integrations/index.ts` + `types.ts` — listApiKeys, createApiKey, revokeApiKey, listWebhooks, createWebhook, deleteWebhook
- [ ] Create `src/api/audit/index.ts` + `types.ts` — getAuditLog
- [ ] Extend `src/api/analytics/index.ts` — add `getNetworkAnalytics(orgId)`

### 1.4 Feature: Network Analytics Screen
- [ ] Create `app/settings/network-analytics.tsx` — screen route
- [ ] Create `src/features/network/components/NetworkAnalyticsScreen.tsx` — overview cards, ROI card, by-branch FlashList, by-member FlashList
- [ ] Create `src/features/network/queries/useNetworkAnalytics.ts` — TanStack Query hook
- [ ] Create `src/features/network/components/ExportButton.tsx` — export functionality

### 1.5 Feature: Team Management Screen
- [ ] Create `app/settings/team.tsx` — screen route
- [ ] Create `src/features/network/components/TeamScreen.tsx` — member list, invite form, role badges
- [ ] Create `src/features/network/queries/useOrganization.ts` — TanStack Query hooks for org data
- [ ] Create `src/features/network/components/InviteMemberSheet.tsx` — bottom sheet for inviting members

### 1.6 Feature: White-Label Branding Screen
- [ ] Create `app/settings/branding.tsx` — screen route
- [ ] Create `src/features/network/components/BrandingScreen.tsx` — logo upload, color pickers, toggles
- [ ] Create `src/features/network/queries/useBranding.ts` — TanStack Query hooks

### 1.7 Feature: API & Integrations Screen
- [ ] Create `app/settings/api.tsx` — screen route
- [ ] Create `src/features/network/components/ApiKeysScreen.tsx` — keys list, create/revoke
- [ ] Create `src/features/network/components/WebhooksList.tsx` — webhooks list, create/delete
- [ ] Create `src/features/network/queries/useIntegrations.ts` — TanStack Query hooks

### 1.8 Feature: Audit Log Screen
- [ ] Create `app/settings/audit-log.tsx` — screen route
- [ ] Create `src/features/network/components/AuditLogScreen.tsx` — log entries FlashList
- [ ] Create `src/features/network/queries/useAuditLog.ts` — TanStack Query hook

### 1.9 Navigation: Add Network Screens to More Tab
- [ ] Update `app/(tabs)/more.tsx` — add menu rows for: Team, Branding, API, Audit Log, Network Analytics (conditionally visible for network tier)
- [ ] Add network badge/section header for network-only items

### 1.10 i18n
- [ ] Add translation keys for all network screens in all 6 locale files (en, uk, it, es, fr, bg)

### Styling & Theme
- [ ] NativeWind classes (dark/light mode) for all new screens
- [ ] Consistent with existing app design patterns (rounded-xl cards, purple accent)
- [ ] Safe area handling via SettingsLayout

### Accessibility
- [ ] accessibilityRole and accessibilityLabel on all interactive elements
- [ ] Touch targets minimum 48x48
- [ ] Screen reader support for data tables (FlashList items)

### Testing
- [ ] Component tests for PlanGateScreen
- [ ] Hook tests for usePlanGate, useNetworkAnalytics, useOrganization
- [ ] Edge cases: no org, failed API calls, empty states

---

## Phase 2: Review Findings

| Priority | Issue | File:Line | Status |
| -------- | ----- | --------- | ------ |
| —        | —     | —         | —      |

---

## Files Created/Modified

| File | Action | Status |
| ---- | ------ | ------ |
| —    | —      | —      |

---

## Completion Checklist

- [ ] All screens/components implemented
- [ ] TypeScript compiles clean (`npx tsc --noEmit`)
- [ ] No P0 issues
- [ ] P1 issues resolved or accepted by user
- [ ] Tests written and passing
- [ ] Accessibility verified

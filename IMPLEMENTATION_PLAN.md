# Implementation Plan: Network Tier Features for Mobile

**Status:** Complete
**Started:** 2026-03-28
**Task:** Перенести функціонал web-застосунку для бізнесу з підпискою network на мобільний (React Native / Expo)
**Branch:** feat/network-tier-mobile

---

## Progress

- Phase 0: Planning [x]
- Phase 1: Implementation [x]
- Phase 2: Code Review + Security Audit (parallel) [x]
- Phase 3: Fixes [x]

---

## Phase 2: Review Findings

| Priority | Issue | File | Status |
|----------|-------|------|--------|
| P0 | CR-NT01: Missing estimatedItemSize on FlashList | Multiple | Fixed — replaced static FlashLists with ScrollView |
| P0 | CR-NT02/SSRF-01: Webhook URL not validated | ApiIntegrationsScreen | Fixed — HTTPS-only + private IP blocking |
| P0 | CR-NT03: Hardcoded English strings | NetworkAnalyticsScreen | Fixed — replaced with t() calls |
| P0 | CR-NT04: DashboardStats typed as unknown | analytics/index.ts | Fixed — proper interfaces |
| P0 | CR-NT25: Blob cast for FormData | BrandingScreen | Fixed — RN {uri,name,type} format |
| P0 | CR-NT26: Manual Content-Type strips boundary | BrandingScreen | Fixed — removed header |
| P0 | KEY-EXPOSE-01: API key displayed indefinitely | ApiIntegrationsScreen | Fixed — 30s auto-dismiss + copy button |
| P1 | CR-NT05: businessId as orgId | useNetworkAnalytics, useAuditLog | Fixed — new useOrgId() helper |
| P1 | CR-NT06: FlashList as ScrollView | NetworkAnalytics, ApiIntegrations | Fixed — replaced with ScrollView |
| P1 | CR-NT07: Missing testIDs | All network components | Fixed — added testID props |
| P1 | CR-NT08: Unused orgId prop | TeamScreen | Fixed — removed |
| P1 | CR-NT10: Missing upload loading state | BrandingScreen | Fixed — loading + invalidation |
| P1 | CR-NT11: Wrong validation errors | BrandingScreen | Fixed — proper error messages |
| P1 | CR-NT12: PlanGate flash | usePlanGate | Fixed — isLoaded check |
| P1 | CR-NT14: No pagination in audit log | AuditLogScreen, useAuditLog | Fixed — infinite scroll |
| P1 | CR-NT27: Empty orgId in removeMember | TeamScreen | Fixed — guard check |
| P1 | CR-NT28: Text onPress retry | 3 screens | Fixed — accessible Pressable |
| P1 | INPUT-01: No key name validation | ApiIntegrationsScreen | Fixed — maxLength + regex |
| P1 | WEBHOOK-02: Events not validated | ApiIntegrationsScreen | Fixed — filter against WEBHOOK_EVENTS |
| P1 | AUDIT-RENDER-01: Raw action text | AuditLogScreen | Fixed — AUDIT_ACTION_LABELS map |
| P1 | SUBDOMAIN-01: Regex allows bad hyphens | BrandingScreen | Fixed — RFC 1123 regex |

---

## Files Created/Modified

| File | Action |
|------|--------|
| `src/api/subscriptions/types.ts` | Modified — PlanTier: free/business/network |
| `src/api/subscriptions/index.ts` | Modified — Zod schema updated |
| `src/types/subscription.ts` | Created — PLAN_LIMITS, PLAN_PRICES |
| `src/shared/hooks/usePlanGate.ts` | Created — plan gating hook |
| `src/components/shared/PlanGateScreen.tsx` | Created — screen wrapper |
| `src/api/organizations/index.ts` + `types.ts` | Created — org CRUD |
| `src/api/branding/index.ts` + `types.ts` | Created — branding API |
| `src/api/integrations/index.ts` + `types.ts` | Created — API keys + webhooks |
| `src/api/audit/index.ts` + `types.ts` | Created — audit log API |
| `src/api/analytics/index.ts` | Modified — network analytics + typed interfaces |
| `src/features/network/components/NetworkAnalyticsScreen.tsx` | Created |
| `src/features/network/components/ExportButton.tsx` | Created |
| `src/features/network/components/TeamScreen.tsx` | Created |
| `src/features/network/components/InviteMemberSheet.tsx` | Created |
| `src/features/network/components/BrandingScreen.tsx` | Created |
| `src/features/network/components/ApiIntegrationsScreen.tsx` | Created |
| `src/features/network/components/AuditLogScreen.tsx` | Created |
| `src/features/network/queries/useNetworkAnalytics.ts` | Created |
| `src/features/network/queries/useOrganization.ts` | Created |
| `src/features/network/queries/useBranding.ts` | Created |
| `src/features/network/queries/useIntegrations.ts` | Created |
| `src/features/network/queries/useAuditLog.ts` | Created |
| `src/features/network/queries/useOrgId.ts` | Created |
| `app/settings/network-analytics.tsx` | Created |
| `app/settings/team.tsx` | Created |
| `app/settings/branding.tsx` | Created |
| `app/settings/api.tsx` | Created |
| `app/settings/audit-log.tsx` | Created |
| `app/(tabs)/more.tsx` | Modified — network section |
| `src/shared/i18n/locales/*.json` (6 files) | Modified — network namespace |
| `src/stores/__tests__/useSubscriptionStore.test.tsx` | Modified — pro→business |

---

## Completion Checklist

- [x] All screens/components implemented
- [x] TypeScript compiles clean (no new errors in network files)
- [x] No P0 issues
- [x] P1 issues resolved
- [ ] Tests written and passing (P2 — no unit tests for network features yet)
- [x] Accessibility verified (testIDs, a11y roles, 48x48 targets)

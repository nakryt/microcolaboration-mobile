# Implementation Plan: API Layer & useSSE Hook (Phase 7)

**Status:** Complete
**Started:** 2026-03-09
**Task:** Phase 7 -- API Layer & useSSE Hook
**Branch:** main

---

## Progress

- Phase 0: Planning [x]
- Phase 1: Implementation [x] (pre-existing review findings from REVIEW_TASKS.md)
- Phase 2: Code Review + Security Audit (parallel) [x] (issues pre-existing from REVIEW_TASKS.md)
- Phase 3: Fixes [x]

---

## Existing Implementation Status

The API layer and useSSE hook were fully implemented. Pre-existing code review findings CR-API01..15 assessed:

### Already resolved
- [x] CR-API01: All API modules use `apiCallUnwrap` — consistent error contract
- [x] CR-API02: `onUnauthorized: refreshSSEToken` in `createSSEConnection` — 401 refresh present
- [x] CR-API04: `queryKeys.business.byId` has `'detail'` discriminator (`['business', 'detail', id]`)
- [x] CR-API05: `collaborations.detail` and `vouchers.detail` both have `'detail'` segment
- [x] CR-API06: `useCategories` already uses `queryKeys.business.categories()` — no separate onboarding key exists
- [x] CR-API08: `uploadToS3` has 60s timeout via AbortController
- [x] CR-API10: Error messages in `client.ts` are English (not Ukrainian)

### To fix in this phase

#### P0 — Critical
- [x] CR-API03: Misleading comment in `client.ts:176-177` says "use POST /auth/stream-ticket" but `useSSE` uses `Bearer` token — removed outdated comment, clarified Bearer header auth
- [x] CR-API07: `enabled=false` test in `useSSE.test.ts:404-413` is a tautology (never renders hook) — replaced with `renderHook` test in `useSSE.hook.test.tsx` (jest-expo env)
- [x] CR-API09: `as QueryParams` casts — `analytics.ts` uses local `QueryParams` variable; others get explanatory comments matching vouchers.ts CR-V13 pattern
- [x] CR-API12: Added snapshot test covering all 23 key shapes in `queryKeys.test.ts`
- [x] CR-API13: `createSSEConnection` now tracks `lastEventId` from `id:` fields and sends `Last-Event-ID` header on reconnect
- [x] CR-API14: Removed no-op `refetchOnWindowFocus: true` from `useDashboardSummary.ts`
- [x] CR-API15: Removed unnecessary `pageParam as number` cast from `useCandidates.ts`

---

## Phase 2: Review Findings

| Priority | Issue | File:Line | Status |
| -------- | ----- | --------- | ------ |
| P0 | CR-API03: misleading stream-ticket comment | client.ts:176-177 | Fixed |
| P1 | CR-API07: tautology enabled=false test | useSSE.test.ts:404-413 | Fixed |
| P1 | CR-API09: `as QueryParams` casts | chat.ts:31, collaborations.ts:92, notifications.ts:22, analytics.ts:49 | Fixed |
| P2 | CR-API12: no snapshot test for queryKeys | queryKeys.test.ts | Fixed |
| P2 | CR-API13: no Last-Event-ID on reconnect | useSSE.ts (createSSEConnection) | Fixed |
| P2 | CR-API14: refetchOnWindowFocus no-op | useDashboardSummary.ts:12 | Fixed |
| P2 | CR-API15: pageParam as number cast | useCandidates.ts:8 | Fixed |

---

## Files Created/Modified

| File | Action | Status |
| ---- | ------ | ------ |
| `src/shared/api/client.ts` | Modify | Done |
| `src/shared/hooks/useSSE.ts` | Modify | Done |
| `src/shared/hooks/__tests__/useSSE.test.ts` | Modify | Done |
| `src/shared/hooks/__tests__/useSSE.hook.test.tsx` | Create | Done |
| `src/shared/api/chat.ts` | Modify | Done |
| `src/shared/api/collaborations.ts` | Modify | Done |
| `src/shared/api/notifications.ts` | Modify | Done |
| `src/shared/api/analytics.ts` | Modify | Done |
| `src/shared/api/__tests__/queryKeys.test.ts` | Modify | Done |
| `src/features/dashboard/queries/useDashboardSummary.ts` | Modify | Done |
| `src/features/discover/queries/useCandidates.ts` | Modify | Done |

---

## Completion Checklist

- [x] All CR-API fixes applied
- [x] TypeScript compiles clean (`npx tsc --noEmit`)
- [x] No P0 issues
- [x] P1 issues resolved
- [x] Snapshot tests added for queryKeys
- [x] Last-Event-ID support in SSE
- [x] 64 tests passing

# Implementation Plan: API шар (18)

**Status:** Complete
**Started:** 2026-03-07
**Task:** Реалізувати 18. API шар — domain API modules, queryKeys, SSE hook
**Branch:** main

---

## Progress

- Phase 0: Planning [x]
- Phase 1: Implementation [x]
- Phase 2: Code Review + Security Audit (parallel) [x]
- Phase 3: Fixes [x]

---

## Phase 1: Implementation Tasks

### 18.1 Domain API modules (src/shared/api/)
- [x] `business.ts` — profile, categories, audience types, resource types
- [x] `chat.ts` — rooms list, room messages, send message, mark read
- [x] `collaborations.ts` — list, get detail, create, update status
- [x] `vouchers.ts` — list, get, create, redeem
- [x] `analytics.ts` — business stats, referral stats
- [x] `notifications.ts` — list, mark read, mark all read
- [x] `upload.ts` — presign S3, upload file
- [x] `geocode.ts` — search places, get place details

### 18.2 Query Keys (src/shared/api/queryKeys.ts)
- [x] Centralised queryKeys object for all domains
- [x] Update existing feature hooks to use queryKeys

### 18.3 SSE Hook (src/shared/hooks/useSSE.ts)
- [x] fetch + ReadableStream + TextDecoder
- [x] Auto Bearer token injection
- [x] Reconnect with exponential backoff (max 5 attempts)
- [x] Generic typed: useSSE<T>(url, onMessage, options)
- [x] Cleanup on unmount

### Testing
- [x] src/shared/api/__tests__/queryKeys.test.ts
- [x] src/shared/hooks/__tests__/useSSE.test.ts

---

## Phase 2: Review Findings

| Priority | Issue | File:Line | Status |
| -------- | ----- | --------- | ------ |
| P0 | ApiResult vs throw error contract | All new API modules | Fixed — apiCallUnwrap |
| P0 | useSSE no token refresh on 401 | useSSE.ts | Fixed — onUnauthorized callback |
| P0 | Contradictory SSE auth JSDoc | useSSE.ts | Fixed — corrected docs |
| P0 | SSRF via unvalidated S3 uploadUrl | upload.ts | Fixed — validateS3Url() |
| P1 | business.byId collision with reserved ids | queryKeys.ts | Fixed — 'detail' discriminator |
| P1 | collaborations.detail / vouchers.detail collision | queryKeys.ts | Fixed — 'detail' discriminator |
| P1 | Duplicate onboarding vs business category keys | queryKeys.ts | Fixed — consolidated to business.* |
| P1 | useSSE enabled=false test tautology | useSSE.test.ts | Fixed — real behavior tested |
| P1 | uploadToS3 no timeout | upload.ts | Fixed — 60s AbortController |
| P1 | Unsafe `as Record<...>` casts | 4 API modules | Fixed — QueryParams type alias |

---

## Files Created/Modified

| File | Action | Status |
| ---- | ------ | ------ |
| src/shared/api/business.ts | Created | ✅ |
| src/shared/api/chat.ts | Created | ✅ |
| src/shared/api/collaborations.ts | Created | ✅ |
| src/shared/api/vouchers.ts | Created | ✅ |
| src/shared/api/analytics.ts | Created | ✅ |
| src/shared/api/notifications.ts | Created | ✅ |
| src/shared/api/upload.ts | Created | ✅ |
| src/shared/api/geocode.ts | Created | ✅ |
| src/shared/api/queryKeys.ts | Created | ✅ |
| src/shared/api/client.ts | Modified — apiCallUnwrap, QueryParams | ✅ |
| src/shared/hooks/useSSE.ts | Created | ✅ |
| src/shared/api/__tests__/queryKeys.test.ts | Created | ✅ |
| src/shared/hooks/__tests__/useSSE.test.ts | Created | ✅ |
| src/features/onboarding/queries/useCategories.ts | Modified — queryKeys | ✅ |
| src/features/onboarding/queries/useAudienceTypes.ts | Modified — queryKeys | ✅ |
| src/features/onboarding/queries/useResourceTypes.ts | Modified — queryKeys | ✅ |
| src/features/discover/queries/useCandidates.ts | Modified — queryKeys | ✅ |
| src/features/matches/queries/useMatches.ts | Modified — queryKeys | ✅ |
| src/features/matches/queries/useMatchDetail.ts | Modified — queryKeys | ✅ |
| src/features/matches/queries/useCollabTemplates.ts | Modified — queryKeys | ✅ |
| src/features/dashboard/queries/useDashboardSummary.ts | Modified — queryKeys | ✅ |
| src/shared/types/business.ts | Modified — new types | ✅ |

---

## Completion Checklist

- [x] All API modules implemented
- [x] queryKeys centralized and used in feature hooks
- [x] useSSE hook implemented and tested
- [x] TypeScript compiles clean
- [x] No P0 issues
- [x] Tests passing (200/200)

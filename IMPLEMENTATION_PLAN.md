# Implementation Plan: API шар (18)

**Status:** In Progress
**Started:** 2026-03-07
**Task:** Реалізувати 18. API шар — domain API modules, queryKeys, SSE hook
**Branch:** main

---

## Progress

- Phase 0: Planning [x]
- Phase 1: Implementation [ ]
- Phase 2: Code Review + Security Audit (parallel) [ ]
- Phase 3: Fixes [ ]

---

## Phase 1: Implementation Tasks

### 18.1 Domain API modules (src/shared/api/)
- [ ] `business.ts` — profile, categories, audience types, resource types
- [ ] `chat.ts` — rooms list, room messages, send message, mark read
- [ ] `collaborations.ts` — list, get detail, create, update status
- [ ] `vouchers.ts` — list, get, create, redeem
- [ ] `analytics.ts` — business stats, referral stats
- [ ] `notifications.ts` — list, mark read, mark all read
- [ ] `upload.ts` — presign S3, upload file
- [ ] `geocode.ts` — search places, get place details

### 18.2 Query Keys (src/shared/api/queryKeys.ts)
- [ ] Centralised queryKeys object for all domains
- [ ] Update existing feature hooks to use queryKeys

### 18.3 SSE Hook (src/shared/hooks/useSSE.ts)
- [ ] fetch + ReadableStream + TextDecoder
- [ ] Auto Bearer token injection
- [ ] Reconnect with exponential backoff (max 5 attempts)
- [ ] Generic typed: useSSE<T>(url, onMessage, options)
- [ ] Cleanup on unmount

### Testing
- [ ] src/shared/api/__tests__/queryKeys.test.ts
- [ ] src/shared/hooks/__tests__/useSSE.test.ts

---

## Phase 2: Review Findings

| Priority | Issue | File:Line | Status |
| -------- | ----- | --------- | ------ |
| —        | —     | —         | —      |

---

## Files Created/Modified

| File | Action | Status |
| ---- | ------ | ------ |
| — | — | — |

---

## Completion Checklist

- [ ] All API modules implemented
- [ ] queryKeys centralized and used in feature hooks
- [ ] useSSE hook implemented and tested
- [ ] TypeScript compiles clean
- [ ] No P0 issues
- [ ] Tests passing

# Implementation Plan: MatchCard Avatar Size + Logo Cache Fix

**Status:** In Progress
**Started:** 2026-03-23
**Task:** Make MatchCard avatar 2× bigger; fix logo caching after upload and after account switch
**Branch:** HEAD

---

## Progress

- Phase 0: Planning [x]
- Phase 1: Implementation [ ]
- Phase 2: Code Review + Security Audit (parallel) [ ]
- Phase 3: Fixes [ ]

---

## Phase 1: Implementation Tasks

### Screens/Components
- [ ] `src/features/matches/components/MatchCard.tsx` — avatar 56×56 → 112×112 (borderRadius 28→56)
- [ ] `src/features/business/components/LogoUploader.tsx` — add `key={currentLogoUrl ?? ''}` to `<Image>` to force re-mount on URL change
- [ ] `src/stores/useAuthStore.ts` — call `queryClient.clear()` in `logout()` to purge stale cache on account switch

### Root Causes
1. MatchCard avatar: hardcoded width/height 56, borderRadius 28 — double all values
2. Logo after upload: expo-image caches by URL; key prop forces remount
3. Logo on account switch: TanStack Query holds previous user data with 5-min staleTime; logout() never clears it

---

## Phase 2: Review Findings

| Priority | Issue | File:Line | Status |
| -------- | ----- | --------- | ------ |
| —        | —     | —         | —      |

---

## Files Created/Modified

| File | Action | Status |
| ---- | ------ | ------ |
| `src/features/matches/components/MatchCard.tsx` | Modify | [ ] |
| `src/features/business/components/LogoUploader.tsx` | Modify | [ ] |
| `src/stores/useAuthStore.ts` | Modify | [ ] |

---

## Completion Checklist

- [ ] All screens/components implemented
- [ ] TypeScript compiles clean (`npx tsc --noEmit`)
- [ ] No P0 issues
- [ ] P1 issues resolved or accepted by user
- [ ] Tests written and passing
- [ ] Accessibility verified

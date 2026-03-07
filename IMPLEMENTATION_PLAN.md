# Implementation Plan: Discovery / Swipes + Matches

**Status:** In Progress
**Started:** 2026-03-07
**Task:** Implement Phase 5 — Discovery/Swipes screen (swipe stack, gestures, match modal) and Phase 6 — Matches (list, detail, StartCollaborationModal)
**Branch:** main

---

## Progress

- Phase 0: Planning [x]
- Phase 1: Implementation [ ]
- Phase 2: Code Review + Security Audit (parallel) [ ]
- Phase 3: Fixes [ ]

---

## Context

### API Endpoints

**Discovery:**
- GET /businesses/discover — paginated candidates (20 per batch)
- POST /matches/swipe — { targetBusinessId, direction: LEFT|RIGHT|SUPER } → { matched, matchId?, partnerName?, partnerLogo?, myLogo? }

**Matches:**
- GET /matches — list
- GET /matches/partner/{businessId}/detail — detail
- GET /collab-templates — templates for modal
- POST /collaborations — create

---

## Phase 1: Implementation Tasks

### Types
- [ ] src/features/discover/types/discover.types.ts
- [ ] src/features/matches/types/match.types.ts

### Services
- [ ] src/features/discover/services/discover.service.ts
- [ ] src/features/matches/services/matches.service.ts

### Queries
- [ ] src/features/discover/queries/useCandidates.ts (useInfiniteQuery)
- [ ] src/features/discover/queries/useSwipe.ts (useMutation)
- [ ] src/features/matches/queries/useMatches.ts
- [ ] src/features/matches/queries/useMatchDetail.ts
- [ ] src/features/matches/queries/useCollabTemplates.ts

### Discover Components
- [ ] BusinessCard.tsx — logo, name, category, city, score badge, reasons, collab types
- [ ] SwipeCard.tsx — Reanimated + GestureHandler pan, tilt, overlay labels, snap
- [ ] SwipeStack.tsx — top 3 cards, z-index/scale, triggers fetchNextPage at <=5 remaining
- [ ] SwipeActionButtons.tsx — X / star / heart buttons
- [ ] MatchModal.tsx — animated modal, both logos, Write/Continue buttons
- [ ] DiscoverEmptyState.tsx

### Matches Components
- [ ] MatchCard.tsx — avatar, name, score, date, pressable
- [ ] MatchScoreBreakdown.tsx — score ring + reasons list
- [ ] StartCollaborationModal.tsx — BottomSheet, template select, form (RHF+Zod), POST

### Screens
- [ ] app/(tabs)/discover.tsx — rewrite stub
- [ ] app/(tabs)/matches.tsx — rewrite stub
- [ ] app/matches/[partnerId].tsx — new screen

### Testing
- [ ] src/features/discover/__tests__/BusinessCard.test.tsx
- [ ] src/features/discover/__tests__/discover.service.test.ts
- [ ] src/features/matches/__tests__/MatchCard.test.tsx
- [ ] src/features/matches/__tests__/matches.service.test.ts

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

- [ ] Discovery screen with swipe stack implemented
- [ ] Swipe gestures working with Reanimated animations
- [ ] Match modal on mutual match
- [ ] Matches list screen implemented
- [ ] Match detail screen implemented
- [ ] StartCollaborationModal implemented
- [ ] TypeScript compiles clean
- [ ] No P0 issues
- [ ] Tests written and passing
- [ ] Accessibility verified

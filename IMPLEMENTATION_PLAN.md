# Implementation Plan: Discover + Matches (Phase 5)

**Status:** Complete
**Started:** 2026-03-09
**Task:** Phase 5 -- Discover + Matches
**Branch:** main

---

## Progress

- Phase 0: Planning [x]
- Phase 1: Implementation [x]
- Phase 2: Code Review + Security Audit (parallel) [x]
- Phase 3: Fixes [x]

---

## Existing Implementation Status

All CR-DM items assessed against actual code:

### Already resolved (no action needed)
- [x] CR-DM01: SwipeCard already animates off-screen (`withTiming` + `runOnJS`) before triggering `onSwipe`
- [x] CR-DM02: `handleActionSwipe` already uses `topCandidateRef.current` (not stale `allCandidates[0]`)
- [x] CR-DM03: `StartCollaborationModal` already uses `forwardRef` — ref forwarding works correctly
- [x] CR-DM04: SwipeStack already uses `swipedIds: useRef<Set<string>>` to prevent re-entry
- [x] CR-DM06: `matches.tsx` already uses `FlashList`
- [x] CR-DM07: `handleSwipe` already has `onError` callback (error banner + 3s reset)
- [x] CR-DM08: `instagramHandle` already validated with `IG_HANDLE_REGEX` before URL construction
- [x] CR-DM10: `SwipeStack` already uses `useWindowDimensions()` hook (not module-level `Dimensions.get`)
- [x] CR-DM12: `pageParam as number` cast already removed in Phase 7

### Fixed in this phase

#### P1 — Important
- [x] CR-DM05: Removed `absolute bottom-12 h-24 bg-black/50` overlay from `BusinessCard.tsx`
- [x] CR-DM09: Tests written — SwipeStack, SwipeCard overlays, useSwipe mutation, MatchModal, StartCollaborationModal

#### P2 — Suggestions
- [x] CR-DM11: `getScoreClass` extracted to `src/shared/lib/score.ts`, removed from both components
- [x] CR-DM13: `BusinessCard` wrapped in `React.memo`
- [x] CR-DM14: Date inputs in `StartCollaborationModal` replaced with UI Kit `DatePicker`
- [x] CR-DM15: `SwipeActionButtons` super-like button normalized to `60x60`
- [x] CR-DM16: `MatchCard.handlePress` wrapped in `useCallback`

---

## Phase 2: Review Findings

| Priority | Issue | File:Line | Status |
| -------- | ----- | --------- | ------ |
| P0 | CR-DM01: SwipeCard no off-screen animation | SwipeCard.tsx:59-66 | Already fixed |
| P0 | CR-DM02: handleActionSwipe stale candidate | discover.tsx:57-65 | Already fixed |
| P0 | CR-DM03: BottomSheet ref mismatch | matches/[partnerId].tsx:47 | Already fixed |
| P1 | CR-DM04: Swiped cards re-enter queue | SwipeStack.tsx:49-56 | Already fixed |
| P1 | CR-DM05: BusinessCard overlay obscures content | BusinessCard.tsx | Fixed |
| P1 | CR-DM06: FlatList in matches | matches.tsx:68 | Already fixed |
| P1 | CR-DM07: No onError on swipe mutation | discover.tsx:43-52 | Already fixed |
| P1 | CR-DM08: instagramHandle path traversal | [partnerId].tsx:126-128 | Already fixed |
| P1 | CR-DM09: Missing test coverage | __tests__/ | Fixed |
| P1 | CR-DM10: Dimensions.get stale on rotation | SwipeStack.tsx:6 | Already fixed |
| P2 | CR-DM11: getScoreClass duplicated | BusinessCard/MatchCard | Fixed |
| P2 | CR-DM12: pageParam cast | useCandidates.ts:7 | Already fixed |
| P2 | CR-DM13: BusinessCard not React.memo | BusinessCard.tsx | Fixed |
| P2 | CR-DM14: Date inputs plain text | StartCollaborationModal.tsx | Fixed |
| P2 | CR-DM15: Button sizes inconsistent | SwipeActionButtons.tsx | Fixed |
| P2 | CR-DM16: handlePress not useCallback | MatchCard.tsx | Fixed |

---

## Files Created/Modified

| File | Action | Status |
| ---- | ------ | ------ |
| `src/shared/lib/score.ts` | Create | Done |
| `src/features/discover/components/BusinessCard.tsx` | Modify | Done |
| `src/features/discover/components/SwipeActionButtons.tsx` | Modify | Done |
| `src/features/matches/components/MatchCard.tsx` | Modify | Done |
| `src/features/matches/components/StartCollaborationModal.tsx` | Modify | Done |
| `src/features/discover/__tests__/SwipeStack.test.tsx` | Create | Done |
| `src/features/discover/__tests__/SwipeCard.test.tsx` | Create | Done |
| `src/features/discover/__tests__/useSwipe.test.tsx` | Create | Done |
| `src/features/discover/__tests__/MatchModal.test.tsx` | Create | Done |
| `src/features/matches/__tests__/StartCollaborationModal.test.tsx` | Create | Done |

---

## Completion Checklist

- [x] All CR-DM fixes applied
- [x] TypeScript compiles clean (`npx tsc --noEmit`)
- [x] No P0 issues
- [x] P1 issues resolved
- [x] Tests written and passing (400/400)
- [x] Accessibility verified

# Implementation Plan: Real-Time Chat Feature (Phase 8)

**Status:** Complete
**Started:** 2026-03-09
**Task:** Phase 8 -- Real-Time Chat реалізуй
**Branch:** main

---

## Progress

- Phase 0: Planning [x]
- Phase 1: Implementation [x]
- Phase 2: Code Review + Security Audit (parallel) [x] (issues pre-existing from REVIEW_TASKS.md)
- Phase 3: Fixes [x]

---

## Existing Implementation Status

The chat feature was fully implemented. Most CR-CH issues were already fixed. All remaining items resolved in this phase.

### Already resolved
- [x] CR-CH02: Deduplication in `useRealtimeChat` handles SSE race condition
- [x] CR-CH04: `onStartReached` used for correct oldest-at-top pagination
- [x] CR-CH15: `formatRelativeTime` uses `t()` i18n throughout

### Fixed in this phase

#### P0 — Critical
- [x] CR-CH09: `reconnect` setTimeout tracked with `useRef`, cleared in `useEffect` cleanup

#### P1 — Important
- [x] CR-CH01: FlashList `overrideItemLayout` already present (estimatedItemSize not in FlashList v2 types)
- [x] CR-CH03: `'непрочитаних'` → `t('chat.unread', { count })` + added key to all 6 locales
- [x] CR-CH05: `messages.reverse()` → `useMemo([data])`
- [x] CR-CH06: `ChatRoomItem` wrapped in `React.memo`
- [x] CR-CH07: Back button `44px` → `48px` in `ChatHeader`
- [x] CR-CH08: `KAV behavior="height"` on Android → `undefined`
- [x] CR-CH10: `MessagesPage` extracted to `shared/types/chat.ts`
- [x] CR-CH11: `markRead` guarded with `unreadCount > 0`
- [x] CR-CH12: `useChatRooms()` called in `ChatRoomContent` to warm cache on deep-link
- [x] CR-CH14: `MessageBubble` wrapped in `React.memo`
- [x] CR-CH16: `ChatRoomItem.onPress(id: string)` eliminates inline closure in `renderItem`

#### P2 — Tests
- [x] CR-CH13: 29 unit tests for `useSendMessage` and `useRealtimeChat` logic

---

## Phase 2: Review Findings

| Priority | Issue | File:Line | Status |
| -------- | ----- | --------- | ------ |
| P0 | CR-CH09: setTimeout leak | useRealtimeChat.ts:116 | Fixed |
| P1 | CR-CH03: hardcoded Ukrainian | ChatRoomItem.tsx:22 | Fixed |
| P1 | CR-CH05: reverse() every render | [roomId].tsx:78 | Fixed |
| P1 | CR-CH06: no React.memo | ChatRoomItem.tsx | Fixed |
| P1 | CR-CH07: 44px touch target | ChatHeader.tsx:30 | Fixed |
| P1 | CR-CH08: KAV height on Android | [roomId].tsx:162 | Fixed |
| P1 | CR-CH10: MessagesPage duplicated | useRealtimeChat.ts + useSendMessage.ts | Fixed |
| P1 | CR-CH11: markRead unconditional | [roomId].tsx:83 | Fixed |
| P1 | CR-CH12: cold cache deep-link | [roomId].tsx:60 | Fixed |
| P1 | CR-CH14: no React.memo | MessageBubble.tsx | Fixed |
| P1 | CR-CH16: inline closure in renderItem | chat.tsx:26 | Fixed |

---

## Files Created/Modified

| File | Action | Status |
| ---- | ------ | ------ |
| `app/(tabs)/chat.tsx` | Modify | Done |
| `app/chat/[roomId].tsx` | Modify | Done |
| `src/features/chat/components/ChatRoomItem.tsx` | Modify | Done |
| `src/features/chat/components/ChatHeader.tsx` | Modify | Done |
| `src/features/chat/components/MessageBubble.tsx` | Modify | Done |
| `src/features/chat/hooks/useRealtimeChat.ts` | Modify | Done |
| `src/features/chat/hooks/useSendMessage.ts` | Modify | Done |
| `src/shared/types/chat.ts` | Modify | Done |
| `src/shared/i18n/locales/{en,uk,it,fr,bg,es}.json` | Modify | Done |
| `src/features/chat/__tests__/useSendMessage.test.ts` | Create | Done |
| `src/features/chat/__tests__/useRealtimeChat.test.ts` | Create | Done |

---

## Completion Checklist

- [x] All CR-CH fixes applied
- [x] TypeScript compiles clean (`npx tsc --noEmit`)
- [x] No P0 issues
- [x] P1 issues resolved
- [x] 29 tests written and passing
- [x] Accessibility verified

# Implementation Plan: Чат (реальний час) — секція 7

**Status:** In Progress
**Started:** 2026-03-07
**Task:** Реалізувати секцію 7 — повноцінний чат реального часу з SSE, список кімнат, чат-кімната
**Branch:** main

---

## Progress

- Phase 0: Planning [x]
- Phase 1: Implementation [ ]
- Phase 2: Code Review + Security Audit (parallel) [ ]
- Phase 3: Fixes [ ]

---

## Phase 1: Implementation Tasks

### Setup & Structure
- [ ] Перевірити існуючі типи `ChatRoom`, `ChatMessage`, `SSEChatEvent` у `src/shared/types/chat.ts`
- [ ] Перевірити існуючий `chatApi` у `src/shared/api/chat.ts`
- [ ] Перевірити `useSSE` hook у `src/shared/hooks/useSSE.ts`
- [ ] Визначити маршрути: `app/(tabs)/chat.tsx` + `app/chat/[roomId].tsx`

### Screens

#### `app/(tabs)/chat.tsx` — Список чат-кімнат
- [ ] Замінити заглушку "Coming soon" на повноцінний екран
- [ ] `useQuery` → `chatApi.getRooms()` → список кімнат
- [ ] Pull-to-refresh
- [ ] `FlashList` зі `ChatRoomItem` компонентом
- [ ] `EmptyState` (немає матчів → немає кімнат)
- [ ] `ErrorState` при помилці завантаження

#### `app/chat/[roomId].tsx` — Чат-кімната
- [ ] Header: аватар партнера + назва бізнесу + SSE статус (● / ○)
- [ ] `useInfiniteQuery` → `chatApi.getMessages()` з пагінацією (20 повідомлень)
- [ ] `FlashList` з інвертованим списком (нові знизу)
- [ ] Auto-scroll до низу при новому SSE повідомленні
- [ ] Підвантаження старіших при скролі вгору
- [ ] `useRealtimeChat` → SSE підключення + нові повідомлення
- [ ] `markRead` при відкритті кімнати та при фокусі
- [ ] Optimistic UI при відправці
- [ ] `ChatInput` компонент — TextInput + кнопка відправки
- [ ] Кнопка "Перепідключитись" коли SSE вичерпав спроби

### Feature Components (`src/features/chat/components/`)
- [ ] `ChatRoomItem.tsx` — аватар (expo-image + blurhash), назва, останнє повідомлення, timestamp, unread badge
- [ ] `MessageBubble.tsx` — власне (права сторона, blue) / чуже (ліва, gray); timestamp; прочитано/непрочитано
- [ ] `ChatInput.tsx` — TextInput (multiline, max 4 рядки) + Send Button; disabled поки порожній
- [ ] `ChatHeader.tsx` — Back + аватар + назва + SSE індикатор
- [ ] `TypingIndicator.tsx` — анімований placeholder (3 точки)

### Feature Hooks (`src/features/chat/hooks/`)
- [ ] `useRealtimeChat.ts` — SSE через `useSSE`, onMessage → TanStack Query cache prepend; `isConnected`, `reconnect()`
- [ ] `useSendMessage.ts` — `useMutation` → `chatApi.sendMessage()` з optimistic update
- [ ] `useChatRooms.ts` — `useQuery` → `chatApi.getRooms()`
- [ ] `useChatMessages.ts` — `useInfiniteQuery` → `chatApi.getMessages()` з пагінацією

### Query Keys
- [ ] Використати `queryKeys.chat.rooms()` та `queryKeys.chat.messages(roomId)` із централізованого `queryKeys.ts`

### Navigation
- [ ] `app/chat/` директорія з `_layout.tsx` (Stack) та `[roomId].tsx`
- [ ] Перехід з `ChatRoomItem` onPress → `router.push('/chat/${roomId}')`
- [ ] Back кнопка у ChatHeader

### Styling & Theme
- [ ] NativeWind classes — dark/light mode для всіх компонентів
- [ ] Bubble: blue для власних, gray для чужих в обох темах
- [ ] Safe area: `useSafeAreaInsets()` у чат-кімнаті для ChatInput над клавіатурою
- [ ] `KeyboardAvoidingView` для правильної поведінки з клавіатурою (iOS/Android)

### Accessibility
- [ ] `accessibilityRole="button"` + `accessibilityLabel` на всіх кнопках
- [ ] `ChatRoomItem`: `accessibilityRole="button"`, label = "Чат з {партнер}, {unread} непрочитаних"
- [ ] `MessageBubble`: `accessibilityRole="text"`, label = "{відправник}: {текст}, {час}"
- [ ] `ChatInput` Send button: `accessibilityLabel="Надіслати повідомлення"`, `accessibilityState={{ disabled }}`
- [ ] Мінімальний touch target 48×48 для всіх кнопок

### Testing (`src/features/chat/__tests__/`)
- [ ] `ChatRoomItem.test.tsx` — renders, unread badge, onPress navigation
- [ ] `MessageBubble.test.tsx` — own vs. partner bubble styles, timestamp
- [ ] `ChatInput.test.tsx` — disabled when empty, sends on press, clears after send
- [ ] `useChatRooms.test.ts` — query hook
- [ ] `useRealtimeChat.test.ts` — SSE message → cache prepend, reconnect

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

- [ ] Список кімнат реалізований
- [ ] Чат-кімната з пагінацією реалізована
- [ ] SSE реального часу працює
- [ ] Optimistic UI при відправці
- [ ] TypeScript compiles clean (`npx tsc --noEmit`)
- [ ] No P0 issues
- [ ] P1 issues resolved or accepted by user
- [ ] Tests written and passing
- [ ] Accessibility verified

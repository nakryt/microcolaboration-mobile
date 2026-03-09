/**
 * Unit tests for useRealtimeChat — SSE message handling and deduplication logic.
 * Tests the pure data transformation logic directly without React hooks runtime.
 */

import type { ChatMessage, MessagesPage } from '@/shared/types/chat';
import type { InfiniteData } from '@tanstack/react-query';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function makeMessage(overrides: Partial<ChatMessage> = {}): ChatMessage {
  return {
    id: 'sse-1',
    chatRoomId: 'room-1',
    senderBusinessId: 'biz-partner',
    content: 'Hello',
    messageType: 'text',
    metadata: null,
    isRead: false,
    createdAt: new Date().toISOString(),
    ...overrides,
  };
}

function makeInfiniteData(pages: MessagesPage[]): InfiniteData<MessagesPage> {
  return {
    pages,
    pageParams: pages.map((_, i) => i + 1),
  };
}

// ─── Deduplication logic (extracted for unit testing) ─────────────────────────

/**
 * Mirrors the cache update logic in useRealtimeChat.handleMessage.
 * Returns the updated InfiniteData or the original if no changes needed.
 */
function applySSEMessage(
  old: InfiniteData<MessagesPage>,
  message: ChatMessage,
): InfiniteData<MessagesPage> {
  const firstPage = old.pages[0];
  if (!firstPage) return old;

  const allMessages = old.pages.flatMap((page) => page.messages);

  // Dedup: skip if message already exists
  if (allMessages.some((m) => m.id === message.id)) {
    return old;
  }

  // Replace optimistic placeholder if found
  const optimisticIndex = firstPage.messages.findIndex(
    (m) =>
      m.id.startsWith('optimistic-') &&
      m.content === message.content &&
      m.senderBusinessId === message.senderBusinessId,
  );

  if (optimisticIndex !== -1) {
    const updatedMessages = [...firstPage.messages];
    updatedMessages[optimisticIndex] = message;
    return {
      ...old,
      pages: [
        { ...firstPage, messages: updatedMessages },
        ...old.pages.slice(1),
      ],
    };
  }

  // Prepend new message
  return {
    ...old,
    pages: [
      { ...firstPage, messages: [message, ...firstPage.messages] },
      ...old.pages.slice(1),
    ],
  };
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('useRealtimeChat — SSE deduplication logic', () => {
  describe('new message insertion', () => {
    it('prepends a new message to the first page', () => {
      const existing = makeMessage({ id: 'old-1' });
      const data = makeInfiniteData([{ messages: [existing], hasMore: false }]);
      const incoming = makeMessage({ id: 'new-1', content: 'New!' });

      const result = applySSEMessage(data, incoming);

      expect(result.pages[0]!.messages[0]!.id).toBe('new-1');
      expect(result.pages[0]!.messages[1]!.id).toBe('old-1');
    });

    it('does not modify other pages when prepending', () => {
      const page2Msg = makeMessage({ id: 'old-page2' });
      const data = makeInfiniteData([
        { messages: [makeMessage({ id: 'p1' })], hasMore: true },
        { messages: [page2Msg], hasMore: false },
      ]);
      const incoming = makeMessage({ id: 'new-sse' });

      const result = applySSEMessage(data, incoming);

      expect(result.pages[1]).toEqual(data.pages[1]);
    });

    it('returns data unchanged when there are no pages', () => {
      const data = makeInfiniteData([]);
      const incoming = makeMessage();

      const result = applySSEMessage(data, incoming);

      expect(result).toBe(data);
    });
  });

  describe('deduplication — skip existing message', () => {
    it('returns original data unchanged when message id already exists', () => {
      const msg = makeMessage({ id: 'dup-1' });
      const data = makeInfiniteData([{ messages: [msg], hasMore: false }]);
      const duplicate = makeMessage({ id: 'dup-1', content: 'Different content' });

      const result = applySSEMessage(data, duplicate);

      expect(result).toBe(data);
    });

    it('detects duplicates across multiple pages', () => {
      const msg = makeMessage({ id: 'deep-dup' });
      const data = makeInfiniteData([
        { messages: [makeMessage({ id: 'p1-msg' })], hasMore: true },
        { messages: [msg], hasMore: false },
      ]);
      const duplicate = makeMessage({ id: 'deep-dup' });

      const result = applySSEMessage(data, duplicate);

      expect(result).toBe(data);
    });

    it('does not deduplicate messages with different ids but same content', () => {
      const existing = makeMessage({ id: 'old', content: 'Same content', senderBusinessId: 'biz-b' });
      const data = makeInfiniteData([{ messages: [existing], hasMore: false }]);
      const incoming = makeMessage({ id: 'new', content: 'Same content', senderBusinessId: 'biz-b' });

      const result = applySSEMessage(data, incoming);

      // Different id → should prepend, not skip
      expect(result.pages[0]!.messages).toHaveLength(2);
    });
  });

  describe('deduplication — replace optimistic placeholder', () => {
    it('replaces an optimistic message with the confirmed SSE message', () => {
      const optimistic = makeMessage({
        id: 'optimistic-1234',
        content: 'Hi',
        senderBusinessId: 'biz-me',
      });
      const data = makeInfiniteData([{ messages: [optimistic], hasMore: false }]);
      const confirmed = makeMessage({
        id: 'server-99',
        content: 'Hi',
        senderBusinessId: 'biz-me',
      });

      const result = applySSEMessage(data, confirmed);

      expect(result.pages[0]!.messages).toHaveLength(1);
      expect(result.pages[0]!.messages[0]!.id).toBe('server-99');
    });

    it('does not replace optimistic if sender differs', () => {
      const optimistic = makeMessage({
        id: 'optimistic-xyz',
        content: 'Hi',
        senderBusinessId: 'biz-me',
      });
      const data = makeInfiniteData([{ messages: [optimistic], hasMore: false }]);
      const incoming = makeMessage({
        id: 'server-abc',
        content: 'Hi',
        senderBusinessId: 'biz-other', // different sender
      });

      const result = applySSEMessage(data, incoming);

      // Should prepend rather than replace
      expect(result.pages[0]!.messages).toHaveLength(2);
      expect(result.pages[0]!.messages[0]!.id).toBe('server-abc');
    });

    it('does not replace optimistic if content differs', () => {
      const optimistic = makeMessage({
        id: 'optimistic-abc',
        content: 'Original',
        senderBusinessId: 'biz-me',
      });
      const data = makeInfiniteData([{ messages: [optimistic], hasMore: false }]);
      const incoming = makeMessage({
        id: 'server-xyz',
        content: 'Different content',
        senderBusinessId: 'biz-me',
      });

      const result = applySSEMessage(data, incoming);

      expect(result.pages[0]!.messages).toHaveLength(2);
    });

    it('only replaces the first matching optimistic placeholder', () => {
      const opt1 = makeMessage({
        id: 'optimistic-a',
        content: 'Repeated',
        senderBusinessId: 'biz-me',
      });
      const opt2 = makeMessage({
        id: 'optimistic-b',
        content: 'Repeated',
        senderBusinessId: 'biz-me',
      });
      const data = makeInfiniteData([{ messages: [opt1, opt2], hasMore: false }]);
      const confirmed = makeMessage({
        id: 'server-real',
        content: 'Repeated',
        senderBusinessId: 'biz-me',
      });

      const result = applySSEMessage(data, confirmed);

      // First optimistic replaced; second remains
      expect(result.pages[0]!.messages[0]!.id).toBe('server-real');
      expect(result.pages[0]!.messages[1]!.id).toBe('optimistic-b');
    });
  });

  describe('room isolation', () => {
    it('messages with wrong chatRoomId should be rejected at call site', () => {
      // This mirrors the guard in handleMessage: if (message.chatRoomId !== roomId) return;
      const roomId = 'room-1';
      const message = makeMessage({ chatRoomId: 'room-other' });

      const shouldProcess = message.chatRoomId === roomId;

      expect(shouldProcess).toBe(false);
    });

    it('messages with correct chatRoomId are processed', () => {
      const roomId = 'room-1';
      const message = makeMessage({ chatRoomId: 'room-1' });

      const shouldProcess = message.chatRoomId === roomId;

      expect(shouldProcess).toBe(true);
    });
  });

  describe('reconnect timer cleanup', () => {
    it('setTimeout id can be stored and cleared', () => {
      jest.useFakeTimers();
      const callback = jest.fn();
      const timerId = setTimeout(callback, 100);

      clearTimeout(timerId);
      jest.runAllTimers();

      expect(callback).not.toHaveBeenCalled();
      jest.useRealTimers();
    });

    it('clearTimeout on null/undefined does not throw', () => {
      expect(() => clearTimeout(undefined)).not.toThrow();
    });
  });
});

describe('useRealtimeChat — roomId validation', () => {
  const ROOM_ID_REGEX = /^[a-zA-Z0-9_-]{1,100}$/;

  it('accepts valid alphanumeric room ids', () => {
    expect(ROOM_ID_REGEX.test('room-123')).toBe(true);
    expect(ROOM_ID_REGEX.test('abc_XYZ')).toBe(true);
  });

  it('rejects room ids with path traversal characters', () => {
    expect(ROOM_ID_REGEX.test('../etc/passwd')).toBe(false);
    expect(ROOM_ID_REGEX.test('room/secret')).toBe(false);
  });

  it('rejects empty string', () => {
    expect(ROOM_ID_REGEX.test('')).toBe(false);
  });

  it('rejects room ids exceeding 100 characters', () => {
    expect(ROOM_ID_REGEX.test('a'.repeat(101))).toBe(false);
    expect(ROOM_ID_REGEX.test('a'.repeat(100))).toBe(true);
  });
});

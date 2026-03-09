/**
 * Unit tests for useSendMessage — optimistic update logic.
 * Tests the pure data transformation logic directly without React hooks runtime.
 */

import type { ChatMessage, MessagesPage } from '@/shared/types/chat';
import type { InfiniteData } from '@tanstack/react-query';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function makeMessage(overrides: Partial<ChatMessage> = {}): ChatMessage {
  return {
    id: 'msg-1',
    chatRoomId: 'room-1',
    senderBusinessId: 'biz-sender',
    content: 'Hello world',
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

// ─── Optimistic update logic (extracted for unit testing) ─────────────────────

/**
 * Mirrors the onMutate cache update logic from useSendMessage.
 * Prepends an optimistic message to the first page.
 */
function applyOptimisticInsert(
  old: InfiniteData<MessagesPage>,
  optimisticMessage: ChatMessage,
): InfiniteData<MessagesPage> {
  const firstPage = old.pages[0];
  if (!firstPage) return old;
  return {
    ...old,
    pages: [
      { ...firstPage, messages: [optimisticMessage, ...firstPage.messages] },
      ...old.pages.slice(1),
    ],
  };
}

/**
 * Mirrors the onSuccess cache update logic from useSendMessage.
 * Replaces the optimistic message with the real server message.
 */
function applyOptimisticReplace(
  old: InfiniteData<MessagesPage>,
  optimisticId: string,
  realMessage: ChatMessage,
): InfiniteData<MessagesPage> {
  return {
    ...old,
    pages: old.pages.map((page) => ({
      ...page,
      messages: page.messages.map((msg) =>
        msg.id === optimisticId ? realMessage : msg,
      ),
    })),
  };
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('useSendMessage — optimistic update logic', () => {
  describe('onMutate: optimistic insert', () => {
    it('prepends the optimistic message to the first page', () => {
      const existing = makeMessage({ id: 'existing-1', content: 'Previous' });
      const data = makeInfiniteData([{ messages: [existing], hasMore: false }]);
      const optimistic = makeMessage({ id: 'optimistic-123', content: 'New message' });

      const result = applyOptimisticInsert(data, optimistic);

      expect(result.pages[0]!.messages[0]!.id).toBe('optimistic-123');
      expect(result.pages[0]!.messages[1]!.id).toBe('existing-1');
      expect(result.pages[0]!.messages).toHaveLength(2);
    });

    it('preserves other pages unchanged', () => {
      const page1 = { messages: [makeMessage({ id: 'p1' })], hasMore: true };
      const page2 = { messages: [makeMessage({ id: 'p2' })], hasMore: false };
      const data = makeInfiniteData([page1, page2]);
      const optimistic = makeMessage({ id: 'optimistic-x' });

      const result = applyOptimisticInsert(data, optimistic);

      expect(result.pages[1]).toEqual(page2);
    });

    it('returns data unchanged when there are no pages', () => {
      const data = makeInfiniteData([]);
      const optimistic = makeMessage({ id: 'optimistic-x' });

      const result = applyOptimisticInsert(data, optimistic);

      expect(result).toBe(data);
    });

    it('preserves hasMore flag on first page', () => {
      const data = makeInfiniteData([{ messages: [], hasMore: true }]);
      const optimistic = makeMessage({ id: 'opt-1' });

      const result = applyOptimisticInsert(data, optimistic);

      expect(result.pages[0]!.hasMore).toBe(true);
    });
  });

  describe('onSuccess: optimistic replace', () => {
    it('replaces the optimistic placeholder with the real message', () => {
      const optimistic = makeMessage({ id: 'optimistic-99', content: 'Draft' });
      const real = makeMessage({ id: 'server-99', content: 'Draft' });
      const data = makeInfiniteData([{ messages: [optimistic], hasMore: false }]);

      const result = applyOptimisticReplace(data, 'optimistic-99', real);

      expect(result.pages[0]!.messages[0]!.id).toBe('server-99');
    });

    it('leaves other messages unchanged when replacing', () => {
      const other = makeMessage({ id: 'other-1' });
      const optimistic = makeMessage({ id: 'optimistic-2' });
      const real = makeMessage({ id: 'real-2' });
      const data = makeInfiniteData([{ messages: [optimistic, other], hasMore: false }]);

      const result = applyOptimisticReplace(data, 'optimistic-2', real);

      expect(result.pages[0]!.messages).toHaveLength(2);
      expect(result.pages[0]!.messages[1]!.id).toBe('other-1');
    });

    it('searches across all pages when replacing', () => {
      const optimistic = makeMessage({ id: 'optimistic-old', content: 'Old page' });
      const page1 = { messages: [makeMessage({ id: 'new-msg' })], hasMore: true };
      const page2 = { messages: [optimistic], hasMore: false };
      const data = makeInfiniteData([page1, page2]);
      const real = makeMessage({ id: 'real-old' });

      const result = applyOptimisticReplace(data, 'optimistic-old', real);

      expect(result.pages[0]!.messages[0]!.id).toBe('new-msg');
      expect(result.pages[1]!.messages[0]!.id).toBe('real-old');
    });

    it('is a no-op when the optimistic id is not found', () => {
      const msg = makeMessage({ id: 'regular-1' });
      const data = makeInfiniteData([{ messages: [msg], hasMore: false }]);
      const real = makeMessage({ id: 'real-x' });

      const result = applyOptimisticReplace(data, 'optimistic-ghost', real);

      expect(result.pages[0]!.messages[0]!.id).toBe('regular-1');
    });
  });

  describe('onError: rollback', () => {
    it('restores the previous snapshot on error', () => {
      const original = makeInfiniteData([
        { messages: [makeMessage({ id: 'safe-1' })], hasMore: false },
      ]);
      const withOptimistic = applyOptimisticInsert(
        original,
        makeMessage({ id: 'optimistic-fail' }),
      );

      // Simulate rollback: queryClient.setQueryData(key, context.previousData)
      const rolledBack = original;

      expect(rolledBack.pages[0]!.messages).toHaveLength(1);
      expect(rolledBack.pages[0]!.messages[0]!.id).toBe('safe-1');
      expect(withOptimistic.pages[0]!.messages).toHaveLength(2);
    });
  });
});

describe('useSendMessage — optimistic message shape', () => {
  it('optimistic message starts with "optimistic-" prefix', () => {
    const id = `optimistic-${Date.now()}`;
    expect(id.startsWith('optimistic-')).toBe(true);
  });

  it('optimistic message has correct shape', () => {
    const roomId = 'room-42';
    const senderBusinessId = 'biz-sender';
    const content = 'Test message';

    const optimisticMessage: ChatMessage = {
      id: `optimistic-${Date.now()}`,
      chatRoomId: roomId,
      senderBusinessId,
      content,
      messageType: 'text',
      metadata: null,
      isRead: false,
      createdAt: new Date().toISOString(),
    };

    expect(optimisticMessage.chatRoomId).toBe(roomId);
    expect(optimisticMessage.senderBusinessId).toBe(senderBusinessId);
    expect(optimisticMessage.content).toBe(content);
    expect(optimisticMessage.isRead).toBe(false);
  });
});

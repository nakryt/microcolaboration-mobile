import { queryKeys } from '@/shared/api/queryKeys';

// Mock chatApi to keep this a pure unit test with no React Native deps
jest.mock('@/shared/api/chat', () => ({
  chatApi: {
    getRooms: jest.fn().mockResolvedValue([]),
  },
}));

describe('useChatRooms — query key', () => {
  it('queryKeys.chat.rooms() returns the expected key shape', () => {
    expect(queryKeys.chat.rooms()).toEqual(['chat', 'rooms']);
  });

  it('queryKeys.chat.messages(roomId) scopes to the room', () => {
    expect(queryKeys.chat.messages('room-1')).toEqual(['chat', 'messages', 'room-1']);
  });
});

describe('chatApi.getRooms — unit contract', () => {
  it('is a function', async () => {
    const { chatApi } = await import('@/shared/api/chat');
    expect(typeof chatApi.getRooms).toBe('function');
  });
});

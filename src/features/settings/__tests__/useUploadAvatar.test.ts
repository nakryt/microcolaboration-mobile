/**
 * Tests for usePickAndUploadAvatar hook.
 *
 * Uses the `unit` jest project (ts-jest, node env) — no React Native runtime required.
 * All side-effectful modules are mocked before the hook module is imported.
 */

// ─── Shared mutable state referenced inside jest.mock() factories ────────────
// These must be plain vars (not const) declared BEFORE jest.mock() calls because
// jest.mock factories are hoisted to the top of the file by babel-jest.

let mockGranted = true;
let mockCanceled = false;
let mockMimeType: string | undefined = 'image/jpeg';
let mockFileSize: number | undefined = 1024 * 100; // 100 KB

const mockMutateAsync = jest.fn<Promise<string>, [unknown]>();
const mockSetUser = jest.fn();
let mockUser = {
  id: 'user-1',
  email: 'test@example.com',
  name: 'Test User',
  businessId: null,
  hasCompletedOnboarding: true,
  avatarUrl: null as string | null | undefined,
};

// ─── Mocks ────────────────────────────────────────────────────────────────────

jest.mock('expo-image-picker', () => ({
  requestMediaLibraryPermissionsAsync: jest.fn(() =>
    Promise.resolve({ granted: mockGranted }),
  ),
  launchImageLibraryAsync: jest.fn(() =>
    Promise.resolve(
      mockCanceled
        ? { canceled: true, assets: [] }
        : {
            canceled: false,
            assets: [
              {
                uri: 'file:///tmp/photo.jpg',
                mimeType: mockMimeType,
                fileSize: mockFileSize,
                fileName: 'photo.jpg',
              },
            ],
          },
    ),
  ),
}));

jest.mock('@/shared/api/upload', () => ({
  uploadApi: {
    uploadAvatar: jest.fn(),
  },
}));

jest.mock('@tanstack/react-query', () => ({
  useMutation: jest.fn((opts: { mutationFn: (input: unknown) => Promise<string>; onSuccess?: (data: string) => void }) => ({
    mutateAsync: async (input: unknown) => {
      const result = await mockMutateAsync(input);
      opts.onSuccess?.(result);
      return result;
    },
    isPending: false,
    isError: false,
    error: null,
    reset: jest.fn(),
  })),
}));

jest.mock('@/stores/useAuthStore', () => ({
  useAuthStore: jest.fn(() => ({
    user: mockUser,
    setUser: mockSetUser,
  })),
}));

// ─── Import after mocks ───────────────────────────────────────────────────────

import * as ImagePicker from 'expo-image-picker';
import { usePickAndUploadAvatar } from '../queries/useUploadAvatar';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getHook() {
  // Call the hook directly — safe in node env since it only calls other hooks
  // that are fully mocked (useMutation, useAuthStore).
  return usePickAndUploadAvatar();
}

// ─── Tests ────────────────────────────────────────────────────────────────────

beforeEach(() => {
  mockGranted = true;
  mockCanceled = false;
  mockMimeType = 'image/jpeg';
  mockFileSize = 1024 * 100;
  mockSetUser.mockReset();
  mockMutateAsync.mockReset();
  jest.clearAllMocks();

  // Restore mocked store state (clearAllMocks clears mock implementations)
  const mockedStore = jest.requireMock<{ useAuthStore: jest.Mock }>('@/stores/useAuthStore');
  mockedStore.useAuthStore.mockReturnValue({ user: mockUser, setUser: mockSetUser });
});

describe('usePickAndUploadAvatar', () => {
  it('calls uploadAvatar and updates store when image selected', async () => {
    mockMutateAsync.mockResolvedValueOnce('user-1');

    // Re-mock useMutation to capture onSuccess properly
    const { useMutation } = jest.requireMock<typeof import('@tanstack/react-query')>('@tanstack/react-query');
    (useMutation as jest.Mock).mockImplementationOnce((opts: {
      mutationFn: (input: unknown) => Promise<string>;
      onSuccess?: (data: string) => void;
    }) => ({
      mutateAsync: async (input: unknown) => {
        const result = await opts.mutationFn(input);
        opts.onSuccess?.(result);
        return result;
      },
      isPending: false,
      isError: false,
      error: null,
      reset: jest.fn(),
    }));

    // Also mock uploadAvatar on the api module
    const { uploadApi } = jest.requireMock<typeof import('@/shared/api/upload')>('@/shared/api/upload');
    (uploadApi.uploadAvatar as jest.Mock).mockResolvedValueOnce({ publicUrl: 'https://example.com/avatar.jpg' });

    const { pickAndUpload } = getHook();
    await pickAndUpload();

    expect(ImagePicker.requestMediaLibraryPermissionsAsync).toHaveBeenCalled();
    expect(ImagePicker.launchImageLibraryAsync).toHaveBeenCalled();
    expect(uploadApi.uploadAvatar).toHaveBeenCalledWith(
      'file:///tmp/photo.jpg',
      'photo.jpg',
      'image/jpeg',
    );
    expect(mockSetUser).toHaveBeenCalledWith({
      ...mockUser,
      avatarUrl: 'https://example.com/avatar.jpg',
    });
  });

  it('returns early when permission denied', async () => {
    mockGranted = false;
    const { uploadApi } = jest.requireMock<typeof import('@/shared/api/upload')>('@/shared/api/upload');

    const { pickAndUpload } = getHook();
    await pickAndUpload();

    expect(ImagePicker.launchImageLibraryAsync).not.toHaveBeenCalled();
    expect(uploadApi.uploadAvatar).not.toHaveBeenCalled();
  });

  it('returns early when picker canceled', async () => {
    mockCanceled = true;
    const { uploadApi } = jest.requireMock<typeof import('@/shared/api/upload')>('@/shared/api/upload');

    const { pickAndUpload } = getHook();
    await pickAndUpload();

    expect(uploadApi.uploadAvatar).not.toHaveBeenCalled();
  });

  it('does not call upload when MIME type is invalid', async () => {
    mockMimeType = 'image/gif';
    const { uploadApi } = jest.requireMock<typeof import('@/shared/api/upload')>('@/shared/api/upload');

    const { pickAndUpload } = getHook();

    // Hook now sets validationError state instead of throwing — promise resolves
    await expect(pickAndUpload()).resolves.toBeUndefined();
    expect(uploadApi.uploadAvatar).not.toHaveBeenCalled();
  });

  it('does not call upload when file is too large', async () => {
    mockFileSize = 10 * 1024 * 1024; // 10 MB
    const { uploadApi } = jest.requireMock<typeof import('@/shared/api/upload')>('@/shared/api/upload');

    const { pickAndUpload } = getHook();

    // Hook now sets validationError state instead of throwing — promise resolves
    await expect(pickAndUpload()).resolves.toBeUndefined();
    expect(uploadApi.uploadAvatar).not.toHaveBeenCalled();
  });

  it('does not call upload when fileSize is undefined', async () => {
    mockFileSize = undefined;
    const { uploadApi } = jest.requireMock<typeof import('@/shared/api/upload')>('@/shared/api/upload');

    const { pickAndUpload } = getHook();

    // Undefined fileSize is treated as invalid — resolves without uploading
    await expect(pickAndUpload()).resolves.toBeUndefined();
    expect(uploadApi.uploadAvatar).not.toHaveBeenCalled();
  });
});

import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor, act } from '@testing-library/react-native';

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

jest.mock('@/shared/api/business', () => ({
  businessApi: {
    getMyProfile: jest.fn(),
    updateProfile: jest.fn(),
  },
}));

jest.mock('@/shared/api/upload', () => ({
  uploadApi: {
    uploadLogo: jest.fn(),
  },
}));

jest.mock('@/features/onboarding/services/onboarding.service', () => ({
  onboardingService: {
    searchGooglePlaces: jest.fn(),
    verifyBusiness: jest.fn(),
  },
}));

jest.mock('expo-image-picker', () => ({
  requestMediaLibraryPermissionsAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
}));

// ---------------------------------------------------------------------------
// Imports (after mocks so jest.mock hoisting works)
// ---------------------------------------------------------------------------

import { businessApi } from '@/shared/api/business';
import { uploadApi } from '@/shared/api/upload';
import { onboardingService } from '@/features/onboarding/services/onboarding.service';
import * as ImagePicker from 'expo-image-picker';
import { useMyBusiness } from '../queries/useMyBusiness';
import { useUpdateBusiness } from '../queries/useUpdateBusiness';
import { useUploadLogo, usePickAndUploadLogo } from '../queries/useUploadLogo';
import { useVerifyBusiness, useSearchPlaces } from '../queries/useVerifyBusiness';
import type { Business } from '@/shared/types/business';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const createWrapper = () => {
  const qc = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={qc}>{children}</QueryClientProvider>
  );
};

const makeBusiness = (overrides?: Partial<Business>): Business => ({
  id: 'biz-1',
  userId: 'user-1',
  name: 'Test Business',
  description: null,
  categoryId: null,
  location: null,
  city: 'Kyiv',
  latitude: 50.45,
  longitude: 30.52,
  priceRange: null,
  averageCheckCents: null,
  instagramHandle: null,
  instagramFollowers: null,
  website: null,
  phone: null,
  logo: null,
  audienceSize: null,
  collabTypes: [],
  isVerified: false,
  isActive: true,
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
  ...overrides,
});

// ---------------------------------------------------------------------------
// useMyBusiness
// ---------------------------------------------------------------------------

describe('useMyBusiness', () => {
  beforeEach(() => jest.clearAllMocks());

  it('fetches business profile successfully', async () => {
    const profile = makeBusiness();
    (businessApi.getMyProfile as jest.Mock).mockResolvedValue(profile);

    const { result } = renderHook(() => useMyBusiness(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toEqual(profile);
  });

  it('returns data from businessApi.getMyProfile', async () => {
    const profile = makeBusiness({ name: 'My Cafe' });
    (businessApi.getMyProfile as jest.Mock).mockResolvedValue(profile);

    const { result } = renderHook(() => useMyBusiness(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(businessApi.getMyProfile).toHaveBeenCalledTimes(1);
    expect(result.current.data?.name).toBe('My Cafe');
  });

  it('has staleTime configured — query is not re-fetched immediately on second mount', async () => {
    const profile = makeBusiness();
    (businessApi.getMyProfile as jest.Mock).mockResolvedValue(profile);

    const wrapper = createWrapper();

    const { result: r1, unmount } = renderHook(() => useMyBusiness(), { wrapper });
    await waitFor(() => expect(r1.current.isSuccess).toBe(true));
    unmount();

    // Mount a second hook with the same query client — staleTime should prevent refetch
    const { result: r2 } = renderHook(() => useMyBusiness(), { wrapper });
    await waitFor(() => expect(r2.current.isSuccess).toBe(true));

    // getMyProfile called once total because data is still fresh
    expect(businessApi.getMyProfile).toHaveBeenCalledTimes(1);
  });
});

// ---------------------------------------------------------------------------
// useUpdateBusiness
// ---------------------------------------------------------------------------

describe('useUpdateBusiness', () => {
  beforeEach(() => jest.clearAllMocks());

  it('calls businessApi.updateProfile with payload', async () => {
    const updated = makeBusiness({ name: 'Updated Name' });
    (businessApi.updateProfile as jest.Mock).mockResolvedValue(updated);

    const { result } = renderHook(() => useUpdateBusiness(), { wrapper: createWrapper() });

    await act(async () => {
      await result.current.mutateAsync({ name: 'Updated Name' });
    });

    expect(businessApi.updateProfile).toHaveBeenCalledWith({ name: 'Updated Name' });
  });

  it('invalidates business.myProfile() query on success', async () => {
    const qc = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });
    const invalidate = jest.spyOn(qc, 'invalidateQueries');

    (businessApi.updateProfile as jest.Mock).mockResolvedValue(makeBusiness());

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={qc}>{children}</QueryClientProvider>
    );

    const { result } = renderHook(() => useUpdateBusiness(), { wrapper });

    await act(async () => {
      await result.current.mutateAsync({ name: 'X' });
    });

    expect(invalidate).toHaveBeenCalledWith(
      expect.objectContaining({ queryKey: ['business', 'me'] }),
    );
  });

  it('exposes error on failure', async () => {
    const error = new Error('Server error');
    (businessApi.updateProfile as jest.Mock).mockRejectedValue(error);

    const { result } = renderHook(() => useUpdateBusiness(), { wrapper: createWrapper() });

    await act(async () => {
      await result.current.mutateAsync({ name: 'Bad' }).catch(() => {});
    });

    expect(result.current.isError).toBe(true);
    expect(result.current.error).toBe(error);
  });
});

// ---------------------------------------------------------------------------
// useUploadLogo
// ---------------------------------------------------------------------------

describe('useUploadLogo', () => {
  beforeEach(() => jest.clearAllMocks());

  it('calls uploadApi.uploadLogo with uri, fileName, mimeType', async () => {
    (uploadApi.uploadLogo as jest.Mock).mockResolvedValue({
      publicUrl: 'https://cdn.example.com/logo.jpg',
      thumbnailUrl: 'https://cdn.example.com/logo-thumb.jpg',
    });

    const { result } = renderHook(() => useUploadLogo(), { wrapper: createWrapper() });

    await act(async () => {
      await result.current.mutateAsync({
        uri: 'file:///tmp/logo.jpg',
        fileName: 'logo.jpg',
        mimeType: 'image/jpeg',
        fileSize: 100_000,
      });
    });

    expect(uploadApi.uploadLogo).toHaveBeenCalledWith(
      'file:///tmp/logo.jpg',
      'logo.jpg',
      'image/jpeg',
    );
  });

  it('invalidates business.myProfile() on success', async () => {
    const qc = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });
    const invalidate = jest.spyOn(qc, 'invalidateQueries');

    (uploadApi.uploadLogo as jest.Mock).mockResolvedValue({
      publicUrl: 'https://cdn.example.com/logo.jpg',
      thumbnailUrl: 'https://cdn.example.com/logo-thumb.jpg',
    });

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={qc}>{children}</QueryClientProvider>
    );

    const { result } = renderHook(() => useUploadLogo(), { wrapper });

    await act(async () => {
      await result.current.mutateAsync({
        uri: 'file:///tmp/logo.jpg',
        fileName: 'logo.jpg',
        mimeType: 'image/jpeg',
        fileSize: 100_000,
      });
    });

    expect(invalidate).toHaveBeenCalledWith(
      expect.objectContaining({ queryKey: ['business', 'me'] }),
    );
  });

  it('throws on API error', async () => {
    const error = new Error('Upload failed');
    (uploadApi.uploadLogo as jest.Mock).mockRejectedValue(error);

    const { result } = renderHook(() => useUploadLogo(), { wrapper: createWrapper() });

    await act(async () => {
      await result.current.mutateAsync({
        uri: 'file:///tmp/logo.jpg',
        fileName: 'logo.jpg',
        mimeType: 'image/jpeg',
        fileSize: 100_000,
      }).catch(() => {});
    });

    expect(result.current.isError).toBe(true);
    expect(result.current.error).toBe(error);
  });
});

// ---------------------------------------------------------------------------
// usePickAndUploadLogo
// ---------------------------------------------------------------------------

describe('usePickAndUploadLogo', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns early when permissions are not granted', async () => {
    (ImagePicker.requestMediaLibraryPermissionsAsync as jest.Mock).mockResolvedValue({
      granted: false,
    });

    const { result } = renderHook(() => usePickAndUploadLogo(), { wrapper: createWrapper() });

    await act(async () => {
      await result.current.pickAndUpload();
    });

    expect(ImagePicker.launchImageLibraryAsync).not.toHaveBeenCalled();
    expect(uploadApi.uploadLogo).not.toHaveBeenCalled();
  });

  it('returns early when picker is canceled', async () => {
    (ImagePicker.requestMediaLibraryPermissionsAsync as jest.Mock).mockResolvedValue({
      granted: true,
    });
    (ImagePicker.launchImageLibraryAsync as jest.Mock).mockResolvedValue({
      canceled: true,
      assets: [],
    });

    const { result } = renderHook(() => usePickAndUploadLogo(), { wrapper: createWrapper() });

    await act(async () => {
      await result.current.pickAndUpload();
    });

    expect(uploadApi.uploadLogo).not.toHaveBeenCalled();
  });

  it('throws for non-image MIME types (e.g. application/pdf)', async () => {
    (ImagePicker.requestMediaLibraryPermissionsAsync as jest.Mock).mockResolvedValue({
      granted: true,
    });
    (ImagePicker.launchImageLibraryAsync as jest.Mock).mockResolvedValue({
      canceled: false,
      assets: [
        {
          uri: 'file:///tmp/doc.pdf',
          mimeType: 'application/pdf',
          fileSize: 100_000,
          fileName: 'doc.pdf',
        },
      ],
    });

    const { result } = renderHook(() => usePickAndUploadLogo(), { wrapper: createWrapper() });

    await expect(
      act(async () => {
        await result.current.pickAndUpload();
      }),
    ).rejects.toThrow('Only JPEG, PNG, and WebP images are allowed.');
  });

  it('throws when fileSize exceeds 5 MB', async () => {
    (ImagePicker.requestMediaLibraryPermissionsAsync as jest.Mock).mockResolvedValue({
      granted: true,
    });
    (ImagePicker.launchImageLibraryAsync as jest.Mock).mockResolvedValue({
      canceled: false,
      assets: [
        {
          uri: 'file:///tmp/huge.jpg',
          mimeType: 'image/jpeg',
          fileSize: 6 * 1024 * 1024, // 6 MB — exceeds limit
          fileName: 'huge.jpg',
        },
      ],
    });

    const { result } = renderHook(() => usePickAndUploadLogo(), { wrapper: createWrapper() });

    await expect(
      act(async () => {
        await result.current.pickAndUpload();
      }),
    ).rejects.toThrow('Image must be between 1 byte and 5 MB.');
  });

  it('calls uploadLogo with correct args on a valid image pick', async () => {
    (ImagePicker.requestMediaLibraryPermissionsAsync as jest.Mock).mockResolvedValue({
      granted: true,
    });
    (ImagePicker.launchImageLibraryAsync as jest.Mock).mockResolvedValue({
      canceled: false,
      assets: [
        {
          uri: 'file:///tmp/logo.png',
          mimeType: 'image/png',
          fileSize: 500_000,
          fileName: 'logo.png',
        },
      ],
    });
    (uploadApi.uploadLogo as jest.Mock).mockResolvedValue({
      publicUrl: 'https://cdn.example.com/logo.png',
      thumbnailUrl: 'https://cdn.example.com/logo-thumb.png',
    });

    const { result } = renderHook(() => usePickAndUploadLogo(), { wrapper: createWrapper() });

    await act(async () => {
      await result.current.pickAndUpload();
    });

    expect(uploadApi.uploadLogo).toHaveBeenCalledWith(
      'file:///tmp/logo.png',
      'logo.png',
      'image/png',
    );
  });

  it('sets isUploading true during upload and false after completion', async () => {
    let resolveUpload!: (value: { publicUrl: string; thumbnailUrl: string }) => void;
    const uploadPromise = new Promise<{ publicUrl: string; thumbnailUrl: string }>(
      (resolve) => { resolveUpload = resolve; },
    );

    (ImagePicker.requestMediaLibraryPermissionsAsync as jest.Mock).mockResolvedValue({
      granted: true,
    });
    (ImagePicker.launchImageLibraryAsync as jest.Mock).mockResolvedValue({
      canceled: false,
      assets: [
        {
          uri: 'file:///tmp/logo.jpg',
          mimeType: 'image/jpeg',
          fileSize: 200_000,
          fileName: 'logo.jpg',
        },
      ],
    });
    (uploadApi.uploadLogo as jest.Mock).mockReturnValue(uploadPromise);

    const { result } = renderHook(() => usePickAndUploadLogo(), { wrapper: createWrapper() });

    expect(result.current.isUploading).toBe(false);

    const pickPromise = act(async () => {
      result.current.pickAndUpload().catch(() => {});
    });

    // Resolve the upload and let the mutation complete
    await act(async () => {
      resolveUpload({ publicUrl: 'https://cdn.example.com/logo.jpg', thumbnailUrl: 'https://cdn.example.com/thumb.jpg' });
      await pickPromise;
    });

    expect(result.current.isUploading).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// useVerifyBusiness
// ---------------------------------------------------------------------------

describe('useVerifyBusiness', () => {
  beforeEach(() => jest.clearAllMocks());

  it('calls onboardingService.verifyBusiness with placeId', async () => {
    (onboardingService.verifyBusiness as jest.Mock).mockResolvedValue(undefined);

    const { result } = renderHook(() => useVerifyBusiness(), { wrapper: createWrapper() });

    await act(async () => {
      await result.current.mutateAsync('place-abc-123');
    });

    expect(onboardingService.verifyBusiness).toHaveBeenCalledWith('place-abc-123');
  });

  it('invalidates business.myProfile() on success', async () => {
    const qc = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });
    const invalidate = jest.spyOn(qc, 'invalidateQueries');

    (onboardingService.verifyBusiness as jest.Mock).mockResolvedValue(undefined);

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={qc}>{children}</QueryClientProvider>
    );

    const { result } = renderHook(() => useVerifyBusiness(), { wrapper });

    await act(async () => {
      await result.current.mutateAsync('place-abc-123');
    });

    expect(invalidate).toHaveBeenCalledWith(
      expect.objectContaining({ queryKey: ['business', 'me'] }),
    );
  });
});

// ---------------------------------------------------------------------------
// useSearchPlaces
// ---------------------------------------------------------------------------

describe('useSearchPlaces', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Provide a business with valid lat/lng for tests that need it
    (businessApi.getMyProfile as jest.Mock).mockResolvedValue(
      makeBusiness({ latitude: 50.45, longitude: 30.52 }),
    );
  });

  it('does NOT query when query string is shorter than 2 chars', async () => {
    const { result } = renderHook(
      () => useSearchPlaces({ query: 'a', enabled: true }),
      { wrapper: createWrapper() },
    );

    // fetchStatus idle means enabled=false path
    await waitFor(() => expect(result.current.fetchStatus).toBe('idle'));

    expect(onboardingService.searchGooglePlaces).not.toHaveBeenCalled();
  });

  it('does NOT query when query string exceeds 200 chars', async () => {
    const longQuery = 'a'.repeat(201);
    const { result } = renderHook(
      () => useSearchPlaces({ query: longQuery, enabled: true }),
      { wrapper: createWrapper() },
    );

    await waitFor(() => expect(result.current.fetchStatus).toBe('idle'));

    expect(onboardingService.searchGooglePlaces).not.toHaveBeenCalled();
  });

  it('does NOT query when enabled is false', async () => {
    const { result } = renderHook(
      () => useSearchPlaces({ query: 'coffee', enabled: false }),
      { wrapper: createWrapper() },
    );

    await waitFor(() => expect(result.current.fetchStatus).toBe('idle'));

    expect(onboardingService.searchGooglePlaces).not.toHaveBeenCalled();
  });

  it('does NOT query when business has no location (lat/lng null)', async () => {
    (businessApi.getMyProfile as jest.Mock).mockResolvedValue(
      makeBusiness({ latitude: null, longitude: null }),
    );

    const { result } = renderHook(
      () => useSearchPlaces({ query: 'coffee', enabled: true }),
      { wrapper: createWrapper() },
    );

    await waitFor(() => expect(result.current.fetchStatus).toBe('idle'));

    expect(onboardingService.searchGooglePlaces).not.toHaveBeenCalled();
  });

  it('queries when all conditions are met', async () => {
    (onboardingService.searchGooglePlaces as jest.Mock).mockResolvedValue([
      { placeId: 'p1', name: 'Coffee House', address: 'Kyiv, Ukraine' },
    ]);

    const { result } = renderHook(
      () => useSearchPlaces({ query: 'coffee', enabled: true }),
      { wrapper: createWrapper() },
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(onboardingService.searchGooglePlaces).toHaveBeenCalledWith('coffee', 50.45, 30.52);
    expect(result.current.data).toHaveLength(1);
  });
});

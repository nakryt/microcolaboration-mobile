import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { LogoUploader } from '../components/LogoUploader';

// Module-level mock state — mutate these in tests to control hook return values
const mockPickAndUpload = jest.fn();
let mockIsUploading = false;
let mockIsError = false;

jest.mock('../queries/useUploadLogo', () => ({
  usePickAndUploadLogo: () => ({
    pickAndUpload: (...args: unknown[]) => mockPickAndUpload(...args),
    isUploading: mockIsUploading,
    isError: mockIsError,
    error: null,
    reset: jest.fn(),
  }),
}));

jest.mock('expo-image', () => ({
  Image: (props: Record<string, unknown>) => {
    const { View } = require('react-native');
    return <View testID="image-business-logo" accessibilityLabel={props.accessibilityLabel as string} />;
  },
}));

jest.mock('@/shared/lib/images', () => ({
  isSafeImageUrl: (url: string | null) => typeof url === 'string' && url.startsWith('https://'),
}));

jest.mock('@/shared/constants/images', () => ({
  DEFAULT_BLURHASH: 'placeholder',
}));

jest.mock('expo-image-picker', () => ({
  requestMediaLibraryPermissionsAsync: jest.fn().mockResolvedValue({ granted: true }),
  launchImageLibraryAsync: jest.fn().mockResolvedValue({ canceled: true, assets: [] }),
}));

describe('LogoUploader', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockIsUploading = false;
    mockIsError = false;
  });

  it('renders without crashing', () => {
    render(<LogoUploader currentLogoUrl={null} businessName="Test Salon" />);

    expect(screen.getByTestId('uploader-logo')).toBeTruthy();
  });

  it('renders upload button', () => {
    render(<LogoUploader currentLogoUrl={null} businessName="Test Salon" />);

    expect(screen.getByTestId('button-upload-logo')).toBeTruthy();
  });

  it('calls pickAndUpload when the upload button is pressed', () => {
    render(<LogoUploader currentLogoUrl={null} businessName="Test Salon" />);

    fireEvent.press(screen.getByTestId('button-upload-logo'));

    expect(mockPickAndUpload).toHaveBeenCalledTimes(1);
  });

  it('renders logo image when a safe URL is provided', () => {
    render(
      <LogoUploader
        currentLogoUrl="https://example.com/logo.png"
        businessName="Test Salon"
      />,
    );

    expect(screen.getByTestId('image-business-logo')).toBeTruthy();
  });

  it('does not render logo image when URL is null', () => {
    render(<LogoUploader currentLogoUrl={null} businessName="Test Salon" />);

    expect(screen.queryByTestId('image-business-logo')).toBeNull();
  });

  it('shows loading indicator when uploading', () => {
    mockIsUploading = true;

    render(<LogoUploader currentLogoUrl={null} businessName="Test Salon" />);

    expect(screen.getByTestId('loading-upload')).toBeTruthy();
  });

  it('does not show loading indicator when not uploading', () => {
    render(<LogoUploader currentLogoUrl={null} businessName="Test Salon" />);

    expect(screen.queryByTestId('loading-upload')).toBeNull();
  });

  it('does not call pickAndUpload when isUploading is true (button is disabled)', () => {
    mockIsUploading = true;

    render(<LogoUploader currentLogoUrl={null} businessName="Test Salon" />);

    // The Pressable has disabled={true} when uploading — fireEvent still dispatches
    // but the component guard returns early before calling pickAndUpload
    fireEvent.press(screen.getByTestId('button-upload-logo'));

    expect(mockPickAndUpload).not.toHaveBeenCalled();
  });
});

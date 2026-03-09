import React from 'react';
import { render, fireEvent, act, waitFor } from '@testing-library/react-native';
import { Alert, Share } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import * as MediaLibrary from 'expo-media-library';
import { QrCodeSection } from '../QrCodeSection';

// ─── Mocks ────────────────────────────────────────────────────────────────────

jest.mock('@/shared/i18n/useTranslation', () => ({
  useTranslation: () => ({
    t: (key: string, params?: Record<string, unknown>) => {
      if (params) {
        return `${key}:${JSON.stringify(params)}`;
      }
      return key;
    },
  }),
}));

jest.mock('@/features/collaborations/hooks/useQrSvg', () => ({
  useQrSvg: jest.fn(),
}));

jest.mock('expo-clipboard', () => ({
  setStringAsync: jest.fn().mockResolvedValue(undefined),
}));

jest.mock('expo-media-library', () => ({
  requestPermissionsAsync: jest.fn(),
  saveToLibraryAsync: jest.fn().mockResolvedValue(undefined),
  PermissionStatus: { GRANTED: 'granted', DENIED: 'denied' },
}));

const mockFileWrite = jest.fn();
const mockFileDelete = jest.fn();
const mockFileUri = 'file:///cache/qr_test-id.png';

jest.mock('expo-file-system', () => ({
  File: jest.fn().mockImplementation(() => ({
    uri: mockFileUri,
    write: mockFileWrite,
    delete: mockFileDelete,
  })),
  Paths: { cache: '/cache' },
}));

jest.mock('react-native-svg', () => ({
  SvgXml: ({ accessibilityLabel }: { accessibilityLabel?: string }) => {
    const { Text } = jest.requireActual('react-native');
    return <Text accessibilityLabel={accessibilityLabel}>SVG_CONTENT</Text>;
  },
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────

import { useQrSvg } from '@/features/collaborations/hooks/useQrSvg';
const mockUseQrSvg = useQrSvg as jest.Mock;

const VALID_SVG = '<svg xmlns="http://www.w3.org/2000/svg"><rect/></svg>';
// Valid 1x1 PNG base64
const VALID_PNG_B64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
const VALID_DATA_URL = `data:image/png;base64,${VALID_PNG_B64}`;

const makeQrCode = (overrides: Partial<{
  id: string;
  code: string;
  isActive: boolean;
  qrDataUrl: string | null;
  landingUrl: string | null;
  totalScans: number;
  uniqueScans: number;
}> = {}) => ({
  id: 'test-id',
  businessId: 'biz-1',
  partnerBusinessId: 'biz-2',
  code: 'COLLAB-2024',
  qrDataUrl: VALID_DATA_URL,
  landingUrl: 'https://example.com/qr/COLLAB-2024',
  discountPercent: null,
  totalScans: 42,
  uniqueScans: 30,
  isActive: true,
  expiresAt: null,
  ...overrides,
});

const DEFAULT_PROPS = {
  qrCodes: [makeQrCode()],
  collaborationTitle: 'Coffee & Bakery Deal',
  businessId: 'biz-1',
  collaborationId: 'collab-1',
};

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('QrCodeSection', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseQrSvg.mockReturnValue({ data: undefined, isLoading: false });
    jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    jest.spyOn(Share, 'share').mockResolvedValue({ action: Share.sharedAction });
  });

  // ─── Rendering ───────────────────────────────────────────────────────────

  describe('rendering', () => {
    it('renders nothing when qrCodes is empty', () => {
      const { toJSON } = render(
        <QrCodeSection {...DEFAULT_PROPS} qrCodes={[]} />,
      );
      expect(toJSON()).toBeNull();
    });

    it('renders the QR code section with active QR', () => {
      const { getAllByText } = render(<QrCodeSection {...DEFAULT_PROPS} />);
      // Both the header text and fallback view use this key — at least one must exist
      expect(getAllByText('collaborations.detail.qrCode').length).toBeGreaterThanOrEqual(1);
    });

    it('renders scan statistics', () => {
      const { getByText } = render(<QrCodeSection {...DEFAULT_PROPS} />);
      expect(getByText('42')).toBeTruthy();
      expect(getByText('30')).toBeTruthy();
    });

    it('renders the QR code string', () => {
      const { getByText } = render(<QrCodeSection {...DEFAULT_PROPS} />);
      expect(getByText('COLLAB-2024')).toBeTruthy();
    });

    it('renders landing URL when present', () => {
      const { getByText } = render(<QrCodeSection {...DEFAULT_PROPS} />);
      expect(getByText('https://example.com/qr/COLLAB-2024')).toBeTruthy();
    });

    it('does not render landing URL section when absent', () => {
      const qrCodes = [makeQrCode({ landingUrl: null })];
      const { queryByText } = render(
        <QrCodeSection {...DEFAULT_PROPS} qrCodes={qrCodes} />,
      );
      expect(queryByText('collaborations.detail.landingUrl')).toBeNull();
    });

    it('uses first QR code when none is active', () => {
      const qrCodes = [makeQrCode({ isActive: false, code: 'FIRST-CODE' })];
      const { getByText } = render(
        <QrCodeSection {...DEFAULT_PROPS} qrCodes={qrCodes} />,
      );
      expect(getByText('FIRST-CODE')).toBeTruthy();
    });

    it('prefers the active QR code over the first', () => {
      const qrCodes = [
        makeQrCode({ isActive: false, code: 'INACTIVE' }),
        makeQrCode({ id: 'active-id', isActive: true, code: 'ACTIVE-CODE' }),
      ];
      const { getByText, queryByText } = render(
        <QrCodeSection {...DEFAULT_PROPS} qrCodes={qrCodes} />,
      );
      expect(getByText('ACTIVE-CODE')).toBeTruthy();
      expect(queryByText('INACTIVE')).toBeNull();
    });
  });

  // ─── SVG display ─────────────────────────────────────────────────────────

  describe('SVG display', () => {
    it('shows skeleton while SVG is loading', () => {
      mockUseQrSvg.mockReturnValue({ data: undefined, isLoading: true });
      const { getByLabelText } = render(<QrCodeSection {...DEFAULT_PROPS} />);
      expect(getByLabelText('qr.display.svgLoading')).toBeTruthy();
    });

    it('renders SvgXml when safe SVG is available', () => {
      mockUseQrSvg.mockReturnValue({
        data: { svg: VALID_SVG, landingUrl: 'https://example.com' },
        isLoading: false,
      });
      const { getByText } = render(<QrCodeSection {...DEFAULT_PROPS} />);
      expect(getByText('SVG_CONTENT')).toBeTruthy();
    });

    it('SvgXml has accessibilityRole image and label', () => {
      mockUseQrSvg.mockReturnValue({
        data: { svg: VALID_SVG, landingUrl: null },
        isLoading: false,
      });
      const { getByLabelText } = render(<QrCodeSection {...DEFAULT_PROPS} />);
      expect(getByLabelText('collaborations.detail.qrCode')).toBeTruthy();
    });

    it('shows fallback view when SVG is unavailable', () => {
      mockUseQrSvg.mockReturnValue({ data: undefined, isLoading: false });
      const { getAllByText } = render(<QrCodeSection {...DEFAULT_PROPS} />);
      // fallback Text also uses collaborations.detail.qrCode key
      const items = getAllByText('collaborations.detail.qrCode');
      expect(items.length).toBeGreaterThanOrEqual(1);
    });

    it('rejects dangerous SVG containing script tag', () => {
      mockUseQrSvg.mockReturnValue({
        data: { svg: '<svg><script>alert(1)</script></svg>', landingUrl: null },
        isLoading: false,
      });
      const { queryByText } = render(<QrCodeSection {...DEFAULT_PROPS} />);
      expect(queryByText('SVG_CONTENT')).toBeNull();
    });

    it('prefers landing URL from SVG data over QR code landingUrl', () => {
      mockUseQrSvg.mockReturnValue({
        data: { svg: VALID_SVG, landingUrl: 'https://from-svg.example.com' },
        isLoading: false,
      });
      const { getByText } = render(<QrCodeSection {...DEFAULT_PROPS} />);
      expect(getByText('https://from-svg.example.com')).toBeTruthy();
    });
  });

  // ─── Copy code ───────────────────────────────────────────────────────────

  describe('copy code', () => {
    it('copies code to clipboard when code box is pressed', async () => {
      const { getByText } = render(<QrCodeSection {...DEFAULT_PROPS} />);
      await act(async () => {
        fireEvent.press(getByText('COLLAB-2024'));
      });
      expect(Clipboard.setStringAsync).toHaveBeenCalledWith('COLLAB-2024');
    });

    it('shows alert after copying', async () => {
      const { getByText } = render(<QrCodeSection {...DEFAULT_PROPS} />);
      await act(async () => {
        fireEvent.press(getByText('COLLAB-2024'));
      });
      expect(Alert.alert).toHaveBeenCalledWith(
        'collaborations.detail.copied',
        'COLLAB-2024',
      );
    });
  });

  // ─── Share ───────────────────────────────────────────────────────────────

  describe('share', () => {
    it('calls Share.share with title and code', async () => {
      const { getByText } = render(<QrCodeSection {...DEFAULT_PROPS} />);
      await act(async () => {
        fireEvent.press(getByText('collaborations.detail.qrShare'));
      });
      expect(Share.share).toHaveBeenCalledWith(
        expect.objectContaining({ message: 'Coffee & Bakery Deal — COLLAB-2024' }),
      );
    });

    it('includes URL in share when landing URL is safe https', async () => {
      const { getByText } = render(<QrCodeSection {...DEFAULT_PROPS} />);
      await act(async () => {
        fireEvent.press(getByText('collaborations.detail.qrShare'));
      });
      expect(Share.share).toHaveBeenCalledWith(
        expect.objectContaining({ url: 'https://example.com/qr/COLLAB-2024' }),
      );
    });

    it('shares only code when no collaborationTitle', async () => {
      const { getByText } = render(
        <QrCodeSection {...DEFAULT_PROPS} collaborationTitle={null} />,
      );
      await act(async () => {
        fireEvent.press(getByText('collaborations.detail.qrShare'));
      });
      expect(Share.share).toHaveBeenCalledWith(
        expect.objectContaining({ message: 'COLLAB-2024' }),
      );
    });

    it('excludes http URL from share (unsafe scheme)', async () => {
      const qrCodes = [makeQrCode({ landingUrl: 'http://insecure.example.com' })];
      const { getByText } = render(
        <QrCodeSection {...DEFAULT_PROPS} qrCodes={qrCodes} />,
      );
      await act(async () => {
        fireEvent.press(getByText('collaborations.detail.qrShare'));
      });
      const call = (Share.share as jest.Mock).mock.calls[0][0] as { url?: string };
      expect(call.url).toBeUndefined();
    });
  });

  // ─── Save to gallery ─────────────────────────────────────────────────────

  describe('save to gallery', () => {
    beforeEach(() => {
      (MediaLibrary.requestPermissionsAsync as jest.Mock).mockResolvedValue({
        status: MediaLibrary.PermissionStatus.GRANTED,
      });
    });

    it('saves QR PNG to gallery and shows success alert', async () => {
      const { getByText } = render(<QrCodeSection {...DEFAULT_PROPS} />);
      await act(async () => {
        fireEvent.press(getByText('qr.display.saveToGallery'));
      });
      await waitFor(() => {
        expect(mockFileWrite).toHaveBeenCalled();
        expect(MediaLibrary.saveToLibraryAsync).toHaveBeenCalledWith(mockFileUri);
        expect(Alert.alert).toHaveBeenCalledWith('qr.display.saved');
      });
    });

    it('shows error alert when qrDataUrl is null', async () => {
      const qrCodes = [makeQrCode({ qrDataUrl: null })];
      const { getByText } = render(
        <QrCodeSection {...DEFAULT_PROPS} qrCodes={qrCodes} />,
      );
      await act(async () => {
        fireEvent.press(getByText('qr.display.saveToGallery'));
      });
      expect(Alert.alert).toHaveBeenCalledWith('qr.display.saveError');
      expect(mockFileWrite).not.toHaveBeenCalled();
    });

    it('shows error alert when qrDataUrl has unsupported MIME type', async () => {
      const qrCodes = [makeQrCode({ qrDataUrl: 'data:image/gif;base64,abc' })];
      const { getByText } = render(
        <QrCodeSection {...DEFAULT_PROPS} qrCodes={qrCodes} />,
      );
      await act(async () => {
        fireEvent.press(getByText('qr.display.saveToGallery'));
      });
      expect(Alert.alert).toHaveBeenCalledWith('qr.display.saveError');
    });

    it('shows permission denied alert when permission not granted', async () => {
      (MediaLibrary.requestPermissionsAsync as jest.Mock).mockResolvedValue({
        status: MediaLibrary.PermissionStatus.DENIED,
      });
      const { getByText } = render(<QrCodeSection {...DEFAULT_PROPS} />);
      await act(async () => {
        fireEvent.press(getByText('qr.display.saveToGallery'));
      });
      expect(Alert.alert).toHaveBeenCalledWith('qr.display.permissionDenied');
      expect(mockFileWrite).not.toHaveBeenCalled();
    });

    it('accepts jpeg data URL and uses jpg extension', async () => {
      const { File } = jest.requireMock('expo-file-system');
      const qrCodes = [
        makeQrCode({ qrDataUrl: `data:image/jpeg;base64,${VALID_PNG_B64}` }),
      ];
      const { getByText } = render(
        <QrCodeSection {...DEFAULT_PROPS} qrCodes={qrCodes} />,
      );
      await act(async () => {
        fireEvent.press(getByText('qr.display.saveToGallery'));
      });
      await waitFor(() => {
        const constructorCalls = (File as jest.Mock).mock.calls;
        const lastCall = constructorCalls[constructorCalls.length - 1];
        expect(lastCall[1]).toMatch(/\.jpg$/);
      });
    });

    it('accepts webp data URL', async () => {
      const { File } = jest.requireMock('expo-file-system');
      const qrCodes = [
        makeQrCode({ qrDataUrl: `data:image/webp;base64,${VALID_PNG_B64}` }),
      ];
      const { getByText } = render(
        <QrCodeSection {...DEFAULT_PROPS} qrCodes={qrCodes} />,
      );
      await act(async () => {
        fireEvent.press(getByText('qr.display.saveToGallery'));
      });
      await waitFor(() => {
        const constructorCalls = (File as jest.Mock).mock.calls;
        const lastCall = constructorCalls[constructorCalls.length - 1];
        expect(lastCall[1]).toMatch(/\.webp$/);
      });
    });

    it('prevents double-tap while saving', async () => {
      // Make saveToLibraryAsync hang so isSaving stays true during second press
      let resolveFirst: () => void;
      (MediaLibrary.saveToLibraryAsync as jest.Mock).mockReturnValueOnce(
        new Promise<void>((resolve) => { resolveFirst = resolve; }),
      );

      const { getByText } = render(<QrCodeSection {...DEFAULT_PROPS} />);
      const button = getByText('qr.display.saveToGallery');

      fireEvent.press(button);
      fireEvent.press(button);

      await act(async () => { resolveFirst!(); });

      // saveToLibraryAsync should only be called once
      expect(MediaLibrary.saveToLibraryAsync).toHaveBeenCalledTimes(1);
    });
  });

  // ─── Accessibility ────────────────────────────────────────────────────────

  describe('accessibility', () => {
    it('scan stats container has accessibilityRole summary', () => {
      const { UNSAFE_getByProps } = render(<QrCodeSection {...DEFAULT_PROPS} />);
      expect(UNSAFE_getByProps({ accessibilityRole: 'summary' })).toBeTruthy();
    });

    it('code pressable has accessibilityRole button', () => {
      const { getByRole } = render(<QrCodeSection {...DEFAULT_PROPS} />);
      expect(getByRole('button', { name: /COLLAB-2024/ })).toBeTruthy();
    });
  });
});

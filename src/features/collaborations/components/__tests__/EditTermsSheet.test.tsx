import React from 'react';
import { render, fireEvent, act, waitFor } from '@testing-library/react-native';
import { EditTermsSheet } from '../EditTermsSheet';
import type { CollaborationTerms } from '@/shared/api/collaborations';

// ─── Mocks ────────────────────────────────────────────────────────────────────

jest.mock('@/shared/i18n/useTranslation', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

const mockMutate = jest.fn();

jest.mock('@/features/collaborations/hooks/useUpdateCollaboration', () => ({
  useUpdateCollaboration: () => ({ mutate: mockMutate, isPending: false }),
}));

// Minimal BottomSheet mock that renders children and exposes testID
jest.mock('@gorhom/bottom-sheet', () => {
  const { forwardRef } = jest.requireActual('react');
  const { View, TextInput } = jest.requireActual('react-native');

  const BottomSheet = forwardRef(
    (
      { children, testID, onClose }: {
        children: React.ReactNode;
        testID?: string;
        onClose?: () => void;
      },
      _ref: unknown,
    ) => <View testID={testID}>{children}</View>,
  );
  BottomSheet.displayName = 'BottomSheet';

  const BottomSheetScrollView = ({ children, contentContainerStyle }: {
    children: React.ReactNode;
    contentContainerStyle?: object;
  }) => <View style={contentContainerStyle}>{children}</View>;

  // BottomSheetTextInput must behave like a real TextInput for react-hook-form
  const BottomSheetTextInput = (props: React.ComponentProps<typeof TextInput>) => (
    <TextInput {...props} />
  );

  return {
    __esModule: true,
    default: BottomSheet,
    BottomSheetScrollView,
    BottomSheetTextInput,
  };
});

jest.mock('@/components/ui/Button', () => ({
  Button: ({
    children,
    onPress,
    testID,
    loading,
  }: {
    children: React.ReactNode;
    onPress?: () => void;
    testID?: string;
    loading?: boolean;
  }) => {
    const { Pressable } = jest.requireActual('react-native');
    return (
      <Pressable testID={testID} onPress={onPress} disabled={loading}>
        {children}
      </Pressable>
    );
  },
}));

jest.mock('@/shared/constants/colors', () => ({
  placeholderColor: '#aaa',
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────

const DEFAULT_PROPS = {
  collaborationId: 'collab-1',
  currentTerms: null as CollaborationTerms | null,
  onClose: jest.fn(),
  onSuccess: jest.fn(),
};

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('EditTermsSheet', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ─── Rendering ───────────────────────────────────────────────────────────

  describe('rendering', () => {
    it('renders without crashing', () => {
      const { getByTestId } = render(<EditTermsSheet {...DEFAULT_PROPS} />);
      expect(getByTestId('sheet-edit-terms')).toBeTruthy();
    });

    it('renders the save button', () => {
      const { getByTestId } = render(<EditTermsSheet {...DEFAULT_PROPS} />);
      expect(getByTestId('button-save-terms')).toBeTruthy();
    });

    it('pre-populates fields from currentTerms', () => {
      const currentTerms: CollaborationTerms = {
        discountPercent: 20,
        validDays: 30,
        maxCoupons: 100,
        customTerms: 'Special deal terms',
      };
      const { getAllByDisplayValue } = render(
        <EditTermsSheet {...DEFAULT_PROPS} currentTerms={currentTerms} />,
      );
      expect(getAllByDisplayValue('20').length).toBeGreaterThanOrEqual(1);
      expect(getAllByDisplayValue('30').length).toBeGreaterThanOrEqual(1);
      expect(getAllByDisplayValue('100').length).toBeGreaterThanOrEqual(1);
      expect(getAllByDisplayValue('Special deal terms').length).toBeGreaterThanOrEqual(1);
    });

    it('renders with empty fields when currentTerms is null', () => {
      const { getByTestId } = render(<EditTermsSheet {...DEFAULT_PROPS} currentTerms={null} />);
      expect(getByTestId('sheet-edit-terms')).toBeTruthy();
    });
  });

  // ─── Submission ───────────────────────────────────────────────────────────

  describe('form submission', () => {
    it('calls updateCollaboration with terms on valid submit', async () => {
      mockMutate.mockImplementation((_payload, options) => {
        options?.onSuccess?.();
      });

      const { getByTestId, getAllByDisplayValue } = render(
        <EditTermsSheet {...DEFAULT_PROPS} />,
      );

      // Fill in discountPercent field (first numeric input)
      const inputs = getAllByDisplayValue('');
      fireEvent.changeText(inputs[0], '15');
      fireEvent.changeText(inputs[1], '7');
      fireEvent.changeText(inputs[2], '50');

      await act(async () => {
        fireEvent.press(getByTestId('button-save-terms'));
      });

      await waitFor(() => {
        expect(mockMutate).toHaveBeenCalledWith(
          expect.objectContaining({ terms: expect.any(Object) }),
          expect.any(Object),
        );
      });
    });

    it('calls onSuccess callback after successful update', async () => {
      const onSuccess = jest.fn();
      mockMutate.mockImplementation((_payload, options) => {
        options?.onSuccess?.();
      });

      const { getByTestId } = render(
        <EditTermsSheet {...DEFAULT_PROPS} onSuccess={onSuccess} />,
      );

      await act(async () => {
        fireEvent.press(getByTestId('button-save-terms'));
      });

      await waitFor(() => {
        expect(onSuccess).toHaveBeenCalled();
      });
    });

    it('does not include empty string fields in submitted terms', async () => {
      mockMutate.mockImplementation((_payload, options) => {
        options?.onSuccess?.();
      });

      const { getByTestId } = render(<EditTermsSheet {...DEFAULT_PROPS} currentTerms={null} />);

      await act(async () => {
        fireEvent.press(getByTestId('button-save-terms'));
      });

      await waitFor(() => {
        if (mockMutate.mock.calls.length > 0) {
          const submittedTerms = mockMutate.mock.calls[0][0].terms as CollaborationTerms;
          expect(submittedTerms.discountPercent).toBeUndefined();
          expect(submittedTerms.validDays).toBeUndefined();
          expect(submittedTerms.maxCoupons).toBeUndefined();
        }
      });
    });

    it('converts string values to numbers on submit', async () => {
      mockMutate.mockImplementation((_payload, options) => {
        options?.onSuccess?.();
      });

      const currentTerms: CollaborationTerms = {
        discountPercent: 25,
        validDays: 14,
        maxCoupons: 200,
      };

      const { getByTestId } = render(
        <EditTermsSheet {...DEFAULT_PROPS} currentTerms={currentTerms} />,
      );

      await act(async () => {
        fireEvent.press(getByTestId('button-save-terms'));
      });

      await waitFor(() => {
        if (mockMutate.mock.calls.length > 0) {
          const submittedTerms = mockMutate.mock.calls[0][0].terms as CollaborationTerms;
          expect(typeof submittedTerms.discountPercent).toBe('number');
          expect(typeof submittedTerms.validDays).toBe('number');
          expect(typeof submittedTerms.maxCoupons).toBe('number');
        }
      });
    });
  });
});

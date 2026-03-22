import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StartCollaborationModal } from '../components/StartCollaborationModal';

// ─── Mocks ────────────────────────────────────────────────────────────────────

jest.mock('@gorhom/bottom-sheet', () => {
  const { forwardRef } = require('react');
  const { View, TextInput } = require('react-native');
  const BottomSheet = forwardRef(({ children }: { children: React.ReactNode }, _ref: unknown) => (
    <View testID="bottom-sheet">{children}</View>
  ));
  return {
    __esModule: true,
    default: BottomSheet,
    BottomSheetView: View,
    BottomSheetTextInput: TextInput,
  };
});

jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children }: { children: React.ReactNode }) => children,
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

// Mock DatePicker to avoid SafeAreaView/Modal complexity in unit tests
jest.mock('@/components/ui/DatePicker', () => {
  const { View, Pressable, Text } = require('react-native');
  return {
    DatePicker: ({
      label,
      accessibilityLabel,
      error,
    }: {
      label?: string;
      accessibilityLabel?: string;
      error?: string;
    }) => (
      <View>
        <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? label}>
          <Text>{label}</Text>
        </Pressable>
        {error ? <Text>{error}</Text> : null}
      </View>
    ),
  };
});

const mockTemplates = [
  { id: 'tpl-1', name: 'Знижка' },
  { id: 'tpl-2', name: 'Промо' },
];

jest.mock('../queries/useCollabTemplates', () => ({
  useCollabTemplates: () => ({ data: mockTemplates, isLoading: false }),
}));

const mockCreateCollaboration = jest.fn();
jest.mock('../services/matches.service', () => ({
  matchesService: {
    createCollaboration: (...args: unknown[]) => mockCreateCollaboration(...args),
  },
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────

function Wrapper({ children }: { children: React.ReactNode }) {
  const qc = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  return <QueryClientProvider client={qc}>{children}</QueryClientProvider>;
}

const defaultProps = {
  partnerId: 'partner-xyz',
  onClose: jest.fn(),
  onSuccess: jest.fn(),
};

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('StartCollaborationModal', () => {
  beforeEach(() => jest.clearAllMocks());

  it('renders the modal container', () => {
    render(<StartCollaborationModal {...defaultProps} />, { wrapper: Wrapper });
    expect(screen.getByTestId('modal-collaboration')).toBeTruthy();
  });

  it('renders the form title', () => {
    render(<StartCollaborationModal {...defaultProps} />, { wrapper: Wrapper });
    expect(screen.getByTestId('text-collaboration-title')).toBeTruthy();
  });

  it('renders template chips from useCollabTemplates', () => {
    render(<StartCollaborationModal {...defaultProps} />, { wrapper: Wrapper });
    expect(screen.getByTestId('button-template-tpl-1')).toBeTruthy();
    expect(screen.getByTestId('button-template-tpl-2')).toBeTruthy();
  });

  it('renders the title text input', () => {
    render(<StartCollaborationModal {...defaultProps} />, { wrapper: Wrapper });
    expect(screen.getByTestId('input-collaboration-title')).toBeTruthy();
  });

  it('renders DatePicker for start date', () => {
    render(<StartCollaborationModal {...defaultProps} />, { wrapper: Wrapper });
    expect(screen.getByLabelText('matches.collab.startDateLabel')).toBeTruthy();
  });

  it('renders DatePicker for end date', () => {
    render(<StartCollaborationModal {...defaultProps} />, { wrapper: Wrapper });
    expect(screen.getByLabelText('matches.collab.endDateLabel')).toBeTruthy();
  });

  it('renders the submit button', () => {
    render(<StartCollaborationModal {...defaultProps} />, { wrapper: Wrapper });
    expect(screen.getByTestId('button-collaboration-submit')).toBeTruthy();
  });

  it('shows validation error when submit is pressed with empty title', async () => {
    render(<StartCollaborationModal {...defaultProps} />, { wrapper: Wrapper });
    fireEvent.press(screen.getByTestId('button-collaboration-submit'));
    await waitFor(() => {
      expect(screen.getByTestId('error-template')).toBeTruthy();
    });
  });

  it('does not call createCollaboration when partnerId is invalid', async () => {
    mockCreateCollaboration.mockResolvedValue({ id: 'collab-1' });
    render(
      <StartCollaborationModal {...defaultProps} partnerId="../bad/id" />,
      { wrapper: Wrapper },
    );
    // Fill in title to pass form validation
    fireEvent.changeText(screen.getByTestId('input-collaboration-title'), 'Test Collab');
    fireEvent.press(screen.getByTestId('button-collaboration-submit'));
    await waitFor(() => expect(mockCreateCollaboration).not.toHaveBeenCalled());
  });
});

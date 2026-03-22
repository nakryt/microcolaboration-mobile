import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { Alert } from 'react-native';
import { CollaborationActions } from '../CollaborationActions';
import type { CollaborationDetail } from '@/shared/api/collaborations';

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

// ─── Helpers ──────────────────────────────────────────────────────────────────

const makeCollaboration = (
  overrides: Partial<CollaborationDetail> = {},
): CollaborationDetail => ({
  id: 'collab-1',
  businessAId: 'biz-a',
  businessBId: 'biz-b',
  templateId: null,
  type: null,
  title: null,
  terms: null,
  status: 'proposed',
  startDate: null,
  endDate: null,
  totalScansA: 0,
  totalScansB: 0,
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
  partner: null,
  template: null,
  qrCodes: [],
  ...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('CollaborationActions', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  });

  // ─── Rendering — null states ──────────────────────────────────────────────

  describe('rendering — null states', () => {
    it('renders nothing when proposed and user is not a participant', () => {
      const { toJSON } = render(
        <CollaborationActions
          collaboration={makeCollaboration({ status: 'proposed' })}
          currentBusinessId="biz-other"
        />,
      );
      expect(toJSON()).toBeNull();
    });

    it('renders nothing when completed', () => {
      const { toJSON } = render(
        <CollaborationActions
          collaboration={makeCollaboration({ status: 'completed' })}
          currentBusinessId="biz-a"
        />,
      );
      expect(toJSON()).toBeNull();
    });

    it('renders nothing when cancelled', () => {
      const { toJSON } = render(
        <CollaborationActions
          collaboration={makeCollaboration({ status: 'cancelled' })}
          currentBusinessId="biz-a"
        />,
      );
      expect(toJSON()).toBeNull();
    });

    it('renders nothing when active but currentBusinessId is null', () => {
      const { toJSON } = render(
        <CollaborationActions
          collaboration={makeCollaboration({ status: 'active' })}
          currentBusinessId={null}
        />,
      );
      expect(toJSON()).toBeNull();
    });
  });

  // ─── Proposed — business B (recipient) ───────────────────────────────────

  describe('proposed status — businessB (recipient)', () => {
    const collaboration = makeCollaboration({ status: 'proposed' });
    const currentBusinessId = 'biz-b';

    it('renders section-actions', () => {
      const { getByTestId } = render(
        <CollaborationActions
          collaboration={collaboration}
          currentBusinessId={currentBusinessId}
        />,
      );
      expect(getByTestId('section-actions')).toBeTruthy();
    });

    it('renders accept and reject buttons', () => {
      const { getByTestId } = render(
        <CollaborationActions
          collaboration={collaboration}
          currentBusinessId={currentBusinessId}
        />,
      );
      expect(getByTestId('button-action-accept')).toBeTruthy();
      expect(getByTestId('button-action-reject')).toBeTruthy();
    });

    it('shows alert and calls updateCollaboration with active on accept press', () => {
      const { getByTestId } = render(
        <CollaborationActions
          collaboration={collaboration}
          currentBusinessId={currentBusinessId}
        />,
      );
      fireEvent.press(getByTestId('button-action-accept'));
      expect(Alert.alert).toHaveBeenCalled();

      // Simulate pressing the confirm button in the alert
      const alertButtons = (Alert.alert as jest.Mock).mock.calls[0][2] as Array<{
        onPress?: () => void;
      }>;
      const confirmButton = alertButtons.find((b) => b.onPress);
      confirmButton?.onPress?.();
      expect(mockMutate).toHaveBeenCalledWith({ status: 'active' });
    });

    it('shows alert and calls updateCollaboration with rejected on reject press', () => {
      const { getByTestId } = render(
        <CollaborationActions
          collaboration={collaboration}
          currentBusinessId={currentBusinessId}
        />,
      );
      fireEvent.press(getByTestId('button-action-reject'));
      expect(Alert.alert).toHaveBeenCalled();

      const alertButtons = (Alert.alert as jest.Mock).mock.calls[0][2] as Array<{
        onPress?: () => void;
      }>;
      const confirmButton = alertButtons.find((b) => b.onPress);
      confirmButton?.onPress?.();
      expect(mockMutate).toHaveBeenCalledWith({ status: 'rejected' });
    });
  });

  // ─── Proposed — business A (proposer) ────────────────────────────────────

  describe('proposed status — businessA (proposer)', () => {
    const collaboration = makeCollaboration({ status: 'proposed' });
    const currentBusinessId = 'biz-a';

    it('renders section-actions', () => {
      const { getByTestId } = render(
        <CollaborationActions
          collaboration={collaboration}
          currentBusinessId={currentBusinessId}
        />,
      );
      expect(getByTestId('section-actions')).toBeTruthy();
    });

    it('renders cancel button', () => {
      const { getByTestId } = render(
        <CollaborationActions
          collaboration={collaboration}
          currentBusinessId={currentBusinessId}
        />,
      );
      expect(getByTestId('button-action-cancel')).toBeTruthy();
    });

    it('calls updateCollaboration with cancelled on cancel confirm', () => {
      const { getByTestId } = render(
        <CollaborationActions
          collaboration={collaboration}
          currentBusinessId={currentBusinessId}
        />,
      );
      fireEvent.press(getByTestId('button-action-cancel'));
      const alertButtons = (Alert.alert as jest.Mock).mock.calls[0][2] as Array<{
        onPress?: () => void;
      }>;
      const confirmButton = alertButtons.find((b) => b.onPress);
      confirmButton?.onPress?.();
      expect(mockMutate).toHaveBeenCalledWith({ status: 'cancelled' });
    });
  });

  // ─── Active ───────────────────────────────────────────────────────────────

  describe('active status', () => {
    const collaboration = makeCollaboration({ status: 'active' });
    const currentBusinessId = 'biz-a';

    it('renders section-actions with pause and complete buttons', () => {
      const { getByTestId } = render(
        <CollaborationActions
          collaboration={collaboration}
          currentBusinessId={currentBusinessId}
        />,
      );
      expect(getByTestId('section-actions')).toBeTruthy();
      expect(getByTestId('button-action-pause')).toBeTruthy();
      expect(getByTestId('button-action-complete')).toBeTruthy();
    });

    it('calls updateCollaboration with paused on pause confirm', () => {
      const { getByTestId } = render(
        <CollaborationActions
          collaboration={collaboration}
          currentBusinessId={currentBusinessId}
        />,
      );
      fireEvent.press(getByTestId('button-action-pause'));
      const alertButtons = (Alert.alert as jest.Mock).mock.calls[0][2] as Array<{
        onPress?: () => void;
      }>;
      alertButtons.find((b) => b.onPress)?.onPress?.();
      expect(mockMutate).toHaveBeenCalledWith({ status: 'paused' });
    });

    it('calls updateCollaboration with completed on complete confirm', () => {
      const { getByTestId } = render(
        <CollaborationActions
          collaboration={collaboration}
          currentBusinessId={currentBusinessId}
        />,
      );
      fireEvent.press(getByTestId('button-action-complete'));
      const alertButtons = (Alert.alert as jest.Mock).mock.calls[0][2] as Array<{
        onPress?: () => void;
      }>;
      alertButtons.find((b) => b.onPress)?.onPress?.();
      expect(mockMutate).toHaveBeenCalledWith({ status: 'completed' });
    });
  });

  // ─── Paused ───────────────────────────────────────────────────────────────

  describe('paused status', () => {
    const collaboration = makeCollaboration({ status: 'paused' });
    const currentBusinessId = 'biz-a';

    it('renders section-actions with resume and cancel buttons', () => {
      const { getByTestId } = render(
        <CollaborationActions
          collaboration={collaboration}
          currentBusinessId={currentBusinessId}
        />,
      );
      expect(getByTestId('section-actions')).toBeTruthy();
      expect(getByTestId('button-action-resume')).toBeTruthy();
      expect(getByTestId('button-action-cancel')).toBeTruthy();
    });

    it('calls updateCollaboration with active on resume confirm', () => {
      const { getByTestId } = render(
        <CollaborationActions
          collaboration={collaboration}
          currentBusinessId={currentBusinessId}
        />,
      );
      fireEvent.press(getByTestId('button-action-resume'));
      const alertButtons = (Alert.alert as jest.Mock).mock.calls[0][2] as Array<{
        onPress?: () => void;
      }>;
      alertButtons.find((b) => b.onPress)?.onPress?.();
      expect(mockMutate).toHaveBeenCalledWith({ status: 'active' });
    });
  });

  // ─── Alert cancel button ──────────────────────────────────────────────────

  describe('alert cancel button', () => {
    it('does not call mutate when cancel is pressed in alert', () => {
      const { getByTestId } = render(
        <CollaborationActions
          collaboration={makeCollaboration({ status: 'active' })}
          currentBusinessId="biz-a"
        />,
      );
      fireEvent.press(getByTestId('button-action-pause'));
      const alertButtons = (Alert.alert as jest.Mock).mock.calls[0][2] as Array<{
        style?: string;
        onPress?: () => void;
      }>;
      const cancelButton = alertButtons.find((b) => b.style === 'cancel');
      cancelButton?.onPress?.();
      expect(mockMutate).not.toHaveBeenCalled();
    });
  });
});

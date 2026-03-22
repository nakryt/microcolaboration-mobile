import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { VerificationSection } from '../components/VerificationSection';

const mockShowToast = jest.fn();
let mockVerifyMutateFn = jest.fn();
let mockVerifyIsPending = false;
let mockVerifyIsError = false;
let mockSearchData: { placeId: string; name: string; address: string }[] | undefined = undefined;
let mockSearchIsFetching = false;

jest.mock('@/stores/useToastStore', () => ({
  useToast: () => ({
    show: (...args: unknown[]) => mockShowToast(...args),
  }),
}));

jest.mock('../queries/useVerifyBusiness', () => ({
  useSearchPlaces: () => ({
    data: mockSearchData,
    isFetching: mockSearchIsFetching,
  }),
  useVerifyBusiness: () => ({
    mutate: (...args: unknown[]) => mockVerifyMutateFn(...args),
    isPending: mockVerifyIsPending,
    isError: mockVerifyIsError,
  }),
}));

jest.mock('@/components/ui/Badge', () => ({
  Badge: (props: Record<string, unknown>) => {
    const { View } = require('react-native');
    return <View testID="badge-verified" />;
  },
}));

jest.mock('@/components/ui/Button', () => ({
  Button: (props: {
    testID?: string;
    onPress?: () => void;
    loading?: boolean;
    children: React.ReactNode;
  }) => {
    const { Pressable, Text } = require('react-native');
    return (
      <Pressable testID={props.testID} onPress={props.onPress} disabled={props.loading}>
        <Text>{props.children}</Text>
      </Pressable>
    );
  },
}));

jest.mock('@/shared/hooks/useDebounce', () => ({
  useDebounce: (value: string) => value,
}));

jest.mock('@/shared/constants/colors', () => ({
  placeholderColor: '#999',
  iconColors: { primaryLight: '#6366f1' },
}));

describe('VerificationSection', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockVerifyMutateFn = jest.fn();
    mockVerifyIsPending = false;
    mockVerifyIsError = false;
    mockSearchData = undefined;
    mockSearchIsFetching = false;
  });

  describe('unverified state', () => {
    it('renders without crashing', () => {
      render(<VerificationSection isVerified={false} />);

      expect(screen.getByTestId('section-business-verification')).toBeTruthy();
    });

    it('renders the start-verification button when not verified and not expanded', () => {
      render(<VerificationSection isVerified={false} />);

      expect(screen.getByTestId('button-start-verification')).toBeTruthy();
    });

    it('does not render verified status text when not verified', () => {
      render(<VerificationSection isVerified={false} />);

      expect(screen.queryByTestId('text-verification-status')).toBeNull();
    });

    it('expands the search form when the start-verification button is pressed', () => {
      render(<VerificationSection isVerified={false} />);

      fireEvent.press(screen.getByTestId('button-start-verification'));

      // After expanding, the start button is replaced by the search UI
      expect(screen.queryByTestId('button-start-verification')).toBeNull();
    });
  });

  describe('verified state', () => {
    it('renders without crashing', () => {
      render(<VerificationSection isVerified={true} />);

      expect(screen.getByTestId('section-business-verification')).toBeTruthy();
    });

    it('renders verification status text when verified', () => {
      render(<VerificationSection isVerified={true} />);

      expect(screen.getByTestId('text-verification-status')).toBeTruthy();
    });

    it('renders verified badge when verified', () => {
      render(<VerificationSection isVerified={true} />);

      expect(screen.getByTestId('badge-verified')).toBeTruthy();
    });

    it('does not render start-verification button when verified', () => {
      render(<VerificationSection isVerified={true} />);

      expect(screen.queryByTestId('button-start-verification')).toBeNull();
    });
  });

  describe('search flow', () => {
    it('shows search results when places are returned', () => {
      mockSearchData = [
        { placeId: 'place-1', name: 'Salon One', address: 'Kyiv, Ukraine' },
      ];

      render(<VerificationSection isVerified={false} />);

      // Expand verification
      fireEvent.press(screen.getByTestId('button-start-verification'));

      // Type enough characters to trigger search (debounce is mocked to pass-through)
      const inputs = screen.UNSAFE_queryAllByType(
        require('react-native').TextInput,
      );
      if (inputs.length > 0 && inputs[0]) {
        fireEvent.changeText(inputs[0], 'Salon');
      }

      // Search result should be visible
      expect(screen.queryByText('Salon One')).toBeTruthy();
    });
  });
});

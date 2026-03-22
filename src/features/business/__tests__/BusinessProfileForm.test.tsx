import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import { BusinessProfileForm } from '../components/BusinessProfileForm';
import type { Business } from '@/shared/types/business';

const mockOnSuccess = jest.fn();
const mockOnCancel = jest.fn();
const mockShowToast = jest.fn();
const mockMutate = jest.fn();
let mockIsPending = false;
let mockIsError = false;

jest.mock('../queries/useUpdateBusiness', () => ({
  useUpdateBusiness: () => ({
    mutate: (...args: unknown[]) => mockMutate(...args),
    isPending: mockIsPending,
    isError: mockIsError,
  }),
}));

jest.mock('@/features/onboarding/queries/useCategories', () => ({
  useCategories: () => ({
    data: [
      { id: 'cat-1', name: 'Beauty', slug: 'beauty' },
      { id: 'cat-2', name: 'Fitness', slug: 'fitness' },
    ],
    isLoading: false,
  }),
}));

jest.mock('@/stores/useToastStore', () => ({
  useToast: () => ({
    show: (...args: unknown[]) => mockShowToast(...args),
  }),
}));

jest.mock('@/shared/api/geocode', () => ({
  geocodeApi: {
    search: jest.fn().mockResolvedValue([]),
    getDetails: jest.fn(),
  },
}));

jest.mock('@/shared/hooks/useDebounce', () => ({
  useDebounce: (value: string) => value,
}));

jest.mock('@/shared/constants/colors', () => ({
  placeholderColor: '#999',
  iconColors: { primaryLight: '#6366f1' },
}));

// Mock shared UI components that have complex internal dependencies
jest.mock('@/components/ui/Select', () => ({
  Select: (props: {
    testID?: string;
    label?: string;
    value: string | null;
    onValueChange: (v: string) => void;
    placeholder?: string;
  }) => {
    const { View, Text } = require('react-native');
    return (
      <View testID={props.testID}>
        <Text>{props.label}</Text>
      </View>
    );
  },
}));

jest.mock('@/components/ui/Skeleton', () => ({
  Skeleton: () => {
    const { View } = require('react-native');
    return <View testID="skeleton-item" />;
  },
}));

const baseBusiness: Business = {
  id: 'biz-1',
  userId: 'user-1',
  name: 'My Salon',
  description: 'A great salon',
  categoryId: 'cat-1',
  location: 'Kyiv, Ukraine',
  city: 'Kyiv',
  latitude: 50.45,
  longitude: 30.52,
  priceRange: 'mid',
  averageCheckCents: null,
  instagramHandle: 'mysalon',
  instagramFollowers: 500,
  website: 'https://mysalon.com',
  phone: '+380501234567',
  logo: null,
  audienceSize: null,
  collabTypes: [],
  isVerified: false,
  isActive: true,
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
};

describe('BusinessProfileForm', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockIsPending = false;
    mockIsError = false;
  });

  it('renders without crashing', () => {
    render(
      <BusinessProfileForm
        business={baseBusiness}
        onSuccess={mockOnSuccess}
        onCancel={mockOnCancel}
      />,
    );

    expect(screen.getByTestId('form-business-profile')).toBeTruthy();
  });

  it('renders the business name input', () => {
    render(
      <BusinessProfileForm
        business={baseBusiness}
        onSuccess={mockOnSuccess}
        onCancel={mockOnCancel}
      />,
    );

    expect(screen.getByTestId('input-business-name')).toBeTruthy();
  });

  it('populates the business name input with the current business name', () => {
    render(
      <BusinessProfileForm
        business={baseBusiness}
        onSuccess={mockOnSuccess}
        onCancel={mockOnCancel}
      />,
    );

    expect(screen.getByTestId('input-business-name').props.value).toBe('My Salon');
  });

  it('renders the description textarea', () => {
    render(
      <BusinessProfileForm
        business={baseBusiness}
        onSuccess={mockOnSuccess}
        onCancel={mockOnCancel}
      />,
    );

    // TextArea puts testID on its wrapper View; the TextInput inside gets testID-input
    expect(screen.getByTestId('input-business-description')).toBeTruthy();
  });

  it('renders the save button', () => {
    render(
      <BusinessProfileForm
        business={baseBusiness}
        onSuccess={mockOnSuccess}
        onCancel={mockOnCancel}
      />,
    );

    expect(screen.getByTestId('button-save-profile')).toBeTruthy();
  });

  it('renders the cancel button', () => {
    render(
      <BusinessProfileForm
        business={baseBusiness}
        onSuccess={mockOnSuccess}
        onCancel={mockOnCancel}
      />,
    );

    expect(screen.getByTestId('button-cancel-profile')).toBeTruthy();
  });

  it('calls onCancel when the cancel button is pressed', () => {
    render(
      <BusinessProfileForm
        business={baseBusiness}
        onSuccess={mockOnSuccess}
        onCancel={mockOnCancel}
      />,
    );

    fireEvent.press(screen.getByTestId('button-cancel-profile'));

    expect(mockOnCancel).toHaveBeenCalledTimes(1);
  });

  it('calls updateMutation.mutate when the save button is pressed with valid data', async () => {
    mockMutate.mockImplementationOnce((_payload: unknown, options: { onSuccess?: () => void }) => {
      options?.onSuccess?.();
    });

    render(
      <BusinessProfileForm
        business={baseBusiness}
        onSuccess={mockOnSuccess}
        onCancel={mockOnCancel}
      />,
    );

    fireEvent.press(screen.getByTestId('button-save-profile'));

    await waitFor(() => {
      expect(mockMutate).toHaveBeenCalledTimes(1);
    });
  });

  it('shows validation error when name is cleared and form is submitted', async () => {
    render(
      <BusinessProfileForm
        business={baseBusiness}
        onSuccess={mockOnSuccess}
        onCancel={mockOnCancel}
      />,
    );

    // Clear the name field
    fireEvent.changeText(screen.getByTestId('input-business-name'), '');

    fireEvent.press(screen.getByTestId('button-save-profile'));

    await waitFor(() => {
      // mutate should NOT be called since validation fails
      expect(mockMutate).not.toHaveBeenCalled();
    });
  });

  it('save button is disabled when mutation is pending', () => {
    mockIsPending = true;

    render(
      <BusinessProfileForm
        business={baseBusiness}
        onSuccess={mockOnSuccess}
        onCancel={mockOnCancel}
      />,
    );

    expect(screen.getByTestId('button-save-profile').props.accessibilityState?.disabled).toBe(true);
  });
});

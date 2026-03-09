import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react-native';
import { Step2Location } from '../components/steps/Step2Location';

// ─── Mocks ────────────────────────────────────────────────────────────────────

jest.mock('expo-location', () => ({
  requestForegroundPermissionsAsync: jest.fn().mockResolvedValue({ status: 'denied' }),
  getCurrentPositionAsync: jest.fn(),
  reverseGeocodeAsync: jest.fn(),
  Accuracy: { Balanced: 3 },
}));

jest.mock('react-native-maps', () => {
  const { View } = require('react-native');
  const MapView = (props: object) => <View testID="map-view" {...props} />;
  const Marker = (props: object) => <View testID="map-marker" {...props} />;
  return { __esModule: true, default: MapView, Marker };
});

// ─── Tests ────────────────────────────────────────────────────────────────────

const mockOnValidSubmit = jest.fn();

function renderStep(defaultValues?: Parameters<typeof Step2Location>[0]['defaultValues']) {
  const ref = React.createRef<{ submit: () => Promise<boolean> }>();
  const utils = render(
    <Step2Location ref={ref} onValidSubmit={mockOnValidSubmit} defaultValues={defaultValues} />,
  );
  return { ref, ...utils };
}

describe('Step2Location', () => {
  beforeEach(() => jest.clearAllMocks());

  it('renders location and city inputs', () => {
    renderStep();
    expect(screen.getByLabelText('Адреса бізнесу')).toBeTruthy();
    expect(screen.getByLabelText('Місто')).toBeTruthy();
  });

  it('renders the map view', () => {
    renderStep();
    expect(screen.getByTestId('map-view')).toBeTruthy();
  });

  it('renders the use-my-location button', () => {
    renderStep();
    // t('onboarding.step2.useMyLocation') = 'Використати моє місцезнаходження'
    expect(screen.getByLabelText('Використати моє місцезнаходження')).toBeTruthy();
  });

  it('returns false from submit when location is empty', async () => {
    const { ref } = renderStep();
    let result: boolean | undefined;
    await act(async () => {
      result = await ref.current?.submit();
    });
    expect(result).toBe(false);
    expect(mockOnValidSubmit).not.toHaveBeenCalled();
  });

  it('returns true and calls onValidSubmit with valid data', async () => {
    const { ref } = renderStep();
    fireEvent.changeText(screen.getByLabelText('Адреса бізнесу'), 'вул. Хрещатик 1');
    fireEvent.changeText(screen.getByLabelText('Місто'), 'Київ');

    let result: boolean | undefined;
    await act(async () => {
      result = await ref.current?.submit();
    });
    await waitFor(() => {
      expect(result).toBe(true);
      expect(mockOnValidSubmit).toHaveBeenCalledWith(
        expect.objectContaining({ location: 'вул. Хрещатик 1', city: 'Київ' }),
      );
    });
  });

  it('prefills defaultValues', () => {
    renderStep({
      location: 'вул. Шевченка 5',
      city: 'Львів',
      latitude: 49.8,
      longitude: 24.0,
    });
    expect(screen.getByDisplayValue('вул. Шевченка 5')).toBeTruthy();
    expect(screen.getByDisplayValue('Львів')).toBeTruthy();
  });
});

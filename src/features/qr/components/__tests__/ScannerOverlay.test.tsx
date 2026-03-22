import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { ScannerOverlay } from '../ScannerOverlay';

jest.mock('@/shared/i18n/useTranslation', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

jest.mock('react-native', () => {
  const rn = jest.requireActual<typeof import('react-native')>('react-native');
  return {
    ...rn,
    useWindowDimensions: () => ({ width: 390, height: 844 }),
  };
});

describe('ScannerOverlay', () => {
  it('renders without crashing', () => {
    render(<ScannerOverlay />);
  });

  it('renders the scan hint text', () => {
    render(<ScannerOverlay />);
    expect(screen.getByTestId('text-scan-hint')).toBeTruthy();
  });

  it('shows i18n scan hint key', () => {
    render(<ScannerOverlay />);
    expect(screen.getByTestId('text-scan-hint').props.children).toBe('qr.scanner.scanHint');
  });
});

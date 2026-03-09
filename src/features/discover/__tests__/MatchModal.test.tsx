import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { MatchModal } from '../components/MatchModal';

jest.mock('react-native-reanimated', () => require('react-native-reanimated/mock'));
jest.mock('expo-image', () => ({
  Image: 'Image',
}));

describe('MatchModal', () => {
  const baseProps = {
    visible: true,
    partnerName: 'Café Aroma',
    partnerLogo: null,
    myLogo: null,
    onChat: jest.fn(),
    onContinue: jest.fn(),
  };

  beforeEach(() => jest.clearAllMocks());

  it('renders the match title when visible', () => {
    render(<MatchModal {...baseProps} />);
    expect(screen.getByText('🎉 Взаємний матч!')).toBeTruthy();
  });

  it('renders the partner name', () => {
    render(<MatchModal {...baseProps} />);
    expect(screen.getByText('Café Aroma')).toBeTruthy();
  });

  it('renders the "Написати" chat button', () => {
    render(<MatchModal {...baseProps} />);
    expect(screen.getByText('Написати')).toBeTruthy();
  });

  it('renders the "Продовжити" continue button', () => {
    render(<MatchModal {...baseProps} />);
    expect(screen.getByText('Продовжити')).toBeTruthy();
  });

  it('calls onChat when chat button is pressed', () => {
    render(<MatchModal {...baseProps} />);
    fireEvent.press(screen.getByText('Написати'));
    expect(baseProps.onChat).toHaveBeenCalledTimes(1);
  });

  it('calls onContinue when continue button is pressed', () => {
    render(<MatchModal {...baseProps} />);
    fireEvent.press(screen.getByText('Продовжити'));
    expect(baseProps.onContinue).toHaveBeenCalledTimes(1);
  });

  it('does not render modal content when visible=false', () => {
    render(<MatchModal {...baseProps} visible={false} />);
    expect(screen.queryByText('🎉 Взаємний матч!')).toBeNull();
  });
});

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

  it('renders the modal container when visible', () => {
    render(<MatchModal {...baseProps} />);
    expect(screen.getByTestId('modal-match')).toBeTruthy();
  });

  it('renders the match title when visible', () => {
    render(<MatchModal {...baseProps} />);
    expect(screen.getByTestId('text-match-title')).toBeTruthy();
  });

  it('renders the partner name', () => {
    render(<MatchModal {...baseProps} />);
    expect(screen.getByTestId('text-match-partner-name')).toBeTruthy();
  });

  it('renders the chat button', () => {
    render(<MatchModal {...baseProps} />);
    expect(screen.getByTestId('button-match-chat')).toBeTruthy();
  });

  it('renders the continue button', () => {
    render(<MatchModal {...baseProps} />);
    expect(screen.getByTestId('button-match-continue')).toBeTruthy();
  });

  it('calls onChat when chat button is pressed', () => {
    render(<MatchModal {...baseProps} />);
    fireEvent.press(screen.getByTestId('button-match-chat'));
    expect(baseProps.onChat).toHaveBeenCalledTimes(1);
  });

  it('calls onContinue when continue button is pressed', () => {
    render(<MatchModal {...baseProps} />);
    fireEvent.press(screen.getByTestId('button-match-continue'));
    expect(baseProps.onContinue).toHaveBeenCalledTimes(1);
  });

  it('does not render modal content when visible=false', () => {
    render(<MatchModal {...baseProps} visible={false} />);
    expect(screen.queryByTestId('modal-match')).toBeNull();
  });
});

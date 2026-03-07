import React from 'react';
import { render, fireEvent, screen } from '@testing-library/react-native';
import { ChatInput } from '../components/ChatInput';

// lucide-react-native mock
jest.mock('lucide-react-native', () => ({
  ArrowUp: 'ArrowUp',
}));

describe('ChatInput', () => {
  it('send button is disabled when input is empty', () => {
    const onSend = jest.fn();
    render(<ChatInput onSend={onSend} />);
    const sendButton = screen.getByRole('button', { name: 'Надіслати повідомлення' });
    expect(sendButton.props.accessibilityState?.disabled).toBe(true);
  });

  it('send button is enabled when input has text', () => {
    const onSend = jest.fn();
    render(<ChatInput onSend={onSend} />);
    const input = screen.getByLabelText('Поле повідомлення');
    fireEvent.changeText(input, 'Hello');
    const sendButton = screen.getByRole('button', { name: 'Надіслати повідомлення' });
    expect(sendButton.props.accessibilityState?.disabled).toBe(false);
  });

  it('calls onSend with trimmed text and clears input', () => {
    const onSend = jest.fn();
    render(<ChatInput onSend={onSend} />);
    const input = screen.getByLabelText('Поле повідомлення');
    fireEvent.changeText(input, '  Hello world  ');
    const sendButton = screen.getByRole('button', { name: 'Надіслати повідомлення' });
    fireEvent.press(sendButton);
    expect(onSend).toHaveBeenCalledWith('Hello world');
    expect(input.props.value).toBe('');
  });

  it('does not call onSend when input is empty', () => {
    const onSend = jest.fn();
    render(<ChatInput onSend={onSend} />);
    const sendButton = screen.getByRole('button', { name: 'Надіслати повідомлення' });
    fireEvent.press(sendButton);
    expect(onSend).not.toHaveBeenCalled();
  });

  it('send button is disabled when disabled prop is true', () => {
    const onSend = jest.fn();
    render(<ChatInput onSend={onSend} disabled />);
    const input = screen.getByLabelText('Поле повідомлення');
    fireEvent.changeText(input, 'Hello');
    const sendButton = screen.getByRole('button', { name: 'Надіслати повідомлення' });
    expect(sendButton.props.accessibilityState?.disabled).toBe(true);
  });
});

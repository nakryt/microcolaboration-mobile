import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { Switch } from '../Switch';

describe('Switch', () => {
  it('renders with correct initial value (off)', () => {
    const { getByRole } = render(
      <Switch value={false} onValueChange={jest.fn()} accessibilityLabel="Enable notifications" />,
    );
    const sw = getByRole('switch');
    expect(sw.props.accessibilityState.checked).toBe(false);
  });

  it('renders with correct initial value (on)', () => {
    const { getByRole } = render(
      <Switch value={true} onValueChange={jest.fn()} accessibilityLabel="Enable notifications" />,
    );
    const sw = getByRole('switch');
    expect(sw.props.accessibilityState.checked).toBe(true);
  });

  it('renders label text when provided', () => {
    const { getByText } = render(
      <Switch value={false} onValueChange={jest.fn()} label="Dark mode" />,
    );
    expect(getByText('Dark mode')).toBeTruthy();
  });

  it('uses label as accessibilityLabel fallback', () => {
    const { getByRole } = render(
      <Switch value={false} onValueChange={jest.fn()} label="Notifications" />,
    );
    expect(getByRole('switch').props.accessibilityLabel).toBe('Notifications');
  });

  it('explicit accessibilityLabel overrides label', () => {
    const { getByRole } = render(
      <Switch
        value={false}
        onValueChange={jest.fn()}
        label="Dark mode"
        accessibilityLabel="Toggle dark mode"
      />,
    );
    expect(getByRole('switch').props.accessibilityLabel).toBe('Toggle dark mode');
  });

  it('disabled state is reflected in accessibilityState', () => {
    const { getByRole } = render(
      <Switch
        value={false}
        onValueChange={jest.fn()}
        accessibilityLabel="Toggle"
        disabled
      />,
    );
    expect(getByRole('switch').props.accessibilityState.disabled).toBe(true);
  });
});

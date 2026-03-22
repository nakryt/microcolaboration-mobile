import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { Switch } from '../Switch';

describe('Switch', () => {
  it('renders with correct initial value (off)', () => {
    const { getByTestId } = render(
      <Switch testID="sw" value={false} onValueChange={jest.fn()} accessibilityLabel="Enable notifications" />,
    );
    expect(getByTestId('sw-switch').props.accessibilityState.checked).toBe(false);
  });

  it('renders with correct initial value (on)', () => {
    const { getByTestId } = render(
      <Switch testID="sw" value={true} onValueChange={jest.fn()} accessibilityLabel="Enable notifications" />,
    );
    expect(getByTestId('sw-switch').props.accessibilityState.checked).toBe(true);
  });

  it('renders label text when provided', () => {
    const { getByTestId } = render(
      <Switch testID="sw-label-test" value={false} onValueChange={jest.fn()} label="Dark mode" />,
    );
    expect(getByTestId('sw-label-test-label')).toBeTruthy();
  });

  it('uses label as accessibilityLabel fallback', () => {
    const { getByTestId } = render(
      <Switch testID="sw-fallback" value={false} onValueChange={jest.fn()} label="Notifications" />,
    );
    expect(getByTestId('sw-fallback-switch').props.accessibilityLabel).toBe('Notifications');
  });

  it('explicit accessibilityLabel overrides label', () => {
    const { getByTestId } = render(
      <Switch
        testID="sw-override"
        value={false}
        onValueChange={jest.fn()}
        label="Dark mode"
        accessibilityLabel="Toggle dark mode"
      />,
    );
    expect(getByTestId('sw-override-switch').props.accessibilityLabel).toBe('Toggle dark mode');
  });

  it('disabled state is reflected in accessibilityState', () => {
    const { getByTestId } = render(
      <Switch
        testID="sw-disabled"
        value={false}
        onValueChange={jest.fn()}
        accessibilityLabel="Toggle"
        disabled
      />,
    );
    expect(getByTestId('sw-disabled-switch').props.accessibilityState.disabled).toBe(true);
  });
});

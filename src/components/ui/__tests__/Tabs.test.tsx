import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { Tabs } from '../Tabs';

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'done', label: 'Done' },
];

describe('Tabs', () => {
  it('renders all tabs', () => {
    const { getByTestId } = render(
      <Tabs testID="tabs" tabs={TABS} activeKey="all" onTabChange={jest.fn()} />,
    );
    expect(getByTestId('tabs-tab-all')).toBeTruthy();
    expect(getByTestId('tabs-tab-active')).toBeTruthy();
    expect(getByTestId('tabs-tab-done')).toBeTruthy();
  });

  it('marks active tab as selected', () => {
    const { getByTestId } = render(
      <Tabs testID="tabs" tabs={TABS} activeKey="active" onTabChange={jest.fn()} />,
    );
    expect(getByTestId('tabs-tab-active').props.accessibilityState.selected).toBe(true);
    expect(getByTestId('tabs-tab-all').props.accessibilityState.selected).toBe(false);
  });

  it('calls onTabChange with correct key when pressed', () => {
    const onTabChange = jest.fn();
    const { getByTestId } = render(
      <Tabs testID="tabs" tabs={TABS} activeKey="all" onTabChange={onTabChange} />,
    );
    fireEvent.press(getByTestId('tabs-tab-done'));
    expect(onTabChange).toHaveBeenCalledWith('done');
  });
});

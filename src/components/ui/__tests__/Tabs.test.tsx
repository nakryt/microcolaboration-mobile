import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { Tabs } from '../Tabs';

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'done', label: 'Done' },
];

describe('Tabs', () => {
  it('renders all tab labels', () => {
    const { getByText } = render(
      <Tabs tabs={TABS} activeKey="all" onTabChange={jest.fn()} />,
    );
    expect(getByText('All')).toBeTruthy();
    expect(getByText('Active')).toBeTruthy();
    expect(getByText('Done')).toBeTruthy();
  });

  it('marks active tab as selected', () => {
    const { getAllByRole } = render(
      <Tabs tabs={TABS} activeKey="active" onTabChange={jest.fn()} />,
    );
    const tabElements = getAllByRole('tab');
    const activeTab = tabElements.find(
      (el) => el.props.accessibilityState?.selected === true,
    );
    expect(activeTab).toBeTruthy();
    expect(activeTab?.props.accessibilityLabel).toBe('Active');
  });

  it('calls onTabChange with correct key when pressed', () => {
    const onTabChange = jest.fn();
    const { getByText } = render(
      <Tabs tabs={TABS} activeKey="all" onTabChange={onTabChange} />,
    );
    fireEvent.press(getByText('Done'));
    expect(onTabChange).toHaveBeenCalledWith('done');
  });
});

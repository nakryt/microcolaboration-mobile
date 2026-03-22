import React from 'react';
import { render } from '@testing-library/react-native';
import { StatusBadge, type StatusType } from '../StatusBadge';

describe('StatusBadge', () => {
  const statuses: StatusType[] = ['active', 'pending', 'completed', 'cancelled', 'expired'];

  it.each(statuses)('renders badge for status "%s"', (status) => {
    const { getByTestId } = render(<StatusBadge status={status} />);
    expect(getByTestId(`status-badge-${status}`)).toBeTruthy();
    expect(getByTestId(`status-badge-${status}-text`)).toBeTruthy();
  });
});

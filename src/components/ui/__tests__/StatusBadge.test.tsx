import React from 'react';
import { render } from '@testing-library/react-native';
import { StatusBadge, type StatusType } from '../StatusBadge';

// Mock uses uk.json translations
const STATUS_LABELS: Record<StatusType, string> = {
  active: 'Активна',
  pending: 'Очікує',
  completed: 'Завершена',
  cancelled: 'Скасована',
  expired: 'Прострочена',
};

describe('StatusBadge', () => {
  const statuses: StatusType[] = ['active', 'pending', 'completed', 'cancelled', 'expired'];

  it.each(statuses)('renders correct label for status "%s"', (status) => {
    const { getByText } = render(<StatusBadge status={status} />);
    expect(getByText(STATUS_LABELS[status])).toBeTruthy();
  });
});

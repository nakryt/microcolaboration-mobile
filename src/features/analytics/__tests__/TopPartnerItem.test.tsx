import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { TopPartnerItem } from '../components/TopPartnerItem';
import type { TopPartner } from '@/shared/api/analytics';

const makePartner = (overrides?: Partial<TopPartner>): TopPartner => ({
  businessId: 'biz-1',
  businessName: 'Кав\u2019ярня Аромат',
  sentToYou: 12,
  youSent: 8,
  conversionRate: 33.3,
  ...overrides,
});

describe('TopPartnerItem', () => {
  it('renders the item container', () => {
    render(<TopPartnerItem partner={makePartner()} index={0} />);

    expect(screen.getByTestId('item-partner')).toBeTruthy();
  });

  it('renders partner name via text-partner-name testID', () => {
    render(<TopPartnerItem partner={makePartner()} index={0} />);

    expect(screen.getByTestId('text-partner-name')).toBeTruthy();
  });

  it('renders rank via text-partner-rank testID', () => {
    render(<TopPartnerItem partner={makePartner()} index={0} />);

    expect(screen.getByTestId('text-partner-rank')).toBeTruthy();
  });

  it('shows correct partner name', () => {
    render(<TopPartnerItem partner={makePartner()} index={0} />);

    expect(screen.getByTestId('text-partner-name').props.children).toBe('Кав\u2019ярня Аромат');
  });

  it('shows rank as index + 1', () => {
    render(<TopPartnerItem partner={makePartner()} index={0} />);

    expect(screen.getByTestId('text-partner-rank').props.children).toBe(1);
  });

  it('shows correct rank for second position', () => {
    render(<TopPartnerItem partner={makePartner()} index={2} />);

    expect(screen.getByTestId('text-partner-rank').props.children).toBe(3);
  });

  it('has a descriptive accessibilityLabel on the item container', () => {
    render(
      <TopPartnerItem
        partner={makePartner({ sentToYou: 12, youSent: 8, conversionRate: 33.3 })}
        index={0}
      />,
    );

    const label = screen.getByTestId('item-partner').props.accessibilityLabel;
    expect(label).toMatch(/Кав'ярня Аромат/);
    expect(label).toMatch(/12/);
    expect(label).toMatch(/8/);
    expect(label).toMatch(/33\.3/);
  });

  it('shows 0 rank text when conversionRate is null/undefined (does not crash)', () => {
    render(
      <TopPartnerItem
        partner={makePartner({ conversionRate: undefined as unknown as number })}
        index={0}
      />,
    );

    expect(screen.getByTestId('item-partner')).toBeTruthy();
  });
});

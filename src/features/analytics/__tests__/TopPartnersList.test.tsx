import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { TopPartnersList } from '../components/TopPartnersList';
import type { TopPartner } from '@/shared/api/analytics';

const makePartner = (id: string, name: string, overrides?: Partial<TopPartner>): TopPartner => ({
  businessId: id,
  businessName: name,
  sentToYou: 5,
  youSent: 3,
  conversionRate: 25.0,
  ...overrides,
});

describe('TopPartnersList', () => {
  it('renders the partners list container', () => {
    render(<TopPartnersList partners={[]} />);

    expect(screen.getByTestId('list-partners')).toBeTruthy();
  });

  it('renders the empty state element when partners array is empty', () => {
    render(<TopPartnersList partners={[]} />);

    expect(screen.getByTestId('text-empty-partners')).toBeTruthy();
  });

  it('does not render empty state when partners are present', () => {
    render(<TopPartnersList partners={[makePartner('biz-1', 'Партнер А')]} />);

    expect(screen.queryByTestId('text-empty-partners')).toBeNull();
  });

  it('renders one item-partner per partner', () => {
    const partners = [
      makePartner('biz-1', 'Партнер А'),
      makePartner('biz-2', 'Партнер Б'),
      makePartner('biz-3', 'Партнер В'),
    ];
    render(<TopPartnersList partners={partners} />);

    expect(screen.getAllByTestId('item-partner')).toHaveLength(3);
  });

  it('renders partner names via text-partner-name testIDs', () => {
    const partners = [
      makePartner('biz-1', 'Партнер А'),
      makePartner('biz-2', 'Партнер Б'),
    ];
    render(<TopPartnersList partners={partners} />);

    const names = screen.getAllByTestId('text-partner-name').map((el) => el.props.children);
    expect(names).toContain('Партнер А');
    expect(names).toContain('Партнер Б');
  });

  it('renders partner ranks starting from 1', () => {
    const partners = [
      makePartner('biz-1', 'Партнер А'),
      makePartner('biz-2', 'Партнер Б'),
    ];
    render(<TopPartnersList partners={partners} />);

    const ranks = screen.getAllByTestId('text-partner-rank').map((el) => el.props.children);
    expect(ranks).toEqual([1, 2]);
  });

  it('renders up to 5 partners without virtualization', () => {
    const partners = Array.from({ length: 5 }, (_, i) =>
      makePartner(`biz-${i}`, `Партнер ${i + 1}`),
    );
    render(<TopPartnersList partners={partners} />);

    expect(screen.getAllByTestId('item-partner')).toHaveLength(5);
  });
});

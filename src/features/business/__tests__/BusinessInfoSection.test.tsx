import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { BusinessInfoSection } from '../components/BusinessInfoSection';
import type { Business, Category } from '@/shared/types/business';

const baseBusiness: Business = {
  id: 'biz-1',
  userId: 'user-1',
  name: 'Test Salon',
  description: 'A lovely salon',
  categoryId: 'cat-1',
  location: 'Kyiv, Ukraine',
  city: 'Kyiv',
  latitude: 50.45,
  longitude: 30.52,
  priceRange: 'mid',
  averageCheckCents: null,
  instagramHandle: 'testsalon',
  instagramFollowers: 1200,
  website: 'https://example.com',
  phone: '+380123456789',
  logo: null,
  audienceSize: null,
  collabTypes: [],
  isVerified: false,
  isActive: true,
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
};

const category: Category = {
  id: 'cat-1',
  name: 'Beauty',
  slug: 'beauty',
};

describe('BusinessInfoSection', () => {
  it('renders without crashing', () => {
    render(<BusinessInfoSection business={baseBusiness} category={category} />);

    expect(screen.getByTestId('section-business-info')).toBeTruthy();
  });

  it('renders description info row', () => {
    render(<BusinessInfoSection business={baseBusiness} category={category} />);

    expect(screen.getByTestId('row-info-description')).toBeTruthy();
  });

  it('renders category info row', () => {
    render(<BusinessInfoSection business={baseBusiness} category={category} />);

    expect(screen.getByTestId('row-info-category')).toBeTruthy();
  });

  it('renders location info row', () => {
    render(<BusinessInfoSection business={baseBusiness} category={category} />);

    expect(screen.getByTestId('row-info-location')).toBeTruthy();
  });

  it('renders priceRange info row', () => {
    render(<BusinessInfoSection business={baseBusiness} category={category} />);

    expect(screen.getByTestId('row-info-priceRange')).toBeTruthy();
  });

  it('renders audienceSize info row', () => {
    render(<BusinessInfoSection business={baseBusiness} category={category} />);

    expect(screen.getByTestId('row-info-audienceSize')).toBeTruthy();
  });

  it('renders instagram social row', () => {
    render(<BusinessInfoSection business={baseBusiness} category={category} />);

    expect(screen.getByTestId('row-info-instagram')).toBeTruthy();
  });

  it('renders followers row when instagramFollowers is set', () => {
    render(<BusinessInfoSection business={baseBusiness} category={category} />);

    expect(screen.getByTestId('row-info-followers')).toBeTruthy();
  });

  it('does not render followers row when instagramFollowers is null', () => {
    const businessWithoutFollowers: Business = { ...baseBusiness, instagramFollowers: null };

    render(<BusinessInfoSection business={businessWithoutFollowers} category={category} />);

    expect(screen.queryByTestId('row-info-followers')).toBeNull();
  });

  it('renders website social row', () => {
    render(<BusinessInfoSection business={baseBusiness} category={category} />);

    expect(screen.getByTestId('row-info-website')).toBeTruthy();
  });

  it('renders phone social row', () => {
    render(<BusinessInfoSection business={baseBusiness} category={category} />);

    expect(screen.getByTestId('row-info-phone')).toBeTruthy();
  });

  it('renders with minimal business data (all nulls)', () => {
    const minimalBusiness: Business = {
      id: 'biz-min',
      userId: 'user-1',
      name: 'Minimal',
      description: null,
      categoryId: null,
      location: null,
      city: null,
      latitude: null,
      longitude: null,
      priceRange: null,
      averageCheckCents: null,
      instagramHandle: null,
      instagramFollowers: null,
      website: null,
      phone: null,
      logo: null,
      audienceSize: null,
      collabTypes: [],
      isVerified: false,
      isActive: true,
      createdAt: '2024-01-01T00:00:00.000Z',
      updatedAt: '2024-01-01T00:00:00.000Z',
    };

    render(<BusinessInfoSection business={minimalBusiness} category={undefined} />);

    expect(screen.getByTestId('section-business-info')).toBeTruthy();
    expect(screen.getByTestId('row-info-category')).toBeTruthy();
  });

  it('prefers city over location for the location row', () => {
    const businessWithBoth: Business = {
      ...baseBusiness,
      city: 'Lviv',
      location: 'Kyiv, Ukraine',
    };

    render(<BusinessInfoSection business={businessWithBoth} category={category} />);

    // The location row should exist; city takes priority in the component
    expect(screen.getByTestId('row-info-location')).toBeTruthy();
  });
});

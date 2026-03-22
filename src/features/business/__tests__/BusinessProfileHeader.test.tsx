import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { BusinessProfileHeader } from '../components/BusinessProfileHeader';
import type { Business, Category } from '@/shared/types/business';

jest.mock('expo-image', () => ({
  Image: (props: Record<string, unknown>) => {
    const { View } = require('react-native');
    return <View testID={props.testID as string} accessibilityLabel={props.accessibilityLabel as string} />;
  },
}));

jest.mock('../components/LogoUploader', () => ({
  LogoUploader: () => {
    const { View } = require('react-native');
    return <View testID="uploader-logo" />;
  },
}));

jest.mock('@/shared/lib/images', () => ({
  isSafeImageUrl: (url: string | null) => typeof url === 'string' && url.startsWith('https://'),
}));

jest.mock('@/shared/constants/images', () => ({
  DEFAULT_BLURHASH: 'placeholder',
}));

jest.mock('@/components/ui/Badge', () => ({
  Badge: () => {
    const { View } = require('react-native');
    return <View testID="badge-verified" />;
  },
}));

const baseBusiness: Business = {
  id: 'biz-1',
  userId: 'user-1',
  name: 'Test Salon',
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

const category: Category = {
  id: 'cat-1',
  name: 'Beauty',
  slug: 'beauty',
};

describe('BusinessProfileHeader', () => {
  it('renders without crashing', () => {
    render(
      <BusinessProfileHeader
        business={baseBusiness}
        category={undefined}
        isEditMode={false}
      />,
    );

    expect(screen.getByTestId('header-business-profile')).toBeTruthy();
  });

  it('renders business name', () => {
    render(
      <BusinessProfileHeader
        business={baseBusiness}
        category={undefined}
        isEditMode={false}
      />,
    );

    expect(screen.getByTestId('text-business-name').props.children).toBe('Test Salon');
  });

  it('renders initials fallback when logo is null', () => {
    render(
      <BusinessProfileHeader
        business={baseBusiness}
        category={undefined}
        isEditMode={false}
      />,
    );

    // No logo image is rendered — the image-business-logo testID should not appear
    expect(screen.queryByTestId('image-business-logo')).toBeNull();
  });

  it('renders logo image when a safe logo URL is provided', () => {
    const businessWithLogo: Business = {
      ...baseBusiness,
      logo: 'https://example.com/logo.png',
    };

    render(
      <BusinessProfileHeader
        business={businessWithLogo}
        category={undefined}
        isEditMode={false}
      />,
    );

    expect(screen.getByTestId('image-business-logo')).toBeTruthy();
  });

  it('renders LogoUploader in edit mode instead of logo image', () => {
    render(
      <BusinessProfileHeader
        business={baseBusiness}
        category={undefined}
        isEditMode={true}
      />,
    );

    expect(screen.getByTestId('uploader-logo')).toBeTruthy();
    expect(screen.queryByTestId('image-business-logo')).toBeNull();
  });

  it('renders verified badge when business is verified', () => {
    const verifiedBusiness: Business = { ...baseBusiness, isVerified: true };

    render(
      <BusinessProfileHeader
        business={verifiedBusiness}
        category={undefined}
        isEditMode={false}
      />,
    );

    expect(screen.getByTestId('badge-verified')).toBeTruthy();
  });

  it('does not render verified badge when business is not verified', () => {
    render(
      <BusinessProfileHeader
        business={baseBusiness}
        category={undefined}
        isEditMode={false}
      />,
    );

    expect(screen.queryByTestId('badge-verified')).toBeNull();
  });
});

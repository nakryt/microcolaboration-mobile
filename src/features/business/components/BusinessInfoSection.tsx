import React from 'react';
import { View, Text } from 'react-native';
import { useTranslation } from '@/shared/i18n/useTranslation';
// CR-B18: removed redundant `type PriceRangeKey = PriceRange` alias — use the types directly
import type { Business, PriceRange, AudienceSize, Category } from '@/shared/types/business';
import { localiseCategoryName } from '@/shared/lib/category-translations';

interface InfoRowProps {
  label: string;
  value: string | null | undefined;
  fallback: string;
  isLast?: boolean;
  testID?: string;
}

function InfoRow({ label, value, fallback, isLast = false, testID }: InfoRowProps) {
  const hasValue = value != null && value !== '';
  return (
    // CR-B17: `last:border-b-0` is not reliable in NativeWind on RN — use explicit `isLast` prop
    <View
      testID={testID}
      className={[
        'gap-0.5 py-3',
        isLast ? '' : 'border-b border-gray-100 dark:border-gray-800',
      ].join(' ')}
    >
      <Text className="text-xs font-medium uppercase tracking-wide text-gray-400 dark:text-gray-500">
        {label}
      </Text>
      <Text
        className={
          hasValue
            ? 'text-base text-gray-900 dark:text-white'
            : 'text-base italic text-gray-400 dark:text-gray-500'
        }
      >
        {hasValue ? value : fallback}
      </Text>
    </View>
  );
}

interface BusinessInfoSectionProps {
  business: Business;
  category: Category | undefined;
}

export function BusinessInfoSection({ business, category }: BusinessInfoSectionProps) {
  const { t, i18n } = useTranslation();

  const priceRangeLabels: Record<PriceRange, string> = {
    budget: t('businessProfile.priceRange.budget'),
    mid: t('businessProfile.priceRange.mid'),
    premium: t('businessProfile.priceRange.premium'),
    luxury: t('businessProfile.priceRange.luxury'),
  };

  const audienceSizeLabels: Record<AudienceSize, string> = {
    micro: t('businessProfile.audienceSize.micro'),
    small: t('businessProfile.audienceSize.small'),
    medium: t('businessProfile.audienceSize.medium'),
    large: t('businessProfile.audienceSize.large'),
    enterprise: t('businessProfile.audienceSize.enterprise'),
  };

  const priceRangeLabel = business.priceRange
    ? priceRangeLabels[business.priceRange]
    : null;

  const audienceSizeLabel = business.audienceSize
    ? audienceSizeLabels[business.audienceSize]
    : null;

  const infoRows = [
    {
      label: t('businessProfile.descriptionLabel'),
      value: business.description,
      fallback: t('businessProfile.noDescription'),
      testID: 'row-info-description',
    },
    {
      label: t('businessProfile.categoryLabel'),
      value: category ? localiseCategoryName(category.name, i18n.language) : null,
      fallback: t('businessProfile.categoryPlaceholder'),
      testID: 'row-info-category',
    },
    {
      label: t('businessProfile.locationLabel'),
      value: business.city ?? business.location,
      fallback: t('businessProfile.noLocation'),
      testID: 'row-info-location',
    },
    {
      label: t('businessProfile.priceRangeLabel'),
      value: priceRangeLabel,
      fallback: t('businessProfile.priceRangePlaceholder'),
      testID: 'row-info-priceRange',
    },
    {
      label: t('businessProfile.audienceSizeLabel'),
      value: audienceSizeLabel,
      fallback: t('businessProfile.audienceLabel'),
      testID: 'row-info-audienceSize',
    },
  ];

  const socialRows = [
    {
      label: t('businessProfile.instagramLabel'),
      value: business.instagramHandle
        ? `@${business.instagramHandle.replace(/^@/, '')}`
        : null,
      fallback: t('businessProfile.noInstagram'),
      testID: 'row-info-instagram',
    },
    // CR-B22: pass the app's current locale to toLocaleString for consistent formatting
    ...(business.instagramFollowers != null
      ? [
          {
            label: t('businessProfile.followersLabel'),
            value: business.instagramFollowers.toLocaleString(i18n.language),
            fallback: '',
            testID: 'row-info-followers',
          },
        ]
      : []),
    {
      label: t('businessProfile.websiteLabel'),
      value: business.website,
      fallback: t('businessProfile.noWebsite'),
      testID: 'row-info-website',
    },
    {
      label: t('businessProfile.phoneLabel'),
      value: business.phone,
      fallback: t('businessProfile.noPhone'),
      testID: 'row-info-phone',
    },
  ];

  return (
    <View testID="section-business-info" className="gap-4">
      {/* Business Information */}
      <View className="mx-4 overflow-hidden rounded-xl bg-white px-4 dark:bg-gray-900">
        <Text className="pb-1 pt-4 text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
          {t('businessProfile.infoSection')}
        </Text>

        {infoRows.map((row, index) => (
          <InfoRow
            key={row.label}
            label={row.label}
            value={row.value}
            fallback={row.fallback}
            isLast={index === infoRows.length - 1}
            testID={row.testID}
          />
        ))}
      </View>

      {/* Social & Contact */}
      <View className="mx-4 overflow-hidden rounded-xl bg-white px-4 dark:bg-gray-900">
        <Text className="pb-1 pt-4 text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
          {t('businessProfile.socialSection')}
        </Text>

        {socialRows.map((row, index) => (
          <InfoRow
            key={row.label}
            label={row.label}
            value={row.value}
            fallback={row.fallback}
            isLast={index === socialRows.length - 1}
            testID={row.testID}
          />
        ))}
      </View>
    </View>
  );
}

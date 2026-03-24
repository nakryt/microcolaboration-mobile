import React from 'react';
import { View, Text, ScrollView, ViewStyle } from 'react-native';
import { Image } from 'expo-image';
import { DEFAULT_BLURHASH } from '@/shared/constants/images';
import { isSafeImageUrl } from '@/shared/lib/images';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { localiseCategoryName } from '@/shared/lib/category-translations';
import type { DiscoverCandidate } from '../types/discover.types';

interface BusinessCardProps {
  candidate: DiscoverCandidate;
  style?: ViewStyle;
}

function formatFollowers(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`;
  return String(n);
}

function translateReason(
  reason: string,
  t: (key: string, opts?: Record<string, unknown>) => string,
): string {
  if (reason === 'veryNear') return t('discover.reasons.veryNear');
  if (reason === 'collabMatch') return t('discover.reasons.collabMatch');
  if (reason === 'verified') return t('discover.reasons.verified');
  if (reason.startsWith('nearby:')) {
    const km = reason.slice(7);
    return t('discover.reasons.nearby', { km });
  }
  if (reason.startsWith('audienceMatch:')) {
    const count = Number(reason.slice(14));
    return t(`discover.reasons.audienceMatch_${count === 1 ? 'one' : 'other'}`, { count });
  }
  return reason;
}

function scoreStyle(score: number): { bg: string; text: string; border: string } {
  if (score >= 70) {
    return { bg: 'rgba(34,197,94,0.15)', text: '#22c55e', border: 'rgba(34,197,94,0.3)' };
  }
  if (score >= 40) {
    return { bg: 'rgba(245,158,11,0.15)', text: '#f59e0b', border: 'rgba(245,158,11,0.3)' };
  }
  return { bg: 'rgba(255,255,255,0.07)', text: '#9ca3af', border: 'rgba(156,163,175,0.2)' };
}

function BusinessCardInner({ candidate, style }: BusinessCardProps) {
  const { t, i18n } = useTranslation();
  const logoSrc = isSafeImageUrl(candidate.logo) ? candidate.logo : null;
  const categoryColor = candidate.category?.color ?? '#7c3aed';

  const distanceSuffix =
    candidate.distanceKm !== null
      ? candidate.distanceKm < 1
        ? ` · ${t('discover.lessThan1km')}`
        : ` · ${candidate.distanceKm.toFixed(1)} km`
      : '';

  const locationLine = candidate.city ? `📍 ${candidate.city}${distanceSuffix}` : distanceSuffix.trim();

  const hasDescription = !!candidate.description;
  const hasAudience = (candidate.audienceTypes?.length ?? 0) > 0;
  const hasResources = (candidate.resources?.length ?? 0) > 0;
  const hasOrg = !!candidate.orgName;
  const hasReasons = (candidate.matchReasons?.length ?? 0) > 0;
  const hasCollabTypes = (candidate.collabTypes?.length ?? 0) > 0;
  const score = scoreStyle(candidate.matchScore);

  return (
    <View
      testID="card-business"
      style={[{ flex: 1, overflow: 'hidden', borderRadius: 24 }, style]}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 16 }}
      >
        {/* ── Hero image ─────────────────────────────── */}
        <View style={{ height: 200, overflow: 'hidden' }}>
          {logoSrc ? (
            <Image
              source={logoSrc}
              placeholder={DEFAULT_BLURHASH}
              style={{ width: '100%', height: '100%' }}
              contentFit="cover"
              transition={200}
              accessibilityLabel={`${candidate.name} logo`}
            />
          ) : (
            <View
              style={{
                flex: 1,
                backgroundColor: `${categoryColor}40`,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{ fontSize: 64 }}>{candidate.category?.icon ?? '🏢'}</Text>
            </View>
          )}

          {/* Category badge — bottom left */}
          {candidate.category && (
            <View
              testID="chip-business-category"
              style={{
                position: 'absolute',
                bottom: 12,
                left: 12,
                backgroundColor: `${categoryColor}50`,
                borderWidth: 1,
                borderColor: `${categoryColor}96`,
                paddingHorizontal: 12,
                paddingVertical: 4,
                borderRadius: 20,
              }}
            >
              <Text style={{ color: categoryColor, fontSize: 12, fontWeight: '500' }}>
                {localiseCategoryName(candidate.category.name, i18n.language)}
              </Text>
            </View>
          )}

          {/* Followers badge — bottom right */}
          {candidate.instagramFollowers != null && candidate.instagramFollowers > 0 && (
            <View
              style={{
                position: 'absolute',
                bottom: 12,
                right: 12,
                backgroundColor: 'rgba(0,0,0,0.55)',
                paddingHorizontal: 10,
                paddingVertical: 4,
                borderRadius: 20,
              }}
            >
              <Text style={{ color: '#fff', fontSize: 12, fontWeight: '500' }}>
                📸 {formatFollowers(candidate.instagramFollowers)}
              </Text>
            </View>
          )}
        </View>

        {/* ── Content ────────────────────────────────── */}
        <View style={{ paddingHorizontal: 16, paddingTop: 14 }}>
          {/* Name + match score */}
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, marginBottom: 4 }}>
            <Text
              testID="text-business-name"
              numberOfLines={2}
              style={{ flex: 1, fontSize: 20, fontWeight: '700', color: '#f9fafb' }}
            >
              {candidate.name}
            </Text>
            {candidate.matchScore > 0 && (
              <View
                testID="badge-match-score"
                style={{
                  backgroundColor: score.bg,
                  borderWidth: 1,
                  borderColor: score.border,
                  paddingHorizontal: 10,
                  paddingVertical: 4,
                  borderRadius: 20,
                  flexShrink: 0,
                }}
              >
                <Text
                  testID="text-match-score"
                  style={{ color: score.text, fontSize: 12, fontWeight: '700' }}
                >
                  {t('discover.score', { score: candidate.matchScore })}
                </Text>
              </View>
            )}
          </View>

          {/* Org badge */}
          {hasOrg && (
            <Text style={{ fontSize: 12, color: '#2dd4bf', marginBottom: 2 }}>
              🏢 {candidate.orgName}
              {candidate.orgLocationCount != null && candidate.orgLocationCount > 1
                ? ` · ${candidate.orgLocationCount} ${t('discover.card.orgLocations')}`
                : ''}
            </Text>
          )}

          {/* Location */}
          {!!locationLine && (
            <Text
              testID="text-business-location"
              style={{ fontSize: 13, color: '#9ca3af', marginBottom: 10 }}
            >
              {locationLine}
            </Text>
          )}

          {/* Description */}
          {hasDescription && (
            <Text
              numberOfLines={3}
              style={{ fontSize: 13, color: '#d1d5db', lineHeight: 19, marginBottom: 10 }}
            >
              {candidate.description}
            </Text>
          )}

          {/* Match reasons */}
          {hasReasons && (
            <View testID="section-match-reasons" style={{ marginBottom: 8 }}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 6 }}
              >
                {candidate.matchReasons!.map((reason, idx) => (
                  <View
                    key={idx}
                    style={{
                      backgroundColor: 'rgba(34,197,94,0.10)',
                      borderWidth: 1,
                      borderColor: 'rgba(34,197,94,0.25)',
                      paddingHorizontal: 10,
                      paddingVertical: 4,
                      borderRadius: 20,
                    }}
                  >
                    <Text style={{ fontSize: 12, color: '#22c55e' }}>
                      ✓ {translateReason(reason, t)}
                    </Text>
                  </View>
                ))}
              </ScrollView>
            </View>
          )}

          {/* Collab types */}
          {hasCollabTypes && (
            <View testID="section-collab-types" style={{ marginBottom: 8 }}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 6 }}
              >
                {candidate.collabTypes!.map((type, idx) => (
                  <View
                    key={idx}
                    style={{
                      backgroundColor: 'rgba(124,58,237,0.20)',
                      paddingHorizontal: 10,
                      paddingVertical: 4,
                      borderRadius: 20,
                    }}
                  >
                    <Text style={{ fontSize: 12, color: '#c4b5fd' }}>{type}</Text>
                  </View>
                ))}
              </ScrollView>
            </View>
          )}

          {/* Audience */}
          {hasAudience && (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 6 }}>
              {candidate.audienceTypes.map((a, idx) => (
                <View
                  key={idx}
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.07)',
                    paddingHorizontal: 10,
                    paddingVertical: 4,
                    borderRadius: 20,
                  }}
                >
                  <Text style={{ fontSize: 12, color: '#9ca3af' }}>👥 {a}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Resources */}
          {hasResources && (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {candidate.resources.map((r, idx) => (
                <View
                  key={idx}
                  style={{
                    backgroundColor: 'rgba(124,58,237,0.12)',
                    paddingHorizontal: 10,
                    paddingVertical: 4,
                    borderRadius: 20,
                  }}
                >
                  <Text style={{ fontSize: 12, color: '#a78bfa' }}>🤝 {r}</Text>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

export const BusinessCard = React.memo(BusinessCardInner);

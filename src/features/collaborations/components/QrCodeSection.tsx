import React from 'react';
import { View, Text, Share, Pressable, Alert } from 'react-native';
import { Image } from 'expo-image';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { isSafeImageUrl } from '@/shared/lib/images';
import type { QrCode } from '@/shared/api/collaborations';

/** Validates that a QR data URL is safe to render — only data:image/* URIs or known CDN HTTPS URLs */
function isSafeQrDataUrl(url: string | null): url is string {
  if (!url) return false;
  // Allow data:image URIs with a size guard (500KB base64 ≈ 700K chars)
  if (url.startsWith('data:image/png;base64,') || url.startsWith('data:image/svg+xml;base64,')) {
    const base64Part = url.split(',')[1];
    return !!base64Part && base64Part.length <= 700_000;
  }
  // Fall back to CDN URL validation
  return isSafeImageUrl(url);
}

/** Validates that a URL is safe to share/display — must use https: scheme */
function isSafeShareUrl(url: string | null | undefined): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

interface QrCodeSectionProps {
  qrCodes: QrCode[];
  collaborationTitle: string | null;
}

export function QrCodeSection({ qrCodes, collaborationTitle }: QrCodeSectionProps) {
  const { t } = useTranslation();

  const activeQr = qrCodes.find((qr) => qr.isActive) ?? qrCodes[0];

  if (!activeQr) {
    return null;
  }

  const safeQrUrl = isSafeQrDataUrl(activeQr.qrDataUrl) ? activeQr.qrDataUrl : null;
  const safeLandingUrl = isSafeShareUrl(activeQr.landingUrl) ? activeQr.landingUrl : null;

  async function handleShare() {
    const shareContent: { message: string; url?: string } = {
      message: collaborationTitle
        ? `${collaborationTitle} — ${activeQr.code}`
        : activeQr.code,
    };
    if (safeLandingUrl) {
      shareContent.url = safeLandingUrl;
    }
    try {
      await Share.share(shareContent);
    } catch {
      // User dismissed share sheet — no action needed
    }
  }

  function handleCopyCode() {
    Alert.alert(t('collaborations.detail.copied'), activeQr.code);
  }

  return (
    <Card className="gap-4">
      <Text className="text-base font-semibold text-gray-900 dark:text-white">
        {t('collaborations.detail.qrCode')}
      </Text>

      {safeQrUrl ? (
        <View className="items-center">
          <Image
            source={{ uri: safeQrUrl }}
            style={{ width: 200, height: 200 }}
            contentFit="contain"
            accessibilityLabel={t('collaborations.detail.qrCode')}
          />
        </View>
      ) : null}

      <Pressable
        onPress={() => void handleCopyCode()}
        accessibilityRole="button"
        accessibilityLabel={`${t('collaborations.detail.qrCode')} ${activeQr.code}`}
        className="rounded-xl bg-gray-100 px-4 py-3 dark:bg-gray-800"
      >
        <Text className="text-center font-mono text-sm font-semibold tracking-widest text-gray-800 dark:text-gray-200">
          {activeQr.code}
        </Text>
      </Pressable>

      {safeLandingUrl ? (
        <View className="gap-1">
          <Text className="text-xs font-medium text-gray-500 dark:text-gray-400">
            {t('collaborations.detail.landingUrl')}
          </Text>
          <Text
            className="text-xs text-blue-500 dark:text-blue-400"
            numberOfLines={2}
          >
            {safeLandingUrl}
          </Text>
        </View>
      ) : null}

      <Button
        onPress={() => void handleShare()}
        variant="outline"
        size="sm"
        accessibilityLabel={t('collaborations.detail.qrShare')}
      >
        {t('collaborations.detail.qrShare')}
      </Button>
    </Card>
  );
}

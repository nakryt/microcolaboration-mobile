import React from 'react';
import { View, Text, Share, Pressable, Alert } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { useQrSvg } from '@/features/collaborations/hooks/useQrSvg';
import type { QrCode } from '@/shared/api/collaborations';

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

/** Patterns that indicate dangerous SVG content */
const DANGEROUS_SVG_PATTERNS = [
  /<script[\s>]/i,
  /<foreignObject[\s>]/i,
  /on\w+\s*=/i,
  /javascript\s*:/i,
];

/** Validates that an SVG string is non-empty, starts with SVG markup, and has no dangerous content */
function isSafeSvgString(svg: string | null | undefined): svg is string {
  if (!svg) return false;
  const trimmed = svg.trim();
  if (!trimmed.startsWith('<svg') && !trimmed.startsWith('<?xml')) return false;
  return !DANGEROUS_SVG_PATTERNS.some((pattern) => pattern.test(trimmed));
}

interface QrCodeSectionProps {
  qrCodes: QrCode[];
  collaborationTitle: string | null;
  /** The business ID that owns this QR code (used to fetch the SVG) */
  businessId: string;
  /** The collaboration ID (used to fetch the SVG) */
  collaborationId: string;
}

export function QrCodeSection({
  qrCodes,
  collaborationTitle,
  businessId,
  collaborationId,
}: QrCodeSectionProps) {
  const { t } = useTranslation();

  const activeQr = qrCodes.find((qr) => qr.isActive) ?? qrCodes[0];

  const {
    data: svgData,
    isLoading: isSvgLoading,
  } = useQrSvg(collaborationId, businessId, !!activeQr);

  if (!activeQr) {
    return null;
  }

  const safeLandingUrl = isSafeShareUrl(activeQr.landingUrl) ? activeQr.landingUrl : null;

  // Prefer SVG from API; the svgData.landingUrl may also be used as a fallback share URL
  const svgString = isSafeSvgString(svgData?.svg) ? svgData.svg : null;
  const shareUrl = isSafeShareUrl(svgData?.landingUrl)
    ? svgData.landingUrl
    : safeLandingUrl;

  async function handleShare() {
    const shareContent: { message: string; url?: string } = {
      message: collaborationTitle
        ? `${collaborationTitle} — ${activeQr.code}`
        : activeQr.code,
    };
    if (shareUrl) {
      shareContent.url = shareUrl;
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

  // TODO: When expo-media-library and expo-file-system are installed, implement proper
  // gallery save by capturing the SVG as a PNG and saving to the device photo library.
  // For now, "Save to Gallery" falls back to sharing the landing URL.

  return (
    <Card className="gap-4">
      <Text className="text-base font-semibold text-gray-900 dark:text-white">
        {t('collaborations.detail.qrCode')}
      </Text>

      {/* QR SVG display */}
      <View className="items-center">
        {isSvgLoading ? (
          <View
            accessibilityLabel={t('qr.display.svgLoading')}
            accessibilityRole="none"
          >
            <Skeleton className="h-52 w-52" rounded="md" />
          </View>
        ) : svgString ? (
          <SvgXml
            xml={svgString}
            width={200}
            height={200}
            accessibilityLabel={t('collaborations.detail.qrCode')}
          />
        ) : null}
      </View>

      {/* Code display — tappable to copy */}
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

      {shareUrl ? (
        <View className="gap-1">
          <Text className="text-xs font-medium text-gray-500 dark:text-gray-400">
            {t('collaborations.detail.landingUrl')}
          </Text>
          <Text
            className="text-xs text-blue-500 dark:text-blue-400"
            numberOfLines={2}
          >
            {shareUrl}
          </Text>
        </View>
      ) : null}

      {/* Action buttons */}
      <View className="flex-row gap-2">
        <View className="flex-1">
          <Button
            onPress={() => void handleShare()}
            variant="outline"
            size="sm"
            accessibilityLabel={t('collaborations.detail.qrShare')}
          >
            {t('collaborations.detail.qrShare')}
          </Button>
        </View>
        <View className="flex-1">
          <Button
            onPress={() => void handleShare()}
            variant="outline"
            size="sm"
            accessibilityLabel={t('qr.display.saveToGallery')}
          >
            {t('qr.display.saveToGallery')}
          </Button>
        </View>
      </View>
    </Card>
  );
}

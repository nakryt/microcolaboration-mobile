import React, { useState } from 'react';
import { View, Text, Share, Pressable, Alert } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import * as MediaLibrary from 'expo-media-library';
import { File, Paths } from 'expo-file-system';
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
  /data\s*:/i,
  /<iframe[\s>]/i,
  /<embed[\s>]/i,
  /<object[\s>]/i,
];

/** Validates that an SVG string is non-empty, starts with SVG markup, and has no dangerous content */
function isSafeSvgString(svg: string | null | undefined): svg is string {
  if (!svg) return false;
  const trimmed = svg.trim();
  if (!trimmed.startsWith('<svg') && !trimmed.startsWith('<?xml')) return false;
  return !DANGEROUS_SVG_PATTERNS.some((pattern) => pattern.test(trimmed));
}

/** Max base64 payload size (5MB) to prevent memory issues during decode */
const MAX_BASE64_SIZE = 5 * 1024 * 1024;

/** Extracts the raw base64 payload from a data:image/png;base64,... string */
function extractBase64Payload(dataUrl: string): string | null {
  const match = /^data:image\/png;base64,(.+)$/s.exec(dataUrl);
  const payload = match?.[1] ?? null;
  if (payload && payload.length > MAX_BASE64_SIZE) return null;
  return payload;
}

/** Decodes a base64 string into a Uint8Array using Hermes-compatible atob */
function base64ToUint8Array(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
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

  async function handleCopyCode() {
    await Clipboard.setStringAsync(activeQr.code);
    Alert.alert(t('collaborations.detail.copied'), activeQr.code);
  }

  const [isSaving, setIsSaving] = useState(false);

  async function handleSaveToGallery() {
    if (isSaving) return;
    setIsSaving(true);

    try {
      // Require a base64 PNG data URL on the activeQr object
      const { qrDataUrl } = activeQr;
      if (!qrDataUrl) {
        Alert.alert(t('qr.display.saveError'));
        return;
      }

      const base64Payload = extractBase64Payload(qrDataUrl);
      if (!base64Payload) {
        Alert.alert(t('qr.display.saveError'));
        return;
      }

      // Request media library permission
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== MediaLibrary.PermissionStatus.GRANTED) {
        Alert.alert(t('qr.display.permissionDenied'));
        return;
      }

      // Write the PNG bytes to a temp file using the expo-file-system v2 API
      const safeId = activeQr.id.replace(/[^a-zA-Z0-9_-]/g, '_');
      const tempFile = new File(Paths.cache, `qr_${safeId}.png`);

      try {
        const bytes = base64ToUint8Array(base64Payload);
        tempFile.write(bytes);

        await MediaLibrary.saveToLibraryAsync(tempFile.uri);

        Alert.alert(t('qr.display.saved'));
      } finally {
        // Best-effort cleanup of the temp file — ignore errors
        try {
          tempFile.delete();
        } catch {
          // Ignore cleanup errors
        }
      }
    } catch {
      Alert.alert(t('qr.display.saveError'));
    } finally {
      setIsSaving(false);
    }
  }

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
        ) : (
          <View className="h-52 w-52 items-center justify-center rounded-md bg-gray-100 dark:bg-gray-800">
            <Text className="text-sm text-gray-400 dark:text-gray-500">
              {t('collaborations.detail.qrCode')}
            </Text>
          </View>
        )}
      </View>

      {/* Scan statistics */}
      <View
        className="flex-row justify-center gap-6"
        accessibilityRole="summary"
        accessibilityLabel={`${t('collaborations.detail.totalScans')}: ${activeQr.totalScans ?? 0}, ${t('collaborations.detail.uniqueScans')}: ${activeQr.uniqueScans ?? 0}`}
      >
        <View className="items-center">
          <Text className="text-lg font-bold text-gray-900 dark:text-white">
            {activeQr.totalScans ?? 0}
          </Text>
          <Text className="text-xs text-gray-500 dark:text-gray-400">
            {t('collaborations.detail.totalScans')}
          </Text>
        </View>
        <View className="items-center">
          <Text className="text-lg font-bold text-gray-900 dark:text-white">
            {activeQr.uniqueScans ?? 0}
          </Text>
          <Text className="text-xs text-gray-500 dark:text-gray-400">
            {t('collaborations.detail.uniqueScans')}
          </Text>
        </View>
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
            size="md"
            accessibilityLabel={t('collaborations.detail.qrShare')}
          >
            {t('collaborations.detail.qrShare')}
          </Button>
        </View>
        <View className="flex-1">
          <Button
            onPress={() => void handleSaveToGallery()}
            variant="outline"
            size="md"
            loading={isSaving}
            accessibilityLabel={t('qr.display.saveToGallery')}
          >
            {t('qr.display.saveToGallery')}
          </Button>
        </View>
      </View>
    </Card>
  );
}

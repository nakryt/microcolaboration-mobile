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
import { isSafeShareUrl, isSafeSvgString } from '@/shared/lib/svgSecurity';
import type { QrCode } from '@/shared/api/collaborations';

/** Max base64 payload size (5MB) to prevent memory issues during decode */
const MAX_BASE64_SIZE = 5 * 1024 * 1024;

/** Extracts the raw base64 payload and MIME-derived extension from a data URL */
function extractBase64Payload(dataUrl: string): { payload: string; ext: string } | null {
  const match = /^data:image\/(png|jpeg|webp);base64,(.+)$/s.exec(dataUrl);
  if (!match) return null;
  const mimeType = match[1]!;
  const payload = match[2]!;
  if (payload.length > MAX_BASE64_SIZE) return null;
  const ext = mimeType === 'jpeg' ? 'jpg' : mimeType;
  return { payload, ext };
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

  // CR-QR01 / hooks rule: useState must be called before any conditional return
  const [isSaving, setIsSaving] = useState(false);

  const activeQrOrUndef = qrCodes.find((qr) => qr.isActive) ?? qrCodes[0];

  const {
    data: svgData,
    isLoading: isSvgLoading,
  } = useQrSvg(collaborationId, businessId, !!activeQrOrUndef);

  if (!activeQrOrUndef) {
    return null;
  }

  // activeQr is guaranteed non-null past this point
  const activeQr = activeQrOrUndef;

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

  async function handleSaveToGallery() {
    if (isSaving) return;
    setIsSaving(true);

    try {
      const { qrDataUrl } = activeQr;
      if (!qrDataUrl) {
        Alert.alert(t('qr.display.saveError'));
        return;
      }

      const result = extractBase64Payload(qrDataUrl);
      if (!result) {
        Alert.alert(t('qr.display.saveError'));
        return;
      }

      const { payload: base64Payload, ext } = result;

      // Request media library permission
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== MediaLibrary.PermissionStatus.GRANTED) {
        Alert.alert(t('qr.display.permissionDenied'));
        return;
      }

      // Write binary data to a temp file using expo-file-system v2 API
      // atob + Uint8Array.from is the standard Hermes-compatible base64 decode
      const safeId = activeQr.id.replace(/[^a-zA-Z0-9_-]/g, '_');
      const tempFile = new File(Paths.cache, `qr_${safeId}.${ext}`);

      try {
        tempFile.write(Uint8Array.from(atob(base64Payload), (c) => c.charCodeAt(0)));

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
      <View className="items-center" testID="container-qr">
        {isSvgLoading ? (
          <View
            accessibilityLabel={t('qr.display.svgLoading')}
            accessibilityRole="none"
            testID="loading-qr"
          >
            <Skeleton className="h-52 w-52" rounded="md" />
          </View>
        ) : svgString ? (
          <SvgXml
            xml={svgString}
            width={200}
            height={200}
            accessibilityRole="image"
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
        testID="button-copy-qr-code"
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
            testID="button-share-qr"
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
            testID="button-save-qr"
          >
            {t('qr.display.saveToGallery')}
          </Button>
        </View>
      </View>
    </Card>
  );
}

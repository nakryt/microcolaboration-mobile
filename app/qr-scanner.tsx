import React, { useRef, useState, useCallback } from 'react';
import { View, Text, Pressable, Linking, Vibration, StatusBar, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import type { BarcodeScanningResult } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { ScannerOverlay } from '@/features/qr/components/ScannerOverlay';
import { BackButton } from '@/components/ui/BackButton';
import { SAFE_CODE_REGEX } from '@/shared/lib/validation';

/**
 * Extracts a QR code from a scanned value.
 * Handles full URLs (e.g. https://domain.com/r/CODE) and bare code strings.
 */
function extractQrCode(rawValue: string): string | null {
  const trimmed = rawValue.trim();

  // Try to parse as URL first
  try {
    const parsed = new URL(trimmed);
    // Match patterns like /r/CODE or /qr/CODE
    const match = /\/r\/([a-zA-Z0-9_-]{1,64})$/.exec(parsed.pathname) ??
                  /\/qr\/([a-zA-Z0-9_-]{1,64})$/.exec(parsed.pathname);
    if (match?.[1]) return match[1];
    // Fall back to last path segment
    const segments = parsed.pathname.split('/').filter(Boolean);
    const last = segments[segments.length - 1];
    if (last && SAFE_CODE_REGEX.test(last)) return last;
  } catch {
    // Not a URL — check if it's a bare code
  }

  if (SAFE_CODE_REGEX.test(trimmed)) return trimmed;

  return null;
}

export default function QrScannerScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const [flashEnabled, setFlashEnabled] = useState(false);
  const scannedRef = useRef(false);

  // Reset scan lock when screen regains focus (e.g., user navigates back)
  useFocusEffect(
    useCallback(() => {
      scannedRef.current = false;
    }, []),
  );

  const handleBarcodeScanned = useCallback(
    (result: BarcodeScanningResult) => {
      // Prevent multiple scans from firing at once
      if (scannedRef.current) return;
      scannedRef.current = true;

      const code = extractQrCode(result.data);
      if (!code) {
        // Invalid code — reset the lock so the user can try again
        scannedRef.current = false;
        return;
      }

      // Vibrate to give haptic feedback
      try {
        Vibration.vibrate(100);
      } catch {
        // Vibration not available on all platforms
      }

      router.push({ pathname: '/qr-result', params: { code } });
    },
    [router],
  );

  const handleOpenSettings = useCallback(() => {
    void Linking.openSettings();
  }, []);

  const toggleFlash = useCallback(() => {
    setFlashEnabled((prev) => !prev);
  }, []);

  // Permission loading
  if (!permission) {
    return (
      <View style={{ flex: 1, backgroundColor: 'black' }}>
        <Stack.Screen options={{ headerShown: false }} />
        <StatusBar barStyle="light-content" />
      </View>
    );
  }

  // Permission denied
  if (!permission.granted) {
    return (
      <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1, backgroundColor: '#030712' }}>
        <Stack.Screen options={{ headerShown: false }} />
        <StatusBar barStyle="light-content" />

        <View style={{ paddingHorizontal: 16, paddingTop: 8 }}>
          <BackButton color="white" />
        </View>

        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 }}>
          <Text style={{ color: 'white', fontSize: 20, fontWeight: 'bold', textAlign: 'center', marginBottom: 12 }}>
            {t('qr.scanner.permissionTitle')}
          </Text>
          <Text style={{ color: '#9ca3af', fontSize: 16, textAlign: 'center', marginBottom: 32 }}>
            {t('qr.scanner.permissionMessage')}
          </Text>
          <Pressable
            onPress={permission.canAskAgain ? () => void requestPermission() : handleOpenSettings}
            accessibilityRole="button"
            accessibilityLabel={permission.canAskAgain ? t('qr.scanner.permissionMessage') : t('qr.scanner.openSettings')}
            style={{ backgroundColor: '#6366f1', paddingHorizontal: 32, paddingVertical: 16, borderRadius: 12 }}
          >
            <Text style={{ color: 'white', fontSize: 16, fontWeight: '600' }}>
              {permission.canAskAgain ? t('common.confirm') : t('qr.scanner.openSettings')}
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View className="flex-1 bg-black">
      <StatusBar barStyle="light-content" />
      <Stack.Screen
        options={{
          title: t('qr.scanner.title'),
          headerShown: false,
        }}
      />

      {/* Full-screen camera — absolute fill extends behind status bar */}
      <CameraView
        style={StyleSheet.absoluteFillObject}
        facing="back"
        enableTorch={flashEnabled}
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        onBarcodeScanned={handleBarcodeScanned}
      />

      {/* Semi-transparent overlay with scanning reticle */}
      <ScannerOverlay />

      {/* Safe area controls */}
      <SafeAreaView
        edges={['top', 'bottom']}
        style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
        pointerEvents="box-none"
      >
        {/* Top controls row */}
        <View
          className="flex-row items-center justify-between px-4 pt-2"
          pointerEvents="box-none"
        >
          {/* Back button */}
          <BackButton color="white" />

          {/* Flash toggle */}
          <Pressable
            onPress={toggleFlash}
            accessibilityRole="button"
            accessibilityLabel={t('qr.scanner.flash')}
            className="h-12 w-12 items-center justify-center rounded-full bg-black/50 active:bg-black/70"
          >
            <Ionicons name={flashEnabled ? 'flash' : 'flash-outline'} size={22} color="white" />
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}


import React from 'react';
import { View, Text, useWindowDimensions } from 'react-native';
import { useTranslation } from '@/shared/i18n/useTranslation';

const WINDOW_SIZE = 250;
const CORNER_SIZE = 24;
const CORNER_THICKNESS = 4;
const CORNER_RADIUS = 6;

function CornerMarker({ position }: { position: 'tl' | 'tr' | 'bl' | 'br' }) {
  const isTop = position === 'tl' || position === 'tr';
  const isLeft = position === 'tl' || position === 'bl';

  return (
    <View
      style={{
        position: 'absolute',
        width: CORNER_SIZE,
        height: CORNER_SIZE,
        top: isTop ? 0 : undefined,
        bottom: isTop ? undefined : 0,
        left: isLeft ? 0 : undefined,
        right: isLeft ? undefined : 0,
        borderColor: '#FFFFFF',
        borderTopWidth: isTop ? CORNER_THICKNESS : 0,
        borderBottomWidth: isTop ? 0 : CORNER_THICKNESS,
        borderLeftWidth: isLeft ? CORNER_THICKNESS : 0,
        borderRightWidth: isLeft ? 0 : CORNER_THICKNESS,
        borderTopLeftRadius: position === 'tl' ? CORNER_RADIUS : 0,
        borderTopRightRadius: position === 'tr' ? CORNER_RADIUS : 0,
        borderBottomLeftRadius: position === 'bl' ? CORNER_RADIUS : 0,
        borderBottomRightRadius: position === 'br' ? CORNER_RADIUS : 0,
      }}
    />
  );
}

export function ScannerOverlay() {
  const { t } = useTranslation();
  const { width, height } = useWindowDimensions();

  const overlayColor = 'rgba(0, 0, 0, 0.65)';

  // Window position — centered horizontally, slightly above center vertically
  const windowTop = (height - WINDOW_SIZE) / 2 - 30;
  const windowLeft = (width - WINDOW_SIZE) / 2;

  return (
    <View style={{ position: 'absolute', top: 0, left: 0, width, height }}>
      {/* Top overlay */}
      <View
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: windowTop,
          backgroundColor: overlayColor,
        }}
      />

      {/* Bottom overlay */}
      <View
        style={{
          position: 'absolute',
          top: windowTop + WINDOW_SIZE,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: overlayColor,
        }}
      />

      {/* Left overlay */}
      <View
        style={{
          position: 'absolute',
          top: windowTop,
          left: 0,
          width: windowLeft,
          height: WINDOW_SIZE,
          backgroundColor: overlayColor,
        }}
      />

      {/* Right overlay */}
      <View
        style={{
          position: 'absolute',
          top: windowTop,
          right: 0,
          left: windowLeft + WINDOW_SIZE,
          height: WINDOW_SIZE,
          backgroundColor: overlayColor,
        }}
      />

      {/* Clear window with corner markers */}
      <View
        style={{
          position: 'absolute',
          top: windowTop,
          left: windowLeft,
          width: WINDOW_SIZE,
          height: WINDOW_SIZE,
        }}
      >
        <CornerMarker position="tl" />
        <CornerMarker position="tr" />
        <CornerMarker position="bl" />
        <CornerMarker position="br" />
      </View>

      {/* Hint text below window */}
      <View
        style={{
          position: 'absolute',
          top: windowTop + WINDOW_SIZE + 20,
          left: 0,
          right: 0,
          alignItems: 'center',
        }}
      >
        <Text
          style={{
            color: '#FFFFFF',
            fontSize: 14,
            textAlign: 'center',
            paddingHorizontal: 32,
            opacity: 0.9,
          }}
        >
          {t('qr.scanner.scanHint')}
        </Text>
      </View>
    </View>
  );
}

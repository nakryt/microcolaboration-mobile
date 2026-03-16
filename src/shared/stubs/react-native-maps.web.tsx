/**
 * Web stub for react-native-maps.
 * react-native-maps uses codegenNativeComponent which is native-only and
 * unavailable in react-native-web. This stub renders nothing on web.
 */
import { View } from 'react-native';
import type { ReactNode } from 'react';

interface MapViewProps {
  style?: object;
  children?: ReactNode;
  [key: string]: unknown;
}

interface MarkerProps {
  children?: ReactNode;
  [key: string]: unknown;
}

export default function MapView({ style }: MapViewProps) {
  return <View style={style} />;
}

export function Marker(_props: MarkerProps) {
  return null;
}

export function Callout(_props: { children?: ReactNode }) {
  return null;
}

export function Polyline(_props: Record<string, unknown>) {
  return null;
}

export function Polygon(_props: Record<string, unknown>) {
  return null;
}

export function Circle(_props: Record<string, unknown>) {
  return null;
}

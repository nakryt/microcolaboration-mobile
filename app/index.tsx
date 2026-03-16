import { View } from 'react-native';

// Blank initial route — AuthGate in the root layout handles all navigation
// based on auth state. SplashScreen stays visible until auth resolves,
// so the user never sees this empty screen.
export default function Index() {
  return <View style={{ flex: 1 }} />;
}

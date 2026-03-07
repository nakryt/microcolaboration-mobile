import NetInfo from '@react-native-community/netinfo';
import { useEffect } from 'react';
import { useAppStore } from '@/stores/useAppStore';

export function useNetworkStatus() {
  const setOnline = useAppStore((s) => s.setOnline);
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setOnline(state.isConnected ?? true);
    });
    return unsubscribe;
  }, [setOnline]);
}

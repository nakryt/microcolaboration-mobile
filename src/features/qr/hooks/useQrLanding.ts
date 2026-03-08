import { useQuery } from '@tanstack/react-query';
import { qrApi } from '@/shared/api/qr';
import { queryKeys } from '@/shared/api/queryKeys';
import { SAFE_CODE_REGEX } from '@/shared/lib/validation';

export function useQrLanding(code: string) {
  const isValidCode = SAFE_CODE_REGEX.test(code);

  return useQuery({
    queryKey: queryKeys.qr.landing(code),
    queryFn: () => qrApi.getLanding(code),
    enabled: isValidCode,
    staleTime: 1000 * 60 * 5, // 5 minutes — landing data rarely changes
  });
}

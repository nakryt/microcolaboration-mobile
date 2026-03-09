import { useQuery } from '@tanstack/react-query';
import { vouchersApi, type VoucherListParams } from '@/shared/api/vouchers';
import { queryKeys } from '@/shared/api/queryKeys';

interface UseIssuedVouchersOptions {
  enabled?: boolean;
}

export function useIssuedVouchers(params?: VoucherListParams, options?: UseIssuedVouchersOptions) {
  return useQuery({
    queryKey: queryKeys.vouchers.issued(params),
    queryFn: () => vouchersApi.getIssued(params),
    staleTime: 30_000,
    enabled: options?.enabled,
  });
}

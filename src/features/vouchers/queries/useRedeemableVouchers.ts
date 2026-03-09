import { useQuery } from '@tanstack/react-query';
import { vouchersApi, type VoucherListParams } from '@/shared/api/vouchers';
import { queryKeys } from '@/shared/api/queryKeys';

interface UseRedeemableVouchersOptions {
  enabled?: boolean;
}

export function useRedeemableVouchers(params?: VoucherListParams, options?: UseRedeemableVouchersOptions) {
  return useQuery({
    queryKey: queryKeys.vouchers.redeemable(params),
    queryFn: () => vouchersApi.getRedeemable(params),
    staleTime: 30_000,
    enabled: options?.enabled,
  });
}

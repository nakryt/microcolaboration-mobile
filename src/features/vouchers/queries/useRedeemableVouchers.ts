import { useQuery } from '@tanstack/react-query';
import { vouchersApi, type VoucherListParams } from '@/shared/api/vouchers';
import { queryKeys } from '@/shared/api/queryKeys';

export function useRedeemableVouchers(params?: VoucherListParams) {
  return useQuery({
    queryKey: queryKeys.vouchers.redeemable(params),
    queryFn: () => vouchersApi.getRedeemable(params),
  });
}

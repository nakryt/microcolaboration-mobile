import { useQuery } from '@tanstack/react-query';
import { vouchersApi, type VoucherListParams } from '@/shared/api/vouchers';
import { queryKeys } from '@/shared/api/queryKeys';

export function useIssuedVouchers(params?: VoucherListParams) {
  return useQuery({
    queryKey: queryKeys.vouchers.issued(params),
    queryFn: () => vouchersApi.getIssued(params),
  });
}

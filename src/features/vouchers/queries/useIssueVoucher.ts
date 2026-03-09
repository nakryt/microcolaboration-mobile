import { useMutation, useQueryClient } from '@tanstack/react-query';
import { vouchersApi, type IssueVoucherPayload } from '@/shared/api/vouchers';
import { queryKeys } from '@/shared/api/queryKeys';

export function useIssueVoucher() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: IssueVoucherPayload) => vouchersApi.issueVoucher(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.vouchers.all() });
    },
  });
}

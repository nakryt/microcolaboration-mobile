import { useQuery } from '@tanstack/react-query';
import { vouchersApi } from '@/shared/api/vouchers';
import { queryKeys } from '@/shared/api/queryKeys';
import { SAFE_CODE_REGEX } from '@/shared/lib/validation';

export function useValidateVoucher(code: string) {
  const isValidCode = SAFE_CODE_REGEX.test(code);

  return useQuery({
    queryKey: queryKeys.vouchers.validate(code),
    queryFn: () => vouchersApi.validateVoucher(code),
    enabled: isValidCode && code.length > 0,
    retry: false,
  });
}

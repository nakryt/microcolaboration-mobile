import { useMutation } from '@tanstack/react-query';
import { qrApi } from '@/shared/api/qr';
import type { ScanResult } from '@/shared/api/qr';
import { SAFE_CODE_REGEX } from '@/shared/lib/validation';

interface RecordScanVariables {
  code: string;
  fp?: string;
}

export function useRecordScan() {
  return useMutation<ScanResult, Error, RecordScanVariables>({
    mutationFn: ({ code, fp }) => {
      if (!SAFE_CODE_REGEX.test(code)) {
        return Promise.reject(new Error('Invalid QR code'));
      }
      return qrApi.recordScan(code, fp);
    },
    onError: (error) => {
      // Scan recording is best-effort — don't block the user, just log
      console.warn('[useRecordScan] Failed to record scan:', error.message);
    },
  });
}

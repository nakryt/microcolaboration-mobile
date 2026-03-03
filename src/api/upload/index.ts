import { apiCall, type ApiResult } from '../_core';

export async function clearBusinessLogo(token: string): Promise<ApiResult<void>> {
  return apiCall<void>('/businesses/me', {
    method: 'PATCH',
    token,
    body: { logo: null },
  });
}

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getBrandingSettings, updateBrandingSettings } from '@/api/branding';
import type { UpdateBrandingInput } from '@/api/branding';

export const brandingKeys = {
  all: ['branding'] as const,
};

export function useBranding() {
  return useQuery({
    queryKey: brandingKeys.all,
    queryFn: getBrandingSettings,
    staleTime: 60_000,
  });
}

export function useUpdateBranding() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateBrandingInput) => updateBrandingSettings(input),
    onSuccess: (updated) => {
      queryClient.setQueryData(brandingKeys.all, updated);
    },
  });
}

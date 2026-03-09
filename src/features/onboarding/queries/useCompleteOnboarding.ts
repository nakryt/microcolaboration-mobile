import { useMutation } from '@tanstack/react-query';
import { useAuthStore } from '@/stores/useAuthStore';
import { apiCall } from '@/shared/api/client';
import type { AuthUser } from '@/shared/types/auth';
import type {
  Step1Data,
  Step2Data,
  Step3Data,
  Step4Data,
  Step5Data,
  Step6Data,
  Step7Data,
} from '../utils/validation';

interface CompleteOnboardingInput {
  step1: Step1Data | null;
  step2: Step2Data | null;
  step3: Step3Data | null;
  step4: Step4Data | null;
  step5: Step5Data | null;
  step6: Step6Data | null;
  step7: Step7Data | null;
}

async function completeOnboarding(input: CompleteOnboardingInput): Promise<AuthUser> {
  const payload: Record<string, unknown> = {};

  if (input.step1) {
    payload.name = input.step1.name;
    // Always include optional fields so the backend can clear them
    payload.description = input.step1.description ?? null;
    payload.categoryId = input.step1.categoryId ?? null;
  }

  if (input.step2) {
    payload.location = input.step2.location;
    payload.city = input.step2.city;
    payload.latitude = input.step2.latitude;
    payload.longitude = input.step2.longitude;
  }

  if (input.step3) {
    // Use null (not undefined) so optional fields can be cleared on re-submission
    payload.priceRange = input.step3.priceRange ?? null;
    payload.averageCheckCents = input.step3.averageCheckCents ?? null;
    payload.audienceSize = input.step3.audienceSize ?? null;
  }

  if (input.step4) {
    payload.instagramHandle = input.step4.instagramHandle ?? null;
    payload.instagramFollowers = input.step4.instagramFollowers ?? null;
    payload.website = input.step4.website ?? null;
    payload.phone = input.step4.phone ?? null;
  }

  if (input.step5) {
    payload.audienceTypeIds = input.step5.audienceTypeIds;
  }

  if (input.step6) {
    payload.resources = input.step6.resources;
  }

  if (input.step7?.placeId) {
    payload.placeId = input.step7.placeId;
  }

  // Single atomic endpoint — backend applies all data in one transaction
  const result = await apiCall<void>('/businesses/me/onboarding', {
    method: 'POST',
    body: payload,
  });
  if (!result.ok) throw new Error(result.error);

  // Refresh user profile to get updated businessId + hasCompletedOnboarding
  const profileResult = await apiCall<{ user: AuthUser }>('/users/profile');
  if (!profileResult.ok) throw new Error(profileResult.error);

  const updatedUser = profileResult.data.user;
  useAuthStore.getState().setUser(updatedUser);

  return updatedUser;
}

export function useCompleteOnboarding() {
  return useMutation({
    mutationFn: completeOnboarding,
  });
}

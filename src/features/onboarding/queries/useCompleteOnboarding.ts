import { useMutation } from '@tanstack/react-query';
import { useAuthStore } from '@/stores/useAuthStore';
import { apiCall } from '@/shared/api/client';
import type { AuthUser, UserProfileResponse } from '@/shared/types/auth';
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
    if (input.step1.description) payload.description = input.step1.description;
    if (input.step1.categoryId) payload.categoryId = input.step1.categoryId;
  }

  if (input.step2) {
    payload.location = input.step2.location;
    payload.city = input.step2.city;
    if (input.step2.country) payload.country = input.step2.country;
    payload.latitude = input.step2.latitude;
    payload.longitude = input.step2.longitude;
  }

  if (input.step3) {
    if (input.step3.priceRange) payload.priceRange = input.step3.priceRange;
    if (input.step3.averageCheckCents != null) payload.averageCheckCents = input.step3.averageCheckCents;
    if (input.step3.audienceSize) payload.audienceSize = input.step3.audienceSize;
  }

  if (input.step4) {
    if (input.step4.instagramHandle) payload.instagramHandle = input.step4.instagramHandle;
    if (input.step4.instagramFollowers != null) payload.instagramFollowers = input.step4.instagramFollowers;
    if (input.step4.website) payload.website = input.step4.website;
    if (input.step4.phone) payload.phone = input.step4.phone;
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

  // Ensure business record exists before onboarding (409 = already exists, which is fine)
  const createResult = await apiCall<void>('/businesses/me/create', {
    method: 'POST',
    body: { name: input.step1?.name ?? 'My Business' },
  });
  if (!createResult.ok && createResult.status !== 409) {
    throw new Error(createResult.error);
  }

  // Single atomic endpoint — backend applies all data in one transaction
  const result = await apiCall<void>('/businesses/me/onboarding', {
    method: 'POST',
    body: payload,
  });
  if (!result.ok) throw new Error(result.error);

  // Refresh user profile to get updated businessId
  const profileResult = await apiCall<UserProfileResponse>('/users/me');
  if (!profileResult.ok) throw new Error(profileResult.error);

  const updatedUser: AuthUser = {
    id: profileResult.data.id,
    email: profileResult.data.email,
    name: profileResult.data.name,
    businessId: profileResult.data.businessId,
    hasCompletedOnboarding: profileResult.data.hasCompletedOnboarding,
  };
  useAuthStore.getState().setUser(updatedUser);

  return updatedUser;
}

export function useCompleteOnboarding() {
  return useMutation({
    mutationFn: completeOnboarding,
  });
}

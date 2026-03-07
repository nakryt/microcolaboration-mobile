import { useMutation } from '@tanstack/react-query';
import { onboardingService } from '../services/onboarding.service';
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
  const businessPayload: Parameters<typeof onboardingService.updateBusiness>[0] = {};

  if (input.step1) {
    businessPayload.name = input.step1.name;
    businessPayload.description = input.step1.description ?? undefined;
    if (input.step1.categoryId !== undefined) businessPayload.categoryId = input.step1.categoryId;
  }

  if (input.step2) {
    businessPayload.location = input.step2.location;
    businessPayload.city = input.step2.city;
    businessPayload.latitude = input.step2.latitude;
    businessPayload.longitude = input.step2.longitude;
  }

  if (input.step3) {
    if (input.step3.priceRange) businessPayload.priceRange = input.step3.priceRange;
    if (input.step3.averageCheckCents !== undefined)
      businessPayload.averageCheckCents = input.step3.averageCheckCents;
    if (input.step3.audienceSize) businessPayload.audienceSize = input.step3.audienceSize;
  }

  if (input.step4) {
    businessPayload.instagramHandle = input.step4.instagramHandle ?? undefined;
    if (input.step4.instagramFollowers !== undefined)
      businessPayload.instagramFollowers = input.step4.instagramFollowers;
    businessPayload.website = input.step4.website ?? undefined;
    businessPayload.phone = input.step4.phone ?? undefined;
  }

  await onboardingService.updateBusiness(businessPayload);

  if (input.step5) {
    await onboardingService.saveAudiences(input.step5.audienceTypeIds);
  }

  if (input.step6) {
    await onboardingService.saveResources(input.step6.resources);
  }

  if (input.step7?.placeId) {
    await onboardingService.verifyBusiness(input.step7.placeId);
  }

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

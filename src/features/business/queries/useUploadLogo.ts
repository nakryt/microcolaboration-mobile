import { useMutation, useQueryClient } from '@tanstack/react-query';
import * as ImagePicker from 'expo-image-picker';
import { uploadApi } from '@/shared/api/upload';
import { queryKeys } from '@/shared/api/queryKeys';

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
const MAX_LOGO_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

interface UploadLogoInput {
  uri: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
}

async function performLogoUpload(input: UploadLogoInput): Promise<string> {
  const { uri, fileName, mimeType } = input;

  // Fetch the image as a blob and upload to server
  // Server handles AVIF conversion and B2 upload
  const response = await fetch(uri);
  const blob = await response.blob();
  const result = await uploadApi.uploadLogo(blob, fileName, mimeType);

  return result.publicUrl;
}

export function useUploadLogo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: performLogoUpload,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.business.myProfile() });
    },
  });
}

export function usePickAndUploadLogo() {
  const uploadMutation = useUploadLogo();

  async function pickAndUpload(): Promise<void> {
    const permResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permResult.granted) return;

    const pickerResult = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: 'images',
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (pickerResult.canceled || pickerResult.assets.length === 0) return;

    const asset = pickerResult.assets[0];
    if (!asset) return;

    const mimeType = asset.mimeType ?? 'image/jpeg';
    const fileSize = asset.fileSize ?? 0;
    const fileName = asset.fileName ?? `logo_${Date.now()}.jpg`;

    // Validate MIME type
    if (!ALLOWED_MIME_TYPES.includes(mimeType as (typeof ALLOWED_MIME_TYPES)[number])) {
      throw new Error('Only JPEG, PNG, and WebP images are allowed.');
    }

    // Validate file size
    if (fileSize <= 0 || fileSize > MAX_LOGO_SIZE_BYTES) {
      throw new Error('Image must be between 1 byte and 5 MB.');
    }

    await uploadMutation.mutateAsync({
      uri: asset.uri,
      fileName,
      mimeType,
      fileSize,
    });
  }

  return {
    pickAndUpload,
    isUploading: uploadMutation.isPending,
    isError: uploadMutation.isError,
    error: uploadMutation.error,
    reset: uploadMutation.reset,
  };
}

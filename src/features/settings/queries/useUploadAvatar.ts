import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import * as ImagePicker from 'expo-image-picker';
import { uploadApi } from '@/shared/api/upload';
import { useAuthStore } from '@/stores/useAuthStore';
import { isSafeImageUrl } from '@/shared/lib/images';

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
const MAX_AVATAR_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

interface UploadAvatarInput {
  uri: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
}

async function performAvatarUpload(input: UploadAvatarInput): Promise<string> {
  const { uri, fileName, mimeType } = input;
  const result = await uploadApi.uploadAvatar(uri, fileName, mimeType);
  return result.publicUrl;
}

function useUploadAvatar() {
  const { user, setUser } = useAuthStore();

  return useMutation({
    mutationFn: performAvatarUpload,
    onSuccess: (publicUrl) => {
      if (user !== null && isSafeImageUrl(publicUrl)) {
        setUser({ ...user, avatarUrl: publicUrl });
      }
    },
  });
}

type AvatarValidationKey = 'settings.avatarInvalidMimeType' | 'settings.avatarFileTooLarge';

export function usePickAndUploadAvatar() {
  const uploadMutation = useUploadAvatar();
  const [validationError, setValidationError] = useState<AvatarValidationKey | null>(null);

  async function pickAndUpload(): Promise<void> {
    setValidationError(null);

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
    const fileSize: number | undefined = asset.fileSize;
    const fileName = asset.fileName ?? `avatar_${Date.now()}.jpg`;

    // Validate MIME type
    if (!(ALLOWED_MIME_TYPES as readonly string[]).includes(mimeType)) {
      setValidationError('settings.avatarInvalidMimeType');
      return;
    }

    // Validate file size
    if (fileSize === undefined || fileSize <= 0 || fileSize > MAX_AVATAR_SIZE_BYTES) {
      setValidationError('settings.avatarFileTooLarge');
      return;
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
    isError: uploadMutation.isError || validationError !== null,
    error: uploadMutation.error,
    validationError,
    reset: () => {
      uploadMutation.reset();
      setValidationError(null);
    },
  };
}

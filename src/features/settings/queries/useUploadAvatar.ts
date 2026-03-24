import { useMutation } from '@tanstack/react-query';
import * as ImagePicker from 'expo-image-picker';
import { uploadApi } from '@/shared/api/upload';
import { useAuthStore } from '@/stores/useAuthStore';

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
      if (user !== null) {
        setUser({ ...user, avatarUrl: publicUrl });
      }
    },
  });
}

export function usePickAndUploadAvatar() {
  const uploadMutation = useUploadAvatar();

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
    const fileName = asset.fileName ?? `avatar_${Date.now()}.jpg`;

    // Validate MIME type
    if (!ALLOWED_MIME_TYPES.includes(mimeType as (typeof ALLOWED_MIME_TYPES)[number])) {
      throw new Error('Only JPEG, PNG, and WebP images are allowed.');
    }

    // Validate file size
    if (fileSize <= 0 || fileSize > MAX_AVATAR_SIZE_BYTES) {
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

import { useRef } from 'react';
import { Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Image } from 'expo-image';
import BottomSheet from '@gorhom/bottom-sheet';
import { Skeleton } from '@/components/ui/Skeleton';
import { isSafeImageUrl } from '@/shared/lib/images';
import { DEFAULT_BLURHASH } from '@/shared/constants/images';
import { useMatchDetail } from '@/features/matches/queries/useMatchDetail';
import { MatchScoreBreakdown } from '@/features/matches/components/MatchScoreBreakdown';
import { StartCollaborationModal } from '@/features/matches/components/StartCollaborationModal';
import { useTranslation } from '@/shared/i18n/useTranslation';

const PARTNER_ID_REGEX = /^[a-zA-Z0-9_-]{1,64}$/;
const CHAT_ROOM_ID_REGEX = /^[a-zA-Z0-9_-]{1,64}$/;

function safeExternalUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const withScheme = /^https?:\/\//i.test(url) ? url : `https://${url}`;
    const parsed = new URL(withScheme);
    // Only allow HTTPS
    if (parsed.protocol !== 'https:') return null;
    // Reject URLs with userinfo (e.g. evil@host authority confusion)
    if (parsed.username || parsed.password) return null;
    return parsed.href;
  } catch {
    return null;
  }
}

const IG_HANDLE_REGEX = /^[a-zA-Z0-9_.]{1,30}$/;

function MatchDetailSkeleton() {
  return (
    <View className="flex-1 px-5 pt-6">
      <View className="items-center gap-3">
        <Skeleton className="h-28 w-28" rounded="full" />
        <Skeleton className="h-6 w-48" rounded="md" />
        <Skeleton className="h-4 w-32" rounded="md" />
      </View>
      <View className="mt-8 gap-3">
        <Skeleton className="h-4 w-full" rounded="md" />
        <Skeleton className="h-4 w-5/6" rounded="md" />
        <Skeleton className="h-4 w-4/6" rounded="md" />
      </View>
    </View>
  );
}

export default function MatchDetailScreen() {
  const { partnerId } = useLocalSearchParams<{ partnerId: string }>();
  const router = useRouter();
  const { t } = useTranslation();
  const bottomSheetRef = useRef<BottomSheet>(null);

  // Validate route param before querying
  const isValidId = typeof partnerId === 'string' && PARTNER_ID_REGEX.test(partnerId);
  const safePartnerId = isValidId ? partnerId : '';

  const { data, isLoading, isError } = useMatchDetail(safePartnerId);

  function openCollabModal() {
    bottomSheetRef.current?.expand();
  }

  function handleCollabSuccess(_collaborationId: string) {
    bottomSheetRef.current?.close();
  }

  function handleChatPress() {
    if (data?.chatRoomId && CHAT_ROOM_ID_REGEX.test(data.chatRoomId)) {
      router.push(`/chat/${data.chatRoomId}` as never);
    } else {
      router.push('/(tabs)/chat' as never);
    }
  }

  if (!isValidId) {
    return (
      <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-white dark:bg-gray-950">
        <Stack.Screen options={{ title: t('matches.header'), headerShown: true }} />
        <View className="flex-1 items-center justify-center gap-4">
          <Text className="text-base text-gray-600 dark:text-gray-400">
            {t('matches.detail.invalidId')}
          </Text>
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel={t('common.back')}
            className="rounded-xl bg-blue-500 px-6 py-3"
            style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
          >
            <Text className="font-semibold text-white">{t('common.back')}</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  if (isLoading) {
    return (
      <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-white dark:bg-gray-950">
        <Stack.Screen options={{ title: t('matches.header'), headerShown: true }} />
        <MatchDetailSkeleton />
      </SafeAreaView>
    );
  }

  if (isError || !data) {
    return (
      <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-white dark:bg-gray-950">
        <Stack.Screen options={{ title: t('matches.header'), headerShown: true }} />
        <View className="flex-1 items-center justify-center gap-4">
          <Text className="text-base text-gray-600 dark:text-gray-400">
            {t('matches.detail.loadError')}
          </Text>
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel={t('common.back')}
            className="rounded-xl bg-blue-500 px-6 py-3"
            style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
          >
            <Text className="font-semibold text-white">{t('common.back')}</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const { partner, score, matchReasons } = data;
  const logoSrc = isSafeImageUrl(partner.logo) ? partner.logo : null;
  const instagramUrl =
    partner.instagramHandle && IG_HANDLE_REGEX.test(partner.instagramHandle)
      ? safeExternalUrl(`https://instagram.com/${encodeURIComponent(partner.instagramHandle)}`)
      : null;
  const websiteUrl = safeExternalUrl(partner.website);

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-white dark:bg-gray-950">
      <Stack.Screen options={{ title: partner.name, headerShown: true }} />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Logo */}
        <View className="items-center pt-6">
          <Image
            source={logoSrc}
            placeholder={DEFAULT_BLURHASH}
            style={{ width: 120, height: 120, borderRadius: 60 }}
            contentFit="cover"
            transition={200}
            accessibilityLabel={`${partner.name} лого`}
          />
        </View>

        {/* Name */}
        <Text className="mt-4 text-center text-2xl font-bold text-gray-900 dark:text-white">
          {partner.name}
        </Text>

        {/* Category + city */}
        <View className="mt-2 flex-row items-center justify-center gap-2">
          <View className="rounded-full bg-indigo-100 px-3 py-1 dark:bg-indigo-900">
            <Text className="text-xs font-medium text-indigo-700 dark:text-indigo-300">
              {partner.category}
            </Text>
          </View>
          <Text className="text-sm text-gray-500 dark:text-gray-400">{partner.city}</Text>
        </View>

        {/* Description */}
        {partner.description && (
          <Text className="mx-5 mt-4 text-sm leading-relaxed text-gray-600 dark:text-gray-400">
            {partner.description}
          </Text>
        )}

        {/* Social links */}
        {(instagramUrl || websiteUrl) && (
          <View className="mx-5 mt-4 flex-row gap-3">
            {instagramUrl && (
              <Pressable
                onPress={() => void Linking.openURL(instagramUrl)}
                accessibilityRole="link"
                accessibilityLabel={t('matches.detail.instagram')}
                className="flex-row items-center gap-1 rounded-full bg-pink-50 px-4 py-2 dark:bg-pink-950"
                style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
              >
                <Text className="text-sm font-medium text-pink-600 dark:text-pink-400">
                  {t('matches.detail.instagram')}
                </Text>
              </Pressable>
            )}
            {websiteUrl && (
              <Pressable
                onPress={() => void Linking.openURL(websiteUrl)}
                accessibilityRole="link"
                accessibilityLabel={t('matches.detail.website')}
                className="flex-row items-center gap-1 rounded-full bg-blue-50 px-4 py-2 dark:bg-blue-950"
                style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
              >
                <Text className="text-sm font-medium text-blue-600 dark:text-blue-400">
                  {t('matches.detail.website')}
                </Text>
              </Pressable>
            )}
          </View>
        )}

        {/* Divider */}
        <View className="mx-5 my-6 h-px bg-gray-200 dark:bg-gray-800" />

        {/* Score breakdown */}
        <View className="mx-5">
          <MatchScoreBreakdown score={score} reasons={matchReasons} />
        </View>

        {/* Collab types */}
        {partner.collabTypes.length > 0 && (
          <View className="mx-5 mt-6">
            <Text className="mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
              {t('matches.detail.collabTypes')}:
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {partner.collabTypes.map((type, idx) => (
                <View key={idx} className="rounded-full bg-blue-50 px-3 py-1 dark:bg-blue-950">
                  <Text className="text-xs text-blue-700 dark:text-blue-300">{type}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Action buttons */}
        <View className="mx-5 mt-8 gap-3">
          <Pressable
            onPress={handleChatPress}
            accessibilityRole="button"
            accessibilityLabel={t('matches.detail.chatButton')}
            className="rounded-xl bg-blue-500 py-3"
            style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
          >
            <Text className="text-center text-base font-semibold text-white">{t('matches.detail.chatButton')}</Text>
          </Pressable>

          <Pressable
            onPress={openCollabModal}
            accessibilityRole="button"
            accessibilityLabel={t('matches.detail.collabButton')}
            className="rounded-xl border border-blue-500 py-3"
            style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
          >
            <Text className="text-center text-base font-semibold text-blue-500">
              {t('matches.detail.collabButton')}
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* Collaboration bottom sheet — only mount when partnerId is valid */}
      {isValidId && (
        <StartCollaborationModal
          ref={bottomSheetRef}
          partnerId={safePartnerId}
          onClose={() => bottomSheetRef.current?.close()}
          onSuccess={handleCollabSuccess}
        />
      )}
    </SafeAreaView>
  );
}

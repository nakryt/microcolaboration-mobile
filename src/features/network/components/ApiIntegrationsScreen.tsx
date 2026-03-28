import { useCallback, useRef, useState } from 'react';
import { View, Text, Pressable, Alert, ActivityIndicator, TextInput } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { FlashList } from '@shopify/flash-list';
import type { ListRenderItemInfo } from '@shopify/flash-list';
import BottomSheet, { BottomSheetView, BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import type { BottomSheetBackdropProps } from '@gorhom/bottom-sheet';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from '@/shared/i18n/useTranslation';
import {
  useApiKeys,
  useCreateApiKey,
  useRevokeApiKey,
  useWebhooks,
  useCreateWebhook,
  useDeleteWebhook,
} from '../queries/useIntegrations';
import type { ApiKey, Webhook } from '@/api/integrations';
import { WEBHOOK_EVENTS } from '@/api/integrations';
import { placeholderColor } from '@/shared/constants/colors';

// ─── API Key Row ──────────────────────────────────────────────────────────────

function ApiKeyRow({
  item,
  onRevoke,
}: {
  item: ApiKey;
  onRevoke: (id: string, name: string) => void;
}): React.JSX.Element {
  const { t } = useTranslation();

  return (
    <View className="flex-row items-center border-b border-gray-100 px-4 py-4 dark:border-gray-800">
      <View className="flex-1">
        <Text className="text-sm font-semibold text-gray-900 dark:text-white" numberOfLines={1}>
          {item.name}
        </Text>
        <Text className="mt-0.5 font-mono text-xs text-gray-500 dark:text-gray-400">
          {item.prefix}••••••••
        </Text>
        {item.lastUsedAt && (
          <Text className="mt-0.5 text-xs text-gray-400 dark:text-gray-500">
            {new Date(item.lastUsedAt).toLocaleDateString()}
          </Text>
        )}
      </View>
      <Pressable
        onPress={() => onRevoke(item.id, item.name)}
        accessibilityRole="button"
        accessibilityLabel={`${t('network.api.revokeKey')} ${item.name}`}
        className="rounded-lg border border-red-200 px-3 py-1.5 active:bg-red-50 dark:border-red-800 dark:active:bg-red-900/20"
      >
        <Text className="text-xs font-medium text-red-600 dark:text-red-400">
          {t('network.api.revokeKey')}
        </Text>
      </Pressable>
    </View>
  );
}

// ─── Webhook Row ──────────────────────────────────────────────────────────────

function WebhookRow({
  item,
  onDelete,
}: {
  item: Webhook;
  onDelete: (id: string, url: string) => void;
}): React.JSX.Element {
  const { t } = useTranslation();

  return (
    <View className="border-b border-gray-100 px-4 py-4 dark:border-gray-800">
      <View className="mb-2 flex-row items-center justify-between">
        <Text className="flex-1 text-sm font-semibold text-gray-900 dark:text-white" numberOfLines={1}>
          {item.url}
        </Text>
        <Pressable
          onPress={() => onDelete(item.id, item.url)}
          accessibilityRole="button"
          accessibilityLabel={`${t('network.api.deleteWebhook')} ${item.url}`}
          className="ml-2 p-1 active:opacity-60"
        >
          <Ionicons name="trash-outline" size={18} color="#ef4444" />
        </Pressable>
      </View>
      <Text className="text-xs text-gray-500 dark:text-gray-400" numberOfLines={2}>
        {item.events.join(', ')}
      </Text>
    </View>
  );
}

// ─── Create API Key Sheet ─────────────────────────────────────────────────────

function CreateApiKeySheet({
  sheetRef,
  onClose,
}: {
  sheetRef: React.RefObject<BottomSheet | null>;
  onClose: (newKey?: string) => void;
}): React.JSX.Element {
  const { t } = useTranslation();
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const { mutate: createKey, isPending } = useCreateApiKey();

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop {...props} disappearsOnIndex={-1} appearsOnIndex={0} />
    ),
    [],
  );

  const handleCreate = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError(t('common.required'));
      return;
    }
    createKey(trimmed, {
      onSuccess: (data) => {
        setName('');
        setError(null);
        onClose(data.key);
      },
      onError: () => Alert.alert('', t('common.genericError')),
    });
  };

  return (
    <BottomSheet
      ref={sheetRef}
      index={-1}
      snapPoints={['40%']}
      enableDynamicSizing={false}
      enablePanDownToClose
      backdropComponent={renderBackdrop}
    >
      <BottomSheetView className="flex-1 px-4 pb-8 pt-2">
        <Text className="mb-4 text-lg font-bold text-gray-900 dark:text-white" accessibilityRole="header">
          {t('network.api.createKey')}
        </Text>
        <TextInput
          value={name}
          onChangeText={(v) => { setName(v); setError(null); }}
          placeholder={t('network.api.keyName')}
          placeholderTextColor={placeholderColor}
          autoCapitalize="none"
          accessibilityLabel={t('network.api.keyName')}
          className="mb-2 min-h-[48px] rounded-xl border border-gray-200 bg-white px-4 text-base text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
        />
        {error && <Text className="mb-3 text-xs text-red-500">{error}</Text>}
        <Pressable
          onPress={handleCreate}
          disabled={isPending}
          accessibilityRole="button"
          accessibilityLabel={t('network.api.createKey')}
          className="mt-2 h-14 items-center justify-center rounded-xl bg-purple-600 active:bg-purple-700 disabled:opacity-50"
        >
          {isPending ? <ActivityIndicator color="white" /> : (
            <Text className="text-base font-semibold text-white">{t('network.api.createKey')}</Text>
          )}
        </Pressable>
      </BottomSheetView>
    </BottomSheet>
  );
}

// ─── Create Webhook Sheet ─────────────────────────────────────────────────────

function CreateWebhookSheet({
  sheetRef,
  onClose,
}: {
  sheetRef: React.RefObject<BottomSheet | null>;
  onClose: () => void;
}): React.JSX.Element {
  const { t } = useTranslation();
  const [url, setUrl] = useState('');
  const [selectedEvents, setSelectedEvents] = useState<string[]>([]);
  const { mutate: createWebhook, isPending } = useCreateWebhook();

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop {...props} disappearsOnIndex={-1} appearsOnIndex={0} />
    ),
    [],
  );

  const toggleEvent = (event: string) => {
    setSelectedEvents((prev) =>
      prev.includes(event) ? prev.filter((e) => e !== event) : [...prev, event],
    );
  };

  const handleCreate = () => {
    if (!url.trim() || selectedEvents.length === 0) return;
    createWebhook(
      { url: url.trim(), events: selectedEvents },
      {
        onSuccess: () => { setUrl(''); setSelectedEvents([]); onClose(); },
        onError: () => Alert.alert('', t('common.genericError')),
      },
    );
  };

  return (
    <BottomSheet
      ref={sheetRef}
      index={-1}
      snapPoints={['75%']}
      enableDynamicSizing={false}
      enablePanDownToClose
      backdropComponent={renderBackdrop}
    >
      <BottomSheetView className="flex-1 px-4 pb-8 pt-2">
        <Text className="mb-4 text-lg font-bold text-gray-900 dark:text-white" accessibilityRole="header">
          {t('network.api.createWebhook')}
        </Text>
        <TextInput
          value={url}
          onChangeText={setUrl}
          placeholder={t('network.api.webhookUrl')}
          placeholderTextColor={placeholderColor}
          keyboardType="url"
          autoCapitalize="none"
          autoCorrect={false}
          accessibilityLabel={t('network.api.webhookUrl')}
          className="mb-4 min-h-[48px] rounded-xl border border-gray-200 bg-white px-4 text-base text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
        />
        <Text className="mb-2 text-xs font-medium text-gray-500 dark:text-gray-400">
          {t('network.api.events')}
        </Text>
        <View className="mb-4 flex-row flex-wrap gap-2">
          {WEBHOOK_EVENTS.map((event) => (
            <Pressable
              key={event}
              onPress={() => toggleEvent(event)}
              accessibilityRole="checkbox"
              accessibilityLabel={event}
              accessibilityState={{ checked: selectedEvents.includes(event) }}
              className={`rounded-full border px-3 py-1.5 ${
                selectedEvents.includes(event)
                  ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20'
                  : 'border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900'
              }`}
            >
              <Text className={`text-xs font-medium ${
                selectedEvents.includes(event)
                  ? 'text-purple-600 dark:text-purple-400'
                  : 'text-gray-600 dark:text-gray-400'
              }`}>
                {event}
              </Text>
            </Pressable>
          ))}
        </View>
        <Pressable
          onPress={handleCreate}
          disabled={isPending || !url.trim() || selectedEvents.length === 0}
          accessibilityRole="button"
          accessibilityLabel={t('network.api.createWebhook')}
          className="h-14 items-center justify-center rounded-xl bg-purple-600 active:bg-purple-700 disabled:opacity-50"
        >
          {isPending ? <ActivityIndicator color="white" /> : (
            <Text className="text-base font-semibold text-white">{t('network.api.createWebhook')}</Text>
          )}
        </Pressable>
      </BottomSheetView>
    </BottomSheet>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────

export function ApiIntegrationsScreen(): React.JSX.Element {
  const { t } = useTranslation();
  const { data: apiKeys, isLoading: keysLoading } = useApiKeys();
  const { data: webhooks, isLoading: hooksLoading } = useWebhooks();
  const { mutate: revokeKey } = useRevokeApiKey();
  const { mutate: deleteHook } = useDeleteWebhook();

  const createKeySheetRef = useRef<BottomSheet>(null);
  const createWebhookSheetRef = useRef<BottomSheet>(null);

  const [newKeyValue, setNewKeyValue] = useState<string | null>(null);

  const handleRevokeKey = useCallback(
    (id: string, name: string) => {
      Alert.alert(t('network.api.revokeKey'), t('network.api.revokeConfirm', { name }), [
        { text: t('common.cancel'), style: 'cancel' },
        { text: t('common.delete'), style: 'destructive', onPress: () => revokeKey(id) },
      ]);
    },
    [t, revokeKey],
  );

  const handleDeleteWebhook = useCallback(
    (id: string, url: string) => {
      Alert.alert(t('network.api.deleteWebhook'), t('network.api.deleteConfirm', { url }), [
        { text: t('common.cancel'), style: 'cancel' },
        { text: t('common.delete'), style: 'destructive', onPress: () => deleteHook(id) },
      ]);
    },
    [t, deleteHook],
  );

  const renderApiKey = useCallback(
    ({ item }: ListRenderItemInfo<ApiKey>) => (
      <ApiKeyRow item={item} onRevoke={handleRevokeKey} />
    ),
    [handleRevokeKey],
  );

  const renderWebhook = useCallback(
    ({ item }: ListRenderItemInfo<Webhook>) => (
      <WebhookRow item={item} onDelete={handleDeleteWebhook} />
    ),
    [handleDeleteWebhook],
  );

  return (
    <Animated.View entering={FadeInDown.duration(300).springify()} className="flex-1 bg-gray-50 dark:bg-gray-950">
      <FlashList
        data={[]}
        renderItem={() => null}
        keyExtractor={() => ''}
        contentContainerStyle={{ paddingBottom: 40 }}
        ListHeaderComponent={
          <View>
            {/* New key banner */}
            {newKeyValue && (
              <View className="mx-4 mt-4 rounded-xl bg-green-50 p-4 dark:bg-green-900/20">
                <Text className="mb-1 text-xs font-semibold text-green-700 dark:text-green-400">
                  {t('network.api.createKey')}
                </Text>
                <Text
                  selectable
                  className="break-all font-mono text-sm text-green-900 dark:text-green-200"
                >
                  {newKeyValue}
                </Text>
                <Pressable
                  onPress={() => setNewKeyValue(null)}
                  accessibilityRole="button"
                  accessibilityLabel={t('common.close')}
                  className="mt-2"
                >
                  <Text className="text-xs text-green-600 dark:text-green-400">{t('common.close')}</Text>
                </Pressable>
              </View>
            )}

            {/* API Keys section */}
            <Text className="mx-4 mb-2 mt-6 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
              {t('network.api.apiKeys')}
            </Text>
            <View className="mx-4 overflow-hidden rounded-xl bg-white dark:bg-gray-900">
              {keysLoading && (
                <View className="items-center py-6">
                  <ActivityIndicator />
                </View>
              )}
              {!keysLoading && (!apiKeys || apiKeys.length === 0) && (
                <View className="items-center py-6">
                  <Text className="text-sm text-gray-500 dark:text-gray-400">
                    {t('network.api.noKeys')}
                  </Text>
                </View>
              )}
              {!keysLoading && apiKeys && apiKeys.length > 0 && (
                <FlashList
                  data={apiKeys}
                  renderItem={renderApiKey}
                  keyExtractor={(item) => item.id}
                  scrollEnabled={false}
                />
              )}
            </View>
            <View className="mx-4 mt-3">
              <Pressable
                onPress={() => createKeySheetRef.current?.expand()}
                accessibilityRole="button"
                accessibilityLabel={t('network.api.createKey')}
                className="h-12 items-center justify-center rounded-xl border border-purple-500 active:bg-purple-50 dark:active:bg-purple-900/20"
              >
                <Text className="text-sm font-semibold text-purple-600 dark:text-purple-400">
                  + {t('network.api.createKey')}
                </Text>
              </Pressable>
            </View>

            {/* Webhooks section */}
            <Text className="mx-4 mb-2 mt-8 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
              {t('network.api.webhooks')}
            </Text>
            <View className="mx-4 overflow-hidden rounded-xl bg-white dark:bg-gray-900">
              {hooksLoading && (
                <View className="items-center py-6">
                  <ActivityIndicator />
                </View>
              )}
              {!hooksLoading && (!webhooks || webhooks.length === 0) && (
                <View className="items-center py-6">
                  <Text className="text-sm text-gray-500 dark:text-gray-400">
                    {t('network.api.noWebhooks')}
                  </Text>
                </View>
              )}
              {!hooksLoading && webhooks && webhooks.length > 0 && (
                <FlashList
                  data={webhooks}
                  renderItem={renderWebhook}
                  keyExtractor={(item) => item.id}
                  scrollEnabled={false}
                />
              )}
            </View>
            <View className="mx-4 mt-3">
              <Pressable
                onPress={() => createWebhookSheetRef.current?.expand()}
                accessibilityRole="button"
                accessibilityLabel={t('network.api.createWebhook')}
                className="h-12 items-center justify-center rounded-xl border border-purple-500 active:bg-purple-50 dark:active:bg-purple-900/20"
              >
                <Text className="text-sm font-semibold text-purple-600 dark:text-purple-400">
                  + {t('network.api.createWebhook')}
                </Text>
              </Pressable>
            </View>
          </View>
        }
      />

      <CreateApiKeySheet
        sheetRef={createKeySheetRef}
        onClose={(key) => {
          createKeySheetRef.current?.close();
          if (key) setNewKeyValue(key);
        }}
      />
      <CreateWebhookSheet
        sheetRef={createWebhookSheetRef}
        onClose={() => createWebhookSheetRef.current?.close()}
      />
    </Animated.View>
  );
}

/**
 * Web stub for react-native-mmkv.
 * MMKV uses NitroModules (native-only). On web, all operations are no-ops.
 * storage.ts already guards against _mmkv being null, so this stub simply
 * prevents the Metro bundler from trying to resolve the native module.
 */
export function createMMKV(_opts?: { id?: string; encryptionKey?: string }) {
  return {
    getString: (_key: string) => undefined,
    set: (_key: string, _value: string | number | boolean) => {},
    remove: (_key: string) => {},
    clearAll: () => {},
    contains: (_key: string) => false,
    getAllKeys: () => [] as string[],
  };
}

export class MMKV {
  getString(_key: string) {
    return undefined;
  }
  set(_key: string, _value: string | number | boolean) {}
  remove(_key: string) {}
  clearAll() {}
  contains(_key: string) {
    return false;
  }
  getAllKeys() {
    return [] as string[];
  }
}

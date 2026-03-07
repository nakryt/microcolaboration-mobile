// Prevent expo's winter runtime from crashing in jest (Expo SDK 54)
global.__ExpoImportMetaRegistry = { registry: new Map(), get: () => undefined, set: () => {} };
// structuredClone polyfill needed by expo winter runtime
if (!global.structuredClone) {
  global.structuredClone = (obj) => JSON.parse(JSON.stringify(obj));
}
// Suppress FormData patch attempt
global.FormData = global.FormData || class FormData {};

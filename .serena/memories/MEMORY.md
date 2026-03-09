# RN Expo Engineer Agent Memory

## FlashList v2 (2.0.x)
- `estimatedItemSize` prop does NOT exist in v2 — remove it, the prop was deprecated/removed
- Import: `import { FlashList } from '@shopify/flash-list'`
- Use `ListRenderItemInfo` type: `import type { ListRenderItemInfo } from '@shopify/flash-list'`

## i18n Type Safety (react-i18next + typed resources)
- Project uses typed i18n: `src/shared/i18n/types.d.ts` points at `en.json` for type inference
- Dynamic `t()` key construction (e.g. `t(\`namespace.tabs.${key}\`)`) will fail TypeScript if the union of possible keys is wider than what exists in en.json
- Solution: narrow the union type to only the keys that exist, e.g. `type FilterTabKey = 'all' | 'active' | 'proposed' | 'completed' | 'cancelled'` instead of using the full `CollaborationStatus` union
- NEVER use `count` as an interpolation variable name in i18n keys — it is a reserved i18next word that expects `number`. Use `used`, `total`, `num`, etc. instead.
- For typed t() calls with dynamic keys, define a `Record<K, string>` lookup table inside the component calling t() with each literal key — avoids unsafe casting.

## StatusBadge
- Only accepts: `'active' | 'pending' | 'completed' | 'cancelled' | 'expired'`
- Backend `proposed` → maps to `'pending'`; `paused` → `'expired'`; `rejected` → `'cancelled'`

## API Patterns
- `apiCallUnwrap` from `@/shared/api/client` — use in all domain API modules
- Route `PATCH /collaborations/:id` (NOT `/collaborations/:id/status`)
- `CREATE` payload field is `partnerBusinessId` (not `partnerId`)
- For PUBLIC endpoints (no auth needed): either pass `skipAuth: true` to `apiCallUnwrap`, or create a local `apiCallPublic` function in the module that calls `fetch` directly without an Authorization header

## expo-camera v17+
- Use `CameraView` component (not the old `Camera` component)
- Barcode scanning: `barcodeScannerSettings={{ barcodeTypes: ['qr'] }}` + `onBarcodeScanned` callback
- `BarcodeScanningResult` type imported from `expo-camera`
- Permissions: `useCameraPermissions()` hook → `[permission, requestPermission]`
- `enableTorch` prop for flash toggle

## react-native-svg
- Use `SvgXml` for rendering SVG strings returned from API
- Validate SVG strings before rendering: check `startsWith('<svg')` or `startsWith('<?xml')`
- `SvgXml` accepts `width`, `height`, and `accessibilityLabel` props directly

## Auth Store
- `useAuthStore((state) => state.user?.businessId ?? null)` to get current business ID
- `AuthUser.businessId` is `string | null`

## Image Safety
- Always validate: `isSafeImageUrl(url)` from `@/shared/lib/images`
- `DEFAULT_BLURHASH` from `@/shared/constants/images` for placeholders
- Use `expo-image`'s `Image`, never RN's built-in Image

## ID Validation Pattern
```ts
const SAFE_ID_REGEX = /^[a-zA-Z0-9_-]{1,64}$/;
```

## victory-native v41 CartesianChart Types
- `CartesianChart` requires `RawData extends Record<string, unknown>` — plain interfaces do NOT satisfy this
- Solution: use an intersection type: `type ChartRow = Record<string, unknown> & { x: number; incoming: number; outgoing: number; }`
- Map source data to `ChartRow[]` before passing to `CartesianChart`
- `yKeys` must be `(keyof NumericalFields<RawData>)[]` — only numeric fields work as Y keys
- `points` in the render function is typed from the `yKeys` — access as `points.incoming`, `points.outgoing`

## See Also
- `patterns.md` for detailed feature architecture patterns

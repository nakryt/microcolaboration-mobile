/**
 * FlashList utility helpers.
 *
 * FlashList v2's `overrideItemLayout` type only declares `{ span? }` but the
 * underlying RecyclerView also reads `size` at runtime for height estimation.
 * This helper avoids duplicating the eslint-disable comment at each usage site.
 */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type FlashListLayout = any;

/**
 * Returns an `overrideItemLayout` function that sets a fixed item height.
 * Pass the result directly to FlashList's `overrideItemLayout` prop.
 *
 * @example
 * <FlashList overrideItemLayout={fixedItemHeight(76)} ... />
 */
export function fixedItemHeight(px: number) {
  return (layout: FlashListLayout) => {
    layout.size = px;
  };
}

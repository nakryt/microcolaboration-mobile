# Implementation Plan: UI Kit Components (Phase 6)

**Status:** Complete
**Started:** 2026-03-09
**Task:** Phase 6 -- UI Kit Components
**Branch:** main

---

## Progress

- Phase 0: Planning [x]
- Phase 1: Implementation [x] (pre-existing review findings from REVIEW_TASKS.md)
- Phase 2: Code Review + Security Audit (parallel) [x] (issues pre-existing from REVIEW_TASKS.md)
- Phase 3: Fixes [x]

---

## Existing Implementation Status

The UI Kit is fully implemented. CR-UI01..16 assessed against actual code:

### Already resolved
- [x] CR-UI01: DatePicker already uses `t('datePicker.invalidDate/tooEarly/tooLate/selectDate')` + keys exist in all 6 locales
- [x] CR-UI02: DatePicker already uses `t('datePicker.day/month/year')` for accessibility labels
- [x] CR-UI06: Toast already user-dismissible (Pressable + handleDismiss) + has enter/exit Reanimated animations
- [x] CR-UI08: DatePicker already uses `normalizeDate()` before min/max comparison
- [x] CR-UI09: Select option rows already use `accessibilityRole="button"` (not `menuitem`)
- [x] CR-UI10: StatusBadge uses `StatusI18nKey` typed const map + `?? 'common.noData'` fallback
- [x] CR-UI14: `useToastStore.dismiss` already calls `clearTimeout(handle)` before removing

### To fix in this phase

#### P1 — Important
- [x] CR-UI03: `Switch.tsx` — `trackTrue='#3b82f6'` and `thumbColor='#ffffff'` same for both modes; use design-token-aligned dark variants
- [x] CR-UI04: Close buttons in `DatePicker.tsx` (no hitSlop), `Modal.tsx` and `Select.tsx` — visual size `h-8 w-8` (32px); upgrade to `h-12 w-12` (48px) for all three
- [x] CR-UI05: `Tabs.tsx` tab items — `py-3` gives ~40px; add `min-h-[48px]` to satisfy a11y minimum
- [x] CR-UI07: `MultiSelect.tsx` — container `accessibilityLabel={accessibilityLabel}` doesn't fall back to `label`; fix to `accessibilityLabel ?? label`

#### P2 — Suggestions
- [x] CR-UI11: Extract shared `ModalHeader` subcomponent (used identically in Modal, Select, DatePicker)
- [x] CR-UI12: Extract shared `FormError` subcomponent (error `<Text>` duplicated in 4+ components)
- [x] CR-UI13: ToastStore ID — replace `Date.now() + random` with incrementing counter
- [x] CR-UI15: Write tests for Toast, Divider, Switch, Modal, DatePicker (5 components currently untested)
- [x] CR-UI16: Add disabled-state assertions to existing Checkbox and Select tests

---

## Phase 2: Review Findings

| Priority | Issue | File:Line | Status |
| -------- | ----- | --------- | ------ |
| P0 | CR-UI01: hardcoded English error strings | DatePicker.tsx:72,74,87,141 | Already fixed |
| P0 | CR-UI02: hardcoded English a11y labels | DatePicker.tsx:165,178,191 | Already fixed |
| P1 | CR-UI03: Switch hex colors no dark mode | Switch.tsx:22-24 | Done |
| P1 | CR-UI04: close button 32x32 touch target | DatePicker.tsx:149, Modal.tsx:44, Select.tsx:97 | Done |
| P1 | CR-UI05: Tabs touch target ~40px | Tabs.tsx:34 | Done |
| P1 | CR-UI06: Toast not dismissible | Toast.tsx | Already fixed |
| P1 | CR-UI07: MultiSelect accessibilityLabel | MultiSelect.tsx:49 | Done |
| P1 | CR-UI08: min/max comparison with time | DatePicker.tsx:82-88 | Already fixed |
| P1 | CR-UI09: Select menuitem role | Select.tsx:110 | Already fixed |
| P1 | CR-UI10: StatusBadge unsafe assertion | StatusBadge.tsx:48 | Already fixed |
| P2 | CR-UI11: ModalHeader DRY | Modal/Select/DatePicker | Done |
| P2 | CR-UI12: FormError DRY | 4 components | Done |
| P2 | CR-UI13: ToastStore ID counter | useToastStore.ts | Done |
| P2 | CR-UI14: Timer cancellable on dismiss | useToastStore.ts | Already fixed |
| P2 | CR-UI15: Missing tests (5 components) | __tests__/ | Done |
| P2 | CR-UI16: Disabled-state test assertions | Checkbox/Select tests | Done |

---

## Files Created/Modified

| File | Action | Status |
| ---- | ------ | ------ |
| `src/components/ui/Switch.tsx` | Modify | Done |
| `src/components/ui/DatePicker.tsx` | Modify | Done |
| `src/components/ui/Modal.tsx` | Modify | Done |
| `src/components/ui/Select.tsx` | Modify | Done |
| `src/components/ui/Tabs.tsx` | Modify | Done |
| `src/components/ui/MultiSelect.tsx` | Modify | Done |
| `src/components/ui/__tests__/Switch.test.tsx` | Create | Done |
| `src/components/ui/__tests__/Modal.test.tsx` | Create | Done |
| `src/components/ui/__tests__/DatePicker.test.tsx` | Create | Done |
| `src/components/ui/__tests__/Toast.test.tsx` | Create | Done |
| `src/components/ui/__tests__/Divider.test.tsx` | Create | Done |

---

## Completion Checklist

- [x] All CR-UI fixes applied
- [x] TypeScript compiles clean (`npx tsc --noEmit`)
- [x] No P0 issues
- [x] P1 issues resolved
- [x] Tests written and passing
- [x] Accessibility verified

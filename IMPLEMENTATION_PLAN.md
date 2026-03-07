# Implementation Plan: Загальні компоненти (UI Kit)

**Status:** Complete
**Started:** 2026-03-07
**Task:** Реалізувати загальні компоненти зі списку 17. Загальні компоненти
**Branch:** main

---

## Progress

- Phase 0: Planning [x]
- Phase 1: Implementation [x]
- Phase 2: Code Review + Security Audit (parallel) [x]
- Phase 3: Fixes [x]

---

## Phase 1: Implementation Tasks

### UI Primitives (src/components/ui/)
- [ ] `TextArea.tsx` — multiline, label, error, char count (optional), NativeWind
- [ ] `Select.tsx` — ActionSheet (iOS) / Modal list (Android), typed options, placeholder, error
- [ ] `Checkbox.tsx` — pressable checkbox з анімацією, label, accessibilityRole="checkbox"
- [ ] `Switch.tsx` — обгортка над RN Switch з label та dark mode
- [ ] `EmptyState.tsx` — icon slot + title + subtitle + optional CTA button
- [ ] `ErrorState.tsx` — icon + message + retry callback
- [ ] `Tabs.tsx` — горизонтальний scrollable tab bar з active indicator
- [ ] `Toast.tsx` + `useToast.ts` — глобальний Snackbar (Zustand store + компонент у root layout)
- [ ] `Divider.tsx` — горизонтальна / вертикальна лінія з optional label
- [ ] `StatusBadge.tsx` — статуси: active, pending, completed, cancelled, expired
- [ ] `Modal.tsx` — fullscreen Modal wrapper з SafeArea, header, close button
- [ ] `DatePicker.tsx` — нативний date picker
- [ ] `MultiSelect.tsx` — chip-selector, onToggle, max selection

### Barrel export
- [ ] Оновити `src/components/ui/index.ts`

### Testing
- [ ] `TextArea.test.tsx`
- [ ] `Select.test.tsx`
- [ ] `Checkbox.test.tsx`
- [ ] `EmptyState.test.tsx`
- [ ] `ErrorState.test.tsx`
- [ ] `Tabs.test.tsx`
- [ ] `useToast.test.ts`
- [ ] `StatusBadge.test.tsx`
- [ ] `MultiSelect.test.tsx`

---

## Phase 2: Review Findings

| Priority | Issue | File:Line | Status |
| -------- | ----- | --------- | ------ |
| P0 | CR-UI01: DatePicker hardcoded English error strings bypass i18n | DatePicker.tsx:72,74,87,141 | Fixed |
| P0 | CR-UI02: DatePicker hardcoded English accessibilityLabels | DatePicker.tsx:165,178,191 | Fixed |
| P1 | CR-UI03: Switch hardcoded hex colors ignore dark mode | Switch.tsx:30-32 | Fixed |
| P1 | CR-UI04: Modal/Select close button touch target 32x32 (min 48) | Modal.tsx:43, Select.tsx:96 | Fixed |
| P1 | CR-UI05: Tabs touch targets below 48px | Tabs.tsx:34 | Fixed |
| P1 | CR-UI06: Toast not dismissible by user, no exit animation | Toast.tsx:66 | Fixed |
| P1 | CR-UI07: MultiSelect missing accessibilityLabel prop | MultiSelect.tsx:9-18 | Fixed |
| P1 | CR-UI08: DatePicker min/max comparison includes time — same-day rejected | DatePicker.tsx:82-88 | Fixed |
| P1 | CR-UI09: Select uses invalid `menuitem` accessibilityRole (web-only) | Select.tsx:110 | Fixed |
| P1 | CR-UI10: StatusBadge unsafe type assertion on i18n key | StatusBadge.tsx:48 | Fixed |
| P1 | SEC-P1-01: Toast message not sanitized or length-limited | useToastStore.ts:20 | Fixed |
| P1 | SEC-P1-02: setTimeout handle never stored — timer leak on dismiss | useToastStore.ts:25-29 | Fixed |
| P1 | SEC-P1-03: DatePicker state initialized at render, not at open — stale state | DatePicker.tsx:45-51 | Fixed |
| P1 | SEC-P1-04: ErrorState may expose raw API error details | ErrorState.tsx:21-22 | Fixed |
| P1 | SEC-P1-05: StatusBadge crashes on unknown status at runtime | StatusBadge.tsx:37-38 | Fixed |
| P2 | CR-UI11: Modal header pattern duplicated 3 times | Select/Modal/DatePicker | Accepted |
| P2 | CR-UI12: Error text pattern repeated in 4 components | TextArea/Select/DatePicker/MultiSelect | Accepted |
| P2 | SEC-P2-01: No cap on concurrent toasts | useToastStore.ts | Accepted |
| P2 | SEC-P2-02: Select/DatePicker modals don't reset state on back button | Select.tsx:84, DatePicker.tsx:135 | Accepted |
| P2 | CR-UI15: No tests for Toast renderer, Divider, Switch, Modal, DatePicker | __tests__/ | Accepted |

---

## Files Created/Modified

| File | Action | Status |
| ---- | ------ | ------ |
| — | — | — |

---

## Completion Checklist

- [ ] All components implemented
- [ ] TypeScript compiles clean (`npx tsc --noEmit`)
- [ ] No P0 issues
- [ ] P1 issues resolved or accepted by user
- [ ] Tests written and passing
- [ ] Accessibility verified

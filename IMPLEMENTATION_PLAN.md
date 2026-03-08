# Implementation Plan: Collaborations / Campaigns — Section 8

**Status:** Complete
**Started:** 2026-03-08
**Task:** Implement Section 8 — Collaborations list, detail, status management, QR codes
**Branch:** main

---

## Progress

- Phase 0: Planning [x]
- Phase 1: Implementation [x]
- Phase 2: Code Review + Security Audit (parallel) [x]
- Phase 3: Fixes [x]

---

## Phase 2: Review Findings

| Priority | Issue ID | Description | File:Line | Status |
|----------|----------|-------------|-----------|--------|
| P0 | CR-CP01 | FlashList missing estimatedItemSize (used overrideItemLayout for v2) | app/campaigns/index.tsx | Fixed |
| P0 | CR-CP02 | useUpdateCollaboration no onError — silent mutation failure | hooks/useUpdateCollaboration.ts | Fixed |
| P0 | CR-CP03 / SEC-01 | qrDataUrl rendered without URL validation | QrCodeSection.tsx | Fixed |
| P1 | CR-CP04 | toStatusType() duplicated in 2 files | CollaborationListItem + [id].tsx | Fixed — extracted to utils/statusMapping.ts |
| P1 | CR-CP06 | Inline ItemSeparatorComponent creates new component per render | app/campaigns/index.tsx | Fixed — extracted ListSeparator |
| P1 | CR-CP07 / SEC-07 | useQrSvg uses inline query key | hooks/useQrSvg.ts | Fixed — uses queryKeys.collaborations.qrSvg |
| P1 | CR-CP08 / SEC-08 | Resume skips confirmation dialog | CollaborationActions.tsx | Fixed — uses confirmAndUpdate |
| P1 | CR-CP11 | Wrong i18n namespace matches.detail.invalidId | app/campaigns/[id].tsx | Fixed → common.loadError |
| P1 | SEC-02 | Missing role check for active/paused actions | CollaborationActions.tsx | Fixed — isParticipant guard |
| P1 | SEC-04 | landingUrl shared without scheme validation | QrCodeSection.tsx | Fixed — isSafeShareUrl |
| P1 | SEC-05 | useUpdateCollaboration no ID validation | hooks/useUpdateCollaboration.ts | Fixed — SAFE_ID_REGEX |
| P2 | SEC-06 | Cache invalidation missing voucher stats | hooks/useUpdateCollaboration.ts | Fixed |
| P2 | CR-CP14 | Nested ternary for statusLabel | CollaborationListItem.tsx | Fixed — direct map |
| P2 | CR-CP09 | handleCopyCode doesn't copy to clipboard | QrCodeSection.tsx | Kept as Alert-only (no expo-clipboard dep) |
| P2 | CR-CP05 | SAFE_ID_REGEX duplicated | Multiple files | Accepted — consistent per-file pattern |
| P2 | CR-CP13 | Collaboration.type typed as string | collaborations.ts | Accepted — backend uses open string |
| P2 | CR-CP15 | useQrSvg hook unused | hooks/useQrSvg.ts | Kept for future use |
| P2 | SEC-03 | useQrSvg returns raw SVG | hooks/useQrSvg.ts | Accepted — not rendered in current impl |
| P2 | SEC-10 | No runtime zod validation on API responses | client.ts | Systemic — not scoped to this feature |

---

## Files Created/Modified

| File | Action | Status |
| ---- | ------ | ------ |
| `src/shared/api/collaborations.ts` | Modified — fixed types, endpoints, added getQrSvg | Done |
| `src/shared/api/vouchers.ts` | Modified — added getStats | Done |
| `src/shared/api/queryKeys.ts` | Modified — added qrSvg key | Done |
| `app/campaigns/_layout.tsx` | Created — Stack navigator | Done |
| `app/campaigns/index.tsx` | Created — list screen with tab filters | Done |
| `app/campaigns/[id].tsx` | Created — detail screen with actions | Done |
| `src/features/collaborations/components/CollaborationListItem.tsx` | Created | Done |
| `src/features/collaborations/components/CollaborationActions.tsx` | Created — role-aware actions | Done |
| `src/features/collaborations/components/QrCodeSection.tsx` | Created — with URL validation | Done |
| `src/features/collaborations/components/VoucherStatsCard.tsx` | Created | Done |
| `src/features/collaborations/hooks/useCollaborations.ts` | Created | Done |
| `src/features/collaborations/hooks/useCollaborationDetail.ts` | Created | Done |
| `src/features/collaborations/hooks/useUpdateCollaboration.ts` | Created — with onError + ID validation | Done |
| `src/features/collaborations/hooks/useQrSvg.ts` | Created | Done |
| `src/features/collaborations/hooks/useVoucherStats.ts` | Created | Done |
| `src/features/collaborations/utils/statusMapping.ts` | Created — shared status mapping | Done |
| `src/shared/i18n/locales/en.json` | Modified — added collaborations + vouchers keys | Done |
| `src/shared/i18n/locales/uk.json` | Modified | Done |
| `src/shared/i18n/locales/it.json` | Modified | Done |
| `src/shared/i18n/locales/es.json` | Modified | Done |
| `src/shared/i18n/locales/fr.json` | Modified | Done |
| `src/shared/i18n/locales/bg.json` | Modified | Done |

---

## Completion Checklist

- [x] List screen with tab filtering implemented
- [x] Detail screen with status actions implemented
- [x] QR code display with validation
- [x] API modules fixed to match backend contracts
- [x] TypeScript compiles clean (`npx tsc --noEmit`)
- [x] All P0 issues fixed
- [x] All P1 issues fixed or accepted
- [x] i18n keys added to all 6 locales
- [x] Accessibility verified (roles, labels, touch targets)

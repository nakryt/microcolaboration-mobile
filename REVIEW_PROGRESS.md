# Review Progress -- Notifications Feature (Mobile) -- 2026-03-23

| ID      | Severity      | Description                                            | Status  | Assignee | Sentry Link |
|---------|---------------|--------------------------------------------------------|---------|----------|-------------|
| CR-N01  | P0 Critical   | Duplicate AppNotification type (body field missing)    | Pending | --       | --          |
| CR-N02  | P0 Critical   | handleMarkAllRead no error handling                    | Pending | --       | --          |
| CR-N03  | P0 Critical   | handleNotificationPress no error handling              | Pending | --       | --          |
| CR-N04  | P1 Warning    | notification.type is untyped string                    | Pending | --       | --          |
| CR-N05  | P1 Warning    | Unsafe metadata.entityId cast                          | Pending | --       | --          |
| CR-N06  | P1 Warning    | formatRelativeTime duplicated (3rd copy)               | Pending | --       | --          |
| CR-N07  | P1 Warning    | count is reserved i18next interpolation variable       | Pending | --       | --          |
| CR-N08  | P1 Warning    | useTranslation called per FlashList row                | Pending | --       | --          |
| CR-N09  | P1 Warning    | FlashList missing overrideItemLayout (v2)              | Pending | --       | --          |
| CR-N10  | P1 Warning    | Inline renderItem causes re-renders                    | Pending | --       | --          |
| CR-N11  | P1 Warning    | Zustand store selected without individual selectors    | Pending | --       | --          |
| CR-N12  | P1 Warning    | BackButton accessibility unverified                    | Pending | --       | --          |
| CR-N13  | P1 Warning    | Test coverage minimal (2 tests, 4+ scenarios missing)  | Pending | --       | --          |
| CR-N14  | P1 Warning    | Hardcoded colors bypass theming                        | Pending | --       | --          |
| CR-N15  | P2 Suggestion | NotificationRow should use React.memo                  | Pending | --       | --          |
| CR-N16  | P2 Suggestion | 5 components in one file -- extract to feature module  | Pending | --       | --          |
| CR-N17  | P2 Suggestion | Badge on chat tab vs hidden notifications tab          | Pending | --       | --          |
| CR-N18  | P2 Suggestion | as never casts on router.push                          | Pending | --       | --          |

**Total**: 18 open | 0 resolved | 0 in progress

**Blocker count**: 3 (CR-N01, CR-N02, CR-N03 must fix before merge)

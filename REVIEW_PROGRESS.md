# Review Progress -- Settings Screens + P1 Fixes

| ID | Severity | Description | Status | Notes |
|---|---|---|---|---|
| FG-01 | P0 Critical | Open redirect via unvalidated billing URL | Resolved | Hostname check added |
| FG-02 | P0 Critical | Hardcoded hex colors break dark mode | Resolved | upgradeColors extracted |
| FG-10 | P1 Important | Partner name leaks via opacity-0 | Resolved | Placeholder text used |
| FG-16 | P1 Important | Service imports Zustand store | Resolved | Moved to useSwipe hook |
| CR-M01 | P1 Important | Hardcoded Ukrainian in MatchCard a11y label | Pending | Was FG-09, still open |
| CR-M02 | P1 Important | Hardcoded hex placeholderTextColor in settings | Pending | Use placeholderColor constant |
| CR-M03 | P1 Important | fetchStatus missing error handling | Pending | Was FG-06, still open |
| CR-M04 | P1 Important | English-only API error messages shown to user | Pending | Map status to i18n keys |
| CR-M05 | P2 Suggest | Settings layout boilerplate duplication | Pending | Extract shared component |
| CR-M06 | P2 Suggest | MenuRow touch target borderline | Pending | Add min-h-[48px] |
| CR-M07 | P2 Suggest | Magic number in bounds check | Pending | Extract constant |
| CR-M08 | P2 Suggest | Error type monkey-patching | Pending | Use ApiCallError class |

**Total**: 4 resolved | 4 P1 open | 4 P2 open

**Blocker count**: 0 (previous P0s resolved; remaining P1s are important but not merge-blocking)

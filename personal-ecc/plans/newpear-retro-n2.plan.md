# N2 - Retro tool outcomes

Scope: on-demand current-thread analysis, no hooks, persistence or expanded authority.
Match tool calls to outputs, expose bounded line references and conservative outcomes.
Separate interruption, failure, unknown evidence and recovery. Never expose payloads.
Verify using synthetic snapshots, lint and independent review. Preserve N1 edits.

Status: implemented for explicit newpear-retro only. Derived scope from upstream
86e9db95 and the existing reader gap. No hooks, automatic retros or database.
All 15 Retro tests passed locally with no skips. ESLint and diff checks clean.
Independent reviewer confirmed conflict handling and shell tool discrimination.
Current-thread summary smoke check detected explicit script failures. No
inference about individual task failures. Unsupported formats remain unknown.
No commit, publication or changes to N1.

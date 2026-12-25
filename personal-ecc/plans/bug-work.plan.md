# Bug-work · 2026-12-21

Implement the requested nine-phase coordinator in Personal ECC. A developer
can request diagnosis, planning, supervised repair (default) or already
authorized repair. Reuse the five independent stage skills unchanged.
Preserve user-owned runs, environment and data boundaries. No E collection,
Jira/Orca automation, upstream edits or Git publication. Install via setup.
The plan covers this skill, not permission to run a future user's app.

Inspect routing and all callers, exercise registration before editing, implement
only the overlay, test isolated setup and current-machine links, simulate
ambiguous and blocked cases, review independently and reconcile final diff.
On interruption inspect current links and edits before resuming. No replacement
of unrelated setup entries. Behavioral checks are samples, not enforcement.

## Handoff

Installed locally on Windows. Start a fresh Codex session for discovery.
Uncommitted. No changes to upstream or the five standalone skills. No app,
DB or ticket activity. Seven Node suites passed 103/103. Rechecked installation
after wording changes. No live project validation. The tests exercise setup
and shared tooling. Decisions were sampled in read-only simulations.
Scope reviewer flagged standalone ownership. Independent review clarified
the MCP exception, publication limits and review timing. Added a DB-ban case.
Artifact stamp uses SHA256 truncated to 16 hex digits over relative path,
NUL, LF-normalized body, NUL in order: README.md, instructions.md, profile.json,
skills/newpear-fixbug/{SKILL.md,agents/openai.yaml,references/verification.md},
tests/{entrypoint-install.test.js,workflow-entrypoints.scenarios.md}.

## ECC evidence
| ID | Check | Expected | Authority | Status | Revision | Source | Observed |
|---|---|---|---|---|---|---|---|
| Install | Profile and setup | Correct link and metadata | Local setup | passed | 5f40bf7b8b6e199f | test | Isolated install passed, junction resolved and preview current |
| Routing | Stage and scope boundaries | Standalone stops preserved | Simulation | passed | 5f40bf7b8b6e199f | demo | Full confirmed task reviews, standalone fix stops |
| Safety | Current evidence and DB | Block invalid claims and unsafe actions | Simulation | passed | 5f40bf7b8b6e199f | demo | Rejected stale confirmation, false RED and banned queries |
| Detection | Missing skill | Registration test fails before change | Local | passed | 5f40bf7b8b6e199f | test | Missing entry counted zero before registration, one after |
| Review | Non-author inspection | Resolve material findings | Read only | passed | 5f40bf7b8b6e199f | review | Independent reviewer confirmed all three wording fixes |

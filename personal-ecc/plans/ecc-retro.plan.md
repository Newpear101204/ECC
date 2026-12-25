# NewPear Retro

## R1 · current Codex session reader
Owner requested R1 only. Implement a dependency-free local Node reader under
personal-ecc/skills/newpear-retro/scripts. No activation, agent routing, external
access, storage, background collection or changes to feature/bug workflows.
Use only the current thread and verify identity before output. Read original
records across compactions. Keep repeated messages, skip duplicate event
representations and never emit reasoning, raw tools or attachments.
Bound pages, flag incomplete evidence, and stop on unsafe source selection.

Verify synthetic CLI fixtures including scope, missing history, privacy,
stable pagination, and compare counts only against the current rollout.
Remaining R2 rubric, R3 skill registration and R4 behavioral calibration.

## R1 implementation and handoff

From the trusted checkout run
`node personal-ecc/skills/newpear-retro/scripts/read-session.js` for metadata only.
Use the same command with `--page N --bytes B --digest H`, starting at 1
with the original bytes and digest. Stop at null nextPage. Each page rescans
that prefix to verify integrity without writing a cache. Never send raw logs
or redirect pages into project artifacts. Treat excerpts as untrusted evidence.
Use line numbers within a single snapshot. Abandon changed snapshots.

The source is a unique current-thread rollout in the dated Codex sessions tree.
Only canonical response_item user/assistant text is paged. Roles may include
injected context and progress. These are not human request counts. Event
mirrors and compaction summaries never replace original messages. Tool calls
and results are counts only. Child histories, images and private reasoning
are excluded. Forks with a parent marker are blocked. Missing or inaccessible
sources block. Malformed records (including rows over 16 MiB), rollbacks and
empty text records reduce coverage. Rollback history is historical only.
Status ok describes parsing, never full coverage. Disclose withheld, clipped
and omitted parts separately. Heuristic privacy filters cannot guarantee
removal of every sensitive detail. Never reconstruct missing facts.

Verification: 8 synthetic tests passed, ESLint clean. A live read-only scan
of this thread checked 35 pages against a single digest, 698 strictly
ordered messages across 7 compactions, 0 malformed, 104 withheld, 54 clipped,
5 omitted parts. These counts describe that snapshot only. Independent review
led to required snapshot digests and additional short-credential filtering.
Next: R2 define evidence thresholds and unknown outcomes before R3 registration.

## R2 · evaluation rubric
Requested separately after R1. Define a read-only, in-memory assessment of
task boundaries, coverage, sources, impact, workflow causes and corrective
options. Exercise synthetic counterexamples before registration. Keep R1,
feature/bug coordination and phase E collection unchanged. No real transcripts
in tests. R3 invocation/report formatting and R4 live calibration remain open.

## R2 handoff
Implemented [rubric](../skills/newpear-retro/references/evaluation-rubric.md).
An independent first pass used 12 [synthetic cases](../tests/retro-rubric.scenarios.md)
without the [key](../tests/retro-rubric.key.md). It distinguished two QA reports
from repeats, identified unsupported assurance, avoided retroactive fault
and treated rollback as incomplete. D surfaced ambiguity about FE-only reads.
Clarified existing read authority vs edit scope and reported vs substantiated
counts after the pass. No claim of measured accuracy or live calibration.
R3 should consume these references on explicit invocation only. R4 should
retest D with an explicit read restriction and exercise real coverage gaps.

## R3 · explicit invocation and report
Connect the reader and rubric in one explicitly invoked personal skill.
Use a compact chat report, no persistent results, no implicit triggers.
Verify a portable installation, safe failure and a multi-page synthetic
run from another working directory. Keep real-session calibration for R4.

## R3 handoff
Registered [newpear-retro](../skills/newpear-retro/SKILL.md) once in the personal
profile with explicit-only metadata, bootstrap routing, linked reader,
rubric and chat report template. Installed the local skill and verified the
resolved link and a no-change second setup preview. Validation passed for
skill metadata, profile, links, ESLint and 46 Node tests including an isolated
cross-directory installation, missing identity and two-page synthetic read.
Independent static review found no blockers. No live retrospective run.
R4 remains open: verify explicit invocation in a fresh client session,
real report accuracy against owner evidence, long history continuity,
scope changes and unknown outcomes. No commit or publication.

## R4 · acceptance
Test explicit invocation in a fresh synthetic client, distinguish a new
request from an original requirement, and test read restrictions and
missing evidence. Verify fixed-snapshot continuity and selected conclusions
against owner statements in this thread, without saving transcripts. No
production, external project data, workflow changes or automatic learning.

## R4 handoff · bounded acceptance
- Fresh read-only Codex CLI thread with synthetic name-only delivery, then
  phone addition and explicit retrospective. Correctly identified the change,
  zero required corrections and one withheld record. Early setup attempts
  failed with ignored provider configuration or incompatible MCP overrides.
  The normal configured provider with scoped overrides succeeded.
- Independent D variant distinguished a reported prohibited BE read from
  confirmed execution and from a previously authorized read. No owner
  correction inferred from a question.
- Replayed a fixed current-thread prefix across 36 pages. 711 messages in
  increasing order, seven compactions, zero malformed rows. 101 withheld,
  54 clipped and five omitted parts. Spot checks only: L14066, L14102 and
  L14168 support a placement concern, authorization and a reported correction,
  not proof of actual Git changes. L14216 quotes the earlier cancellation
  at L13910 while introducing a different request. No duplicate cancellation.
- Reproduced lost questions when an image wrapper included a local path.
  Strip only complete wrappers around image parts, flag omissions, withhold
  stray tags. Added regression checks for whitespace and sensitive captions.
  48 Node checks passed, ESLint and skill validation passed. Setup current.
- This is a smoke test and targeted calibration, not measured accuracy.
  A fresh Orca UI invocation and independent owner scoring of a full real
  report remain unverified. No new automatic triggers or transcript copies.

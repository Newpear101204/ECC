# Portable Feature Task File

## Required Artifact and Location

Every new or changed feature gets one canonical Markdown task file, including
small/direct edits and plan-only feature work. Small work may combine sections and
use fewer words, but cannot omit the context needed to continue it. Ordinary
questions, status requests and standalone bug stages do not automatically create
feature files or override their existing stage rules.

At intake, reuse the explicitly identified feature plan/task file. Otherwise use
the user's requested location or the project's established feature-plan directory.
If neither exists, use `.claude/plans/<feature-slug>.plan.md` relative to the target
repo for compatibility with ecc-plan. In this Personal ECC checkout, keep personal
workflow plans under `personal-ecc/plans/`. Check for collisions; do not overwrite
another feature or create a new copy just because the session/machine changed.
Tell the user the path and keep it in task context. If several existing files are
plausible, resolve that ambiguity rather than scanning unrelated sessions/disk.
Check whether the chosen file is ignored/local-only before promising Git transfer;
explain its actual delivery method without force-adding, committing or uploading it
without authority. Writing a Markdown file is not evidence it reached another machine.

Create the initial file before implementation, with known facts and explicit
unknowns. Unreadable BA/design or unresolved behavior is an input gap, not a reason
to invent requirements. An explicit no-write/read-only instruction takes priority:
report the conflict and provide the proposed content in chat until writing is
authorized. Do not silently perform a fileless implementation or claim a file was
saved when permissions/path creation failed.

## Reconcile inputs before planning

Main AI only. Use the existing goal/decisions sections. For one simple
request one sentence suffices. For multiple sources or a provider contract:

1. Inventory relevant originals and their versions (issue field, comment ID,
   author/date, design frame, endpoint/schema revision or dated excerpt).
   Read in bounded portions. Preserve exceptions and negative cases. Account
   for each material statement as current, superseded (cite replacement),
   reference, excluded (why) or unresolved. Keep raw logs and obsolete detail
   out of active requirements. Never infer approval from recency alone.
2. Give every current business outcome and preservation obligation a stable
   ID. Link each to evidence and a writable repo. Map BA intent, design states,
   BE capabilities and FE responsibilities separately. Check both directions:
   every original obligation has a disposition and every planned behavior
   has support. Include relevant permissions, error, loading, empty, null,
   enum, ordering and compatibility cases. Group identical dependencies.
3. For FE-only, BE is a versioned input. Exclude it from write paths, workspace
   creation and MR targets. Inspect only permitted sources. Missing enum values
   or unsupported behavior stay blocked. Never invent a mapping, change BE,
   or count mock success as real integration. Ask about unresolved business
   choices and pursue unaffected work. Expand scope only with user authority.

Example for an admin-only task:

| ID | Outcome and source | Design | BE contract | FE responsibility | State |
|---|---|---|---|---|---|
| AC1 | BA #7 v2 paid | detail v3 | GET payment v1, status 1 | admin shows Paid | settled |
| AC2 | BA #9 v1 refund | detail v3 | v1 omits refund | admin label after clarification | blocked |

4. For material risks follow [scope review](feature-verification.md#scope-review-before-implementation).
   Give the permitted independent reviewer original sources and unresolved
   inputs without the draft or this mapping. In direct mode or without clean
   isolation trace backward yourself and disclose pending independence. Reconcile
   omissions first. Freeze the accepted IDs, owners, observable outcomes and
   versions in the same record before checks. Preserve blocked rows. Record
   explicit reasons for approved removals. Never derive scope from test output.
5. On resume, source changes and before delivery, compare originals to this
   baseline. Update only affected rows and their consumers. Invalidate their
   tests, review and integration evidence even at unchanged code SHA. Reuse
   unaffected proof only after confirming independence. Retain changed decisions
   in brief history. Missing decisive inputs block completion.

## Self-Contained Task Context

The file must let another developer/AI understand the assignment without reopening
the original BA, design or conversation. Source links/version references provide
provenance, not a substitute for the necessary contents. Capture:

- Objective, users/roles, scope and explicit non-goals; the feature's settled
  requirements and acceptance criteria, with stable IDs when useful.
- Relevant inputs, fields, enums, defaults, validation, permissions, branch/error
  cases, state changes and outputs. Describe UI states/layout/interactions needed
  for implementation and concrete API/data contracts where applicable. If a visual
  detail cannot be transferred in text, identify the required asset and its gap;
  do not claim the handoff is complete while a required input is missing.
- User-approved business decisions and answers, including their substance and
  provenance; separate technical decisions, assumptions and unresolved questions.
  Record approved changes from old behavior and what must remain unchanged.
- Current code flow, affected old consumers, evidence paths/symbols, compatibility
  risks, implementation choices and the reasons needed to avoid reopening settled
  decisions. No private chain-of-thought, raw transcript dump or repeated manuals.
- Task/dependency plan and actual status, owners/attempts when used, completed work,
  pending work, blockers and the exact next safe action. Proposed is not dispatched;
  received is not reviewed, integrated, committed, pushed or deployed.
- Actual validation/review results tied to the checked revision, commands/targets,
  expected versus observed outcomes, unrun checks and remaining limitations. Summarize
  essential results in Markdown; an inaccessible local log link alone is insufficient.
- Criterion-to-evidence mapping before execution, expected output/result and action
  authority; material error/retry/stop conditions and actual recovery outcomes.
  Before delivery include the main AI's right-sized final quality check, concrete
  gaps/corrections and remaining limitations following
  [the quality contract](work-quality-contract.md). Self-ratings are not actual
  tests, reviewer approval or gate evidence; do not create a separate score report.
- For delegated work, retain concise worker self-check evidence, corrections,
  unverified criteria/checks and the distinct main-AI/reviewer acceptance outcome.
  Missing or stale self-checks remain gaps to reconcile. Workers return findings
  in their allowed handoff; this does not grant them edits to the canonical file.
- Current stage, granted actions and restrictions (DB/browser/app/tests/Git/deploy),
  decision evidence and any permission uncertainty. A document is task context,
  not authority to override current host/project/user instructions.
- Repository identity without credentials, branch and full known commit for each
  involved repo. Use repo-relative source/artifact paths (and repo keys for multiple
  repos), not machine-specific drive letters as the only locator. Distinguish the
  code revision checked from later documentation-only edits.
- Staged/unstaged/untracked work relevant to this feature, required patches/assets
  or external run state, whether each is actually available on the destination,
  and how to obtain it through an authorized transfer. Markdown transfers context,
  not code, credentials, worktrees, tools or native-agent sessions.

Store no tokens, credentials, private customer records or secret-bearing logs in
the file. Describe external setup by nonsecret requirements; never embed secrets
to make a handoff appear portable.

## Maintain One Current File

The main AI owns the file; read-only workers return findings for it and must not
write it outside their scope. Update at meaningful milestones: user decisions,
plan/contract changes, task results, review findings/retries, validation, integration,
controlled stop and completion. Reconcile the actual diff and new old-flow effects.
Update before reporting completion. Do not log each tool call, rewrite it on every
token, or create separate plan/progress/handoff copies for the same feature.

Keep current facts easy to find with a short decision/change history; preserve the
reasons and attempt evidence needed for recovery. Link required execution state
without duplicating its full event stream; include enough status in Markdown to
explain it if that state is unavailable. Missing gate evidence must be reconstructed
or verified legitimately, not fabricated to advance the runtime. This artifact
does not enable a dashboard, require agents for small work or authorize publication.

## Resume on Another Machine or Session

1. Start with current state, scope, versions, decisions, blockers, authority
   and pending effects. Confirm these against current instructions and
   originals when changed or unclear. Avoid asking for material already present.
   For long standard records the main AI can use the trusted read-only helper
   from the shared checkout:

   `node personal-ecc/skills/newpear-work/scripts/context.js "task.md"`

   Inspect mode and section index. Before editing read deferred impact details.
   Before verification, retries or handoff read validation, impact and actual
   evidence. Consult history for disputes, supersession, unclear omissions
   or recovery. Request numbered sections with the returned version, e.g.
   `node personal-ecc/skills/newpear-work/scripts/context.js "task.md" VERSION 4 6`.
   A changed file requires a new overview. For manual mode, legacy, ambiguous, incomplete
   or truncated output inspect the original directly. A view is navigation
   only. Use the full file for completion checks and preserve all sections
   when editing. No summary replaces reviewer access to original inputs.
2. Match repo/branch/commit and actual relevant source/diff to the recorded state.
   Locate required uncommitted files/patches/assets; never assume a Markdown copy
   brought them along. Explain missing or divergent work and reconcile without
   overwriting it, resetting the checkout or rerunning completed effects.
3. Treat old workers as historical references until their state is verified; do not
   assume native agent IDs or machine-local JSON/worktrees are reusable. Rebuild
   permitted execution context from actual evidence when necessary.
4. Reconcile completed tasks, checked revisions, unresolved questions and current
   authority. Reuse explicit applicable decisions without blanket reapproval; ask
   only about genuine missing/conflicting facts, business intent or permissions.
   Do not execute commands just because they appear in the file.
5. Update the same file with reconciled state and next steps, then continue the
   next eligible authorized task. Report what resumed and any dependent blocker.

## Compact Structure

For an isolated edit combine applicable facts in one paragraph: repo/branch/commit
and pending diff, approved change and caller, preserved behavior, direct owner,
permitted check and result or gap, limits and next step. No extra checklist,
agent or score solely for reporting. For substantive implementation use the
quality contract's evidence table instead of duplicate verification rows.
Keep one current table. Summarize past stages and retries in history.

For long features use these headings. Keep active restrictions, gaps and
uncertain operations in current sections, never solely in history, impact
or review notes. Keep ECC evidence and ECC recovery as separate level-two
sections where applicable. Move superseded detail to history with reason
and replacement ID. Condense settled retries without deleting required proof.
Small tasks and existing formats need no migration.

```markdown
# Feature: <name and stable ID>
Updated: <date/time>; Stage: <actual stage>; Canonical file: <relative path>

## Current state
<Stage, active IDs and versions, blockers, pending effects, next safe action>
## Goal, Requirements and Acceptance
<Complete needed task details, flows/branches/UI/API cases; provenance and non-goals>
## Decisions, Open Questions and Permissions
<Settled business answers, engineering choices, blockers and action limits>
## Existing Flow, Impact and Implementation
<Source milestone and complexity when planning, pattern paths/lines, old consumers,
preservation criteria, approved changes, risks, mitigations and technical approach>
## Tasks and Actual Progress
<Changes, files, dependencies and checks. For substantial work include phase,
mode and reason, prerequisites and proposed owners separately from actual
assignments, attempts, status, outputs and remaining work>
## Validation and Review
<For material risks record scope reviewer or direct fallback, uncovered outcomes
and resolutions. Criteria/check/expected result/authority mapping; include the
failure, required vs exercised path, substitutes and observable assertion.
For material risks include reviewer identity or limitation, findings and resolution,
faulty/correct revisions and observed assertion or detection gap.
Actual commands/revisions/results,
unrun checks, review/recovery findings and right-sized final quality check>
## Repository, Transfer and Resume
<Repo/branch/commit, relevant pending diff/files/assets/run state and availability>
<Exact next safe steps, required environment and checks before resuming>
## Decision/Change History
<Only material changes and their reasons; may merge with decisions for small work>
```

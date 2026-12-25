---
name: newpear-work
description: Start or continue a development task with user-controlled, right-sized ECC coordination. Choose direct, sequential, or parallel work; delegate internal bookkeeping to the main AI and preserve existing permissions.
metadata:
  origin: Personal ECC
---

# NewPear Work

Use for new and continuing features. Follow the current personal bootstrap,
user limits and applicable project rules. Paths below are relative to
`personal-ecc/references/` unless linked. Keep one active main AI.
Route bugs to the requested controlled stage. Plan approval permits implementation
within existing limits only.

## User Controls

Auto selects the lightest reliable method per phase. Correctness, preservation
and evidence outrank token cost. Honor direct/no-agents throughout. For team
requests split substantial independent work when supported and explain any
sequential dependency. Explicit plan-only always stops before implementation,
even after earlier approval. Reuse settled decisions and applicable authority.

## Enter or resume

Keep the goal, writable scope, current decisions and contract versions,
required IDs, blockers, pending effects, authority and next action in view.
Use the sections below as triggers. Reuse unchanged guidance. After compaction
or a stage change recover missing prerequisites before acting. Expand to the
originals whenever coverage, freshness, evidence or permissions are uncertain.

Apply [writable repository scope](../../instructions.md#writable-repository-scope)
before step 1. If the target is unclear, ask the user and wait before creating
a worktree or task file, detailed implementation planning or edits.

1. For every feature use `feature-task-file.md` to create or resume one portable
   record and report its path. Read location and compact structure at intake,
   **Resume** first for existing work, maintenance and portability at milestones.
   Retain all necessary facts. Never infer permissions from copied records.
   Apply [input reconciliation](../../references/feature-task-file.md#reconcile-inputs-before-planning)
   before selecting writable repos. Ask about unresolved business intent.
   Continue independent work. For [external requests](../../integrations/README.md)
   load only the applicable adapter at each step and retain receipts.
2. For planning use [ecc-plan](../ecc-plan/SKILL.md). Always apply Existing-Flow
   Impact before edits, bounded for small changes. Use `work-quality-contract.md`
   introduction, Define Evidence and Boundaries first. Record checks, authority,
   unknowns and recovery conditions. For material risks apply **Scope review**
   in `feature-verification.md` before coding, including missing or changed
   scope on resume. Isolate the reviewer from drafts and reconcile first findings.
3. Implement within approved scope. Before edits in trusted projects or new
   worktrees apply [project verification](references/projects.md) for discovery,
   safe baseline and integrated comparison. For unsupported projects use safe
   project-specific checks. Respect execution limits.

## Coordinate the current phase

For substantial phases use assessment and reporting in `phase-coordination.md`.
For every dispatch read [assignment through self-check](../../references/phase-coordination.md#fresh-context-for-every-subagent)
and quality section 2. Require fresh context, seven scoped facts, explicit
self-check and independent acceptance. Use managed rules and the shared
team-agent-orchestration skill only for eligible parallel work. Verify actual
dispatch, attempts and serialized integration. Preserve the run path. Never
infer execution from a proposal. Check errors, skips, changed inputs and side
effects before summarizing large outputs. Retrieve targeted source excerpts
instead of propagating raw logs. Workers never receive the full session.

## Implement, review and deliver

- For transformations or material risks use `feature-verification.md`:
  when a dependency changes, name the boundary each check exercises,
  what it substitutes and what still needs independent verification.
  Separate writable repos from the required runtime path. For each change
  to an external contract distinguish mock coverage from real integration,
  even at the same SHA. Then
  plan and exercise **Feature checks across transformations** and apply
  **Independent feature test review and detection evidence**. Pass the failure,
  path and assertion to implementers. Disclose missing independence in direct mode.
- Before DB-dependent work apply `database-policy.md`. Before DB tests verify
  effective read/write connections, overrides and caches against the authorized
  isolated target without contacting unknown endpoints. Block uncertain tests
  and continue safe work. Never infer safety from a worktree or .env.
- Compare actual diff to impact, reopen newly affected consumers, refresh
  expired tests, detection and review on integrated inputs. Never infer
  success from exit status or confidence. On findings, failures or interruptions
  use quality section 3 and [bounded recovery](references/recovery.md) before retry.
- At handoff reconcile every repo and original input. Apply quality section 4
  and **Recorded evidence check** for substantive implementation. Distinguish
  code, passing checks, detection, independent review and remaining gaps.
  Apply [delivery](../../integrations/delivery.md) for integrated publication.
- Update the same record at milestones and before stopping. Report mode, results,
  blockers and next safe check. For demonstrated recurring or consequential
  workflow failures only, retain a sanitized [finding](references/evaluation.md).
  No routine scorecard or automatic shared changes.

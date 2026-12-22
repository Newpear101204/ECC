---
name: ecc-work
description: Start or continue a development task with user-controlled, right-sized ECC coordination. Choose direct, sequential, or parallel work; delegate internal bookkeeping to the main AI and preserve existing permissions.
metadata:
  origin: Personal ECC
---

# ECC Work

Use this entry point for a feature or implementation request, including a short
"approved, implement" continuation. Resolve ECC-relative paths against the shared
checkout identified by the bootstrap. Respond in the user's language.

## User Controls

Interpret preferences naturally; these are conversation choices, not CLI flags:

- **Auto** (default): choose the lightest sufficient method after inspecting scope.
  Reassess that choice per phase; an AI-selected mode is not fixed for the task.
- **Direct / no agents**: work in the main session; preserve appropriate checks.
- **Team / parallel**: delegate substantial verified independent work when tools
  support it; dependencies still run in order. Explain if no useful split exists.
- **Plan only**: an explicit current plan-only request stops before implementation,
  even if implementation was permitted earlier. Only a planning skill's implicit
  default stop yields to separately granted broader implementation authority.

Carry preferences through the current task until the user changes them. Do not
silently change global configuration. Ask about unresolved requirements, desired
output or business-flow conflicts. Own technical decisions for the agreed output;
do not require repeated bootstrap or approval for decisions already settled.

## Enter or resume

Read the current `personal-ecc/instructions.md` and applicable project rules
once. Reuse them within the session. For bugs follow the requested controlled
stage instead. Resolve the names below under `personal-ecc/references/`.
For issue or workspace requests apply the bootstrap's [optional integration](../../integrations/README.md)
once. Preserve the selected work item, workspace receipts and checked results
in the same feature record. Reconcile every affected repo before handoff.

1. Establish the requested result, approved requirements, existing implementation,
   constraints and authorized stage. For every feature follow
   `feature-task-file.md` at intake. Create or resume the single portable file,
   report its path and reconcile real code, pending artifacts and previous work.
   Never assume a copied plan transfers code, permissions or live workers.
2. Apply `requirement-clarification.md` for unresolved business decisions.
   Continue independent work while the main AI resolves questions with the user.
   Do not delegate business decisions to a worker vote.
3. For meaningful planning use `personal-ecc/skills/ecc-plan/SKILL.md`.
   Before any feature edit follow its Existing-Flow Impact section. A small
   local change needs a bounded check. Map criteria to evidence and authority
   per `work-quality-contract.md` before work. For material risks apply the
   scope review in `feature-verification.md` before coding, including on resume
   when the plan lacks that review or its assumptions changed. Retain unknowns and recovery
   conditions. Plan-only ends at the plan, without running future checks.
4. Approval of the identified plan authorizes implementation within existing
   permissions. Do not ask for repeated approval or DB reminders.

On first relevant implementation in any trusted Git project or new worktree
use [project verification](references/projects.md). Discover the affected
package before edits, recheck changed setup, capture a safe baseline and
compare on the integrated revision. Reuse reviewed profiles where applicable.
For unsupported projects continue safe project-specific checks. Plan-only
and execution limits still apply. No project setup or authority is implied.

## Coordinate the current phase

Choose for correctness, preservation and evidence first. Optimize tokens
only among equally reliable options. For isolated edits use the compact
record in `feature-task-file.md` and a focused observable check unless project
rules require more. Reassess on shared consumers, data boundaries or changed capacity.
For substantial phases use the assessment and reporting rules in
`phase-coordination.md`. Refill eligible slots when useful and permitted.

Delegate for distinct expertise, independent scrutiny or useful parallel work.
Default every subagent to a fresh context. Before dispatch apply the
[shared assignment and self-check rules](../../references/phase-coordination.md#fresh-context-for-every-subagent)
through the end of that reference. Provide the seven task-specific facts
and explicitly require the worker self-check. Reuse unchanged references
within the same session. Summarize large tool output only after checking for
errors, skipped cases, changed inputs and unexpected effects.

For material initial scope review require a fresh session without planning
history. Exclude the draft and draft-bearing task
file. Request independently derived outcomes, consumers, failure cases and
unknowns. Record the first findings and reconcile per `feature-verification.md`.
If isolation failed, use its fresh-review or disclosed fallback procedure.
For eligible parallel work follow the managed section of `phase-coordination.md` and
`skills/team-agent-orchestration/SKILL.md` from the shared root.
The main AI owns the run, packets, dispatch, collection, independent decisions
and serialized integration. Preserve the absolute run path and portable
references. Keep proposals, real dispatch, received results, acceptance and
integration distinct. No detached work or fabricated progress.

## Implement, review and deliver

- Use `feature-verification.md` when a feature crosses transformations or
  has material risks. After scope reconciliation pass the required path, failure
  and assertion to implementers and test reviewers. For material risks arrange independent non-author
  review when permitted and demonstrate detection where feasible and authorized.
  In direct mode still challenge the assertions and disclose missing independence.
- Before any DB-dependent action follow `database-policy.md`. Keep live read-only,
  beta restricted and managed workers at database `none`. Never switch targets.
  A task-wide ban applies to the main AI as well. A worktree or copied .env
  never proves isolation. Before running DB tests verify the effective runtime
  connections (including read/write, overrides and caches) against the authorized
  isolated target without contacting unknown endpoints. If uncertain, block
  those tests and continue safe checks.
- Compare the actual diff with the impact assessment. Extend consumer analysis
  and regression checks for newly affected paths. Review actual artifacts and
  evidence for the current revision. When an input changes, identify which
  checks, detection claims and independent reviews expired. Refresh those
  on the integrated change. For detection compare the same discriminating
  assertion on faulty and current behavior under comparable conditions when
  authorized. Keep missing proof pending. Never infer success from exit
  status or worker confidence.
- On failed checks, review findings or interrupted feature recovery, use
  [bounded recovery](references/recovery.md) and the current task record.
  Triage before editing, act only within authority and recheck affected outcomes.
  Apply final evaluation in `work-quality-contract.md`. Before
  substantive feature handoff follow its **Recorded evidence check**.
  Separate implementation, passing checks, demonstrated detection and independent
  review. Report remaining gaps and next safe checks.
- For a demonstrated recurring or consequential workflow failure, retain one
  sanitized finding in the existing record per [evaluation](references/evaluation.md).
  No routine scorecard, automatic collection or shared changes.
- Update the same feature file at milestones and before stopping. Report mode,
  results and blockers briefly. Follow bootstrap supervision rules on interruption.
  Resume by reconciling actual state before retrying uncertain effects.

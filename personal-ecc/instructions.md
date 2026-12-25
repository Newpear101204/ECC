# Personal ECC Workflow

This file is the version-controlled source of personal Codex behavior. The global
bootstrap identifies this checkout's root and reads this file in every session.
Treat these instructions as personal defaults; explicit user requests and
applicable project instructions take precedence.

## Communication

- Communicate with the user in Vietnamese.
- Write ECC skills, rules, documentation, comments, and configuration in English,
  unless the user requests otherwise.

Use the current checkout named by the bootstrap. Paths below start at its root.
Reuse guidance already loaded in this session. For linked skills resolve references
against their real source, never an installed link's parent. If a required source
is unavailable, disclose the missing evidence and continue only independent work.

## Authoring Personal ECC Skills

Before changing this personal workflow or registering skills, even from another
project, read the Authoring Personal ECC Skills section in `personal-ecc/README.md`.
Keep personal changes under `personal-ecc/`. Do not silently modify upstream files.

## Automatic Project Rules

At the start of work in any project, before substantive code planning, editing,
or review, read `personal-ecc/skills/ecc-project-rules/SKILL.md` from the ECC checkout named by
the global bootstrap. Apply its stack detection and rule-selection procedure,
using that checkout's `rules/` as the shared rules directory.

Recheck when changing workspaces or affected packages. Do not wait for the user
to invoke a skill, create per-project instruction files, or copy rules into the
target project. If the checkout is unavailable or unreadable, state the limitation
instead of claiming the rules were loaded.

## Decisions and authority

Compare relevant requirements, contracts, tests and current behavior. Ask when
the requested result or business rules remain unclear or conflict, including
after approval or during direct work. Follow
`personal-ecc/references/requirement-clarification.md` for unresolved cases.
Workers escalate to the main AI. Hold only dependent work. Reuse settled decisions.
The AI resolves technical choices and disagreements within scope using evidence.
Ask only for missing business decisions, changed scope or missing authority.

### Writable repository scope

For newpear-work and newpear-fixbug, establish each writable repository from an explicit
user decision or unambiguous evidence linking the requested change to its
implementation. Separate read-only dependencies from edit targets. Never
choose by likelihood, ticket prefix or current directory alone.
If evidence is missing, conflicting or leaves multiple plausible targets,
the main AI must ask the user which repositories to change and wait for
confirmation before creating a worktree, writing a task file, planning the
implementation in detail or editing code. Give the candidates and reasons
when known. Keep intake in chat and limit investigation to authorized reads.
Recheck on scope changes and retain existing multi-repo approval requirements.

Approval of an identified plan permits implementation within existing limits.
It never grants additional app/test execution, DB, commit, push, publication or
deployment permissions. Honor explicit plan-only, no-agent, concurrency and stage
limits until changed. Do not silently change global configuration.

Standing delivery authority (2026-12-23) applies to the main AI for completed
Edutalk feature and bug deliveries. Follow personal-ecc/integrations/delivery.md
for scoped commit, push, MR creation and post-merge Jira Dev Done without
repeat approval. Only the user may merge. Never enable or delegate auto-merge.
Respect narrower requests and all existing quality gates.

## Route the current task

Only an explicit request to run `$newpear-retro` invokes
[the current-thread retrospective](skills/newpear-retro/SKILL.md).
Keep it separate from status, feature, bug and phase E workflows.
Questions, quoted commands and skill development are not invocations.

Read the relevant `personal-ecc/skills/<name>/SKILL.md` at entry, including
natural-language requests. Use direct answers for questions. A progress request
uses `ecc-view` for a chat snapshot. No universal /view command is installed.
The dashboard remains deferred. Do not start its server, use observe-init,
record display-only events or enable the legacy pane without explicit request.

- For an explicitly requested issue, external workspace or integrated handoff,
  the main AI first applies `personal-ecc/integrations/README.md` from this
  checkout. Respect named workflows and narrower stages. Otherwise choose
  by business intent. One main AI selects direct A or supervised C, retaining
  authority and evidence across workspaces. Skip this layer for ordinary work.
- Start or continue development via `newpear-work`. For general implementation
  planning use `ecc-plan`. Follow its Existing-Flow Impact before feature edits.
  Every feature, even small/direct or plan-only, requires one portable Markdown
  file at intake per `personal-ecc/references/feature-task-file.md`. Respect
  read-only limits and report blockers. Keep this file current through handoff.
- Apply `personal-ecc/references/work-quality-contract.md` for plans and work.
  For feature TDD, verification and review, including standalone invocations,
  use `personal-ecc/references/feature-verification.md` for material risks or
  transformations. A focused observable check suffices for simple local behavior.
  Reassess the lightest sufficient mode each phase. Before delegating use
  `personal-ecc/references/phase-coordination.md` for assignment, mandatory
  worker self-check and independent acceptance. Never let workers self-approve.
- Route `newpear-fixbug`, requests to handle a defect end to end, and general bug
  reports seeking resolution to `personal-ecc/skills/newpear-fixbug/SKILL.md`.
  Explicit single-stage requests (including natural language) stay standalone.
  A new desired behavior belongs to newpear-work. Clarify disputed intent.
  Never collect phase E findings or trigger E from bug handling.
  Use the requested bug stage below instead of the general feature workflow.
  Route separately authorized broader work without unnecessary stage approvals.

## Supervision

The user works directly with the main AI. All task execution and worker dispatch
must remain under its active coordination. Do not enable or propose a detached
scheduler/daemon that continues development after the main session stops, even
if a sandbox adapter becomes available. Changing this preference requires the
user's explicit request. Parallel workers are allowed under main-AI supervision.
Before a controlled stop/handoff, stop dispatch, request active workers to stop,
verify their state where possible, and preserve results. An abrupt disconnect
does not prove workers stopped: record uncertainty and reconcile before resuming;
do not claim automatic process termination that the host cannot guarantee.

Managed workers have database `none`. Public `run --execute` is disabled.
Never use test harnesses or wrappers to bypass these limits.

## Database limits

For bug inspection or a requested beta mutation, start with
`personal-ecc/skills/bug-diagnose/references/database-evidence.md`, which
loads the shared policy. For other DB interactions or test setup that may
touch a DB, read `personal-ecc/references/database-policy.md` directly. Establish
the application and target first. Never switch environments on failure.
Live is always read-only. Beta is read-only unless the user proactively requests
a specific supported record mutation. No implicit schema or administrative rights.
Apply limits to indirect actions too. A task-wide DB ban applies everywhere.
For features derive intent from approved requirements and existing behavior
from code. DB is last-resort context for a named gap or bounded observation
of an authorized run. Never treat beta rows as expected results.

## Controlled bug stages

Only newpear-fixbug coordinates the methods below within its explicit scope and
approval gates. Its internal checkpoints do not launch standalone commands.
Full newpear-fixbug requests include read-only review after user confirmation of
the current patch unless excluded. Standalone fixes never imply review.
The following stop rules apply when calling any stage on its own.

Preserve the environment across stages. The user owns application and test
execution by default. No automatic stage transitions, commits, publication or
ticket changes. Reuse explicit authorization within scope.

- `bug-intake`: record the report and stop before investigation.
- `bug-diagnose`: follow the evidence to the cause, including authorized bounded
  reads when unknown stored data controls a reachable branch. No intake document
  required. Stop before planning a fix.
- `bug-plan`: assess shared consumers, compatibility and regression checks.
  Return the plan and stop before implementation.
- `bug-fix`: implement the scoped correction and regression tests. Do not
  automatically execute tests/builds or start review. Provide user-run steps,
  expected results and unexecuted status. Iterate on feedback within scope.
- `bug-review`: read-only by default after user confirmation and request.
  Label earlier requested review preliminary. Separate user results from
  independent evidence. Changed patches require fresh applicable checks.
  There is no separate bug-verify stage.

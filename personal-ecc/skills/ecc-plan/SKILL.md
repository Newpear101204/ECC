---
name: ecc-plan
description: Create code-grounded implementation plans for features, complex fixes, or refactors from requirements or a PRD. Use when planning before implementation; cover scope, tasks, dependencies, risks, and validation.
metadata:
  origin: ECC
---

# ECC Plan

Turn requirements into an actionable, verifiable plan based on ECC's
`commands/plan.md` workflow. This skill is self-contained; do not reread the
command file on every invocation. Write plan artifacts in English unless otherwise
requested. Use the bootstrap conversation language. Resolve paths from the shared
checkout. Load current personal instructions and project rules once per session.

## Scope

Default to planning only: read, search, and write plan documents without editing
implementation code or executing implementation tasks. Present the plan for review.
If implementation is already authorized in the current request or earlier context,
respect that authorization without asking again solely because of this skill.

Choose a light execution mode first. Questions and clear small edits need no task
board or worktree; dependent work can use a brief sequential plan. Delegate
substantial independent work only when authorized by the user or applicable
project instructions, and do not depend on runtime-specific agent names or tools.

For every feature plan, including small tasks, create or update one canonical
Markdown task file using `personal-ecc/references/feature-task-file.md` from the
shared ECC root. It must carry the needed requirements, decisions, progress and
portable resume context without requiring the original BA or old conversation.
Chat summaries accompany the file; they do not replace it. Scale length, not the
artifact requirement. Reuse the same file in ecc-work; do not make a second handoff.

## Inputs

- **Free-form requirements:** use the request and conversation context; persist a
  feature plan in the canonical task file and summarize it in chat.
- **Ordinary Markdown file:** read it as reference; update it if it is the designated
  feature task file, otherwise capture needed task details in the canonical file.
- **`*.prd.md` file:** read the PRD and follow PRD mode below.
- **No requirements:** use prior context; if the objective remains unknown, ask
  one concise question to identify it.

If a path is missing, report it and ask for the correct path when no corresponding
workspace file can be found. Never claim to have read an unavailable file.

## Planning Workflow

1. Restate the objective, expected behavior, and acceptance criteria. Preserve the
   user's scope boundaries. Compare relevant new/old documentation, requirements,
   code/flows/consumers, contracts, tests and other available evidence. Apply the
   business clarification rule in the bootstrap before fixing uncertain outcomes or checks;
   select technical approaches autonomously within agreed scope and authority.
2. Read project instructions and locate relevant code with `rg` or an equivalent
   tool. Find applicable naming, error handling, logging, data access, and test
   patterns. Cite paths and line numbers for examples to follow. State when no
   comparable code exists or repository access is unavailable; do not invent files,
   APIs, dependencies, or validation results.
   Apply Existing-Flow Impact below before settling the change boundary and tasks.
3. Break work into dependency-ordered tasks. For each, identify the concrete
   change, expected files/modules, existing patterns to follow, and completion
   checks. Distinguish verified files from proposed new paths.
   Separate phase order from parallelism within a phase. Identify independent
   coding/review work even when planning itself is sequential. State prerequisites,
   ownership, proposed mode per relevant phase and who does main-AI work. Do not
   imply that proposed workers have already been dispatched. Before execution,
   reassess with actual inputs/slots rather than freezing the plan's initial mode.
4. Identify dependencies, material risks, mitigations, and low/medium/high
   complexity. Avoid precise time estimates without supporting evidence.
5. Select validation appropriate to the change and project rules. Include behavior
   tests for code changes; when TDD is required, plan a failing test before
   implementation. Use verified repository commands or label commands that need
   confirmation. Planned validation is not evidence that tests have run.
   Apply `personal-ecc/references/work-quality-contract.md`: map material criteria
   to expected artifacts/behaviors, checks and expected outcomes, action authority
   and evidence gaps before implementation. Add recovery/escalation/stop conditions
   for consequential failure paths; do not invent a general validator from ECC's
   DB-backed adapter-doc example. Tiny plans may express this in a short paragraph.
6. Present enough detail to begin work, proportional to task size. If approval is
   still required before implementation, state that the next step is approval or
   revision and stop at the plan artifact.
   Save/update the feature Markdown and report its path even for small features.
   Capture known requirements and explicit gaps at intake; do not wait for code
   approval or a complete BA before creating the initial factual task record.
   Evaluate the plan as the currently authorized deliverable using the shared
   contract's right-sized final check; do not execute future checks, start coding
   or cross a user stopping boundary merely to improve a self-rating.

## Existing-Flow Impact

Before proposing a feature change, assess how it could affect existing flows,
not only how the requested screen or API works. Scale this to the change: trace
relevant dependencies and reuse still-applicable findings, not the entire repo.

- Trace the current path from entry/input through validation, transformations,
  shared services/components/query scopes and contracts to outputs or side effects.
  Trace old flows in code; DB rows, especially beta rows, are not business rules.
- Search references to the proposed change points and follow real callers and
  downstream consumers. Include other screens, endpoints, jobs, integrations or
  repositories when evidence links them; inspect shared enums, serializers, caches,
  state transitions and stored-data compatibility when relevant. Merely listing
  shared files or matching names does not establish a behavioral dependency.
- For each materially affected old flow, cite source/contract/test evidence, its
  current behavior, the expected effect, what must remain compatible or is explicitly
  intended to change, and a focused regression check. A consumer may require no
  code change but still need validation. Carry reconciled criteria into
  implementation and test review after independent scope discovery.
- Distinguish confirmed dependencies/effects, plausible risks and unverified
  boundaries. If a consumer or repository is unavailable, state that gap and its
  consequence; do not claim no impact from a limited search. Existing code establishes
  current behavior, not automatic authority to preserve every legacy behavior.
- Ask when new requirements conflict with an unresolved existing business rule or
  imply an unapproved change to an old flow. Hold affected work; reuse explicit
  approved changes without asking again. Choose the technical implementation and
  compatibility strategy autonomously within the settled outcome and permissions.

Apply "Feature checks across transformations" in the shared checkout's
`personal-ecc/references/feature-verification.md` for material risks or transformations. Trace the data lifecycle
and implicit consumer assumptions. For material risks complete the scope review
in that reference before returning the plan. Check for missing criteria before
judging the proposed tests. Before finalizing the plan, challenge each
material risk with a realistic failure and identify where it would be observed,
which components must run and what a substitute would leave unverified.
Before returning even a short plan, state both outcomes when applicable:
- New behavior: what new value or effect must be observed after the relevant
  transformation (for example, the freshly loaded job contains the expected context)?
- Preserved behavior: what must still reach each affected consumer correctly?
Do not count a pre-save check as proof that a new field survived storage.
For a changed storage format, include these separate cases in the returned
plan even if execution is blocked. For example, when adding job context:

| Input | Expected after fresh read | Expected at consumer |
|---|---|---|
| Previously stored job | Old format still readable without new context | Original exact sender arguments |
| Job created by changed writer | Context equals the supplied value | Same correct arguments plus approved changes |

Adapt the rows to the actual contract. Report execution limits alongside the
cases without dropping the expected outcomes.
For material risks plan independent test review and identify the predicted
assertion failure, a feasible faulty/correct comparison and any authority gaps.
Keep planned evidence separate from observed results. Observe only up to the
external delivery boundary when delivery itself is outside the check.

Keep the impact summary in the existing plan (a brief sentence may suffice for an
isolated edit). Link each material risk to preservation/change criteria and planned
regression evidence. During implementation/review, compare the actual diff with this
assessment; expand it when new shared dependencies are touched. Separate source-based
expectations from executed verification. This procedure grants no DB, browser,
app/test execution or publication authority and adds no mandatory onboarding files.

## Conditional planning references

Use the following files under `personal-ecc/references/` when applicable:

- For disputed or incomplete business intent use `requirement-clarification.md`.
  Resolve technical decisions autonomously. Hold only dependent work.
- For substantial multi-stage work use the phase assessment in
  `phase-coordination.md`. For parallel plans use its managed dependency and
  handoff rules. Describe assignment, self-check, review and integration gates
  without creating worktrees, dispatching workers or starting execution in
  plan-only mode. Read the managed runtime skill before actual parallel work.
- For data-dependent questions read `database-policy.md`. Search code, config,
  enums, migrations, seeds, tests and docs first. No automatic DB survey.
  Planning never mutates data. Keep unknowns explicit when access is missing.

## PRD Mode

- For a `Delivery Milestones` table, select the next `pending` milestone whose
  dependencies are complete, unless the user specifies one. For legacy PRDs with
  `Implementation Phases`, select the appropriate remaining phase and preserve
  the PRD's structure and location. Do not migrate document formats.
- If status or dependencies are too ambiguous to select a milestone, ask instead
  of assuming completion or restarting work already in progress.
- Write or reuse the canonical feature Markdown following the location policy in
  `personal-ecc/references/feature-task-file.md` (fallback `.claude/plans/` for
  compatibility with `/plan`). Prefer the project/user's existing location. Avoid
  overwriting unrelated plans. Continue the same feature file across its milestones;
  use a separate filename only for a distinct feature, not a new session or stage.
- After creating the plan, update only the selected `Delivery Milestones` row:
  change `pending` to `in-progress` and set its `Plan` cell to the plan path.
  Preserve all other rows. Do not add a table when none exists. Respect any
  user-imposed read-only boundary.
- Report the artifact path and any status update. Creating a plan or updating a
  milestone does not itself authorize implementation.

## Output

Use only the compact template in `personal-ecc/references/feature-task-file.md`.
Include the source milestone when applicable, complexity, patterns with locations,
risks and mitigations, dependencies, expected results and unverified assumptions.

# Evidence Contracts and Final Self-Evaluation

This is the Personal ECC adaptation of agent-harness-construction and
agent-self-evaluation for newpear-work/ecc-plan. For substantial planning/coordination,
read `skills/agent-harness-construction/SKILL.md` once from the shared ECC checkout;
before substantive final evaluation read `skills/agent-self-evaluation/SKILL.md`
and its evaluation-criteria reference when needed to resolve rubric meaning.
Reuse loaded context. Do not load these full skills for every tiny edit/tool call.
Their optional runtime examples are not authorization to execute them.

This adaptation takes precedence over generic suggestions for mandatory report
files, scoring triggers or hooks. It preserves the main AI's supervision, existing
acceptance/review/integration gates, business clarification and action permissions.

## 1. Define Evidence Before Work

For the currently authorized stage, map each material acceptance/preservation
criterion to the artifact or behavior expected, a discriminating check, expected
outcome, action authority and actual evidence status. Keep this in the canonical
feature Markdown; one sentence may suffice for a tiny change. Criteria come from
settled requirements, not the implementation's current output or sampled beta rows.

Keep agreed IDs in the plan even when results change. Reconcile the accepted
scope, requirements and provider versions independently of test results.
Apply the recorded evidence check's versioned mode for material dependency
paths as well as versioned inputs. Record required and exercised paths
separately per [feature checks](feature-verification.md#feature-checks-across-transformations).
An unchanged code revision alone cannot preserve stale input evidence.

Plan-only work defines future implementation checks without executing them. Review
the plan itself for coverage and unresolved decisions at that stage. Do not invent
a machine validator for every business feature or call a specialized adapter-doc
validator a general correctness checker. Static inspection, user-run observations,
executed tests and review findings are different evidence types; label them.

For feature plans and tests use [feature verification](feature-verification.md)
when transformations, downstream effects or material risks are involved.
For a small local change an assertion on the observable outcome can suffice.
For DB-dependent work follow [database policy](database-policy.md).

## Recorded evidence check

For substantive feature implementation use the [table and read-only CLI](../skills/newpear-work/references/completion.md)
when preparing evidence and before handoff. Skip for tiny edits, plans, status
and bug stages. Preserve legacy files with manual reconciliation. Disclose
unavailable checks. A structural pass cannot establish business correctness.

## 2. Assign and verify work

Before delegating read the assignment and mandatory worker self-check sections
of [phase coordination](phase-coordination.md). Include that procedure in every
handoff. Workers never approve themselves. Direct work checks its own criteria
and evidence without inventing a separate reviewer.

## 3. Recover Safely

For authorized feature repairs use [bounded recovery](../skills/newpear-work/references/recovery.md)
on demand. Preserve independent bug-stage limits. Classify material failures
by likely cause (scope, workflow, project,
environment, authority or unknown). Record the observation, what may have
changed, the next discriminating action and the stop condition in the same task
file or required execution state. Never record an untested hypothesis as fact.

| Situation | Main-AI action | Hold/stop condition |
|---|---|---|
| Technical defect, intended behavior clear | Inspect evidence and correct within scope; recheck changed output | No supporting progress after repeated attempts: summarize evidence/blocker instead of looping |
| Missing input/permission/tool | Continue independent authorized work; obtain only the missing prerequisite when needed | Dependent work waits; do not widen authority or bypass controls |
| Unclear/conflicting business result | Ask the user with facts/impact; propagate the answer to affected workers | Hold affected commitments, code and assertions until answered |
| Timeout/disconnect/uncertain side effects | Inspect actual artifact/process/remote state within authority before any retry | Do not blindly replay writes, publication, external calls or a possibly completed attempt |
| New revision after review/check | Reconcile affected criteria and refresh relevant checks/review | Do not reuse stale output identity or claim old checks prove new code |

Retry only when evidence or changed prerequisites justify it and execution is
allowed. Main AI chooses a bounded investigation/retry effort and records why it
continues or stops; no always-on repair loop, auto-reset, erased history or endless
score optimization. A safe retry instruction cannot authorize a forbidden action.

## 4. Evaluate Before Delivery

After applicable verification/review/integration, main AI evaluates the current
deliverable for the authorized stage, before reporting it. This does not open a
later bug stage, start the app or convert plan-only work into implementation.

- Tiny clear changes: a brief evidence/gap check in the feature Markdown, no full
  scorecard, extra reviewer agent or repeated per-worker five-axis ritual solely
  for self-evaluation. Keep actual review requirements of the project.
- Substantive work: consider all five axes below, once for the delivered scope.
  Keep concise rows or prose in the existing Markdown; reuse evidence, not whole
  transcripts. A material correction requires an applicable recheck, not rerating
  every unchanged item after each tool call.

| Axis | Evidence-based question |
|---|---|
| Accuracy | Are code/factual/completion claims supported on this revision? Are static expectations distinguished from executed/user-reported evidence? |
| Completeness | Are the requested criteria, authorized stage, edge cases and affected old flows accounted for, with gaps explicit? |
| Clarity | Can another person understand what changed, what is unsettled and which claims are limited? |
| Actionability | Can the user or another AI continue from the Markdown and matching source, with exact next steps and required assets/permissions? |
| Conciseness | Is useful context retained without duplicate reports, irrelevant logs or unnecessary coordination? |

For each substantive gap cite concrete evidence and its user impact, then a
specific correction or limitation. Lack of verification is not proof of correctness.
Do not penalize missing out-of-scope features or manufacture a flaw to avoid a
perfect-looking assessment. Numeric 1-5 ratings are optional when requested/useful,
not mandatory for each result. Every rating needs evidence, including high scores;
averages are subjective summaries, never pass/fail gates, proof or permissions.

Fix justified gaps autonomously within scope/authority; keep missing authority or
business decisions explicit. If a fix changes reviewed output, repeat applicable
verification/review before relying on it. When validation remains unavailable,
report the limitation and correct stage (e.g. implemented, verification pending),
not completed/accepted based on self-confidence. Self-evaluation never replaces
tests, independent review where required or the managed gate's validation evidence.

## Boundaries

Do not run `scripts/work-items.js`, session DB commands or the upstream opt-in
verified-work-item flow for this integration: they use ECC state DB, and the sample
validator is specific to adapter documentation. Keep the existing Markdown/JSON
workflow; no database access is required. Do not run `evaluate.py` as proof of code
correctness or automatic acceptance; its optional heuristics are not verification.
Do not install Stop/PostToolUse hooks, a dashboard, scheduler, model training,
automatic reviewer launcher or native tool wrapper. Loading skills grants none of
these capabilities or new DB/app/test/Git/deploy authority. On resume, reconcile
actual evidence/revisions and current permissions before further execution.

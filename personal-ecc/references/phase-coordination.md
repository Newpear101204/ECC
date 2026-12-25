# Phase-Aware Coordination

Use the phase sections for substantial multi-stage work. Read Managed parallel
work only for parallel planning or execution. For every delegated task, including
read-only assignments, read Shape Each Assignment and Submission through the end.
Small direct changes stay lightweight. The main AI remains the active
coordinator; this does not enable an independent scheduler or background workers.

## Scope the Mode to Current Work

Lifecycle order and within-phase concurrency are different. A result must exist
before it can be reviewed, but independent artifacts may be reviewed together.
Once contracts and ownership are clear, coding can fan out even when planning
used one main agent. Reassess on each authorized phase change, upstream result,
new blocker or capacity change. An AI's earlier sequential choice is not a sticky
user preference. An explicit user no-agents preference remains binding until changed.

Phase labels are discovery, planning, plan-review, implementation, code-review,
integration and verification. The classifier annotates one assessment; retain
actual phase decisions and reasons in the existing plan/handoff or execution run.
The classifier does not discover independence or launch agents. Recompute using
current verified independent streams and actual prerequisites.

## Reason About Each Phase

| Phase | Parallel candidates | What must remain ordered |
|---|---|---|
| Discovery | Independent source/module/test surveys | Main-AI reconciliation and unresolved business decisions |
| Planning | Independent impact/contract/test analyses when useful | Coherent plan and shared-contract decisions |
| Plan review | Independent risk, coverage or consumer perspectives on one version | Main-AI consolidation and requested approval/stopping boundary |
| Implementation | Ready tasks with stable contracts and disjoint ownership/worktrees | Dependent shared foundations and unresolved requirements |
| Code review | Independent outputs or review perspectives on pinned revisions | Receipt tied to actual output; reconciliation of cross-cutting findings |
| Integration | Work elsewhere may continue | Writes to the same integration target and verifying receipts |
| Verification | Independent checks on known revisions/resources | Prerequisites, result consolidation and required final integrated checks |

These are possibilities, not mandatory extra reviews or agents for every task.
Use [the quality contract](work-quality-contract.md) to establish completion
evidence before each assignment and safe retry/stop conditions. Evaluate only the
current authorized stage before delivery; final self-evaluation is reflective,
not another mandatory reviewer agent, numeric gate or permission to start checks.
Every worker must first self-check its own assigned output and return current
criterion/evidence gaps and corrections under that contract. Main-AI or independent
review follows submission; this is not self-acceptance or a new managed state.
Do not automatically start formal bug review, tests, app execution or publication
outside the user's established authority. Independent parallel review does not
replace final analysis of interactions across integrated changes. If a reviewer
finds edits needed, new output must receive a new applicable review.

Review a completed part while another independent worker continues when inputs
are stable. Do not create a global batch barrier merely because multiple workers
started together. Conversely, "plan exists" alone does not prove code tasks are
independent: verify contracts, shared files, outputs and integration prerequisites.

## Explain Sequential Work Precisely

At a material phase change summarize once in the existing update: ready work
and owner, mode and concrete reason, blocker or next gate. Reuse the last
assessment while dependencies, scope, permissions and capacity remain stable.

If no parallel split is useful, state why; do not invent workers to satisfy a
count. If it is useful and supported, the main AI dispatches the eligible work
within capacity without making the user request parallelism again. Business
clarification and explicit user preferences still take precedence.

## Keep Evidence of Actual Work

Keep a phase/task summary in the canonical feature Markdown for every feature,
including main-AI work, following [the portable file contract](feature-task-file.md).
Small work may use a compact file; substantial work may also need execution state.
Maintain milestones and controlled handoff, not a log of every tool call.
The dashboard and its separate observation event
ledger are deferred; do not initialize either for reporting. For example:

| Phase/task | Prerequisite | Owner | Work evidence | Next gate/blocker |
|---|---|---|---|---|
| Plan consolidation | Discovery findings | Main AI | Plan v2 completed | Contract decision |
| UI-A implementation | Settled contract | Proposed worker-a | Proposed, not dispatched | Contract decision |
| UI-B implementation | Settled contract | Main AI or worker-b | Not started | Contract decision |

When work starts, replace the proposal with actual dispatch references and current
attempt/output evidence. A main-AI task is real work too; it should not disappear
from the ledger simply because it has no subagent. Do not manufacture activity.
Summarize results with actual status, summary, artifacts and next actions while
keeping the real managed schema/gates. On failure or uncertain effects reconcile
evidence before retry; a new revision needs applicable checks/review, not an old
score. Keep this in the existing Markdown/required execution state.

Distinguish these facts in reporting:

1. Proposed task/worker in a plan: no execution implied.
2. Prepared/claimed attempt and packet: native dispatch may not have happened.
3. Dispatched native agent: tool returned an agent/reference for that work.
4. Received result: evidence is available; acceptance/review/integration remain separate.

The managed execution model claims a task as running before native assignment;
its raw status is not proof of a live agent. Retain actual provider/tool/agent
references after the native tool returns in the existing handoff/run. These are
reported receipts, not authentication or automatic liveness monitoring. Main-AI
work needs no fake native dispatch.

For managed parallel work, the main AI records real tasks/assignments/results in
the explicit run and reconciles discrepancies. Report gaps honestly if operations
could not be recorded. Do not rewrite live state by hand or pretend the CLI can
append/change a run's task graph; prepare a revised plan/run with preserved evidence
when a structural revision is genuinely required under existing authority.

For clear small features, maintain the same Markdown artifact while keeping direct
execution lightweight. On another machine/session, read it and reconcile actual
repo/revision/pending code, permissions and historical worker references before
continuing. Do not assume that a Markdown copy transfers code or native sessions.
ecc-view returns a concise chat snapshot. Do not start a dashboard server, create
display-only event files, or manufacture history. Keep execution state needed for
actual scheduling, dependency gates, review and recovery; those remain unchanged.

## Managed parallel work only

For eligible parallel work, read `skills/team-agent-orchestration/SKILL.md` and
use the explicit JSON-run runtime in `scripts/orchestrate.js`. Shape task IDs,
dependency gates, source/acceptance references, input versions, ownership, allowed
actions, and expected outputs before dispatch. Choose an explicit concurrency
budget from useful independent tasks, actual free host slots, user preferences,
and CPU/RAM/I/O costs of local commands. There is no fixed three-worker default or
ECC eight-worker ceiling. Host/tool limits remain binding; queue and refill ready
work rather than claiming unavailable workers or violating dependencies.
Unmanaged read-only explorers may share a checkout. The managed `prepare` handoff
creates an isolated worktree/task packet for every task kind from a verified
baseline. Native subagents do not provide that isolation by merely being spawned;
the main agent assigns an authorized agent to the packet and owns collection and
serialized integration. Native agent permissions are not a separate OS sandbox.
Verify the packet, baseline and ownership before assignment. Keep read-only
workers read-only. Retain plan versions, real tool references and retry history.
Report whether progress comes from the plan or managed execution receipts.

The new runtime persists explicit JSON run files and does not open, initialize,
migrate, or mutate the existing ECC SQLite stores. Database access for orchestrated
tasks is constrained to `none` by the current managed-worker contract. Do not query
MCP databases, run seeds/migrations, or replay database-writing APIs in those
workers. This implementation limit is not a blanket ban on all future main-agent
DB evidence gathering. Outside managed workers, the [database policy](database-policy.md)
applies when the task permits it. A task-specific ban on all DB interaction takes
precedence everywhere; do not move a forbidden action to the main agent to bypass it.
Keep application/test execution, commit, push, and deployment within separately
established authority. Public `run` is preview-only: `run --execute` fails closed
until a verified no-DB filesystem/network sandbox adapter exists. No real Codex
process or arbitrary wrapper is launched by this CLI. Scheduler execution is
restricted to explicit Node-test fake-worker harnesses, not a production entry.
Use manual `prepare`/`submit` handoffs for authorized agents in the meantime;
those agents must obey the no-DB contract in their normal permission context.
Neither handoff preparation nor a scheduling preview authorizes a later bug stage.

Agent process completion is only submission. Accept output against its acceptance
criteria and actual evidence, bound to task, attempt, revision, and output hash.
An independent reviewer identity may record that decision; automatic reviewer
agents are not implied. Distinguish accepted artifacts from integrated code when
unlocking dependencies. Revisions changed after review need fresh evaluation.
Report milestones, published tool activity, blockers, and evidence rather than
invented progress percentages or private reasoning. Preserve state on interruption;
do not replay completed or uncertain work on resume. Pausing/cancellation and
explicit retry/reconciliation must preserve prior attempts and user-stage stops.

Before dispatch, define each task's stable ID, goal/source requirements, kind,
owned paths, acceptance criteria, baseline, versioned input artifacts, validation,
and permitted actions. The runtime represents dependencies as
`{ "taskId": "T1", "gate": "accepted" }` or `"gate": "integrated"`:
accepted research/contract artifacts may unblock planning, while a code consumer
may require its predecessor's code to be integrated into its starting baseline.
Keep the dependency graph acyclic. Never construct worker launch commands from
untrusted requirements. Define the integrator and preserve unresolved decisions.
Plan-only work describes handoffs without dispatch or execution.

## Shape Each Assignment and Submission

### Fresh context for every subagent

In newpear-work and newpear-fixbug the main AI holds the full task, reconciles
cross-cutting effects and owns final acceptance. For every new subagent,
including read-only roles and nested assignments when authorized, start
without inherited conversation by default. On Codex explicitly pass
`fork_turns="none"` to spawn_agent. On other hosts select the equivalent
isolated conversation. This neither grants delegation nor isolates files.
Respect direct mode, stage gates, managed worktrees and existing permissions.

Before dispatch check the actual history setting, message, attachments,
linked files and managed packet for unrelated context, secrets and reviewer
bias. Send relevant original requirements and settled decisions, including
every dependency needed for correctness. Never paste the entire thread as
a workaround. Give scoped source access or sanitized extracts. If a dependency
is missing, pause that part and ask the main AI for the specific fact or
scope change. Reconcile new impacts across assignments before acceptance.

Reuse a worker only for the same role and scope with compatible context.
Send version changes and invalidate affected evidence. Start fresh for
unrelated work, changed roles or a reviewer exposed to excluded material.
If isolation is unsupported or uncertain, prefer a separate clean session
or work directly. Only inherit history for a specific technical dependency
that cannot be supplied separately, when permitted and safe. Record the
reason and limits in the existing handoff. Convenience is insufficient.
Never use this exception for blind analysis. If isolation cannot be established,
disclose the gap and keep required independent discovery pending.

### What to send

Cover seven facts in the assignment itself or its scoped packet. A compact
message suffices. No additional template, file or agent is required.

1. Objective: task, attempt, role, owner and expected output.
2. Business context: relevant request or symptom, expected behavior and decisions.
3. Scope: pinned baseline, readable sources, owned write paths or read-only.
4. Constraints: permitted actions, environment, prohibitions and stop conditions.
5. Contract: versioned inputs, dependencies, caller expectations and invariants.
6. Completion: observable criteria and checks for this role, including self-check.
7. Evidence: current artifacts, expected vs observed results, sources and gaps.

Explorers return traces and competing explanations. Implementers receive
the agreed boundary and preservation checks. Patch reviewers receive the
requirements, baseline, actual diff and check evidence. They must verify
claims themselves. For blind bug analysis withhold proposed causes and fixes
and ask for discriminating observations. Direct work uses the same essentials
without fake worker identities or extra JSON state.

For initial feature scope review, the assignment criteria describe the **review
output**. Require independently derived outcomes, supporting source or contract
evidence, proposed checks and unknowns. Self-check against the original request
and those duties. Keep the planner's proposed feature criteria out of this
assignment, including attachments and inherited history. Follow "Scope review
before implementation" in `feature-verification.md` for isolation and comparison.

Every assignment must state its definition of completion: all assigned criteria
and preservation constraints covered, current artifacts available, required checks
supported by evidence, and no undisclosed gap. Include the pre-submission procedure
below in the worker's actual instructions, or provide an accessible canonical
reference and explicitly require it. Do not assume a worker inherits this file.
Scale to its stage: research needs sourced findings and unknowns; implementation
needs the agreed behavior and authorized validation; review needs findings against
the assigned revision/criteria. Do not require application execution for research.

Keep a compact result summary with:

- `status`: success, warning or error, with the actual task-stage meaning.
- `summary`: what happened, what remains and the evidence behind material claims.
- `artifacts`: real changed paths/output references and checked revision/output
  identity; do not point only to a log unavailable on the destination machine.
- `next_actions`: the next eligible step, missing evidence or a concrete blocker.

These are normalized handoff fields, not changes to host tool schemas. Preserve
raw tool evidence where relevant; do not invent fields, native receipts or live
agent status. Existing managed submissions still use their real required schema
and checked worktree fingerprint. Success/exit zero/done means neither acceptance
nor integration. Verify current artifacts and required criteria/checks against
evidence; only then use legitimate existing review/gate transitions.

### Mandatory Worker Self-Check Before Submission

Every delegated worker (including read-only explorers, planners and reviewers)
must check its own assigned output before handing it back:

1. Compare the latest artifact/diff/findings with every assigned criterion,
   contract version, owned scope and relevant old-flow preservation constraint.
   Cite concrete output/evidence or identify the gap; writing code is not proof
   that the requested behavior works. Inspect for unintended changes.
2. Perform only the checks permitted for that assignment. Report passed, failed,
   not-run or blocked checks with their source, expected/observed result and checked
   revision/output identity. Source inspection is not an executed test; old results
   do not verify a later changed output. No DB/app/test/browser permission is added.
3. Correct supported in-scope deficiencies before submission, then refresh affected
   checks and the criterion assessment. If evidence is missing, a technical attempt
   stalls, authority is absent or business intent is unresolved, use the recovery
   rules rather than guessing, expanding scope or looping indefinitely. Escalate
   business questions to the main AI; it asks the user.
4. Return a compact criterion-to-evidence/gap summary, corrections made, remaining
   limitations and next actions, tied to the submitted output. A tiny task may use
   a few sentences; substantive output also considers the five quality axes below
   within its assigned scope, without a mandatory numeric scorecard or new report.

A worker may hand off partial/blocked work or implemented-but-verification-pending
work. It must not claim full completion while a required criterion/check remains
failed or unverified. Self-check completion means the assessment was performed,
not that every criterion passed. Report facts in the existing summary/checks/
artifacts or authorized handoff, not invented native/JSON fields or runtime states.
Read-only workers return findings; only the main AI updates the feature Markdown.

The main AI must inspect both the actual output and this evidence independently
before accepting it, or obtain an independent reviewer as required. A missing or
stale self-check requires reconciliation/supplementation, not acceptance from a
worker's confidence or score. Keep received, worker-assessed, accepted and integrated
distinct; worker-assessed is descriptive, not a new managed state or self-approval.
Do not repeat unchanged successful checks just for ceremony; refresh those affected
by a changed output or unresolved evidence. Direct main-AI execution uses the same
criterion check before handoff without pretending it had a separate worker review.

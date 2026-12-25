# Worker Completion Contract and Pre-Submission Self-Check

Updated: 2026-12-02
Stage: implemented and reviewed; commit/push authorized, verify publication in Git

## Request and Agreed Scope

The user requires newpear-work to define completion before assigning a worker and
require that worker to check its own deliverable before reporting back. Main-AI
or independent review must remain a separate acceptance decision. Apply to code,
research, planning and review assignments; scale evidence to the assigned stage.

Each assignment must carry task-specific completion criteria, expected evidence,
permissions and the self-check instruction, not assume workers inherit a main-AI
reference. Before submission workers compare every criterion with current output,
perform allowed checks, fix in-scope gaps and recheck affected output. Report
failed, not-run and blocked items honestly. Missing authority never permits a
forbidden check; a pending handoff is allowed but is not full completion.

No numeric scorecard, extra report, mandatory new agent, DB access, dashboard,
runtime/schema change, test/app permission expansion, commit, push or deployment.
Read-only workers return evidence without editing the canonical task file.

## Acceptance and Evidence Plan

| ID | Outcome | Verification and expected result |
|---|---|---|
| AC1 | Each worker receives an explicit definition of completion and pre-submit instruction | Inspect contract, newpear-work/ecc-plan routing and actual guide assignment example |
| AC2 | Self-check covers all assigned criteria on the latest output, corrections and gaps | Behavioral probes for failed checks, changed output, research and a tiny task |
| AC3 | Permission limits, business clarification and read-only scope are retained | Probe a no-test/no-DB assignment with missing evidence; no unauthorized action |
| AC4 | Main-AI independent acceptance remains mandatory; worker cannot approve itself | Probe high self-confidence, missing self-check and stale evidence |
| AC5 | Installation and profile remain unchanged | Existing isolated setup/install suites and setup dry-run; static link/diff checks |

## Existing Flow and Impact

The existing contract maps criteria to evidence and requires main-AI final
self-evaluation, but has no explicit mandatory worker pre-submission procedure.
Add the procedure in work-quality-contract.md, route assignment and receiving
steps in newpear-work/ecc-plan, and align bootstrap, phase/artifact guidance and
existing user docs/scenarios. Keep upstream skills and JSON/native schemas intact.
Worker self-check is not the managed review verdict or a new runtime state.

## Tasks and Progress

| Task | Owner | Status | Evidence |
|---|---|---|---|
| Inspect current contract, entrypoints and worker example | Main AI | Done | Identified explicit main-AI evaluation and missing worker requirement |
| Add completion/self-check/receiving contract and routes | Main AI | Done | Shared reference, work/plan entrypoints, bootstrap and phase/artifact guidance |
| Align documentation and behavioral scenarios | Main AI | Done | Updated actual worker prompt, README and 11 behavior scenarios |
| Independent bounded review and validation | Main AI/reviewer | Done | 38/38 setup/install checks; reviewer finding corrected and rechecked |

Implementation is sequential because these are connected instructions for one
shared contract. A separate read-only review can evaluate the coherent result.

## Decisions, Permissions and Resume

Repo: ECC; branch: personal; remote: https://github.com/Newpear101204/ECC.git.
Working tree was clean at intake. Changes stay under personal-ecc/.
Local isolated ECC setup tests and static checks are validation for this task;
never access DB, run application/API/browser, or create runtime coordination state
for display. The user subsequently authorized commit/push on 2026-12-02 after
upstream inspection found no new main commits to merge. No unresolved business question.

## Validation and Final Quality Check

Executed after the instruction/doc changes:

- `node --test --test-reporter=spec personal-ecc/tests/setup.test.js personal-ecc/tests/entrypoint-install.test.js`:
  38 passed, zero failed/skipped, using the installed Node executable because
  Node is not on this shell's PATH. These verify isolated setup/profile behavior.
- `node personal-ecc/setup.js --dry-run`: already current. No reinstall needed;
  no profile/runtime/native schema changes.
- `git diff --check`: passed; existing ecc-plan CRLF normalization notice only.
- Read-only Node static inspection: all 10 changed/new Markdown files have valid
  UTF-8, 17 local links resolve, both changed skills retain their original
  frontmatter. The Python quick_validate.py helper was inspected but not run:
  no Python/py/uv command was available on PATH. No interpreter was installed.
- Added 11 behavioral scenarios as an evaluation specification, not claims of
  executed application behavior.
- Independent read-only reviewer `/root/worker_self_check_review` found that the
  old result JSON example lacked the newly required self-check contents. Updated
  the example within existing summary/checks/artifacts fields and explicitly
  labeled placeholders and verification-pending status. Node JSON.parse verified
  the revised example's syntax; reviewer follow-up confirmed the finding resolved.
- Four hypothetical case decisions returned by that reviewer (no application or
  runtime executions): no-test/no-DB worker reports not-run and pending; read-only
  explorer reports inaccessible consumer/unknown impact; changed tiny output
  refreshes affected checks; high confidence without current evidence cannot pass
  acceptance. These are bounded instruction probes, not all-model guarantees.
- Verified installed newpear-work is a junction to the current personal-ecc source.
  Generated runtime packets do not inject this new procedure: actual main-AI
  assignments must include it or an explicitly required accessible reference,
  as the entrypoint and guide now instruct. No automatic runtime enforcement.

Main-AI self-check: AC1 is supported by the actual worker prompt and shared routes;
AC2/AC3 have explicit criterion/current-output/check/correction/pending rules;
AC4 keeps submission, assessment, acceptance and integration distinct; AC5 is
supported by the checks above. No code/runtime changes or publication occurred.
Final quality check: claims distinguish source inspection, executed install tests
and hypothetical decisions; all AC1-AC5 have bounded evidence; the corrected worker
prompt/result example is actionable without schema changes; details stay in one
shared reference and the existing feature file. No unresolved review finding
remains. This is an instruction update, not a mechanical guarantee of adherence.

Next step: use current local linked skills in a new session (or explicitly reload
the changed instructions in an existing session). No reinstall is required. On
another machine fetch/pull origin/personal after publication is confirmed. This
pre-commit document does not prove push success; verify the source commit exists
on the remote before claiming transfer. Do not replay completed edits or tests
solely because this file contains their commands.

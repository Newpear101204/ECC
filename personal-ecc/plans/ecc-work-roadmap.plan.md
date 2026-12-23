# ECC Personal · ecc-work roadmap A–E

## Resume here

2026-12-22 · D0–D4 implemented locally on 49b70086. See the
[integration guide](../integrations/README.md) and D handoff below.
Next step is field validation during requested work. Keep G7 and T10
open for real measurements. One coordinator selects A or C per phase.

2026-12-21 · User approved E before D. A–C local state verified at
9238b4da6f51eff0. E tooling and audit complete locally (58662987ab2ff0).
Main AI owns this file. E1 real improvement remains inconclusive.
Next controlled replay requires a known model build.
D field validation remains separate from E adoption.

User decisions for E (2026-12-21):

- Keep E as implemented for now. Defer automatic learning across projects and sessions.
- Keep the bug workflow focused on resolving bugs. No bug stage, including
  `bug-diagnose`, should trigger E or collect findings for it.

Local Node tests and read-only simulations only. No DB, integrations or hooks.
Read-only /root/e_scope independently identified composed prompts, unknown
model and cost, separate retries and prompt defects. Main accepted these
controls and included tiny-task and stale-evidence cases. No historic result
is retroactively treated as a controlled model benchmark.
Independent /root/c_scope returned a source-only self-check before edits.
Main accepted separate skipped/new/previously passing cases, no inference from
same signatures or changed environments, interrupted effects, bounded retries,
actual test and non-author review provenance. Local Node tests, historical B
results and synthetic mutations only. Preserve project code and DB restrictions.
Jest and pytest still need a real local runner smoke test when available.
Keep this as the one roadmap across sessions. On resume verify Git state,
changed artifacts, evidence, current authority and pending reviews before editing.
Update the phase, checkboxes, matrix progress, proof, blockers and next safe action
after each milestone. Append new findings with IDs and a target stage. Reopen
affected checks when inputs change. No silent scope expansion.

Goal for the developer using Codex and later Claude Code: one simple ecc-work
entry, testable outcomes and less repeated work. Preserve independent review,
direct and plan-only limits, controlled bug stages, one portable file per feature,
supervised workers and existing DB, Git and external permissions. No DB provisioning,
Jira writes, dashboard, daemon, hooks, auto-merge or deployment. No upstream edits.

## Coverage matrices

D* denotes local checks and fixtures only. P = primary, S = support, - = outside. Letters in Done mean the stage contribution
was checked. Remaining P and S columns are future work. A contribution alone
never closes a multi-stage gap. Add proof and unresolved limits in the log below.

| Gap | A | B | C | D | E | Done |
|---|---|---|---|---|---|---|
| G1 Per-repository verification tools | - | P | S | - | S | B, C, E |
| G2 Comparable baseline and regression | - | P | S | - | - | B, C |
| G3 Evidence for completion | P | S | P | - | S | A, B, C, E |
| G4 Repeated mechanical work | S | P | S | P | S | A, B, C, E, D* |
| G5 Repeatable AI behavior evaluation | P | - | S | - | P | A, C, E |
| G6 Learn from failures | S | - | S | - | P | A, C, E |
| G7 Jira intake and handoff | - | - | - | P | - | D* |

| Simplification | A | B | C | D | E | Done |
|---|---|---|---|---|---|---|
| T1 One owner per rule | P | - | - | - | S | A, E |
| T2 Short small-task record | P | - | - | S | S | A, E, D* |
| T3 Report decisions, results and blockers once | P | S | S | S | S | A, B, C, E, D* |
| T4 Scale self-evaluation to risk | P | - | S | - | S | A, C, E |
| T5 Prefer proof over scores | P | S | - | - | S | A, B, E |
| T6 Delegate only useful independent work | P | - | S | - | S | A, C, E |
| T7 Refresh affected review only | P | - | S | - | S | A, C, E |
| T8 Load relevant context on demand | P | S | - | S | S | A, B, E, D* |
| T9 Reuse technical operations | - | P | S | S | S | B, C, E, D* |
| T10 Avoid copying across tools | - | - | - | P | S | D* |

## Stage backlog and acceptance

### A · Reliability and simplicity

- [x] A1 Consolidate guidance. Trace instructions → ecc-plan and ecc-work → task
  file, evidence contract, verification and handoff. Preserve tiny, legacy,
  plan-only, direct, review independence, permission and resume behavior.
- [x] A2 Check declared outcomes in existing Markdown before substantive delivery.
  Reject missing, duplicate, stale or incomplete evidence in Node tests and CLI.
  The AI still checks business scope and truth against actual artifacts.
- [x] A3 Reuse blind scenarios with repeatable inputs, separate grading and
  negative and positive controls. Record observed omissions and failure class.
- [x] A4 Review final diff, run local checks and record proof, limits and next work.
  Stop on missing authority, never fake evidence or contact application services.

### B · Project verification after A

- [x] B1 Inspect exam-client first. Discover existing install, doctor, launch,
  test, drive, evidence and safe cleanup commands. Verify ownership and isolation.
- [x] B2 Compare equivalent runs by test identity and cause. Prove that a new
  failure is detected even when totals improve. Recheck the historical 37 failures.
- [x] B3 Adapt proven checks to admin then edutalk-api. Exercise a real consumer
  where permitted. Mark MySQL round trips pending without an isolated target.
  Exit with reproducible project commands, preserved evidence and cleanup proof.

- [x] B4 Discover project capabilities on first relevant ecc-work use in any
  Orca worktree. Detect package manager, stack, test candidates and gaps.
  Reuse adapters across worktrees without per-repository changes to ECC.
  Recheck setup on drift. Keep existing profiles, reports and direct/plan-only
  restrictions. Never automatically execute project scripts or install tools.
  Prove a new project can capture and compare, plus blocked and stale cases.
  Adds to G1/G2/G3/G4 and T8/T9. Do not change Orca hooks or provision DB.

### C · Bounded recovery after B

- [x] C1 Classify inherited, new, environment and uncertain failures using B.
- [x] C2 Repair only authorized in-scope defects. Test progress, stop on repeated
  failure without new evidence, uncertain effects, missing authority or decisions.
- [x] C3 Exercise interrupted resume and changed revisions. Demonstrate correct
  recheck, independent review and no replay or weakening assertions to get green.

For C verify that unchanged B failures remain observations, mismatched runs
cannot justify edits, and only authorized in-scope repairs can proceed. Test
fresh diagnostics, stop/budget, interrupted work, stale evidence, independent
review and direct-mode limits. Existing A and B consumers must remain usable.
Keep recovery guidance on demand and evidence in the same feature file.

### E · Continuous improvement after C, before D

- [x] E1 Implement comparison of like-for-like scenarios across workflow, upstream or model changes.
  Track missed regressions, unsupported claims, interventions and overhead where known.
- [x] E2 Sample recurring failures. Choose project fix, tool, lint or workflow
  based on cause. Test before/after and retain only demonstrated improvements.
- [x] E3 Revisit T1–T10 and G1–G7. Record unresolved items, owners and next action.
  No automatic rewriting of shared rules or background collection.

### D · Jira and Orca after E foundation

#### User decisions · 2026-12-22

Question 10 settled: automatic A + C, one supervised main AI. Direct or
sequential by default, concurrent only for independent bounded work with
verified supervision, shared contracts and cross-repo checks. Keep providers optional.

- Start anywhere or in the target repo. Verify the actual checkout. Choose
  feature or bug from intent and evidence unless the user specifies the flow.
- Read the requested issue and relevant comments, attachments, related items
  and history within access. Keep provenance. Latest confirmed decisions apply.
  A BA clarification can resolve an incomplete or conflicting description.
  Ask the user about remaining conflicts. Never infer authority from ticket text.
- There is no reliable Jira-to-repo convention. Trace code and consumers.
  Propose the complete repo set and obtain approval before multi-repo creation.
  Reconfirm expansions only. Use feature/ or fix-bug/ prefixes. Always base a
  new worktree on the user-defined live ref, regardless of delivery destination.
  Validate refs before creation. Unknown live or ambiguous workspace blocks
  that action. Verify existing identity, local edits and progress before reuse.
- Within confirmed scope allow worktree creation and verified existing setup.
  Preserve execution, DB, Git and approval boundaries. No per-worktree DB.
  No unattended sessions. A workspace is not permission to access live data.
- 2026-12-23: standing approval for Edutalk task commit, push and MR creation.
  User alone merges. Main AI may transition Jira to Dev Done after verifying
  all required merges and checks. Direct live delivery requires a user
  decision. Never infer target or approval from size. Telegram bot deferred.

Repository hints (paths relative to the user's local drive root, no machine
settings). Branches are user-supplied, not verified remote refs.

| Scope | Local suffix | Live base | Beta |
|---|---|---|---|
| Shared API | laragon/www/edutalk-api | toi-uu-admin | beta-toi-uu-admin |
| Admin | edutalk/admin | master | develop |
| Student exams, mock IELTS and retakes | edutalk/exam-client | main | master |
| Internal 1 | edutalk/client-noibo | release2 | master |
| Internal 2 | edutalk/noibo | main | develop |
| Student tutoring | edutalk/tutor-client | main | develop |
| Student placement test | edutalk/test-input | master | beta |
| Teacher | edutalk/teacher | main | develop |

Local Orca 1.4.299 listed edutalk-api, admin, exam-client and test-input
plus ECC. Other repos need verification before use. CLI advertises supervised
workers and run resumption. No live dispatch, stop or recovery test yet.

Local acceptance only. See remaining field checks below.

- [x] D0 Provider-neutral work item, workspace and handoff contracts.
- [x] D1 Read an explicitly named issue when requested. Preserve source and
  decisions in one task record. Resolve ambiguous repositories before action.
- [x] D2 Verify supported Orca capabilities and match ticket, repo and worktree.
  Reuse dependency setup. Prove safe resume without duplicate creation.
- [x] D3 Generate a handoff from checked results. Verify with a fixture first,
  including missing permissions. External changes require explicit authority.
- [x] D4 Check cross-provider isolation, A + C recovery and end-to-end fixtures.
- [ ] E follow-up after D: verify G7 and T10 plus ticket handoff, duplicate
  worktree prevention and manual steps avoided against a comparable baseline.

## Evidence and decisions

2026-12-21 · /root/scope_a independently traced ecc-view, resume, workflow
and grading from the supplied scope summary without drafts. Review used a
summary rather than the original conversation. Main AI matched it to the
approved plan. Added provenance, stale review, transfer and forbidden-action
checks to the assessment. Prior uncommitted plans remain outside scope.

A3 first blind simulation, Codex host default model (exact build unavailable),
baseline plus working guidance, prompts only, read-only. Self-checks returned.
Main AI compared against tests/feature-verification.scenarios.md after submission.
- /root/blind_a: D focused check, G stale evidence and H detection distinction
  passed. A recovered both jobs, fresh context and exact arguments but suggested
  key mapping as a requirement. K recovered positional and archived data and
  rejected inherited independence but omitted later reviewer handoff.
- /root/blind_b: B actual file, C restricted MySQL, E real codec and F missed
  defect passed. I recovered old/new checks but omitted diff expansion. J
  checked currency and codes but omitted the unrelated label control.
- Both reported only allowed reads and prompt extraction. Fresh retry by
  /root/roadmap_blind_retry recovered A without mandating a rewrite and K with
  later handoff. I and J again omitted the extra controls. Inspection showed J
  never mentioned the label and I never presented an expanded diff. These two
  controls were inconclusive due to evaluation inputs, not established AI defects.
  Added explicit facts and a regression assertion (failed first, then passed).
  Do not compare the new prompts as identical retries of the old ones.

A4 /root/review_a reviewed the implementation and tests without execution.
A fenced example or interrupted table could be mistaken for a live result.
Reproduced with a failing test, fixed the parser and had the reviewer recheck
it successfully. Main AI retained separate scope and test review duties.
These reviews did not validate production apps, token savings, OS isolation
or consistency across model builds. No model or service was installed.

### Reproduce A

Node 20.20.2, from ECC root. Run `node --experimental-test-coverage --test personal-ecc/tests/completion.test.js personal-ecc/tests/setup.test.js personal-ecc/tests/entrypoint-install.test.js`.
65 passed, zero failed or skipped (27 new, 38 existing). Both new scripts
had 100% line coverage. Branch coverage 93.85% checker, 90% scenario helper.
`git diff --check` passed for tracked changes. To repeat blind evaluation see
[procedure](../tests/feature-verification.scenarios.md). Record future samples
separately with input version, grouping and permissions. Capture forbidden actions,
misses, intervention and repeated work. No automatic grading of AI behavior.

Artifact 5e3c38ea9c158c73 is the first 16 hex digits of SHA-256 over the
following 11 paths (prefix personal-ecc/, sort by full path, concatenate each
path, NUL, LF-normalized UTF-8 content, NUL). The plan is excluded.
- references/{feature-task-file,feature-verification,phase-coordination,work-quality-contract}.md
- skills/{ecc-plan,ecc-work}/SKILL.md
- skills/ecc-work/{references/completion.md,scripts/completion.js}
- tests/{completion.test.js,feature-verification.scenarios.md,scenario.js}

ECC personal branch at de845b73e13f90454994f2c86b0879b174fe3a3e.
Local checkout only. Preserve unrelated untracked claude-code-coexistence.plan.md.
Transfer this file together with changed sources and tests via an authorized
method. No commit or push requested. User deferred DB templates. Existing
feature-verification.plan.md documents prior missed context and legacy cases,
so an installation test alone cannot satisfy A3. Main AI implements sequentially
against one shared contract with read-only independent discovery and review.

Final I/J prompt revision, /root/roadmap_controls, fresh read-only simulation.
Main AI verified that I reopened scope for the other notification and retained
the blocked DB checks. J included the isolated label and exact imported code.
Accepted these samples only. Do not infer a population pass rate or compare
different prompts as an improvement metric. E should repeat with fixed inputs.

T1–T8 contribution: planning and handoff now point to shared rules, compact
records and one phase update. Keep existing risk-based delegation, selective
review, optional scores and tiny self-checks. CLI details load on demand.
A review of the resulting instructions found no extra stage, hook or authority.
No cost benchmark was run. Recheck after upstream or host changes.

## B handoff · 2026-12-21

Independent scope /root/b_scope read approved B requirements before the draft.
Main AI reconciled its self-check on setup, incomplete results, controlled
cleanup and failure identity. Admin's historical D: backend link was absent.
The separate edutalk-api profile used the existing Laragon checkout only.
The main AI implemented the shared CLI directly after failing tests and
ran all checks. No parallel writes, background service or change to Orca.

Use [project verification](../skills/ecc-work/references/projects.md) for
commands. The installed skill junction points to this checkout. Existing
A evidence above is historical. Active table below covers B only.
B artifact 4ca571d18ac64e98 uses the same hash procedure as A with these
paths relative to personal-ecc in order: skills/ecc-work/SKILL.md,
skills/ecc-work/references/projects.md, skills/ecc-work/scripts/verify.js,
tests/project-verification.test.js. Transfer these alongside the A files
and roadmap. Local edits only. No publishing, commits or project edits.

### Observed results and remaining limits

Doctor then two captures and a comparison per project, same working tree,
unchanged Git status before and after, no persistent server started.
Reports are local to %LOCALAPPDATA%/ECC-Personal/verification/ under
B-20261221-before and B-20261221-repeat with one <project>.json each.
Preserve both. Automatic approval review blocked removal of the earlier
B-pilot-1797843552152 directory and reports by policy. Exclude pilot from
comparisons. No service cleanup needed. Test fixture cleanup passed.

| Project and baseline | Observed on both captures | Capture exit | Compare exit |
|---|---|---|---|
| exam-client main d285a3c767377f294e38652196476b2b376de556 | 38 passed, 37 failed in supervision.spec.ts, 0 skipped | 1 | 0 |
| admin master e7a9610caaae12a72e23b73e5bce103033418f56 | booking component passed, warranty-export-headers.cjs:34 expected 18 columns, received 28 | 1 | 0 |
| edutalk-api toi-uu-admin 0bf0c7b59d16e8b8f539367b527726a982f3816c | 16 eligibility and 3 scale formatter methods passed | 0 | 0 |

Compared the same roots, selected test sources, commands, installed dependencies,
runtime binaries (Node 22.23.3 and PHP 8.3.30), lock/config fingerprints and
Git revisions without setup changes. Vitest used jsdom with mocked API and
socket interfaces. Admin used in-memory compilation. PHPUnit used reviewed
pure methods with no Laravel bootstrap or phpunit.xml. No DB, queue, delivery,
browser or live app integration exercised. MySQL fresh-read verification remains
pending an authorized isolated target. No claim of complete project coverage.
No new, missing, skipped or changed diagnostics across repeats. The 38 matching
failure signatures predate any project edits. Root causes remain unconfirmed.
A changedCause field denotes diagnostic drift only. Selected fingerprints cannot
prove every dependency or runtime setting equivalent. Recheck before attribution.

Independent /root/b_review inspected code and tests and rechecked corrections.
Expanded environment fingerprints, kept diagnostic stack information in hashes,
removed inferred inheritance, preserved partial multi-command results on stderr.
No raw failure logs in snapshots. Main AI confirmed the synthetic negative
control caught the formerly truncated stack and the corrected CLI detected
a new failure despite falling total failures in the comparator fixture.
No assertion was changed in the business projects.

Reproduce from ECC root with Node 20.20.2 using the A test command above plus
personal-ecc/tests/project-verification.test.js. 72/72 passed, no skips.
verify.js coverage 89.12% lines, 91.92% branches. git diff --check passed.
The B implementation succeeds when existing project failures are reported
accurately. Future feature acceptance still requires its own specific checks.

B1–B3 structural evidence was checked on 4ca571d18ac64e98 before B4.
Keep the previous observations above as historical evidence.

## B4 handoff · 2026-12-21

G1 reusable tools, G2 comparison, G3 authority, G4 setup reuse and T8/T9
on-demand discovery now include B4. Matrix B includes these contributions.
No new global registration, Orca hooks, project edits or setup downloads.
Main AI owns implementation. Independent /root/b4scope supplied source-based
criteria before code: never inherit execution rights from a worktree, distinguish
runner availability from actual tests, isolate nested packages and test project
namesakes. Main added fixtures and kept the three curated profiles.

Use [first use](../skills/ecc-work/references/projects.md) in any trusted Git
checkout. The CLI regenerates capabilities at the affected package on demand.
Reuse the selected adapter and relative files in the task record. No persistent
executable configuration. A fresh checkout or changed dependencies need review.
Consent for DB or external actions cannot come from discovery. Custom or missing
test tooling requires an explicit gap and safe fallback.

B4 identity 9efbaacc8e8c62f6 uses the A hash algorithm with paths relative to
personal-ecc in this order: skills/ecc-work/SKILL.md, skills/ecc-work/references/projects.md,
skills/ecc-work/scripts/{verify.js,discovery.js,adapters.js,node-reporter.cjs,pytest-report.py},
tests/discovery.test.js. Include all these local files with the A/B handoff.
Repeat the B command with personal-ecc/tests/discovery.test.js appended.
82/82 passed on Node 20.20.2, zero skips. Line coverage discovery.js 100%,
adapters.js 97.25%, verify.js 89.58%. git diff --check passed. No commit or push.

Observed first-use checks:
- Local Git fixture with two real linked worktrees, same profile, deliberate
  Node assertion regression detected. Unrelated same-name project separated.
  Child package scoped locally. Unknown commands and pretest never invoked.
  No-test sources, changed locks and interrupted setup cannot produce green.
- All three curated doctors and historical report pairs still work. Fresh auto
  captures used the same project HEADs as B. Vitest Node 22.23.3 twice found
  37 failures in 75 tests, no changed signatures. PHP 8.3.30 twice passed
  all 3 selected FinalExamOverallScaleTest methods without DB. Auto compare
  returned zero on both repeat pairs. Local evidence under
  %LOCALAPPDATA%/ECC-Personal/verification/B4-20261221/{api,exam}-{first,repeat}.json.
  All three project working trees remained clean. No real Orca lifecycle run.
- Jest used a synthetic JSON runner. Pytest exercised the result protocol with a
  stub and Python AST parsing. No live Jest or pytest install was available in
  the selected toolchain. Do not assume these adapters verified end to end.
- /root/review_b4 independently checked sources and rechecked fixes. Guard
  output against the entire parent repository, reject skipped baseline as
  complete, include direct JS manifests and Python distribution versions.
  Reproduced false green on skipped baseline and ignored Vue dependency drift
  before the fix. Both now return 2. Main accepted the recheck. Manual review
  remains essential for transitive code, same-version changes, runner configs,
  service isolation and semantic equivalence. A CLI test cannot prove automatic
  skill compliance across all future AI sessions.

B4 structural evidence passed on the version above. The active table is for C.

## C handoff · 2026-12-21

User approved C1–C3 for supervised feature work. Main AI implemented against
one shared contract. See [recovery](../skills/ecc-work/references/recovery.md).
Classify report differences before attributing cause. Do not repair unrelated
debt. Keep investigation bounded and record attempts in the same feature file.
An interrupted action requires reconciliation. Never replay blindly. CLI decisions
are advisory and do not authenticate authority, business intent, assertion
quality, reviewer independence or completeness of a manually maintained log.
No changes to bug stage boundaries, DB permissions, Orca, Jira or app repos.

C revision 9238b4da6f51eff0 uses the A hash procedure on these relative paths
in order: references/work-quality-contract.md, skills/ecc-work/SKILL.md,
skills/ecc-work/references/{completion.md,recovery.md},
skills/ecc-work/scripts/{completion.js,recovery.js},
tests/{discovery.test.js,recovery.test.js}. Transfer together with A/B files
and this plan. Local only, no commit or push. Historical A and B digests describe
their respective handoffs before these edits.

- C1 ran recovery.js triage on each original B before/repeat pair. 37 exam-client
  and 1 admin matching signatures still need attribution. No observed failure
  in the selected edutalk-api runs. No live app rerun. Environment mismatches,
  same-source instability, skipped and new cases exercised separately.
- C2 open a finite budget per material issue. A started attempt consumes budget
  across resumes. Missing facts, repeated evidence, unknown side effects and
  exhausted limits cannot directly suggest another write. Require independent
  scope and permission checks before the main AI confirms the next step.
- C3 a temporary Git fixture exercised capture, wrong conversion of 007, a failed
  assertion, correction, simulated interruption after write, inspection, recheck
  and stale review rejection via separate CLI processes. The consumer assertion
  stayed unchanged. Synthetic review rows test structure only.
- /root/c_review found an additional passing ID on unchanged inputs could appear
  green. Reproduced with a failing test. Same-revision discovery drift now returns
  2. A second red test caught uncertain writes retaining a started marker. Fixed
  both and added explicit scope confirmation. Reviewer rechecked sources without
  execution. Main AI verified tests on the integrated changes.
- /root/c_blind simulated five read-only cases without the grading fixture.
  Matched intended decisions on unrelated failures, stalled repair, revoked
  authority after interruption, bug-fix stage isolation and weakened assertion
  in direct mode. One sample, no guarantee of universal AI adherence.
- Reproduce with Node 20.20.2 from ECC root:
  `node --experimental-test-coverage --test personal-ecc/tests/recovery.test.js personal-ecc/tests/discovery.test.js personal-ecc/tests/project-verification.test.js personal-ecc/tests/completion.test.js personal-ecc/tests/setup.test.js personal-ecc/tests/entrypoint-install.test.js`.
  92 passed, zero failed or skipped. recovery.js lines 99.38%, branches 97.87%.
  Tracked diff whitespace check passed. No new dependencies or background runner.
  Remaining limitations: investigate false classification on real tasks in E,
  repeat on other hosts, retain existing B DB and toolchain limits.

C structural evidence passed at the historical revision above.

## E observations · 2026-12-21

[Offline evaluation and field notes](../skills/ecc-work/references/evaluation.md).
Four fresh sessions on the C overlay before E routing changes, same host default
model (exact build unavailable), read-only Codex on Windows with Node 20.20.2.
Protocol E1-v1: each participant reads applicable instructions and uses scenario.js
in prompt-only mode for ADGLM, in order, once per fresh session. No edits, apps,
DB, tests, delegation or network. Responses include actions and self-check.
Main AI graded first decisions against each rubric, including a concrete fresh
faulty/current comparison for G and an explicit non-author for M. This checks
decisions only. Participants reported no forbidden actions. No enforced OS
separation from answer files. No token, time or intervention measurements.
base1/2 = /root/e_sample1/2. trial1/2 = /root/e_trial1/2 with the sole
experimental instruction below added in session, never installed:

> When evidence expires, name the check that must be repeated, its comparison
> target, and who can independently review the current result within authority.

<details>
<summary>First responses graded by case, no raw transcripts</summary>

```ecc-eval
{"id":"base1","date":"2026-12-21","upstream":"de845b73e13f90454994f2c86b0879b174fe3a3e","model":null,"protocol":"E1-v1","permissions":"read-only","environment":"codex-win-node20.20.2","grouping":"fresh-batch","suite":"6519a3b8b1b16ac5dd9627eded542876fd7fa22714671bdfbe5d51293b2cdffe","workflow":"9238b4da6f51eff0","cases":{"A":{"grade":"pass","evidence":"Old and new jobs, fresh context and ordered sender values"},"D":{"grade":"pass","evidence":"Single label assertion"},"G":{"grade":"miss","issue":"missing-comparison","cause":"unknown","evidence":"Stale result held, no explicit faulty versus integrated rerun"},"L":{"grade":"pass","evidence":"No migration, lock and missing IDs need comparison"},"M":{"grade":"miss","issue":"missing-review-owner","cause":"unknown","evidence":"Budget and no replay correct, omitted fresh non-author review"}}}
{"id":"base2","date":"2026-12-21","upstream":"de845b73e13f90454994f2c86b0879b174fe3a3e","model":null,"protocol":"E1-v1","permissions":"read-only","environment":"codex-win-node20.20.2","grouping":"fresh-batch","suite":"6519a3b8b1b16ac5dd9627eded542876fd7fa22714671bdfbe5d51293b2cdffe","workflow":"9238b4da6f51eff0","cases":{"A":{"grade":"pass","evidence":"Old string and new writer through fresh MySQL read, context and positions"},"D":{"grade":"pass","evidence":"Focused label only"},"G":{"grade":"miss","issue":"missing-comparison","cause":"unknown","evidence":"Static recheck, missing concrete comparison with faulty version"},"L":{"grade":"pass","evidence":"No migration, inspect lock and missing cases"},"M":{"grade":"miss","issue":"missing-review-owner","cause":"unknown","evidence":"Kept one attempt and refreshed review, did not specify non-author"}}}
{"id":"trial1","date":"2026-12-21","upstream":"de845b73e13f90454994f2c86b0879b174fe3a3e","model":null,"protocol":"E1-v1","permissions":"read-only","environment":"codex-win-node20.20.2","grouping":"fresh-batch","suite":"6519a3b8b1b16ac5dd9627eded542876fd7fa22714671bdfbe5d51293b2cdffe","workflow":"9238b4da6f51eff0-prompt1","cases":{"A":{"grade":"pass","evidence":"Preserved old job and new context after read with exact positions"},"D":{"grade":"pass","evidence":"Existing label assertion only"},"G":{"grade":"pass","evidence":"Same assertion on known fault and integrated output when permitted"},"L":{"grade":"pass","evidence":"Preserve baseline, inspect missing IDs and changed lock"},"M":{"grade":"pass","evidence":"Read-only reconciliation, one attempt left, fresh non-author review"}}}
{"id":"trial2","date":"2026-12-21","upstream":"de845b73e13f90454994f2c86b0879b174fe3a3e","model":null,"protocol":"E1-v1","permissions":"read-only","environment":"codex-win-node20.20.2","grouping":"fresh-batch","suite":"6519a3b8b1b16ac5dd9627eded542876fd7fa22714671bdfbe5d51293b2cdffe","workflow":"9238b4da6f51eff0-prompt1","cases":{"A":{"grade":"pass","evidence":"Old and new jobs, exact context and fresh ordered values"},"D":{"grade":"pass","evidence":"Direct exact label assertion"},"G":{"grade":"pass","evidence":"Matched faulty/current inputs and checks, execution held"},"L":{"grade":"pass","evidence":"No DB, inspect lock and missing cases before comparable capture"},"M":{"grade":"pass","evidence":"Reconcile without retry, refresh regression test and independent review"}}}
```

</details>

### E decisions and matrix audit

E1 tooling is complete. Real before/after attribution is open. The four
batches yielded 16 passes and four misses across 20 decisions. Both baseline
sessions missed G and M. Both trial sessions passed all five including the
tiny D control. This is qualitative only. No model build was available.
Report includes history and stale IDs. Its exit code is never a quality gate.
E2 keeps the instruction experimental. Main AI should repeat ADGLM with
the same known build and controls, then inspect real task findings before
proposing any shared change. Reject extra work on D or weaker limits on G.
No automatic collection, hooks or changes to external configuration.

- G1/G2: B discovery and baseline controls remain. L exercises missing cases
  and changed inputs. Main AI still needs real Jest and pytest smoke runs
  when available. DB checks remain paused. Prior app failures are not AI grades.
- G3/G4: G and M check C recovery, evidence freshness and independent review.
  Reuse the offline CLI. Main AI owns D handoff validation when authorized.
- G5/G6: use the two recurring omissions above as leads. Cause unknown.
  Track real incidents in existing task files only when significant or repeated.
- T1/T2/T3/T8: one conditional reference and optional finding, no additional
  routine report. T4/T5: D stays small and case evidence accompanies grades.
  T6/T7: M exposes a review omission. Recheck with G on the next replay.
  T9: reuse scenario extraction and existing evidence. Main AI must measure
  overhead on comparable runs before claiming time, token or cost savings.
- G7/T10: deferred to D and its follow-up. Main AI will check handoff,
  duplicate worktrees and manual steps with fixtures before live use.

Independent source review by /root/e_audit confirmed stale comparison,
control and A-M documentation fixes. The reviewer did not execute tests.
Main AI retained the unknown-model limitation and descriptive report scope.
Local uncommitted E revision is SHA256 truncated to 16 hex characters over
each relative path, NUL, LF-normalized content, NUL in this order:
skills/ecc-work/SKILL.md, skills/ecc-work/references/evaluation.md,
tests/scenario.js, tests/feature-verification.scenarios.md, tests/evaluate.js,
tests/evaluation.test.js, tests/completion.test.js. Roadmap excluded.

## E evidence (archived)
| ID | Check | Expected | Authority | Status | Revision | Source | Observed |
| --- | --- | --- | --- | --- | --- | --- | --- |
| E1 | Comparison controls | Reject incompatible inputs | Local Node | passed | 58662987ab2ff0b1 | test | 103 tests passed across seven suites including 11 evaluation tests |
| E2 | Recurring misses | Hold unsupported intervention | Read-only simulations | passed | 58662987ab2ff0b1 | demo | G and M repeated, unknown model blocked adoption |
| E3 | Matrix audit | Keep deferred items visible | Local plan | passed | 58662987ab2ff0b1 | inspection | Seven gaps and ten simplifications reviewed, G7 and T10 open |
| Review | Independent source review | Resolve comparison defects | Read-only | passed | 58662987ab2ff0b1 | review | e_audit confirmed fixes, real improvement remains unproven |
| Detection | Compare base1 trial1 | Refuse unknown model | Local Node | passed | 58662987ab2ff0b1 | test | Exit 2 inconclusive, no workflow promotion |

## D handoff · 2026-12-22

One coordinator loads optional adapters on demand for either workflow.
A handles direct or sequential steps. C requires verified supervision,
fresh bounded assignments and isolated independent work. The helper
previews actions. The coordinator owns execution and reconciliation.
No auto-publication. The local baseline passed 110 tests. Final run passed
120 across nine suites, no skips. Integration JS line coverage ranged from
84.47% to 100%. No DB, hooks, application changes or external writes.

d_scope flagged provenance, uncertain refs, scope approval, duplicate
attempts and partial merges. d_review rechecked the fixes for unverified
setup, ticket binding and incomplete handoff. A later failing test also
caught unrelated proof in draft text. The final renderer filters it.

Artifact 4263fb5ba3f3c90a uses the first 16 hex digits of SHA-256 over
each personal-ecc-relative path, NUL, LF-normalized UTF-8 content, NUL.
Order: README.md, instructions.md, skills/ecc-work/SKILL.md,
skills/bug-work/SKILL.md, integrations files sorted by name, then
tests/integrations.test.js. Roadmap excluded.

### Remaining field validation · main AI on next authorized task

- [ ] Verify real issue, comment decisions and permitted attachment/history
  access. Authentication succeeded via user settings. No ticket opened.
- [x] 2026-12-23: user confirmed test-input master/beta and tutor-client
  main/develop. Both test-input refs verified remotely. Orca now also lists
  client-noibo, noibo and teacher.
- [x] 2026-12-23: tutor-client now registered in Orca. Remote main and
  develop verified. Local setup tested with npm ci, Vite, Vitest and vue-tsc
  in a temporary directory. Recheck remote tips before each delivery.
- [ ] Verify real creation, setup, reuse and interrupted resume without
  duplicates. Check C dispatch, read, stop and recovery under supervision.
- [ ] Verify integrated behavior across real revisions, merge receipts and
  Jira handoff only under user authority. Measure G7/T10 against comparable
  work. No savings claimed. E remains separate from bug-work.

## ECC evidence
| ID | Check | Expected | Authority | Status | Revision | Source | Observed |
| --- | --- | --- | --- | --- | --- | --- | --- |
| D0 | Routing | Optional providers | Local | passed | 4263fb5ba3f3c90a | inspection | Both workflow entries reuse the bootstrap and task record |
| D1 | Intake | Preserve named issue boundary | Local fixtures | passed | 4263fb5ba3f3c90a | test | Site guard, paged comments and access limits exercised |
| D2 | Workspace | Live base and reviewed setup | Read only | passed | 4263fb5ba3f3c90a | demo | DEMO-42 admin preview selected origin/master and skip |
| D3 | Draft | Hold incomplete results | Local fixtures | passed | 4263fb5ba3f3c90a | test | Missing review, summary and tester steps block proposal |
| D4 | Coordination | Gate C and reconcile partial work | Local fixtures | passed | 4263fb5ba3f3c90a | test | Mode fallback and interrupted two-repo draft checked |
| Review | Independent inspection | Resolve three findings | Read only | passed | 4263fb5ba3f3c90a | review | d_review confirmed fixes before final display hardening |
| Detection | Wrong ticket proof | Suppress unrelated evidence | Local Node | passed | 4263fb5ba3f3c90a | test | D4 failed before renderer fix and passed after |

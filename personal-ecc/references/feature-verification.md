# Feature verification

For opted-in Laragon worktrees, record the verified local target and distinguish
the standalone synthetic probe from application evidence. Require the matching
schema, actual writer, fresh reader and consumer before claiming compatibility.
An unavailable provider leaves that check pending.

Keep the evidence record in the existing feature file. Use
[database policy](database-policy.md) before
database work. Keep authorized actions and stage limits unchanged.

## Scope review before implementation

For material risks, derive the expected outcomes twice. The planner traces
forward from the request. A permitted independent non-author traces backward
from consumers to inputs using the original request, contracts and source.
1. **Derive separately.** Use a fresh reviewer without inherited planning
   history (`fork_turns="none"` where supported). Include the original user
   requirements, approved decisions, baseline, relevant source access and
   permission limits. Ask for outcomes, evidence, proposed checks and gaps.
   Exclude the planner's draft, suggested answers, new tests and any task
   file or packet revealing them. Extract approved facts when co-located.
2. **Compare after return.** The main AI records the reviewer's initial findings
   in the existing feature file before sharing the draft. Reconcile both lists
   against source and requirements. Give implementers and later test reviewers
   the reconciled criteria. Reuse equivalent review only on unchanged scope.

If the reviewer already saw the draft, use a fresh reviewer when permitted.
Otherwise label the review as informed, not independent scope discovery.
In direct mode or without a clean reviewer, do the reverse trace yourself,
disclose the limit and keep independent scope review pending. Respect stage
and delegation limits.

In the existing feature file compare every requested change and affected
consumer against the draft, including previously stored inputs and new writes
where relevant. For each, identify the expected result after transformation
and at the consumer. Ask what could go wrong while every listed check passes.
Add missing criteria and assertions before coding. Record corrections or why
an apparent gap does not apply. Keep inaccessible paths and blocked checks
visible. Hold only work that depends on unresolved business decisions.
When reporting the plan, distinguish required outcomes from optional design
changes. Do not assume a consumer rewrite. Give implementers and later test
reviewers the reconciled criteria. State which diff changes reopen scope,
including newly reached consumers. Repeat scope review for changed paths in
the actual diff before acceptance. Review the resulting tests separately.
Keep unrelated local edits focused.

## Feature checks across transformations

Apply this during feature planning, TDD, verification and review, including
direct work. Keep the following details in the existing criterion rows or short
prose. One check may cover several risks. For a local change with no relevant
boundary, a focused assertion on the observable result can suffice.

**F5.** Before writing tests, derive the smallest required path from the
approved outcome and risk with the scope reviewer when applicable. Keep it
in the same criterion. Separate write ownership from dependencies. Reconcile
actual components in order, replacements, final assertion, environment and
run receipt for each observation. Apply [execution evidence](../skills/newpear-work/references/projects.md#execution-evidence)
even for manual runs. Inspect the real setup for intercepts,
caches, fakes or disconnected runs before trusting a reported pass. A label
or digest cannot verify truth. Never concatenate isolated runs to claim a
single interaction. Keep narrower proof and block only the unsupported
claim and dependent delivery. Do not weaken criteria to match available access.

| Claim | Sufficient path example | Insufficient alone |
|---|---|---|
| Render supplied receipt | UI renders fixture exactly | Fixture existence |
| BE v3 preserves code through UI | Actual approved API v3 response through FE to displayed code | Intercepted browser route |
| Stored payload reaches sender | Writer, matching isolated MySQL, fresh reader, sender arguments | Cached model or write success |
| Scheduled effect | Queue, worker, observed handler result | Enqueue receipt |
| Export compatibility | Generated artifact read by intended consumer | Export button or request |

After a dependency change recheck its affected path, versions and review.
When live integration is outside the agreed claim, identify it as unverified
without imposing extra infrastructure. Accept authorized peer evidence only
after inspecting its provenance and matching the actual required path.

1. **Trace before choosing tests.** Follow representative inputs through actual
   writers, transformations, storage or transport, readers and downstream consumers
   to the affected observable result. Include delayed work and old stored inputs
   when relevant. Identify implicit dependencies from source, such as type,
   order, precision, encoding, missing values, timezone or cache freshness.
   Distinguish what the existing consumer needs from incidental implementation
   details. Compare the proposed and actual diff with this path.
2. **Review the plan before coding.** Cover the requested behavior, preservation
   of affected flows and interactions that can change either. For each material
   risk, name a plausible wrong outcome, realistic input that exposes it, the
   component that could cause it and the assertion that would fail. Derive
   expected results independently from the agreed contract or established
   behavior. Explicitly pair each new requirement and each preservation
   criterion with its own expected result, even in a shared test. Avoid
   computing them with the same transformation under test.
   If the wrong outcome could still pass, improve the check before relying on it.
3. **Exercise the relevant path.** Use the smallest test that includes the
   component whose behavior matters. Compare the actual test environment with
   relevant runtime semantics (engine/version, schema, casts, configuration or
   service behavior). Explain significant differences. Mock unrelated effects
   after observing the required output. A mock, in-memory shortcut or substitute
   that bypasses a suspected transformation proves only the narrower behavior.
   For persistence risks write via the application, read afresh through the
   actual reader without reusing the original instance or cached result, then
   exercise the consuming flow. For exports inspect the produced artifact as
   consumed. Check the final values or effects even when intermediate checks pass.
4. **Challenge the evidence before acceptance.** Workers self-check and the
   main AI or reviewer independently inspects the actual test setup, assertions
   and run evidence on the integrated revision. Ask which assertion would fail
   for the identified regression. Use a relevant observed failure when available,
   distinguish reasoning from a run, and revisit tests for newly affected paths.
   Passing test counts, coverage, mock calls or successful writes alone cannot
   establish downstream correctness.
5. **Respect execution limits.** Design the needed check even when blocked.
   During implementation write it where feasible, keep permitted narrower results,
   and record the actual path, substitutes, expected versus observed outcome,
   environment, revision and status per criterion. For missing evidence state
   what remains unverified, why and the next safe check. Report implementation
   separately from verification. A required blocked, failed or unrun check
   prevents full verification. Plan-only stays unexecuted. Never switch targets,
   expand worker permissions or provision infrastructure without authority.

For example, when adding context to a scheduled job, use distinct synthetic
values in normal application order. Verify compatibility with previously stored
jobs and create a new job via the changed writer. Check context on the new job,
the stored representation where the old reader depends on it, and the exact
argument sequence produced by that reader after a fresh read, before external
delivery. Do not assume JSON object key order is guaranteed. An unordered
field comparison can miss a positional swap. Manually shuffling keys neither
proves a storage round trip nor is required to test it.

## Independent feature test review and detection evidence

For material risks (for example, a silent wrong result across a shared boundary),
apply both checks below. A local low-risk assertion needs only proportionate
inspection. Keep existing plan-only, direct/no-agent, bug-stage and permission
limits. This procedure adds no runtime gate or approval step.

**Demonstrate detection during authorized verification.** For each important
failure, predict the wrong observable value and the assertion that should catch
it. Reuse relevant TDD or regression evidence first. When feasible and authorized:

1. Run the same focused test on a known faulty revision and the integrated
   correction with comparable inputs, environment and dependencies. For preserved
   behavior include the working baseline when available. An old version need
   not support a new requirement. Missing APIs or setup errors do not demonstrate
   detection of a specific downstream defect.
2. If no faulty version is available, a minimal realistic fault in an isolated
   disposable copy can exercise the relevant path. Keep the test, expected result
   and normal input fixed. Never inject faults into the working tree, shared
   systems or real data. Avoid external delivery. Discard only the temporary
   resources created for this check. A synthetic experiment proves only what
   it exercised. Do not require mutation tooling or a fabricated failure.
3. Credit detection only if the bad case reaches the predicted assertion and
   fails for the expected reason, and the correct case passes. A pass despite
   the observed defect is a missed regression. Fix coverage and repeat the
   comparison. An unrelated failure, unavailable run or noncomparable setup
   leaves detection unproven. Record the specific reason and next safe check.
   Keep a passing functional run distinct from proof of detection. Do not
   downgrade unrelated checks or claim an unexecuted comparison succeeded.

**Obtain independent review before claiming review coverage.** For material
feature risks assign a read-only reviewer agent who authored neither the change
nor its tests, when allowed and available. An existing independent code reviewer
can do both jobs. Provide the agreed requirements, original behavior, affected
consumers, exact candidate diff, tests, environment and relevant run evidence.
Have the reviewer derive expected outcomes from requirements and old flows
before comparing with the author's assertions. Ask for a concrete defect that
could survive, the assertion and path that catch it or the gap, and the scope
of any observed failure. Inspect mocks, fixture realism and stale evidence.
Do not require a finding when the evidence is sufficient.

The main AI reconciles findings, corrects in-scope gaps and obtains fresh
applicable review and checks after relevant changes. Record reviewer identity,
revision, finding, resolution and residual gaps in the feature file. When
delegation is prohibited or unavailable, do a separate critical self-check,
label independence unavailable and keep any required independent review pending.
Never turn self-review into independent approval. No reviewer gains execution
or DB authority. For plan-only work review the proposed checks only.

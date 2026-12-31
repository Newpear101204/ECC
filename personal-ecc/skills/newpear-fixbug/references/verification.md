# Reproduce, compare and recover

## Before the fix

Identify the faulty source state, existing changes and relevant package.
Apply [execution evidence](../../newpear-work/references/projects.md#execution-evidence)
to reproduction and verification separately. A cached red or green leaves
the pair inconclusive. Confirm the same failing behavior and assertion on
both revisions before claiming recovery.

Use [project verification](../../newpear-work/references/projects.md) for
applicable discovery and comparable baseline methods within bug permissions.
Inspect runner, scripts, hooks, test setup, environment and indirect effects
before any allowed run. Skip unsafe commands. Preserve existing work.
Never reset a checkout to manufacture a baseline.

Capture pre-existing failures separately. Prefer the smallest regression test
that exercises the actual failure and asserts the expected business result at
the consumer. Write it first when feasible. Record the failing case, relevant
inputs, expected and observed outcome and source (user, AI or inspection).

| Observation before production edits | Decision |
|---|---|
| Reported symptom reproduced at the intended assertion | Record RED, including the failing value and causal link. Proceed within the approved boundary. |
| Cannot run, setup error, skip or unrelated failure | Preserve the gap and use the blocked path below. Never count these as RED. |
| Unexpected pass or conflicting results | Hold production edits. Check selection, version, fixture, assertion, ordering and intermittent causes. Return to diagnosis until explained. |

For intermittent faults look for a controlled trigger, such as a fixed clock
or scheduled worker interleaving. A single passing retry does not resolve a
race. Never replay real charges, messages or destructive jobs to reproduce it.

For a storage-order fault, write through the real serializer into an authorized
isolated matching engine, reload through the consumer and assert each final
argument at a fake sender. Cover both existing and newly written jobs. A
constructed object or shuffled keys alone cannot prove the storage round trip.

If blocked, provide safe pre-fix steps and prerequisites. When an authorized edit
has sufficient independent causal evidence, proceed with a test and preserve
the missing baseline explicitly unless pre-fix confirmation was required.
Otherwise pause for the missing observation. Never claim observed detection
from static reasoning. Alternative evidence must cover the same required
behavior to close a criterion. Disclose any residual uncertainty.

## After the fix

Repeat the same discriminating check on the integrated patch under comparable
conditions. Check adjacent valid cases, affected consumers and relevant
boundaries. Compare selected IDs, skips, inputs, environment and diagnostics
with baseline. Missing tests, a green exit or matching failure text alone
prove neither recovery nor attribution. Separate user testimony, independently
observed results and inspection. When handing checks to the user give prerequisites,
exact steps or vetted commands, expected values and the failure details needed.
Tie each result to the actual revision, including local edits.

Compare the actual assertion, fixture and path as well as the test name.
If these changed, invalidate affected results and review, including earlier
user confirmation. Re-establish detection with the current discriminating
check against faulty and integrated behavior when safe and authorized.
Never accept a weaker check, a different failure or a dropped consumer.
If a case was legitimately renamed, map the replacement and demonstrate
equivalent behavior before reusing the conclusion.

### Optional comparison of existing ECC captures

When two authorized reports from the shared verify.js exist, the main AI can
check them offline. Use only trusted local files. Obtain the faulty and current
source fingerprints independently from the checked snapshots, including local
edits. Select the expected failing IDs from the diagnosis and regression plan.
Do not copy revisions or choose successful cases from the reports to force a
match. No capture or extra command is required for a manual handoff.

```sh
node personal-ecc/skills/newpear-fixbug/scripts/compare.js before.json after.json FAULTY_REV CURRENT_REV "test-file::case"
```

- Exit 2 means inconclusive, including a target without a failing baseline,
  missing or skipped cases, mismatched revisions or incompatible reports.
- Exit 1 means current failures need triage, including prior debt. Inspect
  the affected scope before attributing a failure.
- Exit 0 means candidate transitions only. Verify the original failure reason,
  unchanged test strength, complete consumer coverage and actual patch manually.
  Report IDs and hashes cannot prove causality, review or user confirmation.

Keep output private. Never execute report content or use it to infer permission.

## Return paths

- Wrong causal hypothesis: return to diagnosis. Incorrect scope or approach:
  replan and seek approval for changed scope. A newly requested behavior
  requires a separate feature decision.
- Implementation error or new regression: trace the cause and fix within
  authority. Test error: prove the contract, correct the assertion and
  demonstrate discrimination again where feasible.
- Existing unrelated debt: report separately. A required failing case still
  blocks completion. Missing tools, permission, unsafe side effects, drift
  or inconsistent results: stop dependent runs and identify the missing proof.
- Review finding or user feedback: verify on the current patch. Correct only
  within ongoing repair authority. Review alone permits no edits. After edits
  invalidate affected results, confirmation and review. Repeat affected checks
  and request fresh confirmation before final review.

Keep the original baseline and a short attempt history. Set finite investigation
and repair budgets before starting, scaled to risk and cost within user limits.
Record the issue, target, revision and consumed attempt before an action.
On interruption, first reconcile any writes, external effects and worker
state using authorized observations. Missing receipts mean unknown outcome.
Do not replay. Record the actual result or the specific evidence needed.
Count each attempt at start. Require new evidence for each retry. Stop on
repeated failure without progress or exhausted budget. Report the blocker and
next decision. Preserve counts across interruptions and phase changes. New
evidence cannot reset an exhausted budget without renewed direction.

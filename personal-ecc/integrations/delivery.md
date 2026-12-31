# Handoff · draft first

Use the current workflow's ordinary evidence and quality checks. Return
one concise draft in the user's language with issue, delivered changes,
criteria satisfied, test and review provenance, affected flows, remaining
gaps and tester steps. Preserve pending verification and blockers. Redact
secrets, raw diagnostic logs and personal records before sharing.

For integrated delivery use these read-only checks from the trusted checkout.
Keep one task record. Main AI supplies item from independently reconciled
scope, never from results. Treat unresolved material inputs as item.gaps
or blocked rows, including when old results exist.

1. Before checks pipe JSON containing item to
   `node personal-ecc/integrations/delivery.js inputs`. Each criterion has
   one writable repo (repeat the ID across repos if shared), source reference,
   expected outcome, requirement version including relevant design decisions,
   ordered required path and contract version including relevant endpoints. Use "not-applicable"
   only for genuinely absent dependencies. Include preservation and detection
   when required. Review is generated for the whole repo. Use stable version
   labels tied to recorded originals, never a mutable URL or "latest".
2. Capture checks[repo][ID] as input **at observation time**, including
   Review, and integration as integration.input for any separate integration.
   These labels track changes, they cannot prove a check ran. Never restamp
   an old result to make it pass. Keep original evidence and review identity.
3. Refresh the accepted item against actual sources before publication and
   again after user merge. Pipe item and observed results to
   `node personal-ecc/integrations/delivery.js draft`. Require readyForMR
   before publication and proposeDevDone after verified merges. Check the
   booleans, not process exit. Missing or legacy bindings hold these actions.
   The main AI must still verify approval, source completeness, actual results
   and authority. The helper makes no external changes.

```json
{
  "item": {"id":"DEMO-42","type":"feature","repos":["admin"],"criteria":[
    {"id":"AC1","repo":"admin","source":"comment 7","expected":"Show Paid for status 1",
     "requirement":"BA-v2/detail-v3","contract":"GET payment v1","status":"settled","path":["ui"]}
  ]},
  "results": [{
    "id":"DEMO-42","repo":"admin","revision":"<exact source commit>","target":"develop",
    "summary":"What changed","tester":"Steps and expected results",
    "required":["AC1","Review"],"gaps":["Review pending"],
    "checks":[{"name":"AC1","input":"<observed AC1 stamp>","status":"passed","revision":"<exact source commit>",
      "expected":"Show Paid for status 1","source":"test","evidence":"Rendered Paid for supplied 1",
      "proof":{"actual":["ui"],"substitutes":["payment-api-v1"],"receipt":"fixture-run-17","execution":"executed"}}],
    "merge":null
  }]
}
```

### Required versus exercised paths

Define each criterion.path before observing results. Use distinct lowercase
step IDs in order (letters, digits, dots, underscores, hyphens). Qualify
provider versions, stages and environment where material. For a real API
through UI use ["payment-api-v1","ui"]. The example above passes only the
local UI check. Changing the required path expires old stamps. No defaults
for legacy records. Reconcile against original sources and reverify.

For every non-Review check record expected from the actual test or inspection
contract at verification time. It must match the settled criterion verbatim.
Check the assertion and observed behavior independently. Missing or changed
expected values block handoff even with matching input stamps. Reconcile old
records from original evidence and rerun if necessary. Never backfill blindly.
Supply source (test, demo or user), evidence,
and proof with actual ordered steps from one observation, substitutes
(empty array when none), and a traceable nonsecret receipt. Use inspection
only for an explicitly static ["inspection"] criterion. Review requires
source "review" and its own evidence. Validate reviewer independence,
receipt, environment and assertions separately. Never copy the required
path into proof without inspecting the run. Any discrepancy blocks acceptance.

Declare item.integrationPath (two or more steps) for multiple writable
repos or a separate required integration check on one repo. Single-repo
checks can otherwise cover external dependencies directly in criterion.path.
An unexpected integration result must be reconciled, never silently dropped.
For test, demo and user observations require proof.execution = executed.
Record cached, unknown or not-run results as gaps. When fixtures, assertions
or runtime inputs are external to the revision, include a concrete version
or digest in each affected criterion's verification field before deriving
stamps. Refresh it on change to invalidate dependent Review and integration.

Use the same proof and source shape on integration. Missing, substituted,
failed or stale required proof holds MR and Dev Done. Resolve active failures
with fresh evidence and preserve history. No new execution authority.

Derive required IDs independently before implementation. Include business
criteria, regression and a Review entry for the applicable review outcome.
Never invent an independent review. Do not infer authority from supplied fields. For
any separate integration supply integration.id (the same ticket), integration.status, integration.evidence and
integration.revisions mapping each repo to the tested source SHA.
For each verified merge provide merge.source, merge.target, merge.receipt
and merge.verified=true only after inspecting the actual merged MR and
resulting target. Uncommitted differences invalidate earlier proof.

Default destination is beta. Use --live-confirmed only after the user
explicitly selects direct live delivery for this scope. Never infer it
from size. Unknown targets block that delivery. Confirm the Git host,
remote and exact source/target per repo. Check existing receipts first.
For full Edutalk feature and bug deliveries, the main AI has standing user
approval to commit only the verified task changes, push the task branch
and create the MR after required checks and review. Reuse matching MRs.
Return MR links and stop for the user to merge personally. Never merge,
delegate a merge, enqueue auto-merge, push directly to a target, force or
deploy. Outside this scope keep drafts until authorized.

On supervised resume verify all relevant merges, revisions, checks and
approvals. Refresh the exact ticket and available transitions. If eligible
and still needed, use the authorized Jira provider to transition to Dev Done
once under the same standing approval. Comments require separate permission.
Confirm by reading back. If unavailable, denied or uncertain, retain the draft, identify the
gap and do not retry blindly. No Telegram, reassignment or automatic closure.

# Handoff · draft first

Use the current workflow's ordinary evidence and quality checks. Return
one concise draft in the user's language with issue, delivered changes,
criteria satisfied, test and review provenance, affected flows, remaining
gaps and tester steps. Preserve pending verification and blockers. Redact
secrets, raw diagnostic logs and personal records before sharing.

For structured results pipe trusted coordinator JSON via stdin to
`node personal-ecc/integrations/delivery.js draft`. No new task file required.
This optional deterministic check is a drafting aid only. Confirm scope,
authority and evidence independently. The adapter accepts this shape:

```json
{
  "item": {"id":"DEMO-42","type":"feature","repos":["admin"]},
  "results": [{
    "id":"DEMO-42","repo":"admin","revision":"<exact source commit>","target":"develop",
    "summary":"What changed","tester":"Steps and expected results",
    "required":["AC1","Review"],"gaps":["Review pending"],
    "checks":[{"name":"AC1","status":"passed","revision":"<exact source commit>","evidence":"Observed result"}],
    "merge":null
  }]
}
```

Derive required IDs independently before implementation. Include business
criteria, regression and a Review entry for the applicable review outcome.
Never invent an independent review. Do not infer authority from supplied fields. For
multiple repos supply integration.id (the same ticket), integration.status, integration.evidence and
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
once under the same standing approval. No repeat prompt is needed even if
the offline draft mentions approval. Comments require separate permission.
Confirm by reading back. If unavailable, denied or uncertain, retain the draft, identify the
gap and do not retry blindly. No Telegram, reassignment or automatic closure.

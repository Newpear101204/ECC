# NewPear verification N1

Scope: Work and Fixbug only. Preserve permissions, independent review and existing delivery gates.
Trace runner capture through comparison, criterion evidence and integration to delivery.
Require actual execution, current inputs and one observable path. Hold ambiguous or stale results.
Validate with local synthetic Node tests, lint and independent review. No project services or DB.
Status: N1 implemented. N2 and later deferred. No changes to run permissions.
Revision is a SHA-256 prefix over sorted changed paths and contents including
the new capture test, excluding this plan. Local synthetic checks only.
Excluded worktree DB and Docker suites. No business application exercised.
ID-only tables check structure. Use --inputs to enforce required paths.
Runner output still requires inspection for undisclosed replay.

## ECC evidence
| ID | Check | Expected | Authority | Status | Revision | Source | Observed |
|---|---|---|---|---|---|---|---|
| Capture | Compare mixed and legacy reports | No false recovery | Local | passed | b969a275fcce4f4d | test | Ambiguous execution held on both sides [execution=executed] |
| Delivery | Change inputs and proof | Hold unsupported passes | Local | passed | b969a275fcce4f4d | test | Stale fixture stamp and cached integration rejected [execution=executed] |
| Regression | Local non-worktree suites and lint | No failures | Local | passed | b969a275fcce4f4d | test | 161 passed, zero skipped, ESLint clean [execution=executed] |
| Review | Independent inspection | Resolve material issues | Read only | passed | b969a275fcce4f4d | review | Reviewer confirmed static markers, duplicate keys and runner cache handling [static] |

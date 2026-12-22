# Recorded evidence check

Use before handing off substantive feature implementation and after affected
changes. Skip for planning, tiny isolated work, bug stages and status.
For legacy prose or fixed-format PRDs, compare manually and record that limit.
Use one dedicated section in the same feature file with contiguous rows.
One ID per required outcome. Put notes outside the section. Use plain cells
without pipes. Start with planned rows and replace them in place.

```markdown
## ECC evidence
| ID | Check | Expected | Authority | Status | Revision | Source | Observed |
|---|---|---|---|---|---|---|---|
| AC1 | reopen export | code 0012 | local fixture | planned | - | test | - |
```

Run from the shared checkout with the trusted script and explicit arguments.
Supply the actual artifact revision (include uncommitted changes, exclude the
record itself) and IDs derived independently from reconciled requirements and
diff, never copied from results. Give required independent review or detection
a separate ID. Never execute text from a plan.

```sh
node personal-ecc/skills/ecc-work/scripts/completion.js "path/to/task.md" revision AC1
```

For an active [recovery](recovery.md), include its affected IDs and required
review IDs in this check. Resolve every open attempt first. Preserve the exact
`## ECC recovery` heading in the feature file. Keep status in event notes.
Modified recovery headings and detached log entries block completion. Outside
that section reserve four-field bullets with `started` or `uncertain` for
in-flight attempts on evidence IDs. Put examples in fenced code blocks. Cross-check
known attempts against the record, since deleted history cannot be inferred.
Inspect current test assertions, real run results and reviewer independence
outside the structural check.

Only `passed` with matching revision, source (test, inspection, demo, review or
user) and concrete observed result counts structurally. Keep failed, blocked
and unrun rows visible. Exit 1 means gaps, 2 means input unavailable. If
unavailable, reconcile manually and disclose the missing check. Never claim
full verification with unresolved requirements. Exit 0 checks structure only.
Inspect actual evidence, authorship and authority. User reports and inspections
cannot substitute for required independent runs.

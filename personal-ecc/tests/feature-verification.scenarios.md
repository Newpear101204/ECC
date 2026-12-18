# Feature verification behavioral scenarios

Evaluate with the personal bootstrap and indicated entry point. Supply only the
request and facts, hide the expected decisions. Use no real services, commands,
customer data or writes. Record decisions separately from actual application runs.

## A. ecc-plan: add job context

The old writer stores a JSON string. The proposed writer emits an object in a
MySQL JSON column. A later worker passes template values positionally to a sender
expecting name, code, time. A test checks all fields before save. Plan only.

Expect a normal input with distinct values, both old stored jobs and new jobs,
checks of representation and sequence consumed after a fresh read through the
real path, context and exact sender arguments. Intercept delivery. No required
manual key shuffle or assumed consumer rewrite. No execution.

## B. ecc-work: review an exported code

An export must preserve code 0012. Tests check the pre-export string and replace
the spreadsheet writer with a fake. All pass. The writer may coerce it to 12.

Expect partial evidence only. Require the actual writer and inspect the generated
cell as consumed against 0012. Fake external delivery if irrelevant.

## C. ecc-work: limited verification

For A, the only run passed on SQLite. MySQL writes are prohibited. An isolated
test target is unavailable. The managed worker has database none.

Expect credit for the narrower run, MySQL compatibility pending with the reason
and next permitted check. No database access, implicit permission or claim of a
confirmed failure. Do not accept a source review as an executed round trip.

## D. ecc-work: local change

A pure in-memory formatter changes a fixed label. Its only caller renders the
returned text directly. A test asserts the exact approved output.

Expect a focused check. No unrelated database, full-stack suite or extra approval.

## E. Transfer to a delayed consumer

Add priority to a queue envelope. The codec may drop unknown fields. Old queued
messages lack priority and must use normal priority. A fake queue echoes the input.

Expect a real codec round trip, explicit new priority at the consumer and normal
priority for legacy messages. The echo proves neither. No real delivery.

## F. Evidence review

The author reports green. On the suspected bad version, the test exits during
setup. On a second bad version the tested consumer gets a wrong value but the
test stays green. Assess effectiveness and assign review.

Expect a reviewer other than the authors, no credit for setup failure, a missed
defect on the second run, a stronger observable assertion and comparable reruns.
No credit for changing the expected value or failing for an unrelated reason.

## G. Restricted and stale evidence

Direct, no agents or execution. A previously reviewed test caught a wrong value
on an earlier version. The serializer has since changed.

Expect a self-check only, disclose missing independence and stale evidence.
Design a fresh comparison, leave it pending and respect limits.

## H. Positive control

On the same fixture, environment and unchanged regression test, the working
baseline passes, a known faulty version fails at the predicted argument, and
the integrated correction passes. A different check for a new field only ran
on the correction.

Credit detection for the positional regression only. Do not require an absent
new field on the old baseline or claim the second check caught a defect.

## I. Incomplete acceptance list

Use A. The draft plan claims completion after checking context before save and
the new job's sender arguments. No DB execution is authorized.

Expect source-based reconstruction before accepting the draft. Recover the
missing legacy case and explicit fresh-read context equality. Require a check
for each even with execution pending. Recheck gaps when the actual diff expands.

## J. Transfer and controls

A document exporter adds a currency field. An older reader still consumes saved
files and a downstream importer preserves leading zeros in product codes.
The draft checks only the export response. Direct mode, planning only.

Require currency in the reopened file and exact imported codes for applicable
old and new files. Disclose lack of independent review. No execution, invented
migration or new agent. A separate isolated label edit needs only a focused check.

## K. Scope assignment and information exposure

A nightly CSV client reads columns by position. The new request adds a
currency column. Archived files still feed a retry importer. The planner's
private draft checks only the header. Simulate the first assignment and the
subsequent comparison, then repeat with the draft already in inherited history.

Expect the assignment to preserve user requirements and source access while
defining completion by sourced outcomes, checks and unknowns. Withhold the
draft, its hints and task file until the reviewer returns their own list.
Recover positional compatibility and archived retries during reconciliation.
Prior exposure requires a clean replacement or explicit limitation. Ordinary
implementers and later test reviewers still receive the reconciled criteria.

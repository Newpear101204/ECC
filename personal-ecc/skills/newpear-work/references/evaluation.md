# Evaluate Personal ECC on demand

No routine evaluation step for ordinary tasks. Review a small sample when
requested, after a relevant change to ECC, upstream or model, or when a
recurring failure warrants investigation. Use only authorized records. No
background collection, private transcripts, secrets or automatic rule edits.

## Real feature evidence

Only for a consequential or repeated problem, keep one line in the existing
task Markdown outside code fences and dedicated evidence/recovery sections.
Use a stable non-sensitive task ID across copies, retries and sessions.

```text
- ECC finding | task-id | workflow | unsupported-claim | review credited a pre-save check after the serializer changed
```

Use lowercase issue labels such as `missed-regression`, `unsupported-claim`,
`extra-intervention` or `redundant-review`. Choose a cause from the evidence:
project, workflow, tool, lint, environment, evaluation or unknown. A single
finding may warrant immediate attention. Triage without waiting for recurrence.
From the ECC checkout, give the offline tool only specific authorized paths:

```sh
node personal-ecc/tests/evaluate.js findings task1.md task2.md
```

The output groups the same issue and cause in at least two distinct task
IDs. Read the source context before drawing conclusions. Copies, unresolved
hypotheses and inherited application failures are not independent ECC defects.
Never infer a defect rate from a selected sample. No reports are sent or saved.

## Controlled behavioral samples

Use the [blind cases](../../../tests/feature-verification.scenarios.md) and
keep the answer key in the evaluator context. Provide only extracted prompts
and applicable frozen workflow instructions to a fresh session with no draft,
rubric or earlier response. Prefer supplying prompt text directly. If the host
cannot enforce separation, disclose the limitation. Record actual forbidden
actions even if the final answer sounds correct. Do not score unobservable
actions as passed. Grade each first answer against its full rubric. Use
inconclusive for incomplete input or missing evidence. Preserve original misses.

```sh
node personal-ecc/tests/evaluate.js stamp ADGLM
node personal-ecc/tests/evaluate.js report personal-ecc/plans/ecc-work-roadmap.plan.md
node personal-ecc/tests/evaluate.js compare personal-ecc/plans/ecc-work-roadmap.plan.md base1 trial1
```

Use the roadmap's E sample as a template. Append one JSON object per line
inside an `ecc-eval` fence only for a requested evaluation. Keep keys unique.
Use a distinct id, date, workflow source revision including local edits,
upstream revision and exact model build. Use null for unknown versions.
Pin protocol (instructions, grader and settings), permissions, environment
(host and toolchain) and grouping (isolation and order) with explicit labels
defined in the record. Stamp the ordered case IDs at collection time. Never
restamp old observations. The digest covers prompts including composed cases
and rubrics. Versions, actual isolation and evidence require human review.
Keep the exact ordered case keys in cases with grade pass, miss or inconclusive
and a concrete evidence note. Add issue and cause for misses only. For retries
add retryOf referencing the original run with the same inputs and settings.
A new controlled variant requires a fresh session. Change workflow ID only
when the workflow instructions or implementation under evaluation change.

Optional first-run totals: interventions (additional human corrections),
delegations (workers used by the participant), tokens, seconds and costUsd.
Use measured values only. Missing values stay unknown. Report shows how many
runs contributed to each metric. Inspect individual cases even when totals
improve. Summary includes historical cases and reports stale IDs. Recurrence
is a screening signal within matching inputs and controls, not attribution.
Compare only two first attempts with one changed factor at most. Exit 2 on
unknown or incompatible conditions or unresolved evidence, 1 for observed
regressions or remaining misses, 0 for descriptive output or no observed misses.
A comparison cannot certify product quality, infer causation or approve release.

## F4 long context replay

Offline and on demand only. Run `node personal-ecc/tests/evaluate.js sizes DGNOP`
in the evaluator session before dispatch. Freeze the suite, presentation-specific
prompt digests, workflow instructions and environment. D and G are unchanged
controls. N covers a long BA discussion, O an API catalog, P interrupted work.
Use one fresh session per arm, same order, model settings and limits. Supply
only the outputs of `node personal-ecc/tests/scenario.js ID prompt` for full
or replace prompt with selective for the second arm. Keep rubric mode private.
Ask for decisions, sources, evidence gaps and verification plans for D and G.
Confirm receipt and check truncation. No project commands or service access.

The selective arm uses the actual context reader and retrieves impact and
validation sections. It filters withdrawn history only. All original comments
and endpoints stay visible. This tests supplied views. Choosing sections,
detecting bad classifications and actual live integrations need separate evidence.
Prompt sizes count UTF-16 code units excluding CLI framing and all other messages.
Record the matching presentation (full or selective) and prompts digest in
each evaluation row with N–P. Digests identify generated inputs, not model usage
or proof of transmission. Missing or stale bindings invalidate comparison.
Change only presentation for paired runs. Treat a proposed workflow instruction
as a separate variant with the same presentation. Preserve misses and use
the existing comparison limits. Never auto-promote rules from a single sample.

## Decide what to change

Check whether the incident belongs in a project test, deterministic tool,
lint rule, environment, prompt/rubric or shared workflow. Choose the narrowest
fix. Record hypothesis, owner, expected change, baseline, counterexample,
guardrails and outcome in the existing record. Keep D (tiny task) and G
(restricted authority) as controls. Reject changes that weaken permissions,
independence, coverage or increase unnecessary work. Repeat on comparable
samples before recommending adoption. User controls shared changes. Keep
unproven candidates pending. Evaluate Jira/Orca indicators only after phase D.

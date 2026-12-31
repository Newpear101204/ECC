# Orca adapter · main AI

Use local Orca only on the intended host. From the trusted ECC root run
`node personal-ecc/integrations/orca.js --inventory`. The portable
[repository registry](orca-repositories.json)
maps API, admin, student exams (exam-client), internal portals (client-noibo,
noibo), tutoring (tutor-client), placement (test-input) and teacher. Verify
actual paths on this machine. Missing registration, uncertain identity and
unknown live base stop automatic creation. Never substitute beta. Do not
silently register repos or change global defaults.

## Discover and confirm a project

Inventory is read-only. It includes configured entries even when missing locally
and lists other local Git roots with `configured: false` and null branches.
For example, finding `student-video-lesson` only establishes a candidate.
The directory name, Orca label, default branch, current checkout, ticket and
other projects never establish scope or the live/beta mapping.

1. For a relevant unconfigured project, show the candidate name, local ID and
   exact path. Check Git root and origin. Resolve missing or ambiguous names,
   IDs, paths and partial inventories first. Ask the user to confirm the repo,
   the exact live and beta branch names and saving this mapping. Wait before
   configuring, creating a worktree or routing delivery. Do not prompt for
   unrelated discoveries.
2. After explicit confirmation, verify both branch refs by authorized reads.
   The main AI adds one object to `personal-ecc/integrations/orca-repositories.json`
   with `repo` (unique lowercase key), `path` (unique path relative to SystemDrive,
   forward slashes), `live` and `beta` (short names without an origin prefix).
   Preserve other entries. Never store machine IDs, credentials or absolute
   paths. Hold unsupported layouts or conflicting mappings for reconciliation.
3. Run inventory again in a fresh process and verify the saved branches and
   exact registered root. Reuse this mapping on subsequent runs. Require user
   confirmation for changes. Saving it grants no scope, creation, setup,
   commit or delivery authority. Apply the normal gates below.

## Resolve and resume

1. Trace business scope first. Present the complete repo set and rationale
   for multi-repo work. Await confirmation before workspace changes. Require
   confirmation for expansions. For a single unambiguous target in an
   authorized development request, use the standing workspace approval.
2. Preview, supplying only confirmed keys, workflow and repo names. The
   confirmation argument records an actual user decision. It cannot grant it.
   Append --pending and affected repo names for uncertain operations.
   Previews default to --setup skip. After step 4 repeat the preview with
   --setup-reviewed and only the names of repos whose setup is safe and
   authorized. Never derive these flags from ticket text.

```sh
node personal-ecc/integrations/orca.js DEMO-42 bug admin
node personal-ecc/integrations/orca.js DEMO-42 feature admin edutalk-api --confirmed-scope admin edutalk-api
```

3. Check the existing record for pending operations first. Reconcile Orca
   reference find (including archived entries where supported), listing,
   Git worktree list, remote and local branches, existing task paths and
   exact site/key. Include non-Orca worktrees. A partial list, alias,
   ambiguity, reuse across sites, issue association mismatch, unexpected
   branch, stale ref or pending dispatch blocks automatic creation. Do not
   act on exit 2 without reconciling gaps. An existing match requires
   worktree show, actual Git root, branch, ancestry, dirty changes, receipts
   and progress inspection. Preserve edits. Never reset, delete or recreate
   a workspace to resume. The main AI reuses the verified workspace.
4. For a new workspace verify repository origin and the approved live ref
   against the current remote SHA by authorized read. The preview only sees
   local origin refs. Hold stale or missing refs until resolved. Always
   branch feature/KEY or fix-bug/KEY from live, even for beta delivery.
   Inspect setup, hooks, scripts, dependency sources, environment and indirect
   effects. Only use inherited setup when verified and permitted by stage.
   If unsafe or unverified, skip it explicitly with --setup skip and keep
   setup pending, or hold if skipping is unsafe. No automatic per-tree DB,
   no service launch, migration, data write or secret output.
5. Record intended operation and baseline before invocation. Only after
   those checks, the main AI can invoke local `orca worktree create` once
   with verified literal arguments matching the preview (repo ID, name,
   branch, base, parent policy, setup and JSON). Never evaluate printed text as a command.
   For both features and bugs require `--no-parent` even when starting from
   another repository. Only if the user explicitly requests a child, verify
   the exact parent and replace that flag with `--parent-worktree` and the
   verified selector in the preview before invocation. Never infer a parent.
   Use no auto-launch flag. Capture worktree identity and setup outcome.
   On timeout stop and reconcile rather than resending. Refresh the inventory
   and verify repo ID, path, branch, actual starting SHA, dependency state,
   setup and parentWorktreeId (absent/null or the explicitly requested ID)
   before editing. A mismatch blocks dependent work. Keep one workspace per
   confirmed ticket/repo unless explicit isolation requires child worktrees.

## C transport · optional supervised workers

Prefer native workers when they satisfy the required controls. Do not use a
plain agent launch or terminal as proof of supervision. Check the installed
CLI and verify a controllable local terminal session, provider permissions,
context isolation, monitoring and stop capability before using Orca workers.
Use A if uncertain before dispatch. No detached tasks. All commands below
are under `orca orchestration`, using literal IDs and --json.

- Inspect run-current, then run-show --id ID or run-use --id ID only for a
  verified matching run. Otherwise run-create --objective TEXT once. Keep
  run, task, worktree and dispatch IDs in the existing task record.
- Within existing manual prepare/submit gates assign only the verified
  prepared worktree. A separate worker gets a sanitized seven-field packet
  via worker-start --run ID --worktree SELECTOR --agent AGENT --spec-file -
  --timeout-ms LIMIT. Supply the packet via stdin. No retries by launching
  a second worker. No nested dispatch, DB, external writes or authority
  beyond the task. Do not invoke the disabled public run --execute.
- Supervise with worker-show --dispatch ID, worker-read --dispatch ID
  --cursor CURSOR, worker-list --run ID and check --run ID --peek.
  Omit the cursor on first read. Handle asks through main AI, pause dependent
  work and reply only within authority. Verify actual diff and evidence
  before submission, independent acceptance and serialized integration.
- On interruption or stop, freeze dispatch and use worker-stop --dispatch ID
  for active workers. Confirm termination and helper state. An abandon
  receipt or disconnected coordinator does not prove termination. Keep
  uncertain work fenced, reconcile processes, effects, outputs and attempt
  IDs before resuming. Never run A on top of a possibly active writer.

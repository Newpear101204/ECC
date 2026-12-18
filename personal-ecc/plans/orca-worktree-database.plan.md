# Phase 2 — isolated MySQL for Orca worktrees

## Current status — paused by request

Template work stopped before schema creation. Removed only the verified
edutalk-api post-checkout and local archive YAML plus its exclude entry.
Orca hook settings match the original backup, including Composer and the
conditional .env copy. No existing DB, worktree or application settings changed.
Do not treat new worktrees as isolated or resume provisioning without a request.

## Automatic Orca integration

2026-12-17. Only edutalk-api was selected. Orca CLI cannot edit local scripts
and desktop control was unavailable. Verified a repository-local Git initial
checkout hook before Composer and a primary, excluded orca.yaml archive hook.
See the worktree-db README for scope, skip behavior, limitations and removal.
No change to existing Orca scripts, tracked application files or worker rights.

Main AI tested inherited setup and skipped setup on two disposable Orca
worktrees. Distinct Laragon schemas, Composer autoload and PHPUnit on inherited
setup, synthetic legacy/current round trips and dropped context detection passed.
Independent review identified remote Mongo defaults and late environment writes.
Added loopback overrides and moved binding before provisioning. Verified fresh
setup on the second worktree and all four MySQL roles using PHP PDO. Both Orca
removals reported archiveHookRan, both accounts were verified locked, then
only the test stores were purged. Registry empty. Final suite 52 passed,
0 failed, optional Docker skipped. No app boot, real job, migration or beta/live
access. The old setup can copy a shared environment if the Git hook is missing.
An unused standalone fixture outside Git checkout remains after cleanup was blocked.

2026-12-16 · Standalone implementation · personal-ecc/plans/orca-worktree-database.plan.md

## Laragon implementation — current scope

User selected the existing Laragon MySQL Local instance after the standalone
Docker pilot. Preserve project independence. Main AI owns changes to the CLI,
manager, local provider, hook examples, usage docs and tests. No project
registration, beta/live access, external effects or managed worker permission.
Pin the loopback server and client outside Git. Use per-worktree random names
without SQL wildcard characters, restricted accounts and encrypted credentials.
Only fixed lifecycle operations use admin access. Archive locks the account,
purge requires a stopped, owned resource. Preserve Docker registration identity.
Tests first: two real temporary worktrees on local MySQL, synthetic fixture,
cross-access denial, repeat setup, lock/resume, target and provider mismatch,
scoped teardown. Recheck existing workflows and obtain independent review.
Local admin access without password is a host-level limitation, not isolation
from an unrestricted shell. No changes to existing users or databases.

### Current results and handoff

Implemented locally on personal @ 572cb5f70c44d8c4b2369b627332e8d842f92859.
Transfer personal-ecc/worktree-db including mysql-local.js and local-client.js,
both worktree test suites, README, database-policy, feature-verification and
this plan together with the existing uncommitted personal overlay. No commit
or publish. Machine-only config and launcher installed in the user's
.personal-ecc/worktree-db. Reconfigure on each machine, never transfer secrets.
No target application repository selected or registered.

Main AI ran the four Node test files under personal-ecc/tests with coverage,
ECC_TEST_LARAGON_CLIENT set for a real MySQL 8.4.3 local run: 51 passed, zero
failed, Docker integration skipped. New test initially failed for missing
provider. /root/laragon_review flagged interrupted creation and a droppable
ownership table. Moved ownership to a routine, confirmed DROP PROCEDURE denied,
and resumed an injected interruption after locked account creation using the
original ID. Initial injection did not intercept the cached process function,
corrected and reran. Two actual worktrees passed scoped CRUD, independent
access denial, wrong UUID and provider rejection, retention through archive,
fresh legacy/new reads, missing-context detection and scoped purge.

Independent follow-up and main review retain one deliberate safety stop:
an unmarked schema after interruption between CREATE DATABASE and CREATE
PROCEDURE requires manual reconciliation. Never automatically drop or adopt it.
Schema DROP is possible within scoped grants. Use table resets only.
Executed the YAML commands via Windows cmd with synthetic Orca variables on
a real disposable Git worktree. Setup, probe, archive and purge succeeded.
Final registry, matching schemas and tagged accounts all empty. No actual
Orca UI, Navicat UI, project ORM, external effects or production tests run.
Next: choose an opted-in repository, merge hooks without overwriting local
settings and validate its application-specific profile before using real flows.

## Previous Docker scope

The user wants implementation and self-evaluation without the resolved application.
Main AI owns a portable Node CLI, example Orca hooks, documentation and local tests.
Use temporary Git worktrees and synthetic data only. No changes to real project
settings, host installation, beta/live access, managed worker permissions or
application-specific migration assumptions. The initial design below is background.
Use a single Docker MySQL container with no network or published ports and
its own anonymous volume in place of a multi-service Compose project. Keep
the stopped container and its volume on archive. Run the synthetic consumer
through separate MySQL client calls. No Docker on PATH in this session.

Acceptance: real Git registration checks and ownership on path reuse, independent
IDs, repeat setup without data loss, fail closed on missing Docker or mismatched
resources, reversible archive and explicit scoped cleanup. Exercise consumer
assertions against distinct normal inputs, a bad writer and a good writer.
Separate fake-engine evidence from opt-in real MySQL and Orca GUI runs.
First write tests, then implement, then perform independent review and verification.

## Standalone pilot results

Local working tree on the base below. Transfer personal-ecc/worktree-db/ (CLI,
manager, Docker adapter, fixture, example YAML and README), personal-ecc/tests/
worktree-db.test.js and worktree-docker.test.js, this plan and the personal README
link. Not committed, installed into Orca or published. No external project used.

Main AI observed initial missing module, then failing hook and interrupted
creation tests, then two failed pending-state cases before corrections. Read-only
review /root/manager_review identified missing setup path checks, interrupted
provisioning and ambiguous daemon location. Added local context verification,
paired Orca/Git paths, staged ID and exact ownership recovery. Follow-up found
pending reservations could block archive. Main AI corrected it and verified
pending purge fails on uncertain lookup. Hook paths cannot enforce a shell sandbox.

Node 20.20.2 --experimental-test-coverage --test over the two new suites and
setup.test.js + entrypoint-install.test.js: 49 passed, zero failed, one skipped
(11 new passes, 38 existing). All four new runtime files exceeded 93% line
coverage in this run. CLI branch coverage 33%. Real temporary Git worktrees,
Docker doubles, CLI missing-engine refusal and synthetic assertions exercised.
Example YAML parsed, git diff --check clean except existing line-ending notice.
No real MySQL, Docker resource metrics, native Orca setup or archive verified.
Next: establish Docker locally and run the opt-in suite per worktree-db/README.md,
then verify actual Orca lifecycle in a disposable repository before adoption.

## Goal and scope

The user wants one writable test DB for each feature worktree created through
Orca, preserving beta/live restrictions and a lightweight Personal ECC. Pilot
one opted-in application repository on Windows. A worktree is the ownership unit,
not a branch, chat, agent or individual test. No change to the primary checkout's
connection, managed worker permissions or Git worktree behavior. Complexity high
because setup, application connections, external effects and cleanup must agree.

## Evidence and assumptions

- Orca by stablyai 1.4.299. Local configuration parser orca-yaml.js near line 190
  accepts setup, archive and wait-for-setup. [Orca reference](https://orca.dev/docs/model/orca-yaml)
  documents settings, Windows cmd runner, worktree paths and hook sources.
  Setup uses the new checkout's YAML, archive uses primary YAML in the worktree.
  Hook approval, skip and CLI removal without hooks must be handled.
- [Compose projects](https://docs.docker.com/compose/how-tos/project-name/)
  and [internal networks](https://docs.docker.com/reference/compose-file/networks/)
  support separate stacks. Project names alone are not access control.
- Windows host reports 16 GB RAM, 12 logical processors and about 77 GB free
  on C. No docker, podman or mysqld on PATH. WSL listing returned usage only.
  Runtime readiness and concurrent capacity are unknown.
- ECC scripts/lib/orchestration/worktrees.js:101 invokes Git directly.
  No assumption that Orca hooks fire for Git or managed workers. Respect
  personal-ecc/references/database-policy.md and feature-verification.md.
  No access to application sources assumed. Confirm repo, engine version,
  schema source, ORM, queues, test commands and actual sender signature first.

## Proposed milestones

1. Main coordinator verifies Windows runtime, application configuration, supported
   migrations or approved schema-only baseline, engine settings and synthetic
   fixtures. Inventory every reader, writer, cached config and external adapter.
   If missing, stop only dependent work. Do not copy beta/live rows or secrets.
2. Pilot repository owns a proposed compose.test.yaml and test profile.
   Trusted local PowerShell launcher invoked explicitly from Orca repository
   settings on Windows, with automatic setup and wait enabled. Prefer local-only
   for the pilot. After review optionally share orca.yaml in the application.
   Never execute privileged provisioning from untrusted branch scripts.
   Resolve primary and worktree canonical paths and Git identity. Exclude primary
   and unregistered checkouts. Under a lock allocate a random ID per checkout
   generation and persist ownership outside the worktree, with matching resource
   labels. Repeated setup reuses verified resources without reset. Reused paths
   or mismatches require reconciliation. Do not use branch names as deletion keys.
3. Start an ID-scoped Compose project with a pinned MySQL image matching the
   target, private volume, internal-only network and no published DB port.
   No external/shared volumes or fixed global names. Start a disposable test
   runner on demand with only the test profile and scoped credentials. Keep
   provider secrets, real .env, host daemon socket and shared config out.
   Allow only required local services. Fake delivery after capturing arguments.
   Verify network restrictions including host routes. The host AI with unrestricted
   shell is not sandboxed by Compose. Strong enforcement also requires separate
   host permissions and no access to privileged credentials or Docker control.
4. Wait for authenticated readiness with timeout. Verify actual resolved target,
   database, instance and ownership before migrations, seeds, resets or tests.
   Check every connection including background processes. Limit DDL to scoped
   migration jobs, use synthetic data and least privilege for runtime. Capture
   schema version and mark ready only on success. Skipped/failed hooks, cached
   external config or stale identity block DB checks with no fallback. A trusted
   launcher must recheck independently of Orca startup. Explicitly authorize
   future local-only operations separately from plan approval. Managed workers
   remain DB none. Main AI alone coordinates permitted integrated checks.
5. Archive stops only verified owned resources. Keep the volume by default for
   recovery. A separate scoped purge verifies ownership, inactivity and absence
   of pending jobs. Provide list/reconcile for skipped hooks and interrupted
   setup. No automatic broad cleanup or background scheduler. Reopen via
   verified resume, never implicitly reuse an abandoned volume.
6. After pilot, document scoped local permissions and how to invoke the runner
   in database-policy.md only. No extra skill, permanent MCP per branch or
   changes to upstream. Measure cold/warm startup, RAM and disk with one and
   two active worktrees. If too heavy, pause idle stacks first, then evaluate
   a dedicated local server with separate schema and scoped account per worktree.

## Planned evidence and review

All checks pending. Implementation owners and independent non-author review to
be assigned after authorization. Lifecycle and fixture work can proceed independently
once the identity and schema contracts are settled. Integrate before final runs.

| Case | Required result |
|---|---|
| Two concurrent worktrees and repeated setup | Distinct stores, no cross-read/write, other data survives reset and archive, no duplicate initialization |
| Failed startup, skipped hooks, wrong cached target, reused path | No unsafe write or fallback, status blocked. Use synthetic decoys only |
| Previously stored job | Legacy representation remains readable, original exact positional arguments at intercepted sender |
| New job | Normal distinct input through application writer, MySQL and fresh worker read. Context equals supplied value and exact sender arguments match the contract |
| Fault detection | Same test on available faulty and corrected revisions fails at predicted assertion then passes. Setup failures and SQLite results cannot prove MySQL behavior |
| Cleanup and recovery | Skipped archive is discoverable, mismatch refuses deletion, verified purge affects only intended inactive stack |

Record actual versions, outcomes, resource costs and gaps in the feature file.
No setup, test, DB access, changes to permissions or publication authorized here.
Plan reviewed against documentation and repository paths only. Resume from ECC
branch personal at 572cb5f70c44d8c4b2369b627332e8d842f92859 with local personal
workflow changes and this untracked plan. Transfer them together. Application
repository and runtime prerequisites remain to be established before a pilot.

Rollback check: a disposable Orca checkout with setup skipped produced no
DB marker, registry change or generated .env. Removed test worktree and branch.
Verified original setup settings by comparison, without executing Composer.

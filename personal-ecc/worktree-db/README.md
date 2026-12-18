# Worktree databases on Windows

Default backend: Laragon MySQL 8 on 127.0.0.1:3306. Each opted-in linked
worktree receives a random eccwt... schema, a local account (ew...) and a
per-checkout Git marker. No application, shared .env, MCP registration, Docker
or WSL required. Keep the launcher in a trusted checkout. The synthetic probe
does not exercise application code, ORM, queue or real delivery.

## One-time machine setup

Start Laragon. Use Node 20+ and Git. From the shared ECC root in PowerShell:

```powershell
node personal-ecc/worktree-db/cli.js configure "<absolute path to Laragon mysql.exe>"
node personal-ecc/worktree-db/cli.js install-launcher
```

Configuration only supports a trusted, standalone native Windows Laragon instance
with the default local admin login (root with no password). Do not weaken an
existing password to use this pilot. A password-protected instance needs a separate
admin credential integration. Configuration refuses replacement. It records the
server UUID, client path and Windows DPAPI-protected derivation key in the current
user's .personal-ecc/worktree-db/laragon.json. Do not copy this registry between
machines or delete it while stores exist. Reconcile paths and identities after
upgrades. No password is printed by status. The default administrator is available
to other shell processes on this machine. This is not a security sandbox.

## Local edutalk-api integration (disabled)

The Git setup and Orca archive hooks were removed at the user's request.
New worktrees use the original Composer setup, which can copy the primary
.env. Do not assume isolation or enable DB tests. The following describes
the former opt-in configuration for reference only.

The local .git/hooks/post-checkout previously invoked the installed Node executable
with C:/ECC/personal-ecc/worktree-db/cli.js setup-edutalk on initial
branch checkouts directly under ~/orca/workspaces/edutalk-api. This Git
trigger precedes Orca setup, including when setup is skipped. Manual worktrees
in that directory also qualify. Moving the workspace or changing core.hooksPath
requires revalidation. Never use that directory for managed workers.

The adapter validates Git identity and creates a minimal ignored .env without
copying the primary file. The existing Composer hook skips its copy when this
file exists. Read, write, old and activity MySQL roles share one scoped local
schema. MongoDB and Redis point at unused loopback port 1. No migrations,
credentials for other services or business fixtures are installed. Local DB
credentials reside in plaintext in the ignored file. Never share it.

Start Laragon before creation. On any error or missing hook, do not run the
application. The original Orca setup can copy the primary .env if missing.
Run the launcher with setup-edutalk in the owning root to verify the exact
generated file and readiness before authorized tests. Stop on a mismatch.
Check runtime overrides, config cache, other services and destinations
separately. This does not sandbox the application or prevent network access.

The primary's locally excluded /orca.yaml supplied archive. Use --run-hooks
with Orca CLI removal. Confirm archiveHookRan and retain the database until
explicit cleanup. To disable, remove only the installed Personal ECC
post-checkout hook, archive stanza and corresponding .git/info/exclude entry
after accounting for outstanding stores. The original Composer setup remains.

## Generic Orca and Navicat setup

Enable only on a trusted project. Use [the example](orca.example.yaml) for
native Windows local repository settings. Set setup to automatic, agent startup
to wait for setup, and choose local-only for the two hook commands. Alternatively
merge the example into orca.yaml. Preserve existing hooks. The new checkout
supplies setup YAML. The primary supplies archive YAML, running in the linked
root. CLI removal requires --run-hooks. See [Orca settings](https://orca.dev/docs/model/orca-yaml).
The bootstrap does not register projects. Never configure managed worker trees.
Both Orca path variables must match real Git paths for setup. Shell variables
are routing signals, not protection against a user who can spoof them.

In Navicat open a separate local MySQL connection to 127.0.0.1 port 3306
with your authorized local account. Refresh databases and match the exact
database from status. No changes are made to any existing Navicat connection.
A new database starts with no business tables. The ownership procedure ecc_owner
must remain intact. Use synthetic inputs only. No implicit API or app execution.

## Commands

From the worktree root in PowerShell:

```powershell
$db = "$env:USERPROFILE\.personal-ecc\worktree-db\worktree-db.cmd"
& $db status
& $db test
'SELECT DATABASE(), CURRENT_USER()' | & $db sql
```

- setup reserves a random ID, verifies the server and confirms the scoped login.
  Repeating it preserves data. resume unlocks an existing account.
- status verifies ownership and returns database, account and running (unlocked)
  state. test runs a legacy/current probe in separate client calls and detects a
  missing context. It drops only its random probe table.
- sql consumes trusted SQL on stdin as the limited user. Scope covers table
  migrations, indexes, foreign keys and CRUD. No global rights or stored routine,
  view, trigger or event administration. Never drop the entire schema, change the
  marker, or feed a production dump. No automatic project configuration or reset.
- archive locks future logins, retaining the schema. It does not close existing
  sessions or stop Laragon. Close connections before cleanup.
- list reports local ownership records, including pending entries. purge <exact-id>
  irreversibly removes the specific archived store and account after verification.
  Use the owning root if it is still registered. Never purge an unverified target.
- Docker is explicit: prefix actions with --docker for legacy containers. It uses
  MySQL 8.4.5, no networking, and a private volume. Archive stops that container.
  There is no automatic provider fallback.

## Recovery and tests

Commands share a local lock. Retry on contention after the other command finishes.
Reconcile the registry, running processes, per-checkout marker and actual target
before clearing an interrupted lock. Retry the original setup for a reserved
identity. A locked tagged account without a schema can be recovered. Missing or
mismatched ownership markers, unrecognized grants and partial untagged schemas
require manual inspection. Do not automatically adopt or drop an unknown schema.
MySQL DDL is not atomic across the entire lifecycle.

Run node --test personal-ecc/tests/worktree-db.test.js personal-ecc/tests/worktree-docker.test.js
from ECC. Default tests use temporary Git worktrees and doubles. For an authorized
real Laragon run set ECC_TEST_LARAGON_CLIENT to the absolute mysql.exe path only
for that process. It creates temporary schemas and accounts, checks denied
cross-access and cleans up. ECC_RUN_MYSQL=1 separately enables the Docker test.
Check for leftover eccwt... resources after an interrupted real test.

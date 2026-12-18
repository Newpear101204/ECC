# Database policy

Apply before selecting a connection, gathering DB evidence or running a check
that may touch stored data. Task-wide restrictions override every route.
Managed workers have database `none`, including indirect writes, migrations
and fixtures. The main AI must never bypass a task-wide restriction.

## Opted-in Laragon worktrees

For an explicitly authorized local worktree test use the
[worktree DB launcher](../worktree-db/README.md) from that linked root.
Verify the local provider, ownership and readiness first. Only the main AI
may run the authorized synthetic probe and scoped test SQL. Keep lifecycle
administration in the launcher. Archive retains data. Purge requires a specific
disposable target and deletion authority. Never use real customer data, repoint
shared connections or fall back to another server. Application, queue, test
and external delivery permissions remain separate. Managed workers stay DB none.

## Select the Environment Before Access

First establish from explicit user context or nonsecret project connection
evidence that the affected application uses this configured pair. Do not select
these databases for an unrelated project just because its environment is called live or
beta. If the application-to-MCP mapping is unknown, resolve it before querying.
For the user's application confirmed to use these connections:

| User-established environment | MCP server | Data permission |
|---|---|---|
| live / production | `mysql_live` | Read only, always |
| beta / the application's beta testing environment | `mysql_beta` | Read only by default |
| Missing or conflicting environment | None selected | Resolve before querying |

Reuse an explicit environment for the same task across stages and feedback.
Re-evaluate when the user changes the environment or starts another task. Do not
assume every unrelated staging/test project belongs to this beta connection.
Use available project context to match the application and model connection;
if it conflicts with the chosen environment, resolve the mismatch first.
Do not guess from record IDs, table names, or whichever MCP happens to respond.
Ask a focused environment question only when existing context cannot resolve it.

Discover the tools actually available in the current session and their declared
capabilities. A config entry is not proof a server is connected or callable.
Names such as `show_tables`, `describe_table`, and `execute_query` are examples,
not guarantees. If the selected server is unavailable or denies access, report
the exact capability gap and continue independent source analysis. Never fall
back from live to beta, or vice versa. Do not read credentials, edit MCP settings,
or use a shell/direct driver/API to bypass a missing or read-only MCP capability.

## Data Mutation Boundaries

Live data is strictly read only, even if the user requests a write. This includes
indirect writes through APIs, scripts, jobs, procedures, or transactions later
rolled back. Do not propose a different access path to evade this rule.

Beta `INSERT`, `UPDATE`, or `DELETE` requires a proactive, explicit user request
for that operation, a clear target/scope and intended values, plus an available
authorized write-capable tool. "Fix the beta bug", approval of a code plan, or
permission to diagnose/test does not authorize data writes. A proposed data repair
in a plan is not execution permission. Intake/planning/review do not become write
stages; treat an explicitly requested beta data operation as separately authorized
work without silently advancing the bug workflow.

Before an authorized beta write, read the target/preconditions and bound the
expected affected rows. Resolve missing action, predicate, values, or scope before
mutation. Use supported transactions/conditional predicates and recovery measures
appropriate to the operation. Check affected-row counts and read back only the
relevant result. Stop on precondition drift, unexpected scope/counts, or uncertain
outcomes; do not automatically retry a potentially completed write. Preserve
original incident evidence separately from any user-authorized altered state.

An explicit request does not create tool capability: if `execute_query` is read
only, report that limitation without bypassing it. Do not change credentials,
permissions, schema, or run migrations under permission for record-level DML.
Skill instructions govern agent behavior, not DB grants; technical read-only
enforcement must come from the configured server and database account.

## Feature context and verification

For a new or changed feature, use BA/approved requirements to define desired
behavior and source code to establish the existing flow. Trace entry points,
branches, model/query scopes, and callers. If requirements conflict with code,
identify the behavior decision; do not let sampled DB rows settle it.

Database access is a last resort for a specific unresolved fact, not the starting
point for feature design. First search relevant code, configuration, enums,
migrations/seeds, tests, and documentation. Do not survey DB schemas or records
automatically. A justified read might identify an otherwise undocumented catalog
code used by a verified code path; check that the application actually consumes
that table/value before treating it as relevant.

Beta records, including lookup/catalog values, may have been manually edited and
can be inconsistent. Record DB values as observed context, not business rules,
permitted transitions, validation requirements, or the expected result of a test.
Do not redesign the feature to match anomalous rows or promote a sampled ID into
a hardcoded constant. If meaning remains uncertain, keep the decision open and
seek the requirement/owner's clarification.

Before any read, establish the affected application's authorized MCP and intended
environment; do not default to beta or use live as a fallback. Live is strictly
read-only; beta is read-only unless the user explicitly requests a scoped record
mutation and a permitted capability exists. Planning itself never mutates data.
Use a safe, bounded read with necessary columns only. Report the unresolved
question, source searches, environment/time, observation, and limits. If access
is missing, continue independent planning with the dependent fact marked unknown.

This feature policy does not replace bug diagnosis: actual stored values can
establish a reported bug's trigger, while code and requirements still explain
why that trigger produces a defect. Follow the applicable bug workflow for that
separate investigation.

A bounded observation may verify a specific precondition or postcondition of an
already authorized run. Record the expected outcome first, then correlate the
revision, environment, inputs, time and record scope. Reading a row does not
establish that the flow ran. Inspect test connections and side effects first.
Fixture/reset commands require an authorized isolated test target. No fallback
or new permissions. A permitted observation grants no test execution authority.

## Bug evidence

During bug diagnosis, bug planning, fixing, or review, bounded read-only MCP inspection is
allowed within the established bug scope without separate application/test-running
permission. When a reachable branch depends on unknown stored values, inspect the
matching data if the correct MCP is available and access is authorized. Do not stop
at a plausible code explanation. DB-independent bugs need no database query.
Bug skills supply the hypothesis and evidence procedure. Intake only records the
environment, identifiers, and supplied evidence; it does not start DB investigation.

Explain the causal chain with source locations, actual inputs and transformations,
relevant stored values, the failing operation, and the expected-behavior basis.
Keep missing evidence explicit. Reading DB data and tracing branches is not running
the API, reproducing the incident, or verifying a patch. Preserve the user's
ownership of application/test execution and each stage's stopping boundary.

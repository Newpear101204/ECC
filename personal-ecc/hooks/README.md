# NewPear Guard

The classifier runs offline and never executes the proposed command or calls a provider.
The separate Codex adapter is active only on hosts where installed and trusted.
Check the local PreToolUse configuration and hook status. A clone does not install it.
It uses the trusted adjacent ECC checkout's destructive classifier. Changes to
upstream or its environment-specific patterns require a fresh fixture run.

From the checkout root run the synthetic tests with
`node --test personal-ecc/tests/newpear-guard.test.js`.
For one offline example pipe the following JSON to
`node personal-ecc/hooks/newpear-guard.js` on stdin.

    {"tool_name":"Bash","tool_input":{"command":"git status"}}

The API is classify(event). The CLI emits only decision and reason.
Pass (0) leaves existing permissions unchanged. Hold (1) requires review
before execution. Deny (2) is a policy refusal even on identical retries.
These are diagnostic codes, not host hook semantics.

- Recognized shell envelopes include Bash, PowerShell, shell, shell_command
  and exec_command. Inspect both Windows and Bash destructive patterns even
  under Bash. Apply additional rules for owner-only merges, destructive pushes
  and worktree cleanup. For worktree holds verify repository, exact linked
  path, branch, current work, untracked files and user authority separately.
- Recognized MySQL MCP calls use [database policy](../references/database-policy.md).
  Guard never prompts for database access. Recognized reads including
  aggregates, joins, IN, DATE and JSON_EXTRACT pass through to existing permissions. Guard denies
  writes on both live and beta. Unsupported SQL remains blocked in confirm-once.
- Unknown non-shell tools pass through to existing policy. Opaque functions.exec
  and nonempty terminal input are held. Empty polling on a numeric session
  with only known timing or output limits passes. This is a pattern detector, not a sandbox.
  Aliases, nested interpreters, complex quoting, indirect writes through scripts,
  arbitrary API calls and custom MCP names can evade or confuse detection.
  Narrow SQL recognition may hold legitimate complex reads. Never treat pass
  as evidence of safety or proof of database isolation.

## Codex PreToolUse adapter

The adapter is `codex-pre-tool.js confirm-once`. A silent exit
leaves native permissions intact. A denial uses PreToolUse JSON. Never attach
the diagnostic CLI, test-only deny-only mode or a trust bypass. The host
timeout must exceed the 65-second child timeout with startup margin (at least
90 seconds). Verify real timeout behavior before registration. A host that
ignores a failed hook can still proceed.

Only a single non-force Git or explicitly local Orca removal with a literal
absolute Windows path (either slash style) can open the Windows form.
Use a standalone Git removal or Orca worktree rm with --environment local,
--worktree and a path: selector, optionally followed by --json. Quote the
whole path or selector with double quotes for spaces. No shell variables,
loops, forced removal, archive hooks or branch deletion. Verify actual repository, linked target,
clean state and owner authority independently before requesting removal.
The displayed path is lexical, not a filesystem identity check. Relative
paths, bulk pruning, writes, opaque code and unsupported SQL stay stopped.
Never present a different command as equivalent or ask for a code in chat.

The local form displays the request and a fresh six-digit code. Enter it in
that same form and choose Approve once within 60 seconds. Wrong input, Deny,
closing, timeout or unavailable UI stops this request. Every retry requires
fresh confirmation. No approval file, reusable token or chat flag exists.
This is a same-desktop confirmation, not authentication. Software able to
control the desktop or modify the scripts can compromise it. No decision
grants database rights or overrides policy.

N5 accepts routine Git inspection flags, simple PowerShell read expressions,
literal here-string assignments and common newline escapes in data output.
Unreviewable script wrappers remain held. Run the synthetic regression suite
after copying the checkout or changing upstream detection:

    node --test personal-ecc/tests/newpear-guard.test.js personal-ecc/tests/guard-adapter.test.js personal-ecc/tests/guard-hold.test.js personal-ecc/tests/guard-n5.test.js personal-ecc/tests/read-query.test.js

Before activation verify real event names and payloads per host using inert examples.
Check how holds, denied retries, missing modules, timeouts and nonzero exits
are handled. Resolve opaque wrapper routing without broad exceptions. Confirm
opt-in scope, hook coexistence and rollback before any configuration change.

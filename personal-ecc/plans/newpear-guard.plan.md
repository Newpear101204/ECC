# N3 - NewPear Guard

Build a standalone, offline classifier under personal-ecc/hooks using ECC's
destructive command detection plus Windows, Git ownership and MCP routing.
No registration, global settings, DB calls, command execution or N4 activation.
Compare pass, hold and deny against labeled synthetic events. Check repeat
decisions, leakage, malformed data and false positives. Independent review.

## Outcome

N3 offline only. Test suite covers 49 pass, 38 deny and 15 hold examples
plus CLI status, redaction and malformed JSON. All passed. Guard module
line coverage 98.51%, branch coverage 91.94%. ESLint clean.
Independent review caught Windows paths, wrappers and quoted search data.
A follow-up sample of 20 ordinary commands initially held --no-pager diff
and denied clean -nfd. Both now pass with scoped regression checks. No
false denials or holds remain in the final curated pass set. These are
regression measurements, not estimates of production performance.
No host registration, DB access or permission changes. N4 deferred.
See [operational limits](../hooks/README.md) before considering activation.

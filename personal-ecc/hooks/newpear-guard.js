'use strict';

// Offline decision engine only. No host permission grant, state, or command execution.
const { classifyDestructiveCommand } = require('../../scripts/hooks/gateguard-fact-force');
const result = (decision, reason) => ({ decision, reason });
const pass = () => result('pass', 'existing-policy');
const hold = reason => result('hold', reason);
const deny = reason => result('deny', reason);

function database(target, action, input) {
  if (['show_tables','describe_table'].includes(action)) return pass();
  if (action !== 'execute_query' || typeof input.query !== 'string') return hold('database-tool');
  const sql = input.query.trim().replace(/;$/, '').trim();
  if (!sql || sql.length > 32768) return hold('query-shape');
  if (/;|\/\*!|\binto\s+(?:out|dump)file\b/i.test(sql)) return deny('unsafe-query');
  if (/^(?:update|delete|insert)\b/i.test(sql))
    return deny(target + '-write');
  if (/^(?:alter|drop|create|truncate|replace|call|grant|revoke|load|rename|set|execute)\b/i.test(sql))
    return deny('database-mutation');
  return require('./read-query').isReadQuery(sql) ? pass() : hold('query-shape');
}

function provider(name, input) {
  const db = /^mcp__mysql_(live|beta)__(.+)$/.exec(name);
  if (db) return database(db[1], db[2], input);
  if (/^mcp__mysql/.test(name)) return hold('database-tool');
  if (/__(?:merge|accept_merge_request|enable_auto_merge)(?:_|$)/.test(name)) return deny('owner-merge');
  return pass();
}

function commandText(input) {
  const keys = ['command','cmd'].filter(k => Object.hasOwn(input,k));
  if (keys.length !== 1) return null;
  const value = input[keys[0]];
  if (typeof value === 'string') return value;
  if (!Array.isArray(value) || !value.every(v => typeof v === 'string')) return null;
  const wrapper = /(?:^|[\\/])(?:cmd|pwsh|powershell|bash|sh)(?:\.exe)?$/i.test(value[0]);
  if (wrapper) return [value[0].split(/[\\/]/).pop(), ...value.slice(1)].join(' ');
  if (value.some(v => /["'\r\n]/.test(v))) return null;
  return value.map(v => /[\s;&|]/.test(v) ? '"' + v + '"' : v).join(' ');
}

function gitPolicy(text) {
  const git = /^(?:git(?:\.exe)?)\s+((?:(?:-C|--git-dir|--work-tree)\s+\S+\s+|(?:--no-pager|--no-optional-locks|-c\s+core\.fsmonitor=false)\s+|--\S+=\S+\s+)*)(\S+)(.*)$/i.exec(text);
  if (!git) return null;
  const op = git[2].toLowerCase();
  const rest = git[3];
  if (op === 'pull' && !/\s--ff-only(?:\s|$)/.test(rest)) return hold('possible-merge');
  if (op === 'push' && /\s(?:--delete|-d|--mirror|:)\b/.test(rest)) return deny('remote-delete');
  if (op === 'worktree' && /^\s+prune\s+(?:--dry-run|-n)\s*$/.test(rest)) return null;
  if (op === 'merge') return deny('owner-merge');
  if (op === 'push' && /\s(?:--force(?:-with-lease)?(?:=|\s|$)|-[a-z]*f|\+\S)/i.test(rest))
    return deny('force-push');
  if (op === 'worktree' && /^\s+(?:remove|prune)\b/.test(rest))
    return /\s(?:--force|-f+)\b/.test(rest) ? deny('forced-worktree') : hold('verify-worktree');
  return op.startsWith('-') ? hold('git-options') : null;
}

function segmentPolicy(segment) {
  const text = segment.trim().replace(/^\$[\w:.]+\s*=\s*/, '')
    .replace(/^\S*[\\/](?=(?:git|gh|glab|cmd|powershell|pwsh)(?:\.exe)?\s)/i,'');
  if (/^(?:cmd|powershell|pwsh|bash|sh)(?:\.exe)?\s/i.test(text)) return hold('opaque-shell');
  if (/^(?:gh|glab)(?:\.exe)?\s+(?:pr|mr)\s+merge\b/i.test(text)) return deny('owner-merge');
  if (/^(?:rd|rmdir|del|erase)\s+.*\/[sq]\b/i.test(text)) return deny('windows-delete');
  if (/^(?:iex|invoke-expression)\b|^(?:pwsh|powershell)(?:\.exe)?\s+.*-(?:e|enc\w*)\b/i.test(text))
    return hold('dynamic-command');
  return gitPolicy(text);
}

function unwrap(text) {
  const prefix = /^(?:cmd(?:\.exe)?\s+\/c|(?:powershell|pwsh)(?:\.exe)?\s+(?:(?:-NoProfile|-NonInteractive|-ExecutionPolicy\s+\w+)\s+)*-(?:Command|c)|(?:ba)?sh\s+-[a-z]*c)\s+/i;
  if (!prefix.test(text)) return text;
  return text.replace(prefix, '').replace(/^(["'])([\s\S]*)\1$/, '$2');
}

function literalData(body) {
  // Only a single-quoted PowerShell here-string assigned as data. Stop at
  // the first terminator, even when more commands follow on that line.
  return body.replace(/^[ \t]*\$\w+[ \t]*=[ \t]*@'[ \t]*\r?\n[\s\S]*?^'@/gm,'literal');
}

function worktreePolicy(body) {
  // Also catch loop bodies and nested removal commands. Only the exact
  // standalone request can reach confirmation in review-hold.
  if (!/\b(?:orca(?:\.exe)?["']?\s+worktree\s+(?:rm|remove)|git(?:\.exe)?["']?\s+worktree\s+(?:remove|prune))\b/i.test(body))
    return null;
  if (/^git worktree prune (?:--dry-run|-n)$/.test(body.trim())) return null;
  return /(?:^|\s)(?:--force|--delete-branch|--run-hooks|-f+)\b/i.test(body)
    ? deny('forced-worktree') : hold('verify-worktree');
}

function shellPolicy(input) {
  const command = commandText(input);
  if (!command?.trim() || command.length > 32768 || command.includes('\0')) return hold('command-shape');
  // A standalone, case-sensitive Git dry run cannot remove files. No extra tokens.
  if (/^git clean -[fdx]*n[fdx]*$/.test(command.trim())) return pass();
  // Codex can label Windows PowerShell as Bash. Upstream PowerShell also checks Bash.
  if (classifyDestructiveCommand('PowerShell',command).length) return deny('ecc-destructive');
  const body = unwrap(command.trim());
  if (body !== command.trim() && classifyDestructiveCommand('PowerShell',body.replace(/["']$/,'')).length)
    return deny('ecc-destructive');
  // Preserve argument boundaries for quoted paths and literal search text.
  const data = literalData(body);
  const normalized = data.replace(/"([^"\r\n]*)"|'([^'\r\n]*)'/g, (_, double, single) =>
    (double ?? single).replace(/[\s;&|{}()]/g, '_'));
  const decisions = normalized.split(/[;&|{}()\r\n]+/).map(segmentPolicy).filter(Boolean);
  const decision = decisions.find(d => d.decision === 'deny') || decisions[0];
  if (decision?.decision === 'deny') return decision;
  const removal = worktreePolicy(normalized);
  if (removal || decision) return removal || decision;
  const expressions = data.replace(/\$\((?:Get-Date|Get-Location|Get-Culture|Get-ChildItem|Get-Process|Get-Item|Get-Content|Test-Path|Resolve-Path|Join-Path|Split-Path)(?:[ \t]+[\w.\\/: -]+)?\)/gi,'value')
    .replace(/^([ \t]*(?:Write-Output\s+|\[IO\.File\]::(?:AppendAllText|WriteAllText)\())([^\r\n;&|]*)$/gim,
      line => line.replace(/"[^"\r\n]*"/g,s => s.replace(/\x60[rnt]/g,' ')));
  if (/\$\(|\x60/.test(expressions)) return hold('dynamic-command');
  return pass();
}

function classify(event) {
  try {
    const input = event?.tool_input;
    if (typeof event?.tool_name !== 'string' || !event.tool_name.trim() ||
        !input || typeof input !== 'object' || Array.isArray(input)) return hold('event-shape');
    const name = event.tool_name.trim().toLowerCase().replace(/^mcp\./,'mcp__').replaceAll('.','__');
    if (['write_stdin','functions__write_stdin'].includes(name) && input.chars === '' &&
        Number.isSafeInteger(input.session_id) && input.session_id > 0 &&
        Object.keys(input).every(k => ['session_id','chars','yield_time_ms','max_output_tokens'].includes(k)))
      return pass();
    if (['exec','functions__exec','write_stdin','functions__write_stdin'].includes(name))
      return hold('opaque-execution');
    if (name.startsWith('mcp__')) return provider(name,input);
    if (['bash','powershell','pwsh','shell','shell_command','exec_command','functions__exec_command'].includes(name))
      return shellPolicy(input);
    return pass();
  } catch {
    return hold('classification-error');
  }
}

module.exports = { classify };
if (require.main === module) {
  let data = '';
  let oversized = false;
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', chunk => {
    if (data.length + chunk.length > 131072) oversized = true;
    if (!oversized) data += chunk;
  });
  process.stdin.on('end', () => {
    let verdict = hold('event-shape');
    try {
      if (!oversized) verdict = classify(JSON.parse(data));
    } catch { /* Malformed input retains the fixed hold verdict. */ }
    process.stdout.write(JSON.stringify(verdict) + '\n');
    process.exitCode = {pass:0,hold:1,deny:2}[verdict.decision];
  });
}

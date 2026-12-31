'use strict';

const path = require('node:path');
const { classify } = require('./newpear-guard');

// This object is displayed locally, never executed or persisted.
function detailsFor(event, reason) {
  const input = event.tool_input;
  const cwd = input.workdir ?? event.cwd;
  if (typeof cwd !== 'string' || !/^[A-Za-z]:[\\/]/.test(cwd) ||
      /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u.test(cwd) ||
      cwd.length > 240) return null;
  const tool = event.tool_name;
  if (reason !== 'verify-worktree' ||
      !/^(Bash|PowerShell|pwsh|(?:functions(?:\.|__))?exec_command|shell_command|shell)$/i.test(tool))
    return null;
  return worktreeDetails(cwd,tool,input);
}

function removalPath(command) {
  const git = /^git worktree remove ("[^"]+"|[^\s"]+)$/.exec(command);
  if (git) return git[1].replace(/^"|"$/g,'');
  const orca = /^orca worktree rm (?:(--environment local) )?--worktree ("path:[^"]+"|path:[^\s"]+)(?: (--environment local))?(?: --json)?$/.exec(command);
  if (!orca || Boolean(orca[1]) === Boolean(orca[3])) return null;
  return orca[2].replace(/^"|"$/g,'').slice(5);
}

function worktreeDetails(cwd,tool,input) {
  const keys = Object.keys(input).filter(k => !['workdir','yield_time_ms','max_output_tokens','timeout_ms'].includes(k));
  if (keys.length !== 1 || !['command','cmd'].includes(keys[0])) return null;
  const value = input[keys[0]];
  const command = Array.isArray(value) && value.every(v => typeof v === 'string' && !/["\r\n]/.test(v))
    ? value.map(v => v.includes(' ') ? '"' + v + '"' : v).join(' ') : value;
  if (typeof command !== 'string' || command.length > 340 || /[\r\n]/.test(command)) return null;
  const raw = removalPath(command);
  if (!raw || !/^[a-z]:[\\/][\p{L}\p{N}_.\\/ -]+$/iu.test(raw) ||
      raw.slice(3).split(/[\\/]/).some(part => !part || /^[ .]|[ .]$/.test(part) ||
        /^(?:con|aux|prn|nul|com\d|lpt\d)(?:\.|$)/i.test(part))) return null;
  const target = path.win32.resolve(cwd,raw);
  const relative = path.win32.relative(target,cwd);
  if (!relative || (!relative.startsWith('..\\') && relative !== '..' && !path.win32.isAbsolute(relative)))
    return null;
  if (path.win32.parse(target).root === target || target.length > 240) return null;
  return {cwd,command,target,tool};
}

function review(event, confirm) {
  try {
    if (event?.hook_event_name !== 'PreToolUse') return 'invalid-event';
    const verdict = classify(event);
    if (verdict.decision === 'pass') return null;
    if (verdict.decision !== 'hold') return verdict.reason;
    const details = detailsFor(event,verdict.reason);
    if (!details) return verdict.reason;
    return confirm(details) === true ? null : 'not-approved';
  } catch {
    return 'approval-unavailable';
  }
}

module.exports = { review };

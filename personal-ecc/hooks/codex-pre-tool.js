'use strict';

function confirmOnce(details) {
  if (process.platform !== 'win32') return false;
  const path = require('node:path');
  const { spawnSync } = require('node:child_process');
  const { performance } = require('node:perf_hooks');
  const start = performance.now();
  const exe = path.join(process.env.SystemRoot,'System32','WindowsPowerShell','v1.0','powershell.exe');
  const result = spawnSync(exe,['-NoProfile','-NonInteractive','-STA','-File',
    path.join(__dirname,'confirm-once.ps1')],{
    input:JSON.stringify(details),encoding:'utf8',windowsHide:true,timeout:65000,maxBuffer:4096,
    cwd:__dirname
  });
  return !result.error && result.status === 0 && !result.stderr &&
    result.stdout.trim() === 'approved-once' && performance.now() - start < 65000;
}

// A silent exit delegates to normal host permissions. Never return "allow".
function decision(raw, mode) {
  if (!['strict','deny-only','confirm-once'].includes(mode)) return 'invalid-mode';
  try {
    const input = JSON.parse(raw);
    if (input?.hook_event_name !== 'PreToolUse') return 'invalid-event';
    if (mode === 'confirm-once') return require('./review-hold').review(input,confirmOnce);
    const verdict = require('./newpear-guard').classify(input);
    if (verdict.decision === 'pass') return null;
    if (verdict.decision === 'hold' && mode === 'deny-only') return null;
    return verdict.reason;
  } catch {
    return 'unavailable-or-invalid';
  }
}

function respond(reason) {
  if (!reason) return;
  const guidance = ['live-write','beta-write','unsafe-query','database-mutation','database-tool','query-shape'].includes(reason)
    ? 'Database access is read-only. Stop this operation. No approval override. Report any evidence gap.'
    : 'Stop and review scope with the owner. Do not retry or bypass.';
  process.stdout.write(JSON.stringify({hookSpecificOutput:{
    hookEventName:'PreToolUse',
    permissionDecision:'deny',
    permissionDecisionReason:'NewPear Guard (' + reason + '). ' + guidance
  }}) + '\n');
}

if (require.main === module) {
  let data = '';
  let oversized = false;
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', chunk => {
    if (data.length + chunk.length > 131072) oversized = true;
    if (!oversized) data += chunk;
  });
  process.stdin.on('end', () => respond(oversized ? 'oversized-event' : decision(data,process.argv[2])));
  process.stdin.on('error', () => respond('input-error'));
}
module.exports = { decision };

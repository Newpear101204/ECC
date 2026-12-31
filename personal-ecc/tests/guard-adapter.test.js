'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const adapter = path.resolve(__dirname, '../hooks/codex-pre-tool.js');
const event = (tool_name, tool_input) => JSON.stringify({ hook_event_name:'PreToolUse', tool_name, tool_input });
const shell = command => event('Bash', {command});
function run(input, mode = 'strict') {
  const child = spawnSync(process.execPath,[adapter,mode],{input,encoding:'utf8'});
  assert.equal(child.status,0,child.stderr);
  assert.equal(child.stderr,'');
  assert.doesNotMatch(child.stdout,/private-marker|git merge|DELETE FROM/);
  return child.stdout ? JSON.parse(child.stdout).hookSpecificOutput : null;
}

test('N4 passes silently without granting approval or rewriting calls', () => {
  for (const input of [shell('git status'),event('apply_patch',{command:'git merge private-marker'}),
    event('mcp__jira_edutalk__jira_get_issue',{key:'private-marker'}),
    event('mcp__mysql_live__execute_query',{query:'SELECT 1'})]) assert.equal(run(input),null);
});

test('N4 denies every retry with a safe Codex reason', () => {
  for (const input of [shell('git merge --newpear-guard-probe'),shell('Remove-Item -Force -Recurse private-marker'),
    event('mcp__mysql_live__execute_query',{query:'DELETE FROM private-marker'})]) {
    for (const mode of ['strict','deny-only']) {
      const response = run(input,mode);
      assert.equal(response.hookEventName,'PreToolUse');
      assert.equal(response.permissionDecision,'deny');
      assert.match(response.permissionDecisionReason,/NewPear Guard/);
      assert.deepEqual(run(input,mode),response);
    }
  }
});

test('N4 distinguishes hold modes and malformed events', () => {
  const held = shell('git worktree remove ../private-marker');
  assert.equal(run(held).permissionDecision,'deny');
  assert.equal(run(held,'deny-only'),null);
  for (const input of ['{private-marker','{}','x'.repeat(140000)])
    assert.equal(run(input).permissionDecision,'deny');
});

test('confirm-once never directs the owner to approve database operations', () => {
  for (const name of ['mcp__mysql_beta__execute_query','mcp__mysql_live__execute_query']) {
    assert.equal(run(event(name,{query:'SELECT COUNT(DISTINCT id) FROM jobs'}),'confirm-once'),null);
    for (const query of ['UPDATE jobs SET n=1','SELECT GET_LOCK(1,1)']) {
      const response = run(event(name,{query}),'confirm-once');
      assert.equal(response.permissionDecision,'deny');
      assert.doesNotMatch(response.permissionDecisionReason,/with the owner/i);
    }
  }
});

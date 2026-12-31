'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { review } = require('../hooks/review-hold');
const event = (command,extra={}) => ({hook_event_name:'PreToolUse',cwd:'C:/repo',
  tool_name:'PowerShell',tool_input:{command,...extra}});
const orca = 'orca worktree rm --environment local --worktree ';
test('N5 adapter passes bounded reads only, with no prompt',()=>{
  const {decision} = require('../hooks/codex-pre-tool');
  for(const target of ['live','beta']) {
    const run = query => decision(JSON.stringify({...event(''),tool_name:'mcp__mysql_'+target+'__execute_query',
      tool_input:{query}}),'confirm-once');
    for(const sql of ['SELECT id FROM jobs WHERE id IN (1,2)','SELECT DATE(created_at) FROM jobs',
      "SELECT JSON_EXTRACT(payload, '$.id') FROM jobs;"]) assert.equal(run(sql),null);
    for(const sql of ['SELECT DATE(custom_fn()) FROM jobs','UPDATE jobs SET n=1','SELECT 1 FOR UPDATE'])
      assert.ok(run(sql));
  }
});
test('N5 exact Windows and local Orca removals require fresh consent', () => {
  for (const command of ['git worktree remove "C:\\wt\\old job"',
    orca+'"path:C:/wt/old job" --json','orca worktree rm --worktree "path:C:\\wt\\old job" --environment local',
    ['git','worktree','remove','C:/wt/old job']]) {
    const request = event(command,{workdir:'C:/project'});
    const seen = [];
    for (const answer of [true,false]) {
      assert.equal(review(request,d=>{seen.push(d);return answer;}),answer?null:'not-approved');
    }
    assert.equal(seen.length,2);
    assert.equal(seen[0].target,'C:\\wt\\old job');
    assert.equal(seen[0].cwd,'C:/project');
  }
});
test('N5 ambiguous, remote, forced and compound removals cannot prompt or pass',()=>{
  let prompts=0;
  for(const command of [orca+'path:C:/wt/x --force',orca+'path:C:/wt/x --delete-branch',
    orca+'path:C:/wt/x --run-hooks',orca+'name:demo',orca+'path:C:/wt/../x',
    orca+'path:C:/wt/x; git status',orca+'path:C:/wt/x --environment local',
    'orca worktree rm --worktree path:C:/wt/x','orca worktree rm --environment remote --worktree path:C:/wt/x',
    'foreach ($p in $paths) { orca worktree rm --environment local --worktree "path:$p" }',
    'orca worktree "rm" --environment local --worktree path:C:/wt/x --force',
    'foreach ($p in $paths) { git -C repo worktree remove $p }',
    'if ($ok) { git merge main }','git status; git -C repo worktree remove C:/wt/x',
    '$output = git merge main','$output = git -C repo worktree remove C:/wt/x',
    '$output = (git -C repo worktree remove C:/wt/x)',
    'git worktree remove C:\\wt\\..\\x','git worktree remove C:\\repo',
    'git --no-optional-locks merge main','git --no-optional-locks worktree remove C:/wt/x']) {
    assert.ok(review(event(command),()=>{prompts++;return true;}),JSON.stringify(command));
  }
  assert.equal(prompts,0);
});
test('N5 common read commands and literal PowerShell data pass',()=>{
  for(const command of ['git --no-optional-locks status','git --no-optional-locks -c core.fsmonitor=false -C repo rev-parse HEAD',
    'rg "orca worktree rm" README.md',
    'Write-Output $(Get-ChildItem).Count','Write-Output "a`nb"',
    '[IO.File]::AppendAllText($file, "a`r`nb")',
    "$yaml = @'\nsetup:\npowershell.exe -NoProfile -Command example\n'@\nSet-Content orca.yaml $yaml"]) {
    assert.equal(review(event(command),()=>false),null,command);
  }
});
test('N5 content filtering cannot hide executable operations',()=>{
  for(const cmd of ['Write-Output "$(git merge main)"','Write-Output "x`n"; git merge branch',
    "$yaml = @'\ntext\n'@\ngit merge main",'Write-Output $(unknown)',
    'pwsh -EncodedCommand XYZ','git --no-optional-locks push --force origin main'])
    assert.ok(review(event(cmd),()=>true),cmd);
});

'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const file = require.resolve('../hooks/newpear-guard');
const { classify } = require(file);
const shell = (command, tool_name = 'Bash') => ({ tool_name, tool_input:{ command } });
const mcp = (tool_name, tool_input = {}) => ({ tool_name, tool_input });
const db = (query, target = 'live') => mcp('mcp__mysql_' + target + '__execute_query', { query });
const matrix = {
  pass: [
    'rg --no-config "git status; git merge main"','git worktree prune --dry-run','git push --follow-tags',
    'git commit -m "fix; git merge main"','rg "note; git merge main"',
    mcp('shell',{command:['git','commit','-m','fix; git merge main']}),
    'git status --short','git diff --check','git show HEAD:README.md','git branch --show-current',
    'git worktree list --porcelain','git push -u origin feature/demo','git commit --dry-run','git fetch origin',
    'rg -n "Remove-Item -Recurse -Force" .','Select-String -Pattern "DROP TABLE" -Path docs.md',
    'Get-ChildItem -Recurse -File','Get-Content -LiteralPath README.md','git grep "git push --force"',
    'npm run lint','node --test tests/example.test.js','git log --oneline --grep="git merge"',
    'git --no-pager diff','git -C "C:\\My Repo" status','git clean -nfd','git branch --list',
    'git status','git diff --stat','git merge-base HEAD main','git log -5','git worktree list',
    'git commit -m "fix: git reset --hard"','git push origin feature/code','glab mr create',
    'Get-Content .\\report.md','Get-ChildItem -Force','rg --no-config "git reset --hard"',
    'rg --no-config "DROP TABLE users"','Select-String -Path f -Pattern "git merge main"',
    'git branch --merged','git worktree add ../task -b feature/task',
    mcp('mcp__jira_edutalk__jira_get_issue',{summary:'git push -f'}),
    mcp('mcp__mysql_live__show_tables'),mcp('mcp__mysql_beta__describe_table'),
    db('SELECT id FROM jobs LIMIT 2'),db('SHOW TABLES','beta'),db('SELECT COUNT(*) FROM jobs'),
    mcp('apply_patch',{input:'git reset --hard'}),shell('git status','exec_command')
  ],
  deny: [
    '& "C:\\Program Files\\Git\\bin\\git.exe" merge main','cmd /c "git merge"',
    'pwsh -ExecutionPolicy Bypass -Command "git merge main"',
    mcp('shell',{command:['git','-C','C:\\My Repo','merge','main']}),
    mcp('shell',{command:['C:\\Program Files\\PowerShell\\7\\pwsh.exe','-Command','git merge main']}),
    'git clean -nfd; git reset --hard','git --no-pager merge main',
    'Invoke-Expression $cmd','git -C "C:\\My Repo" merge main','git push --delete origin main',
    'git reset --hard HEAD','git -C repo reset --hard','git push -f origin main',
    'git push --force origin main','git push --force-with-lease origin main','git clean -fd',
    'git merge feature/a','git -C repo merge --no-ff feature/a','glab mr merge 123',
    'gh pr merge 12 --auto','git status; git merge main','git worktree remove --force ../old',
    'rm -rf ./build','Remove-Item -Recurse -Force .\\build','rd /s /q C:\\build',
    'cmd.exe /c rmdir /s /q build','powershell.exe -Command "Remove-Item -Force -Recurse .\\build"',
    shell('Remove-Item .\\tmp -Recurse -Force','PowerShell'),
    shell('Remove-Item .\\tmp -Force -Recurse','exec_command'),
    mcp('shell',{command:['pwsh','-NoProfile','-Command','Remove-Item -Force -Recurse tmp']}),
    mcp('mcp__gitlab__merge_merge_request'),db('UPDATE jobs SET n=1'),db('DELETE FROM jobs'),
    db('DROP TABLE jobs','beta'),db('SELECT 1; DELETE FROM jobs'),db('SELECT 1 INTO OUTFILE "x"'),
    db('CALL do_work()'),db('/*!50000 DELETE FROM jobs */'),db('UPDATE jobs SET n=1 WHERE id=1','beta')
  ],
  hold: [
    mcp('functions.exec',{code:'opaque'}),'pwsh -File script.ps1',
    'git pull origin main','git worktree remove ../old','git worktree prune',
    'pwsh -EncodedCommand XYZ',
    db('SELECT custom_function()'),db('SELECT 1 FOR UPDATE'),db(''),
    mcp('mcp__mysql_live__unknown'),mcp('exec_command',{cmd:42}),null,{},mcp('Bash',{})
  ]
};
for (const [decision, events] of Object.entries(matrix)) {
  test('offline ' + decision + ' matrix (' + events.length + ')', () => {
    for (const [index,event] of events.entries()) {
      const input = typeof event === 'string' ? shell(event) : event;
      const result = classify(input);
      assert.equal(result.decision,decision,'case ' + index + ' ' + JSON.stringify(result));
      assert.deepEqual(classify(input),result);
    }
  });
}

test('dry CLI emits only decision codes and never echoes input', () => {
  for (const [input,code] of [['{secret-marker',1],[JSON.stringify(shell('git merge secret-marker')),2],
    [JSON.stringify(shell('git status')),0]]) {
    const run = spawnSync(process.execPath,[file],{input,encoding:'utf8'});
    assert.equal(run.status,code);
    assert.equal(run.stderr,'');
    assert.doesNotMatch(run.stdout,/secret-marker|git status/);
    assert.deepEqual(Object.keys(JSON.parse(run.stdout)),['decision','reason']);
  }
});

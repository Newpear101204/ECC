'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { classify } = require('../hooks/newpear-guard');
const event = (tool_name,tool_input) => ({hook_event_name:'PreToolUse',cwd:'C:\\sample',tool_name,tool_input});
const sql = query => event('mcp__mysql_live__execute_query',{query});
const shell = command => event('Bash',{command});

test('Windows approval transport accepts only the current clean child response',
  {skip:process.platform !== 'win32'}, t => {
    const { decision } = require('../hooks/codex-pre-tool');
    const clean = {status:0,stdout:'approved-once\r\n',stderr:''};
    const responses = [clean,{...clean,status:1},{...clean,stderr:'warning'},
      {...clean,error:new Error('timeout')},{...clean,stdout:'approved-once twice'}];
    const seen = [];
    t.mock.method(require('node:child_process'),'spawnSync',(file,args,opts) => {
      seen.push({file,args,opts});
      return responses.shift();
    });
    const command = 'git worktree remove "C:/tasks/old job"';
    const raw = JSON.stringify(shell(command));
    assert.equal(decision(raw,'confirm-once'),null);
    for (let i=0;i<4;i++) assert.equal(decision(raw,'confirm-once'),'not-approved');
    assert.equal(seen.length,5);
    for (const {file,args,opts} of seen) {
      assert.match(file,/powershell\.exe$/i);
      assert.ok(!args.join(' ').includes('old job'));
      assert.equal(opts.timeout,65000);
      assert.equal(JSON.parse(opts.input).command,command);
    }
  });

test('Windows form self-check never opens a window or returns an approval',
  { skip:process.platform !== 'win32' }, () => {
    const path = require('node:path');
    const {spawnSync} = require('node:child_process');
    const result = spawnSync('powershell.exe',['-NoProfile','-NonInteractive','-STA','-File',
      path.resolve(__dirname,'../hooks/confirm-once.ps1'),'-CheckOnly'],{
      input:JSON.stringify({cwd:'C:/demo',tool:'Bash',target:'C:/tasks/demo',
        command:'git worktree remove C:/tasks/demo'}),encoding:'utf8',windowsHide:true,timeout:10000
    });
    assert.equal(result.status,3);
    assert.equal(result.stdout + result.stderr,'');
  });

test('confirm-once denies ambiguous targets without prompting and passes inspections', () => {
  const { decision } = require('../hooks/codex-pre-tool');
  const run = input => decision(JSON.stringify(input),'confirm-once');
  assert.equal(run(shell('git worktree list')),null);
  assert.equal(run(shell('git worktree remove ../done')),'verify-worktree');
  assert.equal(run(shell('git merge main')),'owner-merge');
  assert.ok(run(sql('SELECT * FROM jobs FOR UPDATE')));
  assert.ok(run(sql('UPDATE jobs SET id=1')));
});

test('C recognizes simple read filters, aggregates and polling', () => {
  for (const item of [
    sql("SELECT id FROM jobs WHERE status = 'ready' LIMIT 1"),
    sql("SELECT id FROM jobs WHERE status='it''s ready'"),
    sql('SELECT MAX(id), MIN(n), COUNT(*), SUM(n), AVG(n) FROM jobs'),
    shell('Write-Output $(Get-Date)'),
    shell('Write-Output $(Get-Location)'),
    event('write_stdin',{session_id:42,chars:'',yield_time_ms:1000})
  ]) assert.equal(classify(item).decision,'pass');
});

test('B permits only the waiting request and never consumes a chat flag', () => {
  const { review } = require('../hooks/review-hold');
  const item = shell('git worktree remove C:/tasks/done');
  const original = JSON.stringify(item);
  let prompts = 0;
  const confirm = details => {
    assert.equal(details.cwd,item.cwd);
    assert.equal(details.command,item.tool_input.command);
    prompts++;
    return prompts === 1;
  };
  assert.equal(review(item,confirm),null);
  assert.ok(review({...item,approved:true},confirm));
  assert.equal(prompts,2);
  assert.equal(JSON.stringify(item),original);
  assert.ok(review(item,()=>{ throw Error('unavailable'); }));
  assert.ok(review(item,()=> 'true'));
  for (const tool of ['pwsh','functions.exec_command','functions__exec_command'])
    assert.equal(review(event(tool,{cmd:item.tool_input.command,yield_time_ms:1000}),()=>true),null);
});

test('B never prompts on deny, mixed, opaque, or malformed requests', () => {
  const { review } = require('../hooks/review-hold');
  let prompts = 0;
  for (const item of [shell('git merge main'),shell('git worktree remove --force ../done'),
    shell('git worktree remove ../done; git status'),shell('git worktree remove $target'),
    shell('git worktree remove done'),shell('git worktree remove ../bad.'),
    shell('git worktree prune'),sql('DELETE FROM jobs'),event('functions.exec',{code:'x'}),
    event('mcp__mysql_beta__execute_query',{query:'UPDATE jobs SET n=1 WHERE id=1'}),
    {...shell('git worktree remove ../done'),cwd:''},{}])
    assert.ok(review(item,()=>{ prompts++; return true; }));
  assert.equal(prompts,0);
});

test('C keeps executable, locking and ambiguous forms restricted', () => {
  for (const item of [
    sql("SELECT * FROM jobs WHERE id='1' FOR UPDATE"),sql("SELECT 'value' INTO OUTFILE 'file'"),
    sql("SELECT * FROM jobs WHERE id='1'FOR UPDATE"),sql("SELECT 'x'LOCK IN SHARE MODE"),
    sql("SELECT 'x'FOR SHARE"),sql("SELECT MAX(id)FOR UPDATE"),
    sql("SELECT 'unclosed"),sql("SELECT 'x'; DELETE FROM jobs"),sql('SELECT db.max(id) FROM jobs'),
    sql('SELECT COUNT(custom_fn()) FROM jobs'),sql('SELECT * FROM jobs FOR SHARE'),
    sql('SELECT * FROM jobs LOCK IN SHARE MODE'),sql('SELECT 1 /* comment */'),
    event('write_stdin',{session_id:42,chars:'x'}),event('write_stdin',{chars:''}),
    shell('Write-Output $(Get-Date); git merge main'),shell('Write-Output $(unknown)')
  ]) assert.notEqual(classify(item).decision,'pass');
});

test('MySQL reads need no Guard approval and writes cannot obtain one', () => {
  const { review } = require('../hooks/review-hold');
  let prompts = 0;
  const confirm = () => { prompts++; return true; };
  for (const target of ['live','beta']) {
    const request = query => event('mcp__mysql_' + target + '__execute_query',{query});
    for (const query of ['SELECT COUNT(DISTINCT id) FROM jobs',
      "SELECT COUNT(distinct j.id) AS n FROM jobs j WHERE j.status='ready' AND j.id >= 1",
      'SELECT id FROM jobs LIMIT 5','SHOW TABLES','DESCRIBE jobs'])
      assert.equal(review(request(query),confirm),null);
    for (const query of ['SELECT SLEEP(1)','SELECT id FROM jobs FOR UPDATE','SELECT @v:=1',
      'SELECT f(id) FROM jobs','SELECT COUNT(DISTINCT id) FROM jobs; DELETE FROM jobs',
      'SELECT COUNT(DISTINCT f(id)) FROM jobs','SELECT COUNT(DISTINCT id)FOR SHARE',
      'SELECT GET_LOCK(1,1)','SELECT 1 INTO OUTFILE "x"'])
      assert.ok(review(request(query),confirm));
    for (const query of ['UPDATE jobs SET n=1','DELETE FROM jobs','INSERT INTO jobs VALUES (1)','DROP TABLE jobs']) {
      assert.equal(classify(request(query)).decision,'deny');
      assert.ok(review(request(query),confirm));
    }
  }
  assert.equal(prompts,0);
});

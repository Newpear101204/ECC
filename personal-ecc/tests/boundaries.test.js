'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { inputs } = require('../integrations/work');
const { draft } = require('../integrations/delivery');
const { checkInputs } = require('../skills/newpear-work/scripts/completion');
const revision = 'a'.repeat(40);
const real = ['api-v3','ui'];
const proof = (actual, substitutes = []) => ({ actual, substitutes, execution:'executed', receipt:'run-7' });

function sample(path = real, observed = proof(path), multi = false, integrationPath) {
  const repos = multi ? ['admin','edutalk-api'] : ['admin'];
  const item = { id:'SIM-5', type:'feature', repos, integrationPath,
    criteria: repos.map(repo => ({ id:'AC1', repo, requirement:'BA3', contract:'API3',
      expected:'Exact 0007', source:'issue-1', status:'settled', path })) };
  const stamps = inputs(item);
  const results = repos.map(repo => {
    const target = repo === 'admin' ? 'develop' : 'beta-toi-uu-admin';
    const checks = Object.entries(stamps.checks[repo]).map(([name,input]) => ({
      name,input,revision,expected:'Exact 0007',status:'passed',source:name === 'Review' ? 'review' : 'test',evidence:'Compared code 0007',
      proof: name === 'AC1' ? observed : undefined
    }));
    return { id:item.id,repo,revision,target,checks,required:['AC1','Review'],gaps:[],
      summary:'Display code',tester:'Check code',merge:{ verified:true,source:revision,target,receipt:'MR' } };
  });
  return {item,results};
}
function integrated(data, change = {}) {
  return { ...data, integration: { id:data.item.id, status:'passed', input:inputs(data.item).integration,
    revisions:Object.fromEntries(data.item.repos.map(r => [r,revision])), evidence:'Actual result 0007',
    source:'test',proof:proof(real), ...change } };
}
function verify(data, allowed) {
  const result = draft(data);
  assert.equal(result.readyForMR,allowed);
  assert.equal(result.proposeDevDone,allowed);
  return result;
}

test('delivery rejects missing or changed expected values even with matching stamps', () => {
  for (const multi of [false,true]) {
    for (const expected of [undefined,'Exact 7']) {
      const data = multi ? integrated(sample(['ui'],proof(['ui']),true,real)) : sample();
      data.results.at(-1).checks.find(c => c.name === 'AC1').expected = expected;
      const report = verify(data,false);
      assert.ok(report.rows.at(-1).inputGaps.includes('AC1'));
    }
  }
});

test('FE-only: a mock may prove rendering, never the real API', () => {
  const mock = proof(['ui'], ['api-v3']);
  const blocked = verify(sample(real,mock),false);
  assert.match(blocked.text,/AC1.*api-v3/);
  assert.doesNotMatch(blocked.text,/AC1: passed/);
  verify(sample(['ui'],mock),true);
  const missing = sample();
  delete missing.results[0].checks[0].source;
  verify(missing,false);
  verify(sample(),true);
  verify(sample(real, proof(['api-v3','adapter','ui'], ['email'])),true);
});

test('single repo cannot discard failed, stale or missing required integration', () => {
  verify(integrated(sample(), { status:'failed' }),false);
  const data = sample(real,proof(real),false,real);
  verify(data,false);
  verify(integrated(data),true);
  for (const change of [{status:'failed'},{input:'stale'},{proof:proof(['ui'],['api-v3'])},
    {proof:undefined},{source:'inspection'},{revisions:{admin:'older'}},{gaps:['unavailable']}])
    verify(integrated(data,change),false);
});

test('multiple repositories require actual cross-boundary observations', () => {
  const data = sample(['ui'],proof(['ui']),true,real);
  verify(integrated(data),true);
  verify(integrated(data,{proof:proof(['ui'],['api-v3'])}),false);
  verify(integrated(data,{proof:proof(['ui','api-v3'])}),false);
  assert.throws(() => sample(['ui'],proof(['ui']),true));
});

test('MySQL, async jobs and export cannot skip a required transformation or consumer', () => {
  for (const path of [['writer','mysql','fresh-read','sender'],['queue','worker','handler'],
    ['exporter','csv','importer']]) {
    verify(sample(path),true);
    for (const step of path) verify(sample(path,proof(path.filter(s => s !== step),[step])),false);
  }
});

test('invalid, missing or changed scope and contradictory observations fail closed', () => {
  for (const path of [[],null,'api',[''],['unknown'],['api','api']])
    assert.throws(() => sample(path));
  const data = sample();
  const c = data.item.criteria[0];
  assert.throws(() => inputs({...data.item,criteria:[{...c,path:undefined}]}));
  for (const extra of [null,{},proof(real,['api-v3']),{actual:real,receipt:'run'},
    {...proof(real),receipt:'TBD'},proof(['api-v3','ui','ui']),proof(real,['bad id'])])
    verify(sample(real,extra),false);
  const changed = sample(['ui']);
  assert.notEqual(inputs(data.item).checks.admin.Review,inputs(changed.item).checks.admin.Review);
  verify({...changed,results:data.results},false);
});

test('local completion checks path, source and real evidence independently of input stamps', () => {
  const data = sample();
  const markdown = (observed,source) => ['## ECC evidence',
    '| ID | Check | Expected | Authority | Status | Revision | Source | Observed |',
    '|---|---|---|---|---|---|---|---|',
    ...data.results[0].checks.map(c => '| '+[c.name,'check','Exact 0007','local','passed',revision,
      c.name==='Review'?'review':source,c.evidence+(c.name==='Review'?'':observed)+' [input='+c.input+']'].join(' | ')+' |')
  ].join('\n');
  const run = (p,source='test') => checkInputs(markdown(p?' [proof='+JSON.stringify(p)+']':'',source),revision,data.item);
  assert.deepEqual(run(proof(real)),[]);
  assert.ok(run(proof(['ui'],['api-v3'])).length);
  assert.ok(run(null).length);
  assert.ok(run(proof(real),'inspection').length);
  const record = markdown(' [proof='+JSON.stringify(proof(real))+']','test');
  assert.deepEqual(checkInputs(record.replace('Exact 0007','Exact 7'),revision,data.item),
    ['AC1 Expected differs from approved criterion']);
  const duplicate = record.replace('"execution":', '"execution":"cached","execution":');
  assert.ok(checkInputs(duplicate,revision,data.item).length);
  assert.ok(checkInputs(record,revision,data.item,{status:'failed'}).length);
  const cross = sample(real,proof(real),false,real);
  const bound = record.replace(inputs(data.item).checks.admin.Review,inputs(cross.item).checks.admin.Review);
  assert.ok(checkInputs(bound,revision,cross.item).length);
  assert.deepEqual(checkInputs(bound,revision,cross.item,integrated(cross).integration),[]);
  assert.ok(checkInputs(record,revision,{...data.item,uncertain:true}).length);
  assert.ok(checkInputs(record.replace('| review |','| test |'),revision,data.item).length);
  assert.ok(run({...proof(real),receipt:'...'}).length);
});

test('do not display unearned passes when receipts conflict or Review is a test', () => {
  const data = sample();
  const row = data.results[0];
  const duplicate = verify({...data,results:[row,row]},false);
  assert.doesNotMatch(duplicate.text,/: passed/);
  const extra = verify({...data,results:[{...row,checks:[...row.checks,
    {name:'AC2',status:'passed',revision,evidence:'extra'}]}]},false);
  assert.doesNotMatch(extra.text,/AC2: passed/);
  const wrong = verify({...data,results:[{...row,checks:row.checks.map(c => ({...c,source:'test'}))}]},false);
  assert.doesNotMatch(wrong.text,/Review: passed/);
});

test('F5 stdin draft cannot approve a mock or stale integration via the actual CLI', () => {
  const run = data => {
    const result = require('node:child_process').spawnSync(process.execPath,
      [require.resolve('../integrations/delivery'),'draft'],{input:JSON.stringify(data),encoding:'utf8'});
    assert.equal(result.status,0);
    return JSON.parse(result.stdout);
  };
  const realData = sample();
  const stub = sample(real,proof(['ui'],['api-v3']));
  assert.equal(run(stub).readyForMR,false);
  assert.equal(run(integrated(realData,{status:'failed'})).proposeDevDone,false);
  assert.equal(run(sample(['ui'],proof(['ui'],['api-v3']))).readyForMR,true);
  const declared = sample(real,proof(real),false,real);
  const stale = integrated(declared);
  const changed = {...declared.item,integrationPath:['api-v3','reader','ui']};
  assert.notEqual(inputs(changed).integration,inputs(declared.item).integration);
  assert.notEqual(inputs(changed).checks.admin.Review,inputs(declared.item).checks.admin.Review);
  assert.equal(run({...stale,item:changed}).readyForMR,false);
});

test('runtime evidence requires execution on both local and integrated paths', () => {
  for (const execution of [undefined,'unknown','cached','not-run']) {
    const stale = {...proof(real), execution};
    verify(sample(real,stale),false);
    verify(integrated(sample(real,proof(real),false,real),{proof:stale}),false);
  }
});

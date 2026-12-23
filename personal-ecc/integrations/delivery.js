'use strict';

// Optional stdin-only draft. No Git, Jira or filesystem mutations.
const { readFileSync } = require('node:fs');
const { mode, handoff, inputs } = require('./work');
const { destinations } = require('./orca');

function draft({ item, results, integration }, live = false) {
  const report = handoff(item, results, destinations(item, live), integration);
  const lines = [report.id];
  for (const row of report.rows) {
    lines.push(row.repo + ' → ' + (row.target || '?') + ' · ' + (row.revision || '?'),
      row.summary || 'Chưa có kết quả triển khai');
    for (const check of Array.isArray(row.checks) ? row.checks : []) {
      if (!check?.name) continue;
      const status = !row.revision || check.revision !== row.revision ? 'stale'
        : check.status === 'passed' && !row.verified ? 'unverified' : check.status;
      lines.push('- ' + check.name + ': ' + status + ' — ' + (check.evidence || '?'));
    }
    lines.push('Kiểm thử: ' + (row.tester || 'Chưa có hướng dẫn'),
      'MR: ' + (row.merge || 'Chưa xác nhận'));
    for (const gap of Array.isArray(row.gaps) ? row.gaps : []) lines.push('- ' + gap);
    for (const gap of row.pathGaps) lines.push('- ' + gap.id + ' — ' + gap.reason);
    if (row.inputGaps.length) lines.push('Thiếu hoặc sai phiên bản tiêu chí: ' + row.inputGaps.join(', '));
    if (!row.complete) lines.push('Cần đối chiếu phạm vi, bằng chứng và kết quả merge.');
  }
  if (report.integrationIssue || report.integration)
    lines.push('Tích hợp: ' + (report.integrationIssue || report.integration.evidence));
  lines.push(report.proposeDevDone ? 'Đủ bằng chứng đề xuất Dev Done.' : 'Chưa đủ căn cứ đề xuất Dev Done.');
  return { ...report, text: lines.join('\n') };
}

if (require.main === module) {
  try {
    const [action, flag, ...rest] = process.argv.slice(2);
    const input = JSON.parse(readFileSync(0, 'utf8'));
    if (rest.length || (flag && flag !== '--live-confirmed')) throw Error();
    if (action === 'mode') console.log(mode(input));
    else if (action === 'inputs' && !flag) console.log(JSON.stringify(inputs(input.item)));
    else if (action === 'draft') console.log(JSON.stringify(draft(input, Boolean(flag))));
    else throw Error();
  } catch {
    console.error('Invalid coordinator input. No action taken.');
    process.exitCode = 2;
  }
}

module.exports = { draft };

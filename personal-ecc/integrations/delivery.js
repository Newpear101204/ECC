'use strict';

// Optional stdin-only draft. No Git, Jira or filesystem mutations.
const { readFileSync } = require('node:fs');
const { mode, handoff } = require('./work');
const { destinations } = require('./orca');

function draft({ item, results, integration }, live = false) {
  const report = handoff(item, results, destinations(item, live), integration);
  const lines = [report.id];
  for (const row of report.rows) {
    lines.push(row.repo + ' → ' + (row.target || '?') + ' · ' + (row.revision || '?'),
      row.summary || 'Chưa có kết quả triển khai');
    for (const check of row.checks || []) {
      const status = row.revision && check.revision === row.revision ? check.status : 'stale';
      lines.push('- ' + check.name + ': ' + status + ' — ' + (check.evidence || '?'));
    }
    lines.push('Kiểm thử: ' + (row.tester || 'Chưa có hướng dẫn'),
      'MR: ' + (row.merge || 'Chưa xác nhận'));
    for (const gap of row.gaps || []) lines.push('- ' + gap);
    if (!row.complete) lines.push('Cần đối chiếu phạm vi, bằng chứng và kết quả merge.');
  }
  if (report.rows.length > 1) lines.push('Liên dự án: ' + (report.integration?.evidence || 'Chưa xác nhận'));
  lines.push(report.proposeDevDone ? 'Đề xuất Dev Done, chờ duyệt.' : 'Chưa đủ căn cứ đề xuất Dev Done.');
  return { ...report, text: lines.join('\n') };
}

if (require.main === module) {
  try {
    const [action, flag, ...rest] = process.argv.slice(2);
    const input = JSON.parse(readFileSync(0, 'utf8'));
    if (rest.length || (flag && flag !== '--live-confirmed')) throw Error();
    if (action === 'mode') console.log(mode(input));
    else if (action === 'draft') console.log(JSON.stringify(draft(input, Boolean(flag))));
    else throw Error();
  } catch {
    console.error('Invalid coordinator input. No action taken.');
    process.exitCode = 2;
  }
}

module.exports = { draft };

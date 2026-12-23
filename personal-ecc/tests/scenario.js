'use strict';

const fs = require('node:fs');
const path = require('node:path');

function scenario(id) {
  if (/^[NOP]$/.test(id)) return require('./long-context').longCase(id);
  if (!/^[A-M]$/.test(id)) throw new Error('Choose one case A through P');
  const file = path.join(__dirname, 'feature-verification.scenarios.md');
  const sections = fs.readFileSync(file, 'utf8').replaceAll('\r\n', '\n').split(/^## /m);
  const section = sections.find(text => text.startsWith(id + '. '));
  const parts = section?.trim().split('\n\n');
  if (parts?.length !== 3) throw new Error('Check prompt/rubric boundary for ' + id);
  const [title, facts, rubric] = parts;
  const prior = ['C', 'I'].includes(id) ? scenario('A').prompt + '\n\n' : '';
  return { prompt: prior + title + '\n\n' + facts, rubric };
}

if (require.main === module) {
  try {
    const [, , id, mode = 'prompt'] = process.argv;
    if (!['prompt', 'selective', 'rubric'].includes(mode)) throw new Error('Choose prompt, selective or rubric');
    const entry = scenario(id);
    const text = mode === 'selective' && /^[A-M]$/.test(id) ? entry.prompt : entry[mode];
    if (!text) throw Error('Missing case variant');
    process.stdout.write(text + '\n');
  } catch (error) {
    process.stderr.write(error.message + '\n');
    process.exitCode = 1;
  }
}

module.exports = { scenario };

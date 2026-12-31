'use strict';

// Keep only pairing metadata. Never retain arguments, output text or tool names.
function observeTool(state, payload) {
  const { type, call_id: id } = payload;
  const output = type.endsWith('_output');
  if (output) state.counts.outputs++;
  else state.counts.calls++;
  if (typeof id !== 'string' || !id.trim() || id.length > 512) return;
  const old = state.pairs.get(id);
  if (!output) {
    state.pairs.set(id, old ? { invalid:true } : {
      type, callLine:state.lines, script:type === 'custom_tool_call' && payload.name === 'exec',
      shell:type === 'function_call' && ['exec_command','write_stdin'].includes(payload.name)
    });
    return;
  }
  if (!old || old.invalid || old.outputLine || type !== old.type + '_output') {
    state.pairs.set(id, { invalid:true });
    return;
  }
  state.pairs.set(id, { ...old, outputLine:state.lines,
    messages:state.counts.user + state.counts.assistant, outcome:classify(payload, old) });
}

function wrapperStatus(output) {
  const first = Array.isArray(output) && output[0]?.type === 'input_text' ? output[0].text : null;
  if (typeof first !== 'string') return null;
  if (/^Script failed\r?\n/.test(first)) return 'failed';
  if (/^Script completed\r?\n/.test(first)) return 'wrapperCompleted';
  return null;
}

function classify(p, { shell, script }) {
  const signals = new Set();
  if (p.is_interrupt === true || ['interrupted','cancelled','canceled'].includes(p.status))
    signals.add('interrupted');
  const wrapper = script && wrapperStatus(p.output);
  if (wrapper) signals.add(wrapper);
  if (p.is_error === true || ['failed','error'].includes(p.status)) signals.add('failed');
  if (shell && typeof p.output === 'string') {
    const header = /^Exit code: (-?\d+)\r?\nWall time: \d+(?:\.\d+)? seconds\r?\nOutput:\r?\n/.exec(p.output);
    if (header) signals.add(Number(header[1]) === 0 ? 'succeeded' : 'failed');
  }
  if (shell && Number.isSafeInteger(p.exit_code))
    signals.add(p.exit_code === 0 ? 'succeeded' : 'failed');
  return signals.size === 1 ? [...signals][0] : 'unknown';
}

function summarize(state, pageSize) {
  const tools = { failed:0, interrupted:0, succeeded:0, wrapperCompleted:0, unknown:0,
    unmatchedCalls:state.counts.calls, unmatchedOutputs:state.counts.outputs };
  const events = [];
  for (const pair of state.pairs.values()) {
    if (!pair.outputLine) continue;
    const { callLine, outputLine, outcome, messages } = pair;
    tools.unmatchedCalls--;
    tools.unmatchedOutputs--;
    tools[outcome]++;
    if (state.page === Math.max(1, Math.ceil(messages / pageSize)) &&
        (outcome === 'failed' || outcome === 'interrupted'))
      events.push({ callLine, outputLine, outcome });
  }
  if (!state.page) return { tools };
  events.sort((a,b) => a.outputLine - b.outputLine);
  return { tools, incidents:events.slice(0,pageSize), omittedIncidents:Math.max(0, events.length-pageSize) };
}

module.exports = { observeTool, summarize };

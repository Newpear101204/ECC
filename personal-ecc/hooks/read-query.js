'use strict';

// Offline shape check only. Keep ambiguous MySQL syntax on the review path.
const blocked = new Set([
  'INTO', 'FOR', 'LOCK', 'UNION', 'PROCEDURE', 'INSERT', 'UPDATE', 'DELETE',
  'REPLACE', 'ALTER', 'DROP', 'TRUNCATE', 'CALL', 'GRANT', 'REVOKE', 'LOAD',
  'RENAME', 'SET', 'EXECUTE', 'OUTFILE', 'DUMPFILE',
]);
const builtins = new Set(['COUNT', 'MIN', 'MAX', 'AVG', 'SUM', 'DATE', 'JSON_EXTRACT']);
const grouping = new Set([
  'SELECT', 'DISTINCT', 'FROM', 'JOIN', 'ON', 'WHERE', 'HAVING', 'BY',
  'IN', 'EXISTS', 'AND', 'OR', 'NOT', 'USING', '(', ',', '=', '<', '>', '!=',
]);

function permitsOpening(previous, beforePrevious, adjacent) {
  if (beforePrevious === '.') return false;
  // A space before "(" can change how MySQL resolves a built-in function.
  return grouping.has(previous) || (adjacent && builtins.has(previous));
}

/**
 * @param {string} sql Trimmed statement without its optional final semicolon.
 * @returns {boolean}
 */
function isReadQuery(sql) {
  if (typeof sql !== 'string' || sql.length > 32768 || /[;\0]/.test(sql)) return false;
  if (!/^(?:SELECT|SHOW|DESCRIBE|DESC)[ \t\r\n]+\S/i.test(sql)) return false;

  // Sticky matching prevents skipping unsupported tokens. Doubled quotes form
  // adjacent literal segments. Backslash escapes depend on the session mode.
  const token = /[ \t\r\n]+|[a-zA-Z0-9_]+|'[^'\\\r\n]*'|`[^`\\\r\n]+`|!=|[(),.*=<>]/y;
  let previous = '';
  let beforePrevious = '';
  let depth = 0;
  let end = 0;
  while (token.lastIndex < sql.length) {
    const match = token.exec(sql);
    if (!match) return false;
    if (/^\s/.test(match[0])) continue;
    const current = match[0].toUpperCase();
    if (blocked.has(current) || (current === 'CREATE' && previous !== 'SHOW')) return false;
    if (current === '(') {
      if (!permitsOpening(previous, beforePrevious, match.index === end)) return false;
      depth++;
    }
    if (current === ')' && --depth < 0) return false;
    beforePrevious = previous;
    previous = current;
    end = token.lastIndex;
  }
  return depth === 0;
}

module.exports = { isReadQuery };

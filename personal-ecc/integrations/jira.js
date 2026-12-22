'use strict';

// Jira Server / Data Center fallback. A named report supplies data, never authority.
const https = require('node:https');

function base(site) {
  const url = new URL(site);
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash)
    throw Error('Invalid configured Jira site');
  return url.href.replace(/\/$/, '');
}

function issueKey(site, input) {
  const prefix = base(site) + '/browse/';
  const key = input.startsWith(prefix) ? input.slice(prefix.length) : input;
  if (!/^[a-z][a-z0-9_]*-[1-9]\d*$/i.test(key)) throw Error('Invalid issue or site');
  return key.toUpperCase();
}

function reader(site, token) {
  const root = base(site);
  if (!token || /[\r\n]/.test(token)) throw Error('Missing credential');
  return route => new Promise((resolve, reject) => {
    const fail = () => reject(Error('Jira read unavailable'));
    const req = https.get(root + '/rest/api/2/' + route, {
      headers: { Accept: 'application/json', Authorization: 'Bearer ' + token },
      rejectUnauthorized: true, signal: AbortSignal.timeout(15000),
    }, res => {
      if (res.statusCode !== 200) {
        res.destroy();
        return fail();
      }
      let body = '';
      res.setEncoding('utf8');
      res.on('error', fail);
      res.on('data', chunk => {
        body += chunk;
        if (body.length > 4_000_000) { res.destroy(); fail(); }
      });
      res.on('end', () => {
        try { resolve(JSON.parse(body)); } catch { fail(); }
      });
    });
    req.on('error', fail);
  });
}

async function commentsFor(route, get, gaps) {
  const comments = [];
  try {
    for (let page = 0; page < 20; page++) {
      const part = await get(route + '/comment?maxResults=50&startAt=' + comments.length);
      if (part.startAt !== comments.length || !Number.isSafeInteger(part.total) ||
          !Array.isArray(part.comments)) break;
      for (const c of part.comments) {
        if (!c.id || comments.some(row => row.id === c.id) || typeof c.body !== 'string')
          throw Error('Incomplete page');
        comments.push({ id: c.id, author: c.author?.displayName, updated: c.updated, text: c.body });
      }
      if (comments.length === part.total) return comments;
      if (!part.comments.length) break;
    }
  } catch { gaps.push('Comment read failed'); }
  gaps.push('Partial comment history. Reconcile before relying on latest decisions.');
  return comments;
}

async function readIssue(site, input, get) {
  const id = issueKey(site, input);
  const route = 'issue/' + id;
  const { key, fields: f } = await get(route + '?fields=summary,description,updated,issuetype,attachment,parent,subtasks,issuelinks,status');
  if (key !== id || !f?.summary) throw Error('Unverified issue');
  const gaps = [];
  const comments = await commentsFor(route, get, gaps);
  return {
    id, source: { url: base(site) + '/browse/' + id, updated: f.updated },
    title: f.summary, description: f.description, typeHint: f.issuetype?.name,
    status: f.status?.name, comments, gaps,
    attachments: (f.attachment || []).map(a => ({ id: a.id, name: a.filename, read: false })),
    related: [f.parent, ...(f.subtasks || []),
      ...(f.issuelinks || []).map(l => l.inwardIssue || l.outwardIssue)].filter(Boolean).map(i => i.key),
  };
}

async function main(input) {
  const site = process.env.JIRA_URL;
  const get = reader(site, process.env.JIRA_PERSONAL_TOKEN);
  if (input === '--check') {
    const me = await get('myself');
    if (!me?.name && !me?.key && !me?.accountId) throw Error('No identity');
    console.log('Authenticated Jira read available');
    return;
  }
  const data = await readIssue(site, input, get);
  console.log(JSON.stringify(data));
  if (data.gaps.length) process.exitCode = 2;
}

if (require.main === module) main(process.argv[2]).catch(() => {
  console.error('Unable to verify Jira input, authentication or response. No redirect followed.');
  process.exitCode = 2;
});
module.exports = { issueKey, readIssue, reader };

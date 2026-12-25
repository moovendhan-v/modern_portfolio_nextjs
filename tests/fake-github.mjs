// Preloaded into the server under test: answers GitHub requests from memory.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const realFetch = globalThis.fetch;
const sha = (value) => createHash('sha1').update(value).digest('hex');
const blobs = new Map();
let head = sha('start');
let file = readFileSync('content/site.json', 'utf8');
let pending;

const json = (body, status = 200) => new Response(JSON.stringify(body), { status });

globalThis.fetch = async (input, init = {}) => {
  const url = new URL(input instanceof Request ? input.url : input);
  if (!url.hostname.endsWith('github.com')) return realFetch(input, init);
  const body = init.body ? JSON.parse(init.body) : undefined;

  if (url.pathname === '/login/oauth/access_token') return json({ access_token: `token-${body.code}` });
  if (url.pathname === '/user') {
    return json({ login: new Headers(init.headers).get('authorization').replace('Bearer token-', '') });
  }
  const path = url.pathname.split('/').slice(4).join('/');
  if (path === 'git/ref/heads/main') return json({ object: { sha: head } });
  if (path === 'contents/content/site.json') {
    return json({ sha: sha(file), content: Buffer.from(file).toString('base64') });
  }
  if (path === 'git/blobs') {
    const id = sha(body.content);
    blobs.set(id, body.content);
    return json({ sha: id });
  }
  if (path === `git/commits/${head}`) return json({ tree: { sha: sha('tree') } });
  if (path === 'git/trees') {
    pending = body.tree;
    return json({ sha: sha(JSON.stringify(body)) });
  }
  if (path === 'git/commits') return json({ sha: sha(body.tree), html_url: 'https://github.com/x/y/commit/1' });
  if (path === 'git/refs/heads/main') {
    head = body.sha;
    file = Buffer.from(blobs.get(pending[0].sha), 'base64').toString('utf8');
    if (process.env.FAKE_GITHUB_LOG) {
      writeFileSync(process.env.FAKE_GITHUB_LOG, JSON.stringify({ paths: pending.map((f) => f.path), file }));
    }
    return json({});
  }
  return json({ message: `Unexpected request: ${path}` }, 404);
};

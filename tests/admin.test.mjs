// Run `npm run build` first. Starts the built site against a fake GitHub.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';

const port = 3199;
const base = `http://localhost:${port}`;
const log = join(mkdtempSync(join(tmpdir(), 'admin-test-')), 'commit.json');
const webp = Buffer.from('RIFF\0\0\0\0WEBPVP8 ').toString('base64');
let server;

before(async () => {
  server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-p', String(port)], {
    detached: true,
    stdio: 'ignore',
    env: {
      ...process.env,
      NODE_OPTIONS: '--import ./tests/fake-github.mjs',
      FAKE_GITHUB_LOG: log,
      GITHUB_CLIENT_ID: 'id',
      GITHUB_CLIENT_SECRET: 'secret',
      SESSION_SECRET: 'x'.repeat(40),
    },
  });
  for (let i = 0; i < 60; i++) {
    if (await fetch(base).then((r) => r.ok, () => false)) return;
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error('server did not start');
});
after(() => process.kill(-server.pid));

async function signIn(user, state) {
  const login = await fetch(`${base}/api/auth/login`, { redirect: 'manual' });
  const stateCookie = login.headers.getSetCookie()[0].split(';')[0];
  const sent = state ?? new URL(login.headers.get('location')).searchParams.get('state');
  const res = await fetch(`${base}/api/auth/callback?code=${user}&state=${sent}`, {
    redirect: 'manual',
    headers: { cookie: stateCookie },
  });
  const session = res.headers.getSetCookie().find((c) => c.startsWith('admin_session='));
  return { location: res.headers.get('location'), session };
}

const save = (cookie, body, origin = base) =>
  fetch(`${base}/api/admin/content`, {
    method: 'POST',
    headers: { cookie, origin, 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });

test('signed-out visitors cannot read or save', async () => {
  assert.equal((await fetch(`${base}/api/admin/content`)).status, 401);
  assert.equal((await save('admin_session=forged', {})).status, 401);
});

test('another GitHub account gets no session', async () => {
  const { location, session } = await signIn('someone-else');
  assert.match(location, /error=forbidden/);
  assert.equal(session, undefined);
});

test('a wrong state value gets no session', async () => {
  const { location, session } = await signIn('moovendhan-v', 'wrong');
  assert.match(location, /error=login/);
  assert.equal(session, undefined);
});

test('the owner can save content and an image in one commit', async () => {
  const { session } = await signIn('moovendhan-v');
  assert.match(session, /HttpOnly/i);
  const cookie = session.split(';')[0];
  const { content, version } = await (await fetch(`${base}/api/admin/content`, { headers: { cookie } })).json();

  content.videos.push({ url: 'https://youtu.be/abc123', title: 'New video', description: '', image: '' });
  content.gallery.items.push({ image: '/uploads/new-1.webp', title: 'New', alt: '' });
  const body = { version, content, uploads: [{ path: '/uploads/new-1.webp', base64: webp }] };

  assert.equal((await save(cookie, body, 'https://evil.example')).status, 403);
  const notAnImage = { ...body, uploads: [{ path: '/uploads/new-1.webp', base64: 'aGVsbG8=' }] };
  assert.equal((await save(cookie, notAnImage)).status, 400);
  const outside = { ...body, uploads: [{ path: '/uploads/../app.webp', base64: webp }] };
  assert.equal((await save(cookie, outside)).status, 400);
  const badLink = structuredClone(body);
  badLink.content.projects[0].href = 'javascript:alert(1)';
  assert.equal((await save(cookie, badLink)).status, 400);

  const ok = await save(cookie, body);
  assert.equal(ok.status, 200);
  const committed = JSON.parse(readFileSync(log, 'utf8'));
  assert.deepEqual(committed.paths, ['content/site.json', 'public/uploads/new-1.webp']);
  assert.equal(JSON.parse(committed.file).videos.at(-1).title, 'New video');

  // The old version is now stale.
  assert.equal((await save(cookie, body)).status, 409);
});

import 'server-only';
import { config } from './admin';

const CONTENT_PATH = 'content/site.json';

export class GitHubError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function api<T>(token: string, path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`https://api.github.com/repos/${config.repo}${path}`, {
    ...init,
    cache: 'no-store',
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
    },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new GitHubError(res.status, body.message || `GitHub request failed (${res.status})`);
  }
  return res.json();
}

const post = <T>(token: string, path: string, body: unknown, method = 'POST') =>
  api<T>(token, path, { method, body: JSON.stringify(body) });

async function readFile(token: string, ref: string) {
  return api<{ sha: string; content: string }>(token, `/contents/${CONTENT_PATH}?ref=${ref}`);
}

/** The content file as it is on GitHub now. `version` changes whenever the file does. */
export async function readContent(token: string) {
  const file = await readFile(token, config.branch);
  return { version: file.sha, content: JSON.parse(Buffer.from(file.content, 'base64').toString('utf8')) };
}

export interface Upload {
  /** Repository path, for example public/uploads/photo-1a2b.webp */
  path: string;
  base64: string;
}

/** Writes the content file and any new images as a single commit. */
export async function commit(token: string, json: string, uploads: Upload[], version: string) {
  const ref = await api<{ object: { sha: string } }>(token, `/git/ref/heads/${config.branch}`);
  const head = ref.object.sha;

  if ((await readFile(token, head)).sha !== version) {
    throw new GitHubError(409, 'The content changed on GitHub since you opened this page. Reload and try again.');
  }

  const files = [{ path: CONTENT_PATH, base64: Buffer.from(json).toString('base64') }, ...uploads];
  const tree = [];
  for (const file of files) {
    const blob = await post<{ sha: string }>(token, '/git/blobs', { content: file.base64, encoding: 'base64' });
    tree.push({ path: file.path, mode: '100644', type: 'blob', sha: blob.sha });
  }

  const parent = await api<{ tree: { sha: string } }>(token, `/git/commits/${head}`);
  const newTree = await post<{ sha: string }>(token, '/git/trees', { base_tree: parent.tree.sha, tree });
  const created = await post<{ sha: string; html_url: string }>(token, '/git/commits', {
    message: uploads.length
      ? `content: update site and add ${uploads.length} image(s)`
      : 'content: update site',
    tree: newTree.sha,
    parents: [head],
  });
  // Not forced: GitHub rejects this if someone else pushed in the meantime.
  await post(token, `/git/refs/heads/${config.branch}`, { sha: created.sha }, 'PATCH');

  return { url: created.html_url, version: tree[0].sha };
}

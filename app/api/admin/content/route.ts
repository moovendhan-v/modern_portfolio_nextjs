import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { open, SESSION_COOKIE } from '@/lib/admin';
import { commit, GitHubError, readContent } from '@/lib/github';
import { contentSchema } from '@/lib/schema';

const MAX_BYTES = 4_500_000; // Netlify rejects request bodies much above this.

const bodySchema = z.object({
  version: z.string().regex(/^[0-9a-f]{40}$/),
  content: contentSchema,
  uploads: z
    .array(z.object({
      path: z.string().regex(/^\/uploads\/[a-z0-9-]+\.(webp|jpg|png)$/),
      base64: z.string().regex(/^[A-Za-z0-9+/]+={0,2}$/),
    }))
    .max(12),
});

/** Rejects files whose bytes are not the image type their name says. */
function isImage(path: string, base64: string) {
  const head = Buffer.from(base64.slice(0, 24), 'base64');
  if (path.endsWith('.webp')) return head.toString('ascii', 0, 4) === 'RIFF' && head.toString('ascii', 8, 12) === 'WEBP';
  if (path.endsWith('.png')) return head.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]));
  return head.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]));
}

const fail = (status: number, error: string) => NextResponse.json({ error }, { status });

const githubFail = (error: unknown) => {
  console.error('Admin request failed:', error);
  return error instanceof GitHubError ? fail(error.status, error.message) : fail(500, 'Something went wrong.');
};

export async function GET(request: NextRequest) {
  const session = open(request.cookies.get(SESSION_COOKIE)?.value);
  if (!session) return fail(401, 'Sign in again.');
  try {
    return NextResponse.json(await readContent(session.token));
  } catch (error) {
    return githubFail(error);
  }
}

export async function POST(request: NextRequest) {
  const session = open(request.cookies.get(SESSION_COOKIE)?.value);
  if (!session) return fail(401, 'Sign in again.');

  // Only this site's own pages may save.
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  const origin = request.headers.get('origin');
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== host) return fail(403, 'Wrong origin.');

  const raw = await request.text();
  if (raw.length > MAX_BYTES) return fail(413, 'Too much to save at once. Save after every few images.');

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return fail(400, 'Invalid request.');
  }
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return fail(400, `${issue.path.join(' › ')}: ${issue.message}`);
  }
  const { content, uploads, version } = parsed.data;
  if (!uploads.every((u) => isImage(u.path, u.base64))) return fail(400, 'One of the files is not a valid image.');

  try {
    const result = await commit(
      session.token,
      `${JSON.stringify(content, null, 2)}\n`,
      uploads.map((u) => ({ path: `public${u.path}`, base64: u.base64 })),
      version
    );
    return NextResponse.json(result);
  } catch (error) {
    return githubFail(error);
  }
}

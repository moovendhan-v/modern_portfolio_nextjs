import { randomBytes } from 'node:crypto';
import { NextResponse } from 'next/server';
import { config, cookieOptions, isConfigured, STATE_COOKIE } from '@/lib/admin';

export async function GET(request: Request) {
  if (!isConfigured()) return NextResponse.redirect(new URL('/admin', request.url));

  const state = randomBytes(16).toString('hex');
  const url = new URL('https://github.com/login/oauth/authorize');
  url.searchParams.set('client_id', config.clientId);
  // Enough to commit to a public repository. A private content repository would need "repo".
  url.searchParams.set('scope', 'public_repo');
  url.searchParams.set('state', state);
  url.searchParams.set('allow_signup', 'false');

  const response = NextResponse.redirect(url);
  response.cookies.set(STATE_COOKIE, state, cookieOptions(600));
  return response;
}

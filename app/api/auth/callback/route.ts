import { NextRequest, NextResponse } from 'next/server';
import {
  config, cookieOptions, isConfigured, seal, SESSION_COOKIE, SESSION_SECONDS, STATE_COOKIE,
} from '@/lib/admin';

export async function GET(request: NextRequest) {
  const back = (error?: string) => {
    const response = NextResponse.redirect(new URL(error ? `/admin?error=${error}` : '/admin', request.url));
    response.cookies.delete(STATE_COOKIE);
    return response;
  };

  const code = request.nextUrl.searchParams.get('code');
  const state = request.nextUrl.searchParams.get('state');
  if (!isConfigured() || !code || !state || state !== request.cookies.get(STATE_COOKIE)?.value) {
    return back('login');
  }

  try {
    const tokenResponse = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      cache: 'no-store',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ client_id: config.clientId, client_secret: config.clientSecret, code }),
    });
    const { access_token: token } = await tokenResponse.json();
    if (!token) return back('login');

    const userResponse = await fetch('https://api.github.com/user', {
      cache: 'no-store',
      headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}` },
    });
    const { login } = await userResponse.json();
    if (typeof login !== 'string') return back('login');
    if (login.toLowerCase() !== config.owner) return back('forbidden');

    const response = back();
    response.cookies.set(
      SESSION_COOKIE,
      seal({ login, token, expires: Date.now() + SESSION_SECONDS * 1000 }),
      cookieOptions(SESSION_SECONDS)
    );
    return response;
  } catch (error) {
    console.error('GitHub sign-in failed:', error);
    return back('login');
  }
}

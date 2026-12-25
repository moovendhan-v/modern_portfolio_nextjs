import 'server-only';
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';

export const SESSION_COOKIE = 'admin_session';
export const STATE_COOKIE = 'oauth_state';
export const SESSION_SECONDS = 8 * 60 * 60;

export const config = {
  clientId: process.env.GITHUB_CLIENT_ID ?? '',
  clientSecret: process.env.GITHUB_CLIENT_SECRET ?? '',
  secret: process.env.SESSION_SECRET ?? '',
  /** The only GitHub account that may edit the site. */
  owner: (process.env.ADMIN_GITHUB_LOGIN || 'moovendhan-v').toLowerCase(),
  repo: process.env.CONTENT_REPO || 'moovendhan-v/modern_portfolio_nextjs',
  branch: process.env.CONTENT_BRANCH || 'main',
};

export const isConfigured = () =>
  Boolean(config.clientId && config.clientSecret && config.secret.length >= 32);

export const cookieOptions = (maxAge: number) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
  maxAge,
});

const key = () => createHash('sha256').update(config.secret).digest();

export interface Session {
  login: string;
  token: string;
  expires: number;
}

/** AES-256-GCM, so the GitHub token in the cookie can be neither read nor changed. */
export function seal(session: Session): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key(), iv);
  const data = Buffer.concat([cipher.update(JSON.stringify(session), 'utf8'), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), data]).toString('base64url');
}

export function open(value: string | undefined): Session | null {
  if (!value || !isConfigured()) return null;
  try {
    const raw = Buffer.from(value, 'base64url');
    const decipher = createDecipheriv('aes-256-gcm', key(), raw.subarray(0, 12), { authTagLength: 16 });
    decipher.setAuthTag(raw.subarray(12, 28));
    const session: Session = JSON.parse(
      Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString('utf8')
    );
    const allowed = session.login.toLowerCase() === config.owner;
    return allowed && session.expires > Date.now() ? session : null;
  } catch {
    return null;
  }
}

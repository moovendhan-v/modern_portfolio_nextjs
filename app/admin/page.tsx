import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { config, isConfigured, open, SESSION_COOKIE } from '@/lib/admin';
import Editor from './editor';
import './admin.css';

export const metadata: Metadata = { title: 'Admin', robots: { index: false, follow: false } };

const errors: Record<string, string> = {
  login: 'GitHub sign-in did not complete. Try again.',
  forbidden: 'That GitHub account is not allowed to edit this site.',
};

export default async function Admin({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const session = open((await cookies()).get(SESSION_COOKIE)?.value);
  const { error } = await searchParams;

  if (session) return <Editor login={session.login} repo={config.repo} branch={config.branch} />;

  return (
    <section className="band section admin">
      <h2>Admin</h2>
      {error && errors[error] && <p role="alert">{errors[error]}</p>}
      {isConfigured() ? (
        <>
          <p>Sign in with GitHub to edit the site.</p>
          <a className="btn" href="/api/auth/login">Sign in with GitHub</a>
        </>
      ) : (
        <p>
          GitHub sign-in is not set up yet. Set GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET and SESSION_SECRET
          (at least 32 characters) where the site is deployed. The README explains how.
        </p>
      )}
    </section>
  );
}

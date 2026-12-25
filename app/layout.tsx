import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import './globals.css';
import Header from '@/components/header';
import Analytics from '@/components/analytics';
import { content } from '@/lib/content';

const { profile, socials } = content;
const title = `${profile.name} · ${profile.role}`;
const description = `${profile.name}, ${profile.role} in ${profile.location}. ${profile.intro}`;

export const metadata: Metadata = {
  metadataBase: new URL(profile.url),
  title: { default: title, template: `%s · ${profile.name}` },
  description,
  authors: { url: profile.url, name: profile.name },
  icons: { icon: '/favicon.ico', shortcut: '/favicon-32x32.png', apple: '/apple-touch-icon.png' },
  openGraph: { title, description, url: profile.url, type: 'website', images: [profile.photo] },
};

export const viewport: Viewport = { themeColor: '#060606' };

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: profile.name,
  alternateName: 'CyberTechMind',
  jobTitle: profile.role,
  description,
  url: profile.url,
  sameAs: Object.values(socials),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body style={{ margin: 0 }}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
        />
        <div className="frame">
          <Header />
          <main>{children}</main>
          <footer className="band">
            <Link href="/">{profile.name}</Link>
            <div>
              <Link href="/gallery">Gallery</Link>
              <Link href="/youtube">YouTube</Link>
              <Link href="/blogs">Blog</Link>
              <Link href="/contact">Contact</Link>
            </div>
          </footer>
        </div>
        <Analytics />
      </body>
    </html>
  );
}

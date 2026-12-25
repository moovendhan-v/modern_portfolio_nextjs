'use client';

import { useEffect } from 'react';

/** Loads analytics after the page is ready, so it never delays rendering. */
export default function Analytics() {
  useEffect(() => {
    const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
    // Never record the admin page.
    if (!key || location.pathname.startsWith('/admin')) return;

    import('posthog-js').then(({ default: posthog }) => {
      if (!posthog.__loaded) {
        posthog.init(key, {
          api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://app.posthog.com',
          autocapture: true,
          capture_pageview: false,
        });
      }
      posthog.capture('pageview', { url: location.href, referrer: document.referrer });
    });
  }, []);

  return null;
}

'use client'
import { useEffect } from 'react'

/** Loads analytics after the page is ready, so it never delays rendering. */
export function Analytics() {
  useEffect(() => {
    const key = process.env.NEXT_PUBLIC_POSTHOG_KEY
    if (!key) return

    import('posthog-js').then(({ default: posthog }) => {
      if (!posthog.__loaded) {
        posthog.init(key, {
          api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://app.posthog.com',
          autocapture: true, // Automatically track clicks, page views, etc.
          capture_pageview: false, // We'll manually track pageviews
        })
      }
      posthog.capture('pageview', {
        url: window.location.href,
        referrer: document.referrer,
      })
    })
  }, [])

  return null
}

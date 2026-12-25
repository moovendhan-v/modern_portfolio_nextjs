import { content } from './content';
import type { Content } from './schema';

type Article = Content['articles'][number];

/** Blogger posts that are not already curated in the content file. Empty without Blogger keys. */
async function newPosts(): Promise<Article[]> {
  const blogId = process.env.BLOGGER_BLOG_ID;
  const key = process.env.GOOGLE_API_KEY;
  if (!blogId || !key) return [];

  const params = new URLSearchParams({
    key, maxResults: '5', orderBy: 'published', fetchBodies: 'false', fields: 'items(title,url)',
  });
  try {
    const res = await fetch(`https://www.googleapis.com/blogger/v3/blogs/${blogId}/posts?${params}`, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw new Error(`status ${res.status}`);
    const { items = [] }: { items?: { title: string; url: string }[] } = await res.json();

    // Blogger may answer with http links; compare without the protocol.
    const path = (url: string) => url.replace(/^https?:\/\//, '');
    const known = new Set(content.articles.map((a) => path(a.href)));
    return items
      .filter((post) => !known.has(path(post.url)))
      .map((post) => ({ category: 'New', title: post.title, href: post.url, image: '/images/blog.webp' }));
  } catch (error) {
    console.error('Blogger request failed:', error);
    return [];
  }
}

export async function getArticles(): Promise<Article[]> {
  return [...(await newPosts()), ...content.articles];
}

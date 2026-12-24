export interface PostSummary {
  id: string;
  title: string;
  url: string;
  published: string;
}

/** Latest Blogger posts. Returns [] when Blogger is not configured or unreachable. */
export async function getLatestPosts(count: number): Promise<PostSummary[]> {
  const blogId = process.env.BLOGGER_BLOG_ID;
  const key = process.env.GOOGLE_API_KEY;
  if (!blogId || !key) return [];

  const params = new URLSearchParams({
    key,
    maxResults: String(count),
    orderBy: 'published',
    fetchBodies: 'false',
    fields: 'items(id,title,url,published)',
  });

  try {
    const res = await fetch(
      `https://www.googleapis.com/blogger/v3/blogs/${blogId}/posts?${params}`,
      { next: { revalidate: 3600 }, signal: AbortSignal.timeout(5000) }
    );
    if (!res.ok) {
      console.error(`Blogger request failed: ${res.status}`);
      return [];
    }
    const data = await res.json();
    return data.items ?? [];
  } catch (error) {
    console.error('Blogger request failed:', error);
    return [];
  }
}

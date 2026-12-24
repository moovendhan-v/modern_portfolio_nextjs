import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { site } from '@/lib/site';
import { getLatestPosts } from '@/lib/posts';

// Refresh blog posts hourly without redeploying.
export const revalidate = 3600;

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });

export default async function Page() {
  const posts = await getLatestPosts(site.blog.count);

  return (
    <main className="mx-auto max-w-5xl px-6">
      <section className="pb-20 pt-36 md:pb-28 md:pt-44">
        <p className="text-sm text-zinc-500">{site.hero.eyebrow}</p>
        <h1 className="mt-5 max-w-3xl text-4xl font-semibold tracking-tight md:text-6xl md:leading-[1.08]">
          {site.hero.title}
        </h1>
        <p className="mt-6 max-w-xl text-lg text-zinc-400">{site.hero.subtitle}</p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link
            href="#products"
            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-medium text-black hover:bg-zinc-200"
          >
            See the products <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/contact"
            className="rounded-full border border-white/15 px-5 py-2.5 text-sm font-medium hover:bg-white/5"
          >
            Get in touch
          </Link>
        </div>
      </section>

      <section id="products" className="scroll-mt-24 border-t border-white/10 py-20">
        <h2 className="text-sm text-zinc-500">Products</h2>
        <div className="mt-10 space-y-20">
          {site.products.map((product) => (
            <article key={product.name}>
              <div className="grid gap-8 md:grid-cols-2">
                <div>
                  <h3 className="text-3xl font-semibold tracking-tight">{product.name}</h3>
                  <p className="mt-2 text-lg text-zinc-300">{product.tagline}</p>
                </div>
                <div>
                  <p className="text-zinc-400">{product.description}</p>
                  {product.features.length > 0 && (
                    <ul className="mt-4 space-y-1.5 text-sm text-zinc-400">
                      {product.features.map((feature) => (
                        <li key={feature} className="flex gap-3">
                          <span aria-hidden className="text-zinc-600">—</span>
                          {feature}
                        </li>
                      ))}
                    </ul>
                  )}
                  <a
                    href={product.url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-6 inline-flex items-center gap-1 border-b border-white/30 pb-0.5 text-sm font-medium hover:border-white"
                  >
                    {product.cta} <ArrowUpRight className="h-4 w-4" />
                  </a>
                </div>
              </div>
              {product.image && (
                <a
                  href={product.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-10 block overflow-hidden rounded-xl border border-white/10"
                >
                  <Image
                    src={product.image}
                    alt={`${product.name} screenshot`}
                    width={2560}
                    height={1600}
                    sizes="(min-width: 1024px) 976px, 100vw"
                    className="h-auto w-full"
                  />
                </a>
              )}
            </article>
          ))}
        </div>
      </section>

      {posts.length > 0 && (
        <section className="border-t border-white/10 py-20">
          <div className="flex items-baseline justify-between">
            <h2 className="text-sm text-zinc-500">{site.blog.title}</h2>
            <Link href="/blogs" className="text-sm text-zinc-400 hover:text-white">
              All posts
            </Link>
          </div>
          <ul className="mt-6 divide-y divide-white/10">
            {posts.map((post) => (
              <li key={post.id}>
                <a
                  href={post.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex flex-col gap-1 py-5 hover:text-white md:flex-row md:justify-between md:gap-8"
                >
                  <span className="text-lg text-zinc-200">{post.title}</span>
                  <time dateTime={post.published} className="shrink-0 text-sm text-zinc-500">
                    {formatDate(post.published)}
                  </time>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}

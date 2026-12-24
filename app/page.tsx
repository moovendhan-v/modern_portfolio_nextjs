import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import MacWindow from '@/components/mac-window';
import { certifications, education, experiences } from '@/app/data/about';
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

const primaryButton =
  'rounded-lg bg-[#0a6cff] px-4 py-2 text-sm font-medium text-white hover:bg-[#2b7fff]';
const secondaryButton =
  'rounded-lg bg-white/10 px-4 py-2 text-sm font-medium text-white hover:bg-white/15';

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20 py-14 md:py-20">
      <h2 className="mb-8 text-2xl font-semibold tracking-tight md:text-3xl">{title}</h2>
      {children}
    </section>
  );
}

export default async function Page() {
  const posts = await getLatestPosts(site.blog.count);

  const background = [
    ...experiences.map((e) => ({ title: e.title, detail: e.company, period: e.period })),
    ...education.map((e) => ({ title: e.degree, detail: e.institution, period: e.period })),
    ...certifications.map((c) => ({ title: c.name, detail: c.issuer, period: c.year })),
  ];

  return (
    <main className="mx-auto max-w-5xl px-5 md:px-6">
      <section className="pb-10 pt-32 text-center md:pb-14 md:pt-40">
        <h1 className="text-4xl font-semibold tracking-tight md:text-6xl">{site.hero.title}</h1>
        <p className="mx-auto mt-5 max-w-xl text-lg text-zinc-400">{site.hero.subtitle}</p>
        <div className="mt-8 flex justify-center gap-3">
          <a href="#products" className={primaryButton}>
            My products
          </a>
          <a href="#contact" className={secondaryButton}>
            Get in touch
          </a>
        </div>
      </section>

      <Section id="about" title="Who I am">
        <MacWindow title="About Me">
          <div className="grid gap-8 p-6 md:grid-cols-[240px_1fr] md:p-10">
            <Image
              src={site.about.photo}
              alt={site.brand.name}
              width={480}
              height={515}
              sizes="240px"
              priority
              className="mx-auto h-auto w-full max-w-[240px] self-start rounded-lg"
            />
            <div>
              <div className="space-y-4 text-zinc-300">
                {site.about.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              <dl className="mt-8 divide-y divide-white/10 rounded-lg bg-white/5 px-4">
                {background.map((item) => (
                  <div key={item.title} className="flex justify-between gap-4 py-3 text-sm">
                    <dt>
                      <span className="block font-medium">{item.title}</span>
                      <span className="text-zinc-400">{item.detail}</span>
                    </dt>
                    <dd className="shrink-0 text-zinc-500">{item.period}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </MacWindow>
      </Section>

      <Section id="stack" title="Technologies I master">
        <div className="space-y-8">
          {site.stack.map((group) => (
            <div key={group.group}>
              <h3 className="mb-4 text-sm text-zinc-500">{group.group}</h3>
              <ul className="grid grid-cols-3 gap-y-6 sm:grid-cols-5 md:grid-cols-9">
                {group.items.map((item) => (
                  <li key={item.name} className="flex flex-col items-center gap-2 text-center">
                    <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-b from-white to-zinc-200 shadow-lg shadow-black/40">
                      <Image src={item.icon} alt="" width={36} height={36} unoptimized />
                    </span>
                    <span className="text-xs text-zinc-300">{item.name}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      <Section id="products" title="Products">
        <div className="space-y-12">
          {site.products.map((product) => (
            <article key={product.name}>
              <MacWindow title={product.name}>
                {product.image && (
                  <Image
                    src={product.image}
                    alt={`${product.name} screenshot`}
                    width={2560}
                    height={1600}
                    sizes="(min-width: 1024px) 976px, 100vw"
                    className="h-auto w-full border-b border-white/10"
                  />
                )}
                <div className="grid gap-6 p-6 md:grid-cols-2 md:p-8">
                  <div>
                    <h3 className="text-2xl font-semibold tracking-tight">{product.name}</h3>
                    <p className="mt-1 text-zinc-300">{product.tagline}</p>
                    <p className="mt-3 text-sm text-zinc-400">{product.description}</p>
                    <a
                      href={product.url}
                      target="_blank"
                      rel="noreferrer"
                      className={`mt-5 inline-block ${primaryButton}`}
                    >
                      {product.cta}
                    </a>
                  </div>
                  <ul className="list-disc space-y-2 pl-5 text-sm text-zinc-400 marker:text-zinc-600">
                    {product.features.map((feature) => (
                      <li key={feature}>{feature}</li>
                    ))}
                  </ul>
                </div>
              </MacWindow>
            </article>
          ))}
        </div>
      </Section>

      <Section id="blog" title={site.blog.title}>
        <MacWindow title="Latest posts">
          <ul className="text-sm">
            {posts.map((post) => (
              <li key={post.id} className="odd:bg-white/[0.04]">
                <a
                  href={post.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex flex-col gap-1 px-5 py-3.5 hover:bg-[#0a6cff] hover:text-white md:flex-row md:justify-between md:gap-8"
                >
                  <span>{post.title}</span>
                  <time dateTime={post.published} className="shrink-0 opacity-60">
                    {formatDate(post.published)}
                  </time>
                </a>
              </li>
            ))}
          </ul>
          <div className="px-5 py-4">
            <Link href="/blogs" className="text-sm font-medium text-[#4da3ff] hover:underline">
              Read all posts
            </Link>
          </div>
        </MacWindow>
      </Section>

      <Section id="contact" title="Get in touch">
        <p className="max-w-xl text-zinc-400">
          Have a project or a question? Send me a message.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/contact" className={primaryButton}>
            Contact form
          </Link>
          <a href={`mailto:${site.brand.email}`} className={secondaryButton}>
            {site.brand.email}
          </a>
        </div>
      </Section>
    </main>
  );
}

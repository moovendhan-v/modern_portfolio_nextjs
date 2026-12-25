import type { Metadata } from 'next';
import { FiArrowUpRight } from 'react-icons/fi';
import ArticleList from '@/components/article-list';
import { External, PageHeading } from '@/components/ui';
import { content } from '@/lib/content';
import { getArticles } from '@/lib/posts';

export const metadata: Metadata = { title: 'Blog' };
export const revalidate = 3600;

export default async function Blog() {
  return (
    <>
      <PageHeading title="Blog" info="Notes from building cloud systems and developer tools.">
        <External className="btn" href={content.socials.blog}>CyberTechMind <FiArrowUpRight /></External>
      </PageHeading>
      <section className="section band">
        <ArticleList articles={await getArticles()} />
      </section>
    </>
  );
}

'use client';

import { useState } from 'react';
import { FiArrowUpRight } from 'react-icons/fi';
import { External, stagger } from './ui';
import type { Content } from '@/lib/schema';

export default function ArticleList({ articles }: { articles: Content['articles'] }) {
  const [topic, setTopic] = useState('All');
  const [lead, ...rest] = articles.filter((a) => topic === 'All' || a.category === topic);

  return (
    <>
      <div className="filters" aria-label="Article topics">
        {['All', ...new Set(articles.map((a) => a.category))].map((t) => (
          <button aria-pressed={topic === t} key={t} onClick={() => setTopic(t)}>{t}</button>
        ))}
      </div>
      {lead && (
        <div className="journal" key={topic}>
          <External href={lead.href} className="feature glass enter">
            <div className="cover"><img src={lead.image} alt="" /></div>
            <div className="caption">
              <small>{lead.category}</small>
              <h2>{lead.title} <FiArrowUpRight /></h2>
            </div>
          </External>
          <div className="list">
            {rest.map((a, i) => (
              <External className="article enter" style={stagger(i)} key={a.href} href={a.href}>
                <img alt="" src={a.image} loading="lazy" />
                <div>
                  <small>{a.category}</small>
                  <h3>{a.title}</h3>
                </div>
                <FiArrowUpRight />
              </External>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

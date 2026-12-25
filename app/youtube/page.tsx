import type { Metadata } from 'next';
import { FiArrowUpRight } from 'react-icons/fi';
import { FaYoutube } from 'react-icons/fa6';
import { External, PageHeading, stagger } from '@/components/ui';
import { content } from '@/lib/content';
import type { Content } from '@/lib/schema';

export const metadata: Metadata = { title: 'YouTube' };

type Video = Content['videos'][number];

/** Handles youtu.be/ID, watch?v=ID and shorts/ID links. */
function Thumbnail({ video }: { video: Video }) {
  const url = new URL(video.url);
  const id = url.searchParams.get('v') || url.pathname.split('/').filter(Boolean).pop();
  return (
    <div className="videoCover">
      <img src={video.image || `https://i.ytimg.com/vi/${id}/hqdefault.jpg`} loading="lazy" alt="" />
      <FaYoutube aria-hidden />
    </div>
  );
}

export default function YouTube() {
  const [first, ...more] = content.videos;
  return (
    <>
      <PageHeading title="YouTube" info="Videos from my channel.">
        <External className="btn" href={content.socials.youtube}>Visit channel <FiArrowUpRight /></External>
      </PageHeading>
      <section className="band section">
        {first && (
          <External className="movie glass enter" href={first.url}>
            <Thumbnail video={first} />
            <div className="videoInfo">
              <small><FaYoutube /> YouTube</small>
              <h2>{first.title}</h2>
              {first.description && <p>{first.description}</p>}
              <span className="btn">Watch on YouTube <FiArrowUpRight /></span>
            </div>
          </External>
        )}
        {more.length > 0 && (
          <>
            <h2 className="more">More videos</h2>
            <div className="cards">
              {more.map((video, i) => (
                <External className="glass project enter" style={stagger(i)} key={video.url} href={video.url}>
                  <Thumbnail video={video} />
                  <div className="caption"><h3>{video.title} <FiArrowUpRight /></h3></div>
                </External>
              ))}
            </div>
          </>
        )}
      </section>
    </>
  );
}

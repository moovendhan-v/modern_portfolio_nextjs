import Link from 'next/link';
import { FiArrowDown, FiArrowUpRight, FiMapPin } from 'react-icons/fi';
import { FaGithub, FaLinkedin } from 'react-icons/fa6';
import { External, stagger } from '@/components/ui';
import { content } from '@/lib/content';
import { getArticles } from '@/lib/posts';

export const revalidate = 3600;

export default async function Home() {
  const { profile, socials, projects, about, stack } = content;
  const articles = (await getArticles()).slice(0, 3);

  return (
    <>
      <section className="hero band">
        <img className="portrait" alt={profile.name} src={profile.photo} fetchPriority="high" />
        <div className="intro enter">
          <div className="location"><FiMapPin /> {profile.location}</div>
          <h1>{profile.name}<em>.</em></h1>
          <p className="role">{profile.role}</p>
          <p className="summary">{profile.intro}</p>
          <div className="actions">
            <a className="btn" href="#projects">View projects <FiArrowDown /></a>
            <External href={socials.github} aria-label="GitHub"><FaGithub /></External>
            <External href={socials.linkedin} aria-label="LinkedIn"><FaLinkedin /></External>
          </div>
        </div>
      </section>

      <section className="band section" id="projects">
        <div className="sectionHead">
          <h2>Selected projects</h2>
          <External href={socials.github}>GitHub <FiArrowUpRight /></External>
        </div>
        <div className="cards">
          {projects.map((item, i) => (
            <External key={item.href} href={item.href} className="project glass enter" style={stagger(i + 1)}>
              <div className="cover"><img src={item.image} alt="" loading={i < 4 ? 'eager' : 'lazy'} /></div>
              <div className="caption">
                <h3>{item.name} <FiArrowUpRight /></h3>
                <p>{item.description}</p>
              </div>
            </External>
          ))}
        </div>
      </section>

      <section className="band section" id="about">
        <div className="sectionHead"><h2>Who I am</h2></div>
        <div className="about">
          <div>{about.paragraphs.map((p) => <p key={p}>{p}</p>)}</div>
          <dl className="timeline glass">
            {about.timeline.map((item) => (
              <div key={item.title}>
                <dt>{item.title}<span>{item.detail}</span></dt>
                <dd>{item.period}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="band section" id="technologies">
        <div className="sectionHead"><h2>Technologies I master</h2></div>
        {stack.map((group) => (
          <div className="stackGroup" key={group.group}>
            <h3>{group.group}</h3>
            <ul className="chips">
              {group.items.map((item) => (
                <li key={item.name} className="glass">
                  {item.icon && <img src={item.icon} alt="" loading="lazy" />}
                  {item.name}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className="band section" id="writing">
        <div className="sectionHead">
          <h2>Latest writing</h2>
          <Link href="/blogs">All posts <FiArrowUpRight /></Link>
        </div>
        <div className="list">
          {articles.map((a) => (
            <External className="article" key={a.href} href={a.href}>
              <img alt="" src={a.image} loading="lazy" />
              <div>
                <small>{a.category}</small>
                <h3>{a.title}</h3>
              </div>
              <FiArrowUpRight />
            </External>
          ))}
        </div>
      </section>
    </>
  );
}

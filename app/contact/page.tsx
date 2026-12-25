import type { Metadata } from 'next';
import { FiArrowUpRight, FiMapPin } from 'react-icons/fi';
import { FaGithub, FaLinkedin } from 'react-icons/fa6';
import CopyEmail from '@/components/copy-email';
import { External } from '@/components/ui';
import { content } from '@/lib/content';

export const metadata: Metadata = { title: 'Contact' };

export default function Contact() {
  const { profile, socials } = content;
  return (
    <section className="band contact">
      <div className="enter">
        <div className="location"><FiMapPin />{profile.location}</div>
        <h1>Get in touch<em>.</em></h1>
        <p>Have a project in mind or a question about my work?</p>
        <CopyEmail email={profile.email} />
        <div className="socialRow">
          <External href={socials.github}><FaGithub />GitHub<FiArrowUpRight /></External>
          <External href={socials.linkedin}><FaLinkedin />LinkedIn<FiArrowUpRight /></External>
        </div>
      </div>
      <img className="enter" src={profile.contactPhoto} alt="" />
    </section>
  );
}

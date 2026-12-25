'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FiArrowUpRight, FiBookOpen, FiChevronDown, FiCpu, FiGrid, FiUser, FiYoutube } from 'react-icons/fi';

const explore = [
  { href: '/#about', label: 'About', Icon: FiUser },
  { href: '/#technologies', label: 'Technologies', Icon: FiCpu },
  { href: '/gallery', label: 'Gallery', Icon: FiGrid },
  { href: '/youtube', label: 'YouTube', Icon: FiYoutube },
  { href: '/blogs', label: 'Blog', Icon: FiBookOpen },
];

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const dismiss = (e: PointerEvent) => {
      if (!container.current?.contains(e.target as Node)) setOpen(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  return (
    <header className="band header">
      <Link href="/" aria-label="Moovendhan home" className="logo">MV</Link>
      <nav aria-label="Main">
        <Link href="/#projects">Projects</Link>
        <div
          ref={container}
          className="menu"
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
          }}
        >
          <button
            ref={toggle}
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls="explore"
            className={explore.some((p) => p.href === pathname) ? 'current' : ''}
          >
            Explore <FiChevronDown />
          </button>
          {open && (
            <div className="dropdown glass" id="explore">
              {explore.map(({ href, label, Icon }) => (
                <Link key={href} href={href} aria-current={pathname === href ? 'page' : undefined} onClick={() => setOpen(false)}>
                  <Icon />
                  {label}
                </Link>
              ))}
            </div>
          )}
        </div>
        <Link href="/contact" aria-current={pathname === '/contact' ? 'page' : undefined}>
          Contact <FiArrowUpRight />
        </Link>
      </nav>
    </header>
  );
}

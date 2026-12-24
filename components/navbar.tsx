'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { site } from '@/lib/site';

const navItems = [
  { href: '/#about', label: 'About' },
  { href: '/#stack', label: 'Technologies' },
  { href: '/#products', label: 'Products' },
  { href: '/#blog', label: 'Blog' },
  { href: '/#contact', label: 'Contact' },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  const links = navItems.map((item) => (
    <Link
      key={item.href}
      href={item.href}
      onClick={() => setIsOpen(false)}
      className={`text-sm hover:text-white ${pathname === item.href ? 'text-white' : 'text-zinc-400'}`}
    >
      {item.label}
    </Link>
  ));

  return (
    <nav className="fixed z-50 w-full border-b border-white/10 bg-[#1c1c1e]/70 backdrop-blur-xl backdrop-saturate-150">
      <div className="mx-auto flex h-12 max-w-5xl items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          {site.brand.logo && (
            <Image src={site.brand.logo} alt="" width={24} height={24} unoptimized />
          )}
          {site.brand.name}
        </Link>
        <div className="hidden gap-7 md:flex">{links}</div>
        <button
          type="button"
          className="md:hidden"
          aria-label="Toggle menu"
          aria-expanded={isOpen}
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {isOpen && (
        <div className="flex flex-col gap-4 border-t border-white/10 px-6 py-4 md:hidden">
          {links}
        </div>
      )}
    </nav>
  );
}

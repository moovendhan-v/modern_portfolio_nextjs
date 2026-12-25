import type { Metadata } from 'next';
import Gallery from '@/components/gallery';
import { content } from '@/lib/content';

export const metadata: Metadata = { title: 'Gallery' };

export default function Page() {
  return <Gallery {...content.gallery} />;
}

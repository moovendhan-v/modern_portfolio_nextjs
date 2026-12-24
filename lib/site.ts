import content from '@/content/site.json';

export interface Product {
  name: string;
  tagline: string;
  description: string;
  features: string[];
  url: string;
  cta: string;
  /** Path under /public. Leave empty for a text-only card. */
  image: string;
}

export const site: Omit<typeof content, 'products'> & { products: Product[] } = content;

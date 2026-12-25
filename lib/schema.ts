import { z } from 'zod';

const text = z.string().trim().min(1).max(300);
const optional = z.string().trim().max(1000);
const link = z.string().trim().max(500).regex(/^https?:\/\/\S+$/, 'must start with http:// or https://');
const localFile = /^\/(?!.*\.\.)[\w./-]+$/;
const image = z.string().max(500).regex(localFile, 'must be a file in the site, such as /uploads/photo.webp');
const optionalImage = z.union([z.literal(''), image]);

/** Everything the site shows. The admin page refuses to save content that does not match. */
export const contentSchema = z.object({
  profile: z.object({
    name: text, role: text, intro: text, location: text,
    email: z.string().email(), url: link, photo: image, contactPhoto: image,
  }),
  socials: z.object({ github: link, linkedin: link, youtube: link, blog: link }),
  projects: z.array(z.object({ name: text, description: optional, href: link, image })),
  about: z.object({
    paragraphs: z.array(z.string().trim().min(1).max(2000)),
    timeline: z.array(z.object({ title: text, detail: optional, period: optional })),
  }),
  stack: z.array(z.object({ group: text, items: z.array(z.object({ name: text, icon: optionalImage })) })),
  gallery: z.object({
    intro: optional,
    film: optionalImage,
    items: z.array(z.object({ image, title: text, alt: optional })),
  }),
  videos: z.array(z.object({ url: link, title: text, description: optional, image: optionalImage })),
  articles: z.array(z.object({ category: text, title: text, href: link, image })),
});

export type Content = z.infer<typeof contentSchema>;

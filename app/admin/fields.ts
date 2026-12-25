/** Describes the form. Each entry matches a key in content/site.json. */
export type Field =
  | { key: string; label: string; type: 'text' | 'textarea' | 'image' | 'paragraphs' }
  | { key: string; label: string; type: 'group'; fields: Field[] }
  | { key: string; label: string; type: 'list'; fields: Field[] };

const text = (key: string, label: string): Field => ({ key, label, type: 'text' });
const image = (key: string, label: string): Field => ({ key, label, type: 'image' });

export const fields: Field[] = [
  { key: 'profile', label: 'Profile', type: 'group', fields: [
    text('name', 'Name'), text('role', 'Role'), text('intro', 'Intro'), text('location', 'Location'),
    text('email', 'Email'), text('url', 'Site address'), image('photo', 'Home photo'), image('contactPhoto', 'Contact photo'),
  ] },
  { key: 'projects', label: 'Projects', type: 'list', fields: [
    text('name', 'Name'), text('description', 'Description'), text('href', 'Link'), image('image', 'Cover image'),
  ] },
  { key: 'videos', label: 'YouTube videos (the first is featured)', type: 'list', fields: [
    text('url', 'YouTube link'), text('title', 'Title'), text('description', 'Description'),
    image('image', 'Cover image (empty uses YouTube’s thumbnail)'),
  ] },
  { key: 'gallery', label: 'Gallery', type: 'group', fields: [
    text('intro', 'Intro'), text('film', 'Short film file (empty hides the button)'),
    { key: 'items', label: 'Photos', type: 'list', fields: [
      image('image', 'Photo'), text('title', 'Caption'), text('alt', 'Description for screen readers'),
    ] },
  ] },
  { key: 'articles', label: 'Blog cards', type: 'list', fields: [
    text('title', 'Title'), text('category', 'Topic'), text('href', 'Link'), image('image', 'Image'),
  ] },
  { key: 'about', label: 'Who I am', type: 'group', fields: [
    { key: 'paragraphs', label: 'Text (leave a blank line between paragraphs)', type: 'paragraphs' },
    { key: 'timeline', label: 'Work, education and certificates', type: 'list', fields: [
      text('title', 'Title'), text('detail', 'Where'), text('period', 'When'),
    ] },
  ] },
  { key: 'stack', label: 'Technologies', type: 'list', fields: [
    text('group', 'Group'),
    { key: 'items', label: 'Technologies', type: 'list', fields: [text('name', 'Name'), image('icon', 'Icon')] },
  ] },
  { key: 'socials', label: 'Links', type: 'group', fields: [
    text('github', 'GitHub'), text('linkedin', 'LinkedIn'), text('youtube', 'YouTube channel'), text('blog', 'Blog'),
  ] },
];

import { games } from '../src/data/games';
import { software } from '../src/data/software';
import { devlog } from '../src/data/devlog';
import { studio } from '../src/data/studio';
import en from '../src/i18n/locales/en.json';

/**
 * Every public, indexable page, with the English head tags the page sets for
 * itself at runtime (see `useDocumentMeta`). One list feeds both the sitemap
 * and the per-route HTML files, so the two can't drift apart, and unlisted
 * games and posts are absent from both: `visibility` stays the only gate.
 */
export interface PublicPage {
  path: string;
  title: string;
  description: string;
  /** Root-relative og:image; the studio logo when absent. */
  image?: string;
  priority: string;
  lastmod?: string;
  /** Pages people may land on but that shouldn't be in the sitemap. */
  sitemap?: false;
}

const fill = (text: string) => text.replace('{{studio}}', studio.name);

export function publicPages(): PublicPage[] {
  return [
    { path: '/', title: studio.name, description: studio.description, priority: '1.0' },
    {
      path: '/games',
      title: en.games.title,
      description: fill(en.meta.gamesDescription),
      priority: '0.9',
    },
    {
      path: '/software',
      title: en.software.title,
      description: fill(en.meta.softwareDescription),
      priority: '0.8',
    },
    {
      path: '/devlog',
      title: en.devlog.title,
      description: fill(en.meta.devlogDescription),
      priority: '0.7',
    },
    {
      path: '/press',
      title: en.press.title,
      description: fill(en.meta.pressDescription),
      priority: '0.6',
    },
    { path: '/about', title: en.about.title, description: studio.description, priority: '0.5' },
    {
      path: '/privacy',
      title: en.privacy.title,
      description: en.privacy.metaDescription,
      priority: '0.3',
    },
    {
      path: '/delete-account',
      title: en.delete.title,
      description: en.delete.metaDescription,
      priority: '0.1',
      sitemap: false,
    },
    {
      path: '/signin',
      title: en.auth.signIn,
      description: en.auth.metaDescription,
      priority: '0.1',
      sitemap: false,
    },
    ...[
      ...games.map((game) => ({ game, section: 'games' })),
      ...software.map((game) => ({ game, section: 'software' })),
    ]
      .filter(({ game }) => game.visibility === 'public')
      .map(({ game, section }) => ({
        path: `/${section}/${game.slug}`,
        title: game.title,
        description: game.tagline,
        ...(game.keyArt ? { image: game.keyArt.src } : {}),
        priority: '0.8',
      })),
    ...devlog
      .filter((post) => post.visibility === 'public')
      .map((post) => ({
        path: `/devlog/${post.slug}`,
        title: post.title,
        description: post.summary,
        priority: '0.6',
        lastmod: post.date,
      })),
  ];
}

const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * The built app shell with one page's head tags filled in, so crawlers and
 * link previews (which don't run JavaScript) see that page's own title,
 * description, image and canonical URL. The app replaces them again at runtime.
 */
export function pageHtml(shell: string, page: PublicPage): string {
  const title = escapeHtml(
    page.title === studio.name ? page.title : `${page.title} — ${studio.name}`,
  );
  const description = escapeHtml(page.description);
  const url = `${studio.url}${page.path}`;
  const image = `${studio.url}${page.image ?? '/brand/logo-512.png'}`;

  const setMeta = (html: string, attr: 'name' | 'property', key: string, content: string) => {
    const tag = new RegExp(`<meta\\s+${attr}="${key}"\\s+content="[^"]*"\\s*/?>`);
    const replacement = `<meta ${attr}="${key}" content="${content}" />`;
    return tag.test(html)
      ? html.replace(tag, replacement)
      : html.replace('</head>', `    ${replacement}\n  </head>`);
  };

  let html = shell.replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`);
  html = setMeta(html, 'name', 'description', description);
  html = setMeta(html, 'property', 'og:url', url);
  html = setMeta(html, 'property', 'og:title', title);
  html = setMeta(html, 'property', 'og:description', description);
  html = setMeta(html, 'property', 'og:image', image);
  html = setMeta(html, 'name', 'twitter:title', title);
  html = setMeta(html, 'name', 'twitter:description', description);
  html = setMeta(html, 'name', 'twitter:image', image);
  return html.replace('</head>', `    <link rel="canonical" href="${url}" />\n  </head>`);
}

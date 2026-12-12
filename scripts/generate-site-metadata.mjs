import { readFile, writeFile } from 'node:fs/promises';
import { PAGES, PUBLIC_SITEMAP_ROUTES, SITE_NAME, SITE_URL } from '../site-config.mjs';

const esc = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
const iconTags = [
  '<link rel="icon" href="/favicon.ico" sizes="48x48">',
  '<link rel="icon" href="/icon.svg" type="image/svg+xml">',
  '<link rel="apple-touch-icon" href="/apple-touch-icon.png">',
  '<link rel="manifest" href="/site.webmanifest">'
].join('\n');

for (const [route, page] of Object.entries(PAGES)) {
  const path = route === '/' ? '/' : route;
  const canonical = `${SITE_URL}${path}`;
  const description = esc(page.description);
  const title = esc(page.title);
  const tags = [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}">`,
    ...(page.noindex ? ['<meta name="robots" content="noindex">'] : []),
    `<link rel="canonical" href="${canonical}">`,
    '<meta property="og:type" content="website">',
    `<meta property="og:site_name" content="${SITE_NAME}">`,
    `<meta property="og:title" content="${title}">`,
    `<meta property="og:description" content="${description}">`,
    `<meta property="og:url" content="${canonical}">`,
    `<meta property="og:image" content="${SITE_URL}/og-image.jpg">`,
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    '<meta property="og:image:alt" content="Maija Grayson. Content Creator, Videographer, Photographer.">',
    '<meta property="og:locale" content="en_US">',
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${title}">`,
    `<meta name="twitter:description" content="${description}">`,
    `<meta name="twitter:image" content="${SITE_URL}/og-image.jpg">`,
    '<meta name="theme-color" content="#FAF8F2">',
    iconTags
  ];
  if (route === '/') {
    const person = {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: SITE_NAME,
      url: SITE_URL,
      image: `${SITE_URL}/og-image.jpg`,
      jobTitle: 'Content Creator, Videographer, Photographer',
      description: 'Content creator, videographer and photographer studying creative advertising at BYU.',
      affiliation: { '@type': 'CollegeOrUniversity', name: 'Brigham Young University' },
      sameAs: ['https://instagram.com/maijagrayson']
    };
    tags.push(`<script type="application/ld+json">${JSON.stringify(person)}</script>`);
  }

  const file = new URL(`../${page.file}`, import.meta.url);
  const html = await readFile(file, 'utf8');
  const headStart = html.indexOf('<head>');
  const headEnd = html.indexOf('</head>');
  if (headStart < 0 || headEnd < 0) throw new Error(`Could not find head in ${page.file}`);
  const head = html.slice(headStart, headEnd);
  const cleaned = head
    .replace(/<title>[\s\S]*?<\/title>/i, '')
    .replace(/<meta\s+name="description"[^>]*>/gi, '')
    .replace(/<meta\s+name="robots"[^>]*>/gi, '')
    .replace(/<link\s+rel="canonical"[^>]*>/gi, '')
    .replace(/<meta\s+(?:property|name)="(?:og:[^"]+|twitter:[^"]+|theme-color)"[^>]*>/gi, '')
    .replace(/<link\s+rel="(?:icon|apple-touch-icon|manifest)"[^>]*>/gi, '')
    .replace(/<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/gi, '')
    .trimEnd();
  const updated = `${html.slice(0, headStart)}${cleaned}\n${tags.join('\n')}\n${html.slice(headEnd)}`;
  await writeFile(file, updated);
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${PUBLIC_SITEMAP_ROUTES.map(route => `  <url><loc>${SITE_URL}${route === '/' ? '/' : route}</loc></url>`).join('\n')}\n</urlset>\n`;
await writeFile(new URL('../public/sitemap.xml', import.meta.url), sitemap);

export const SITE_URL = 'https://maijagrayson.com';
export const SITE_NAME = 'Maija Grayson';
export const VERCEL_APP_URL = 'https://maija-grayson-portfolio.vercel.app';

export const PAGES = {
  '/': {
    file: 'index.html',
    title: 'Maija Grayson | Content Creator, Videographer, Photographer',
    description: 'Maija Grayson is a content creator, videographer and photographer studying creative advertising at BYU. See her campaigns, films, photos and log.'
  },
  '/adlab': {
    file: 'byu-adlab.html',
    title: 'BYU Adlab | Maija Grayson',
    description: 'Creative advertising work from the BYU Ad Lab by Maija Grayson: Chomps, Duraflame and The Container Store videos, social posts and print ads.'
  },
  '/videography': {
    file: 'videography.html',
    title: 'Videography | Maija Grayson',
    description: 'Videography by Maija Grayson, including a softball camp promo and a van life mini documentary.'
  },
  '/photography': {
    file: 'photography.html',
    title: 'Photography | Maija Grayson',
    description: 'Photography by Maija Grayson: the Diya Music and Aspen Salon photo projects.'
  },
  '/passion-project': {
    file: 'passion-project.html',
    title: 'Passion Project | Maija Grayson',
    description: 'A passion project by Maija Grayson. Coming soon.',
    noindex: true
  },
  '/about': {
    file: 'about-me.html',
    title: 'About | Maija Grayson',
    description: 'About Maija Grayson, a content creator, videographer and photographer from the creative advertising program at BYU.'
  },
  '/logbook': {
    file: 'log-book.html',
    title: 'Log Book | Maija Grayson',
    description: 'What Maija Grayson has been up to: project updates, her role on each, and behind-the-scenes photos and videos.'
  }
};

export const PUBLIC_SITEMAP_ROUTES = ['/', '/adlab', '/videography', '/photography', '/about', '/logbook'];
export const ALLOWED_STUDIO_HOSTS = new Set([
  new URL(SITE_URL).host,
  'www.maijagrayson.com',
  new URL(VERCEL_APP_URL).host
]);


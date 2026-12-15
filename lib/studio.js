import crypto from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { list, put } from '@vercel/blob';
import { ALLOWED_STUDIO_HOSTS } from '../site-config.mjs';

export const COOKIE = 'maija_studio_session';
export const CONTENT_PATH = 'content/site-content.json';
export const seed = JSON.parse(await readFile(new URL('../content/seed-content.json', import.meta.url), 'utf8'));
export const blobReady = () => Boolean(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN || process.env.VERCEL_OIDC_TOKEN);
const embedMetadata = new Map();

async function resolveEmbedMetadata(video, includeThumbnail = false) {
  if (video.width && video.height && (!includeThumbnail || video.thumb)) return video;
  try {
    const url = new URL(video.url);
    let endpoint;
    if (/(^|\.)vimeo\.com$/.test(url.hostname) && /\/(\d+)/.test(url.pathname)) {
      endpoint = new URL('https://vimeo.com/api/oembed.json'); endpoint.searchParams.set('url', `https://vimeo.com/${url.pathname.match(/\/(\d+)/)[1]}`);
    } else if (/(^|\.)youtu\.be$/.test(url.hostname) || /(^|\.)youtube\.com$/.test(url.hostname)) {
      endpoint = new URL('https://www.youtube.com/oembed'); endpoint.searchParams.set('url', video.url); endpoint.searchParams.set('format', 'json');
    }
    if (!endpoint) return { ...video, width: 16, height: 9 };
    let metadata = embedMetadata.get(endpoint.href);
    if (!metadata) {
      const response = await fetch(endpoint, { signal: AbortSignal.timeout(3000) });
      if (!response.ok) throw new Error('oEmbed lookup failed');
      const result = await response.json();
      metadata = { width: Number(result.width), height: Number(result.height), thumb: result.thumbnail_url || '' };
      embedMetadata.set(endpoint.href, metadata);
    }
    return {
      ...video,
      width: video.width || (metadata.width > 0 ? metadata.width : 16),
      height: video.height || (metadata.height > 0 ? metadata.height : 9),
      ...(includeThumbnail ? { thumb: video.thumb || metadata.thumb || undefined } : {})
    };
  } catch { return { ...video, width: video.width || 16, height: video.height || 9 }; }
}

async function withVideoMetadata(content, { thumbnails = false } = {}) {
  content.videos = await Promise.all((content.videos || []).map(video => resolveEmbedMetadata(video, thumbnails)));
  return content;
}

export function originAllowed(req) {
  const origin = req.headers.origin;
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').toLowerCase();
  if (!ALLOWED_STUDIO_HOSTS.has(host)) return false;
  if (!origin) return req.headers['sec-fetch-site'] === 'same-origin';
  try {
    const url = new URL(origin);
    return url.protocol === 'https:' && url.host.toLowerCase() === host;
  } catch { return false; }
}

function signature(value) {
  return crypto.createHmac('sha256', process.env.SESSION_SECRET).update(value).digest('base64url');
}

export function createSession() {
  const expires = Date.now() + 7 * 24 * 60 * 60 * 1000;
  const payload = String(expires);
  return `${payload}.${signature(payload)}`;
}

export function validSession(req) {
  if (!process.env.SESSION_SECRET) return false;
  const cookie = (req.headers.cookie || '').split(';').map(x => x.trim()).find(x => x.startsWith(`${COOKIE}=`));
  if (!cookie) return false;
  const value = decodeURIComponent(cookie.slice(COOKIE.length + 1));
  const [expires, supplied] = value.split('.');
  if (!expires || !supplied || Number(expires) < Date.now()) return false;
  const expected = Buffer.from(signature(expires));
  const actual = Buffer.from(supplied);
  return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
}

export function setCookie(res, value, maxAge) {
  res.setHeader('Set-Cookie', `${COOKIE}=${encodeURIComponent(value)}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${maxAge}`);
}

export function requireStudio(req, res) {
  if (!originAllowed(req)) { res.status(403).json({ error: 'This request could not be verified.' }); return false; }
  if (!validSession(req)) { res.status(401).json({ error: 'Please log in again.' }); return false; }
  return true;
}

export async function readContent() {
  if (blobReady()) {
    try {
      const found = await list({ prefix: CONTENT_PATH, limit: 1 });
      const blob = found.blobs.find(item => item.pathname === CONTENT_PATH);
      if (blob) {
        const response = await fetch(blob.url, { cache: 'no-store' });
        if (response.ok) return await withVideoMetadata(await response.json());
      }
      await writeContent(seed);
    } catch { /* Blob failures fall back to the bundled content seed. */ }
  }
  return withVideoMetadata(structuredClone(seed));
}

export async function writeContent(content) {
  await withVideoMetadata(content, { thumbnails: true });
  await put(CONTENT_PATH, JSON.stringify(content), { access: 'public', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json; charset=utf-8' });
}

export { withVideoMetadata };

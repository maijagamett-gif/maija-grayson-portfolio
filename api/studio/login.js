import crypto from 'node:crypto';
import { blobReady, createSession, originAllowed, setCookie, validSession } from '../../lib/studio.js';

const attempts = new Map();
const digest = value => crypto.createHash('sha256').update(value).digest();

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET') {
    if (!validSession(req)) return res.status(401).json({ error: 'Please log in.' });
    return res.status(200).json({ configured: Boolean(process.env.ADMIN_PASSWORD && process.env.SESSION_SECRET), storage: blobReady() });
  }
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' });
  if (!originAllowed(req)) return res.status(403).json({ error: 'This request could not be verified.' });
  if (!process.env.ADMIN_PASSWORD || !process.env.SESSION_SECRET) return res.status(503).json({ error: "Studio isn't set up yet. Add ADMIN_PASSWORD and SESSION_SECRET in Vercel." });
  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown').split(',')[0].trim();
  const now = Date.now();
  const current = (attempts.get(ip) || []).filter(time => now - time < 15 * 60 * 1000);
  if (current.length >= 5) return res.status(429).json({ error: 'Too many attempts. Please wait 15 minutes and try again.' });
  const password = String(req.body?.password || '');
  const expected = digest(process.env.ADMIN_PASSWORD);
  const supplied = digest(password);
  const ok = crypto.timingSafeEqual(expected, supplied);
  if (!ok) {
    current.push(now); attempts.set(ip, current);
    await new Promise(resolve => setTimeout(resolve, 500));
    return res.status(401).json({ error: 'That password did not match.' });
  }
  attempts.delete(ip);
  setCookie(res, createSession(), 7 * 24 * 60 * 60);
  return res.status(200).json({ ok: true });
}

import { COOKIE, originAllowed, setCookie, validSession } from '../../lib/studio.js';

export default function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' });
  if (!originAllowed(req)) return res.status(403).json({ error: 'This request could not be verified.' });
  if (!validSession(req)) return res.status(401).json({ error: 'Please log in again.' });
  setCookie(res, '', 0);
  res.setHeader('Set-Cookie', `${COOKIE}=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0`);
  return res.status(200).json({ ok: true });
}

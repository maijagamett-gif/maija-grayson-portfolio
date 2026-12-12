import { readContent, seed } from '../lib/studio.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed.' });
  res.setHeader('Cache-Control', 'no-store');
  try { return res.status(200).json(await readContent()); }
  catch { return res.status(200).json(seed); }
}

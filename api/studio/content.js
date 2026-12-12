import { blobReady, readContent, requireStudio, writeContent } from '../../lib/studio.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!requireStudio(req, res)) return;
  if (req.method === 'GET') {
    try { return res.status(200).json(await readContent()); }
    catch { return res.status(503).json({ error: 'Content storage is unavailable. Check the Vercel Blob connection.' }); }
  }
  if (req.method !== 'PUT') return res.status(405).json({ error: 'Method not allowed.' });
  if (!blobReady()) return res.status(503).json({ error: 'Connect a Vercel Blob store before saving.' });
  const content = req.body;
  if (!content || !Array.isArray(content.videos) || !Array.isArray(content.photoSessions) || !Array.isArray(content.entries)) return res.status(400).json({ error: 'The content could not be saved. Please reload and try again.' });
  try { await writeContent(content); return res.status(200).json({ ok: true }); }
  catch { return res.status(503).json({ error: 'Content storage is unavailable. Check the Vercel Blob connection.' }); }
}

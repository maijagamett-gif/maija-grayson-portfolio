import { blobReady, readContent, requireStudio, writeContent } from '../../lib/studio.js';
import { applyV6Updates, applyV7Updates, applyV71Updates, applyV72Updates } from '../../lib/content-migrations.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!requireStudio(req, res)) return;
  if (req.method === 'GET') {
    try {
      const content = await readContent();
      const v6Changed = applyV6Updates(content);
      const v7Changed = applyV7Updates(content);
      const v71Changed = applyV71Updates(content);
      const v72Changed = applyV72Updates(content);
      const changed = v6Changed || v7Changed || v71Changed || v72Changed;
      if (changed && blobReady()) await writeContent(content);
      return res.status(200).json(content);
    }
    catch { return res.status(503).json({ error: 'Content storage is unavailable. Check the Vercel Blob connection.' }); }
  }
  if (req.method !== 'PUT') return res.status(405).json({ error: 'Method not allowed.' });
  if (!blobReady()) return res.status(503).json({ error: 'Connect a Vercel Blob store before saving.' });
  const content = req.body;
  if (!content || !Array.isArray(content.videos) || !Array.isArray(content.photoSessions) || !Array.isArray(content.entries)) return res.status(400).json({ error: 'The content could not be saved. Please reload and try again.' });
  for (const video of content.videos) {
    if (video.description === undefined) video.description = '';
    if (typeof video.description !== 'string' || video.description.length > 2000) return res.status(400).json({ error: 'Video descriptions must be text with no more than 2,000 characters.' });
    video.description = video.description.trim();
  }
  try { await writeContent(content); return res.status(200).json({ ok: true }); }
  catch { return res.status(503).json({ error: 'Content storage is unavailable. Check the Vercel Blob connection.' }); }
}

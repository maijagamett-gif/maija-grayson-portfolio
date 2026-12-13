import { blobReady, readContent, requireStudio, writeContent } from '../../lib/studio.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!requireStudio(req, res)) return;
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' });

  const { kind, ids } = req.body || {};
  if (!['videos', 'photos'].includes(kind) || !Array.isArray(ids) || ids.some(id => typeof id !== 'string') || new Set(ids).size !== ids.length) {
    return res.status(400).json({ error: 'Provide a valid kind and a list of unique item IDs.' });
  }
  if (!blobReady()) return res.status(503).json({ error: 'Connect a Vercel Blob store before saving.' });

  try {
    const content = await readContent();
    const key = kind === 'videos' ? 'videos' : 'photoSessions';
    const items = content[key] || [];
    const currentIds = items.map(item => item.id);
    const sameSet = currentIds.length === ids.length && new Set(currentIds).size === currentIds.length && currentIds.every(id => ids.includes(id));
    if (!sameSet) return res.status(409).json({ error: 'stale' });
    const byId = new Map(items.map(item => [item.id, item]));
    content[key] = ids.map(id => byId.get(id));
    await writeContent(content);
    return res.status(200).json({ ok: true });
  } catch {
    return res.status(503).json({ error: 'Content storage is unavailable. Check the Vercel Blob connection.' });
  }
}

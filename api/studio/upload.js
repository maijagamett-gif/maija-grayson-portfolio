import { handleUpload } from '@vercel/blob/client';
import { blobReady, requireStudio } from '../../lib/studio.js';

const types = {
  '.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.webp':'image/webp','.gif':'image/gif','.avif':'image/avif','.heic':'image/heic',
  '.mp4':'video/mp4','.mov':'video/quicktime','.webm':'video/webm'
};

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' });
  if (!blobReady()) return res.status(503).json({ error: 'Connect a Vercel Blob store before uploading.' });
  if (!requireStudio(req, res)) return;
  try {
    const body = req.body;
    const extension = String(body?.pathname || '').toLowerCase().match(/\.[a-z0-9]+$/)?.[0];
    const expected = types[extension];
    if (!expected || body?.contentType !== expected || String(body.pathname).includes('..')) return res.status(400).json({ error: 'That file type is not supported. Use JPG, PNG, WebP, GIF, AVIF, MP4, MOV, or WebM.' });
    const isVideo = expected.startsWith('video/');
    const jsonResponse = await handleUpload({
      body,
      request: req,
      onBeforeGenerateToken: async pathname => {
        if (!pathname.startsWith('media/') || pathname.length > 300) throw new Error('Invalid upload path.');
        return { allowedContentTypes: [expected], maximumSizeInBytes: isVideo ? 500 * 1024 * 1024 : 20 * 1024 * 1024, addRandomSuffix: true, tokenPayload: JSON.stringify({ mediaType: isVideo ? 'video' : 'image' }) };
      },
      onUploadCompleted: async () => {}
    });
    return res.status(200).json(jsonResponse);
  } catch { return res.status(400).json({ error: 'The upload could not start. Check the file and try again.' }); }
}

import { issueSignedToken } from '@vercel/blob';
import { handleUploadPresigned } from '@vercel/blob/client';
import { blobReady, requireStudio } from '../../lib/studio.js';

const types = {
  '.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.webp':'image/webp','.gif':'image/gif','.avif':'image/avif','.heic':'image/heic',
  '.mp4':'video/mp4','.mov':'video/quicktime','.webm':'video/webm'
};

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' });
  if (!requireStudio(req, res)) return;
  if (!blobReady()) return res.status(503).json({ error: 'Connect a Vercel Blob store before uploading.' });
  try {
    const body = req.body;
    const jsonResponse = await handleUploadPresigned({
      body,
      request: req,
      getSignedToken: async pathname => {
        const cleanPath = String(pathname || '');
        const extension = cleanPath.toLowerCase().match(/\.[a-z0-9]+$/)?.[0];
        const expected = types[extension];
        if (!expected || !cleanPath.startsWith('media/') || cleanPath.includes('..') || cleanPath.length > 300) {
          throw new Error('That file type or upload path is not supported.');
        }
        const isVideo = expected.startsWith('video/');
        const maximumSizeInBytes = isVideo ? 500 * 1024 * 1024 : 20 * 1024 * 1024;
        return {
          token: await issueSignedToken({
            pathname: cleanPath,
            operations: ['put'],
            allowedContentTypes: [expected],
            maximumSizeInBytes,
            validUntil: Date.now() + 10 * 60 * 1000
          }),
          urlOptions: {
            allowedContentTypes: [expected],
            maximumSizeInBytes,
            addRandomSuffix: true,
            validUntil: Date.now() + 10 * 60 * 1000
          }
        };
      },
      onUploadCompleted: async () => {}
    });
    return res.status(200).json(jsonResponse);
  } catch { return res.status(400).json({ error: 'The upload could not start. Check the file and try again.' }); }
}

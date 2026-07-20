const { put } = require('@vercel/blob');
const { kv } = require('@vercel/kv');
const crypto = require('crypto');

module.exports.config = {
  api: { bodyParser: { sizeLimit: '8mb' } },
};

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).end();
  }
  try {
    const { pin, dataUrl } = req.body || {};
    if (!dataUrl) return res.status(400).json({ error: 'No image data provided' });

    const saved = await kv.get('journal-pin-hash');
    if (!saved) return res.status(401).json({ error: 'No PIN set yet' });
    const hash = crypto.createHash('sha256').update(String(pin || '')).digest('hex');
    if (hash !== saved) return res.status(401).json({ error: 'Wrong PIN' });

    const match = dataUrl.match(/^data:(image\/\w+);base64,(.+)$/);
    if (!match) return res.status(400).json({ error: 'Invalid image data' });
    const mime = match[1];
    const buffer = Buffer.from(match[2], 'base64');
    const ext = mime.split('/')[1] || 'jpg';
    const filename = `photo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

    const blob = await put(filename, buffer, { access: 'public', contentType: mime });
    return res.status(200).json({ url: blob.url });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Upload failed' });
  }
};

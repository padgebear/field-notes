const { kv } = require('@vercel/kv');
const crypto = require('crypto');

module.exports = async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const saved = await kv.get('journal-pin-hash');
      return res.status(200).json({ isSet: !!saved });
    }

    if (req.method === 'POST') {
      const { action, pin } = req.body || {};
      if (!pin) return res.status(400).json({ error: 'PIN required' });
      const hash = crypto.createHash('sha256').update(String(pin)).digest('hex');

      if (action === 'set') {
        const existing = await kv.get('journal-pin-hash');
        if (existing) return res.status(409).json({ error: 'A PIN is already set' });
        await kv.set('journal-pin-hash', hash);
        return res.status(200).json({ ok: true });
      }

      if (action === 'verify') {
        const saved = await kv.get('journal-pin-hash');
        return res.status(200).json({ ok: saved === hash });
      }

      return res.status(400).json({ error: 'Unknown action' });
    }

    res.setHeader('Allow', ['GET', 'POST']);
    return res.status(405).end();
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
};

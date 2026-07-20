const { kv } = require('@vercel/kv');
const crypto = require('crypto');

async function checkPin(pin) {
  if (!pin) return false;
  const saved = await kv.get('journal-pin-hash');
  if (!saved) return false;
  const hash = crypto.createHash('sha256').update(String(pin)).digest('hex');
  return hash === saved;
}

module.exports = async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const ids = (await kv.get('journal-index')) || [];
      const stops = [];
      for (const id of ids) {
        const stop = await kv.get('stop:' + id);
        if (stop) stops.push(stop);
      }
      return res.status(200).json({ stops });
    }

    if (req.method === 'POST') {
      const { pin, stop } = req.body || {};
      const ok = await checkPin(pin);
      if (!ok) return res.status(401).json({ error: 'Wrong or missing PIN' });
      if (!stop || !stop.id || !stop.title) {
        return res.status(400).json({ error: 'Missing stop data' });
      }
      await kv.set('stop:' + stop.id, stop);
      const ids = (await kv.get('journal-index')) || [];
      if (!ids.includes(stop.id)) {
        ids.push(stop.id);
        await kv.set('journal-index', ids);
      }
      return res.status(200).json({ ok: true });
    }

    if (req.method === 'DELETE') {
      const { pin, id } = req.body || {};
      const ok = await checkPin(pin);
      if (!ok) return res.status(401).json({ error: 'Wrong or missing PIN' });
      if (!id) return res.status(400).json({ error: 'Missing id' });
      await kv.del('stop:' + id);
      const ids = ((await kv.get('journal-index')) || []).filter((x) => x !== id);
      await kv.set('journal-index', ids);
      return res.status(200).json({ ok: true });
    }

    res.setHeader('Allow', ['GET', 'POST', 'DELETE']);
    return res.status(405).end();
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
};

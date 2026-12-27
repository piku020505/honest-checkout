import { list } from '@vercel/blob';
import { summarise } from '../lib/study.js';
async function names(prefix) {
  const out = []; let cursor;
  do { const r = await list({ prefix, cursor, limit: 1000 }); out.push(...r.blobs.map(b => b.pathname)); cursor = r.hasMore ? r.cursor : null } while (cursor);
  return out;
}
export default async function handler(req, res) {
  try { const [s, f] = await Promise.all([names('s2/'), names('f2/')]); res.setHeader('Cache-Control', 'public, s-maxage=900, stale-while-revalidate=3600'); res.status(200).json(summarise(s, f)) }
  catch (e) { console.error('stats failed', e.message); res.setHeader('Cache-Control', 'no-store'); res.status(500).json({ error: 'unavailable' }) }
}

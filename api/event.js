import { put } from '@vercel/blob';
import { validId, groupOf, finishPath } from '../lib/study.js';
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  let b = req.body; try { if (typeof b === 'string') b = JSON.parse(b) } catch { b = null }
  const path = b?.type === 'start' && validId(b.id) ? `s3/${groupOf(b.id)}/${b.id}` : b?.type === 'finish' ? finishPath(b) : b?.type === 'check' ? 'h/check' : null; // 'check' tests saving without adding a visitor
  if (!path) return res.status(400).end();
  try { await put(path, '1', { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'text/plain' }); res.status(204).end() }
  catch (e) { console.error('save failed', e.message); res.status(500).end() }
}

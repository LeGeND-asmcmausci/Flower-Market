import { timingSafeEqual } from 'node:crypto';

function authorized(header, token) {
  if (!/^[a-f0-9]{64}$/.test(token ?? '')) return false;
  const expected = Buffer.from('Bearer ' + token);
  const actual = Buffer.from(header || '');
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export default async function catalog(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const end = status => res.status(status).end();
  const { JSONBIN_BIN, JSONBIN_KEY, ADMIN_TOKEN } = process.env;
  if (!['GET', 'POST', 'PUT'].includes(req.method)) return end(405);
  if (req.method !== 'GET' && !authorized(req.headers.authorization, ADMIN_TOKEN)) return end(401);
  if (!JSONBIN_KEY || !/^[a-f0-9]{24}$/i.test(JSONBIN_BIN ?? '')) return end(503);
  if (req.method === 'POST') return end(204);

  const write = req.method === 'PUT';
  const headers = { 'X-Access-Key': JSONBIN_KEY, 'X-Bin-Meta': 'false' };
  let body;
  if (write) {
    if (req.headers['content-type']?.split(';')[0] !== 'application/json') return end(415);
    const products = req.body?.products;
    if (!Array.isArray(products) || products.length > 1000 ||
        !products.every(p => Number.isSafeInteger(p?.id) && typeof p.name === 'string' &&
          p.name.trim() && typeof p.img === 'string' && p.img && Number.isFinite(p.price) && p.price >= 0)) return end(400);
    body = JSON.stringify({ products });
    if (Buffer.byteLength(body) > 1000000) return end(413);
    headers['Content-Type'] = 'application/json';
  }
  try {
    const url = 'https://api.jsonbin.io/v3/b/' + JSONBIN_BIN + (write ? '' : '/latest');
    const upstream = await fetch(url, { method: req.method, headers, body, redirect: 'error', signal: AbortSignal.timeout(7000) });
    if (!upstream.ok) return end(502);
    if (write) return end(204);
    const data = await upstream.json();
    const products = Array.isArray(data) ? data : data?.products;
    if (!Array.isArray(products)) return end(502);
    return res.status(200).json({ products });
  } catch {
    return end(502);
  }
}

// POST /api/strips  ->  stores the 4 "first half" photos and returns { id }

const ALPHABET = 'abcdefghijklmnopqrstuvwxyz0123456789';
const PREFIX = 'data:image/jpeg;base64,';
const MAX_IMAGE_CHARS = 600000;      // ~450 KB per photo
const MAX_BODY_BYTES = 2500000;
const TTL_SECONDS = 60 * 60 * 24 * 30; // links expire after 30 days

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });

function newId() {
  const bytes = crypto.getRandomValues(new Uint8Array(10));
  return Array.from(bytes, b => ALPHABET[b % ALPHABET.length]).join('');
}

export async function onRequestPost({ request, env }) {
  if (!env.STRIPS) return json({ error: 'KV binding STRIPS is not configured' }, 500);

  const len = Number(request.headers.get('content-length') || 0);
  if (len > MAX_BODY_BYTES) return json({ error: 'too large' }, 413);

  let body;
  try { body = await request.json(); } catch { return json({ error: 'bad json' }, 400); }

  const halves = body && body.halves;
  if (!Array.isArray(halves) || halves.length !== 4) return json({ error: 'need 4 halves' }, 400);
  for (const h of halves) {
    if (typeof h !== 'string' || !h.startsWith(PREFIX) || h.length > MAX_IMAGE_CHARS) {
      return json({ error: 'bad image' }, 400);
    }
    if (!/^[A-Za-z0-9+/=]+$/.test(h.slice(PREFIX.length))) return json({ error: 'bad image' }, 400);
  }

  const id = newId();
  await env.STRIPS.put('strip:' + id, JSON.stringify({ halves, created: Date.now() }), {
    expirationTtl: TTL_SECONDS,
  });
  return json({ id });
}

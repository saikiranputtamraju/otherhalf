// GET /api/strips/:id  ->  { halves: [4 jpeg data URLs], created }

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });

export async function onRequestGet({ params, env }) {
  if (!env.STRIPS) return json({ error: 'KV binding STRIPS is not configured' }, 500);
  const id = String(params.id || '');
  if (!/^[a-z0-9]{10}$/.test(id)) return json({ error: 'not found' }, 404);

  const raw = await env.STRIPS.get('strip:' + id);
  if (!raw) return json({ error: 'not found' }, 404);

  return new Response(raw, {
    headers: { 'content-type': 'application/json', 'cache-control': 'private, max-age=60' },
  });
}

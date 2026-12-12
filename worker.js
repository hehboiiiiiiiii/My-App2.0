// Backend: login check + saving the app data in the D1 database
const sha = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))]
  .map(b => b.toString(16).padStart(2, '0')).join('');

export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.pathname === '/api/data') {
      if (!env.APP_PASSWORD) return new Response('Password not set', { status: 500 });
      const want = await sha(env.APP_PASSWORD + 'easyacc');
      if (req.headers.get('Authorization') !== 'Bearer ' + want)
        return new Response('Unauthorized', { status: 401 });
      const row = await env.DB.prepare('SELECT data, updated FROM store WHERE id = 1').first();
      if (req.method === 'GET')
        return Response.json({ data: row ? row.data : null, updated: row ? row.updated : 0 });
      if (req.method === 'PUT') {
        const { data, base } = await req.json();
        // Another device saved first: refuse, so nothing is overwritten by mistake
        if (row && row.updated !== base) return Response.json({ updated: row.updated }, { status: 409 });
        const now = Date.now();
        await env.DB.prepare(
          'INSERT INTO store (id, data, updated) VALUES (1, ?, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data, updated = excluded.updated'
        ).bind(data, now).run();
        return Response.json({ updated: now });
      }
    }
    return env.ASSETS.fetch(req);
  }
};

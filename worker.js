export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/items") {
      if (request.method === "POST") {
        const { name } = await request.json();
        await env.DB.prepare("INSERT INTO items (name) VALUES (?)")
          .bind(name).run();
        return Response.json({ ok: true });
      }
      const { results } = await env.DB
        .prepare("SELECT * FROM items ORDER BY id DESC").all();
      return Response.json(results);
    }
    return env.ASSETS.fetch(request);
  }
};

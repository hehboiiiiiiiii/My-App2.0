export async function onRequestGet({ env }) {
  const { results } = await env.DB
    .prepare("SELECT * FROM items ORDER BY id DESC").all();
  return Response.json(results);
}

export async function onRequestPost({ request, env }) {
  const { name } = await request.json();
  await env.DB.prepare("INSERT INTO items (name) VALUES (?)")
    .bind(name).run();
  return Response.json({ ok: true });
}

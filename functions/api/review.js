export async function onRequestGet({ env }) {
  try {
    const { results } = await env.DB.prepare(
      "SELECT id, name, rating, comment, created_at FROM reviews ORDER BY id DESC"
    ).all();

    return new Response(JSON.stringify(results), {
      headers: { "Content-Type": "application/json; charset=utf-8" }
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
}

export async function onRequestPost({ request, env }) {
  try {
    const body = await request.json();
    const name = (body.name || "").trim().slice(0, 50);
    const comment = (body.comment || "").trim().slice(0, 500);
    const rating = Math.max(1, Math.min(5, parseInt(body.rating, 10) || 5));

    if (!name || !comment) {
      return new Response(JSON.stringify({ error: "กรุณากรอกข้อมูลให้ครบ" }), { status: 400 });
    }

    await env.DB.prepare(
      "INSERT INTO reviews (name, rating, comment, created_at) VALUES (?, ?, ?, ?)"
    )
      .bind(name, rating, comment, new Date().toISOString())
      .run();

    return new Response(JSON.stringify({ success: true }), {
      status: 201,
      headers: { "Content-Type": "application/json; charset=utf-8" }
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
}

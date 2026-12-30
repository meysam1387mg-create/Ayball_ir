const encoder = new TextEncoder();

async function sign(value, secret) {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(value)
  );

  return btoa(String.fromCharCode(...new Uint8Array(signature)))
    .replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
}

async function authorized(request, env) {
  const cookie = request.headers.get("Cookie") || "";
  const match = cookie.match(/ayball_session=([^;]+)/);
  if (!match || !env.ADMIN_PASSWORD) return false;

  const parts = match[1].split(".");
  if (parts.length !== 2) return false;

  const expected = await sign(parts[0], env.ADMIN_PASSWORD);
  if (expected !== parts[1]) return false;

  try {
    const data = JSON.parse(atob(
      parts[0].replace(/-/g, "+").replace(/_/g, "/")
    ));
    return data.exp > Date.now();
  } catch {
    return false;
  }
}

function json(data, status = 200, headers = {}) {
  return Response.json(data, { status, headers });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (path.startsWith("/api/admin/") || path === "/api/login") {
      if (request.method !== "GET" &&
          request.headers.get("Origin") !== url.origin) {
        return json({ error: "درخواست نامعتبر" }, 403);
      }
    }

    if (path === "/api/login" && request.method === "POST") {
      if (!env.ADMIN_PASSWORD) return json({ error: "رمز مدیر تنظیم نشده" }, 500);

      const body = await request.json();
      const a = await crypto.subtle.digest("SHA-256", encoder.encode(String(body.password || "")));
      const b = await crypto.subtle.digest("SHA-256", encoder.encode(env.ADMIN_PASSWORD));

      const aa = new Uint8Array(a);
      const bb = new Uint8Array(b);
      let diff = 0;
      for (let i = 0; i < aa.length; i++) diff |= aa[i] ^ bb[i];

      if (diff !== 0) return json({ error: "رمز عبور اشتباه است" }, 401);

      const payload = btoa(JSON.stringify({ exp: Date.now() + 7 * 86400000 }))
        .replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
      const signature = await sign(payload, env.ADMIN_PASSWORD);

      return json({ success: true }, 200, {
        "Set-Cookie": `ayball_session=${payload}.${signature}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=604800`
      });
    }

    if (path === "/api/logout" && request.method === "POST") {
      return json({ success: true }, 200, {
        "Set-Cookie": "ayball_session=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0"
      });
    }

    if (path === "/api/news" && request.method === "GET") {
      const { results } = await env.DB.prepare(
        "SELECT id, title, summary, content, image_url, video_url, created_at FROM news WHERE published = 1 ORDER BY id DESC"
      ).all();
      return json(results);
    }

    if (path.startsWith("/api/admin/")) {
      if (!await authorized(request, env)) {
        return json({ error: "ابتدا وارد حساب مدیر شوید" }, 401);
      }

      if (path === "/api/admin/news" && request.method === "GET") {
        const { results } = await env.DB.prepare(
          "SELECT * FROM news ORDER BY id DESC"
        ).all();
        return json(results);
      }

      if (path === "/api/admin/news" && request.method === "POST") {
        const body = await request.json();

        if (body.action === "delete") {
          await env.DB.prepare("DELETE FROM news WHERE id = ?")
            .bind(Number(body.id)).run();
          return json({ success: true });
        }

        if (!body.title?.trim() || !body.content?.trim()) {
          return json({ error: "عنوان و متن خبر الزامی است" }, 400);
        }

        if (body.id) {
          await env.DB.prepare(
            "UPDATE news SET title=?, summary=?, content=?, image_url=?, video_url=?, published=?, updated_at=CURRENT_TIMESTAMP WHERE id=?"
          ).bind(
            body.title, body.summary || "", body.content,
            body.image_url || "", body.video_url || "",
            body.published ? 1 : 0, Number(body.id)
          ).run();
        } else {
          await env.DB.prepare(
            "INSERT INTO news (title, summary, content, image_url, video_url, published) VALUES (?, ?, ?, ?, ?, ?)"
          ).bind(
            body.title, body.summary || "", body.content,
            body.image_url || "", body.video_url || "",
            body.published ? 1 : 0
          ).run();
        }

        return json({ success: true });
      }
    }

    return env.ASSETS.fetch(request);
  }
};

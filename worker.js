export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/news" && request.method === "GET") {
      const { results } = await env.DB.prepare(
        "SELECT id, title, summary, content, image_url, video_url, created_at FROM news WHERE published = 1 ORDER BY id DESC"
      ).all();

      return Response.json(results);
    }

    return env.ASSETS.fetch(request);
  }
};

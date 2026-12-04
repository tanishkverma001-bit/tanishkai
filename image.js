const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
});

export async function onRequestPost({ request, env }) {
  if (!env.AI) return json({ error: "Workers AI binding missing. Add a binding named AI in Cloudflare Pages settings and redeploy." }, 503);
  let body;
  try { body = await request.json(); } catch { return json({ error: "Request body must be valid JSON." }, 400); }
  const prompt = typeof body?.prompt === "string" ? body.prompt.trim().slice(0, 1000) : "";
  if (!prompt) return json({ error: "Enter a description for the image." }, 400);
  try {
    const result = await env.AI.run("@cf/black-forest-labs/flux-1-schnell", { prompt, steps: 4 });
    let bytes;
    if (result instanceof ReadableStream) {
      return new Response(result, { headers: { "Content-Type": "image/png", "Cache-Control": "no-store" } });
    }
    const encoded = result?.image;
    if (typeof encoded === "string") {
      const binary = atob(encoded); bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    } else if (encoded instanceof Uint8Array) bytes = encoded;
    else if (encoded instanceof ArrayBuffer) bytes = new Uint8Array(encoded);
    else return json({ error: "The image model returned an unsupported response format." }, 502);
    return new Response(bytes, { headers: { "Content-Type": "image/png", "Cache-Control": "no-store" } });
  } catch {
    return json({ error: "Image generation failed. Check Workers AI access and the Pages function logs." }, 502);
  }
}

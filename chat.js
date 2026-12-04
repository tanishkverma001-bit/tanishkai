const SYSTEM_MESSAGE = {
  role: "system",
  content: "You are TANISHK AI, a helpful, accurate, friendly AI assistant. Answer clearly, structure longer answers, and explain technical topics step by step. If you are unsure, say so rather than inventing facts."
};

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  }
});

export async function onRequestPost({ request, env }) {
  if (!env.AI) {
    return json({ error: "AI binding is missing. Configure a Workers AI binding named AI in your Cloudflare Pages project." }, 503);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Request body must be valid JSON." }, 400);
  }

  if (!body || !Array.isArray(body.messages)) {
    return json({ error: "Send a messages array." }, 400);
  }

  const messages = body.messages
    .filter(item =>
      item &&
      (item.role === "user" || item.role === "assistant") &&
      typeof item.content === "string" &&
      item.content.trim()
    )
    .slice(-20)
    .map(item => ({ role: item.role, content: item.content.slice(0, 6000) }));

  if (!messages.length || messages[messages.length - 1].role !== "user") {
    return json({ error: "A non-empty user message is required." }, 400);
  }

  try {
    const result = await env.AI.run("@cf/meta/llama-3.1-8b-instruct", {
      messages: [SYSTEM_MESSAGE, ...messages],
      max_tokens: 1200
    });

    const reply = result?.response ?? result?.output_text ??
      result?.choices?.[0]?.message?.content;

    if (typeof reply !== "string" || !reply.trim()) {
      return json({ error: "The AI model returned an empty response. Please retry." }, 502);
    }
    return json({ reply: reply.trim() });
  } catch {
    return json({ error: "The AI request failed. Check your Workers AI binding and Cloudflare function logs." }, 502);
  }
}

export async function onRequestGet() {
  return json({ status: "ok", service: "TANISHK AI" });
}
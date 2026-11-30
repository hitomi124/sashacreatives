// Minimal Upstash Redis (REST) client. No npm packages needed.
// Vercel's Upstash/KV integration adds these environment variables for you.
const URL_ = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;

class NotConfigured extends Error {}

async function pipeline(commands) {
  if (!URL_ || !TOKEN) throw new NotConfigured("Redis is not configured");
  const res = await fetch(URL_.replace(/\/$/, "") + "/pipeline", {
    method: "POST",
    headers: { Authorization: "Bearer " + TOKEN, "Content-Type": "application/json" },
    body: JSON.stringify(commands),
  });
  if (!res.ok) throw new Error("Redis HTTP " + res.status);
  const out = await res.json();
  return out.map(r => { if (r.error) throw new Error("Redis: " + r.error); return r.result; });
}
const cmd = async (...args) => (await pipeline([args]))[0];

module.exports = { pipeline, cmd, NotConfigured };

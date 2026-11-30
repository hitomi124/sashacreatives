const crypto = require("crypto");

function json(res, status, data, headers = {}) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  for (const [k, v] of Object.entries(headers)) res.setHeader(k, v);
  res.end(JSON.stringify(data));
}

/** Returns false (and answers 405) when the method is wrong. */
function method(req, res, m) {
  if (req.method === m) return true;
  json(res, 405, { ok: false, message: "Method not allowed." }, { Allow: m });
  return false;
}

/** Cross-site POSTs always carry an Origin header; refuse any that is not this site. */
function sameOrigin(req, res) {
  const origin = req.headers.origin;
  if (!origin) return true;
  let host = "";
  try { host = new URL(origin).host; } catch (e) {}
  if (host && host.toLowerCase() === String(req.headers.host || "").toLowerCase()) return true;
  json(res, 403, { ok: false, message: "Forbidden." });
  return false;
}

async function readJson(req, res, max = 4096) {
  if (!/^application\/json/i.test(req.headers["content-type"] || "")) {
    json(res, 415, { ok: false, message: "Unsupported request." }); return null;
  }
  let raw = "";
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === "object" && !Buffer.isBuffer(req.body)) return req.body;
    raw = Buffer.isBuffer(req.body) ? req.body.toString("utf8") : String(req.body);
  } else {
    for await (const chunk of req) { raw += chunk; if (raw.length > max) break; }
  }
  if (raw.length > max) { json(res, 413, { ok: false, message: "Request too large." }); return null; }
  try { const d = JSON.parse(raw); if (d && typeof d === "object") return d; } catch (e) {}
  json(res, 400, { ok: false, message: "Invalid request." });
  return null;
}

/** Vercel sets x-real-ip / x-forwarded-for itself, so visitors cannot fake them. */
function clientIp(req) {
  const ip = (req.headers["x-real-ip"] || String(req.headers["x-forwarded-for"] || "").split(",")[0] || req.socket?.remoteAddress || "").trim();
  return ip || "0.0.0.0";
}

const sha256 = s => crypto.createHash("sha256").update(s).digest("hex");
const isHttps = req => req.headers["x-forwarded-proto"] === "https" || !!req.socket?.encrypted;

module.exports = { json, method, sameOrigin, readJson, clientIp, sha256, isHttps };

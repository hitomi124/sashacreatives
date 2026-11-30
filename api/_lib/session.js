const crypto = require("crypto");
const { cmd } = require("./redis");
const { sha256, isHttps } = require("./http");
const cfg = require("./config");

const COOKIE = "sc_owner";
const ttl = () => cfg.sessionHours * 3600;
const key = id => "sc:sess:" + sha256(id);

function readCookie(req) {
  const m = (req.headers.cookie || "").split(";").map(s => s.trim()).find(s => s.startsWith(COOKIE + "="));
  const v = m ? m.slice(COOKIE.length + 1) : "";
  return /^[a-f0-9]{64}$/.test(v) ? v : "";
}
const cookieStr = (req, value, maxAge) =>
  `${COOKIE}=${value}; Path=/; Max-Age=${maxAge}; HttpOnly; SameSite=Strict${isHttps(req) ? "; Secure" : ""}`;

/** Server-side session: the browser only holds a random id, the data lives in Redis. */
async function create(req, res, user) {
  const id = crypto.randomBytes(32).toString("hex");
  const data = { user, csrf: crypto.randomBytes(32).toString("hex"), at: Date.now() };
  await cmd("SET", key(id), JSON.stringify(data), "EX", ttl());
  res.setHeader("Set-Cookie", cookieStr(req, id, ttl()));
  return data;
}

async function get(req) {
  const id = readCookie(req);
  if (!id) return null;
  const raw = await cmd("GET", key(id));
  try { return raw ? { ...JSON.parse(raw), id } : null; } catch (e) { return null; }
}

async function destroy(req, res) {
  const id = readCookie(req);
  if (id) await cmd("DEL", key(id));
  res.setHeader("Set-Cookie", cookieStr(req, "", 0));
}

const csrfOk = (req, s) => {
  const sent = String(req.headers["x-csrf-token"] || "");
  return !!s && sent.length === s.csrf.length && crypto.timingSafeEqual(Buffer.from(sent), Buffer.from(s.csrf));
};

module.exports = { create, get, destroy, csrfOk };

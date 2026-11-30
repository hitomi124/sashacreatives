const H = require("./_lib/http");
const guard = require("./_lib/guard");
const audit = require("./_lib/audit");
const session = require("./_lib/session");
const { verify } = require("./_lib/credentials");
const { NotConfigured } = require("./_lib/redis");
const cfg = require("./_lib/config");

module.exports = async (req, res) => {
  if (!H.method(req, res, "POST") || !H.sameOrigin(req, res)) return;
  const body = await H.readJson(req, res); if (!body) return;

  const user = typeof body.username === "string" ? body.username.trim() : "";
  const pass = typeof body.password === "string" ? body.password : "";
  if (!user || !pass || user.length > 100 || pass.length > 200)
    return H.json(res, 400, { ok: false, message: "Please enter your username and password." });

  const ip = H.clientIp(req);
  let r;
  try {
    r = await guard.attempt(user, ip, () => verify(user, pass));
  } catch (e) {
    console.error("login error:", e.message);
    const msg = e instanceof NotConfigured
      ? "Login is not set up yet: connect Upstash Redis in Vercel (see README)."
      : "Sign-in is unavailable right now. Please try again.";
    return H.json(res, 503, { ok: false, message: msg });
  }

  if (r.status === "ok") {
    await session.create(req, res, user);
    await audit.write(req, "login_success", user, ip);
    return H.json(res, 200, { ok: true, redirect: "/dashboard" });
  }

  const lockedBody = { ok: false, locked: true, retry_after: r.retryAfter, message: "Too many attempts." };
  if (r.status === "blocked") {
    if (r.logBlock) await audit.write(req, "login_blocked", user, ip, "locked: " + r.scopes.join("+"));
    return H.json(res, 429, lockedBody, { "Retry-After": String(r.retryAfter) });
  }

  await new Promise(ok => setTimeout(ok, 300));          // small delay slows guessing
  await audit.write(req, "login_failed", user, ip);
  if (r.locked) {
    for (const s of r.scopes)
      await audit.write(req, s === "account" ? "account_locked" : "ip_locked", user, ip,
        `${s === "account" ? cfg.maxAttemptsPerAccount : cfg.maxAttemptsPerIp} failed attempts, locked ${cfg.lockMinutes} min`);
    return H.json(res, 429, lockedBody, { "Retry-After": String(r.retryAfter) });
  }
  return H.json(res, 401, { ok: false, message: "Incorrect username or password." });
};

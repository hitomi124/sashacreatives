const H = require("./_lib/http");
const session = require("./_lib/session");
const audit = require("./_lib/audit");
const cfg = require("./_lib/config");

module.exports = async (req, res) => {
  if (!H.method(req, res, "GET")) return;
  try {
    if (!(await session.get(req))) return H.json(res, 401, { ok: false, message: "Not signed in." });
    const limit = Math.max(1, Math.min(500, parseInt(new URL(req.url, "http://x").searchParams.get("limit"), 10) || 200));
    H.json(res, 200, {
      ok: true,
      limit: { account: cfg.maxAttemptsPerAccount, ip: cfg.maxAttemptsPerIp, minutes: cfg.lockMinutes },
      entries: await audit.recent(limit),
    });
  } catch (e) { console.error(e.message); H.json(res, 503, { ok: false, message: "Could not load the log." }); }
};

const H = require("./_lib/http");
const session = require("./_lib/session");
const audit = require("./_lib/audit");

module.exports = async (req, res) => {
  if (!H.method(req, res, "POST") || !H.sameOrigin(req, res)) return;
  try {
    const s = await session.get(req);
    if (s) {
      if (!session.csrfOk(req, s)) return H.json(res, 403, { ok: false, message: "Forbidden." });
      await audit.write(req, "logout", s.user, H.clientIp(req));
    }
    await session.destroy(req, res);
    H.json(res, 200, { ok: true });
  } catch (e) { console.error(e.message); H.json(res, 503, { ok: false }); }
};

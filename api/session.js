const H = require("./_lib/http");
const session = require("./_lib/session");

module.exports = async (req, res) => {
  if (!H.method(req, res, "GET")) return;
  try { H.json(res, 200, { authed: !!(await session.get(req)) }); }
  catch (e) { H.json(res, 200, { authed: false }); }
};

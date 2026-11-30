// Serves the owner dashboard ONLY to a signed-in owner (the page file is not public).
const fs = require("fs");
const path = require("path");
const session = require("./_lib/session");

module.exports = async (req, res) => {
  let s = null;
  try { s = await session.get(req); } catch (e) {}
  if (!s) { res.statusCode = 302; res.setHeader("Location", "/login.html"); res.setHeader("Cache-Control", "no-store"); return res.end(); }
  const file = path.join(__dirname, "_private", "dashboard.html");
  const html = fs.readFileSync(file, "utf8").replace("__CSRF__", s.csrf);
  res.statusCode = 200;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  res.end(html);
};

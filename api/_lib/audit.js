// Login-activity audit log, stored in Redis (newest first). Passwords are never recorded.
const { cmd } = require("./redis");
const cfg = require("./config");

const KEY = "sc:audit";
const EVENTS = ["login_success", "login_failed", "login_blocked", "account_locked", "ip_locked", "logout"];
const clean = (s, n) => String(s || "").replace(/[\u0000-\u001F\u007F]/g, " ").trim().slice(0, n);

async function write(req, event, username, ip, detail = "") {
  if (!EVENTS.includes(event)) return;
  const entry = {
    time: new Date().toISOString(), event,
    username: clean(username, 60), ip, agent: clean(req.headers["user-agent"], 160), detail: clean(detail, 120),
  };
  try {
    await require("./redis").pipeline([["LPUSH", KEY, JSON.stringify(entry)], ["LTRIM", KEY, 0, cfg.auditMaxEntries - 1]]);
  } catch (e) { console.error("audit write failed:", e.message); }   // never block sign-in because of logging
}

async function recent(limit = 200) {
  const rows = await cmd("LRANGE", KEY, 0, limit - 1);
  return (rows || []).map(r => { try { return JSON.parse(r); } catch (e) { return null; } }).filter(Boolean);
}

module.exports = { write, recent };

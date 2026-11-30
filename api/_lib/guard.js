/**
 * Brute-force protection (counters live in Redis so they work across Vercel's many servers).
 *   5 wrong passwords for one username -> that username locks for 15 minutes
 *  15 wrong passwords from one IP      -> that IP locks for 15 minutes
 *
 * Each attempt is counted BEFORE the password is checked (INCR is atomic), so a burst of
 * parallel guesses cannot sneak past the limit.
 */
const { pipeline, cmd } = require("./redis");
const { sha256 } = require("./http");
const cfg = require("./config");

const LOCK = cfg.lockMinutes * 60;

async function attempt(user, ip, verify) {
  const uh = sha256("u:" + String(user).trim().toLowerCase()), ih = sha256("i:" + ip);
  const K = { lu: "sc:lock:u:" + uh, li: "sc:lock:i:" + ih, fu: "sc:fail:u:" + uh, fi: "sc:fail:i:" + ih };

  // 1) already locked?  (no counting, no password check)
  const [tu, ti] = await pipeline([["PTTL", K.lu], ["PTTL", K.li]]);
  const scopes = [];
  if (tu > 0) scopes.push("account");
  if (ti > 0) scopes.push("ip");
  if (scopes.length) return await blocked(scopes, Math.ceil(Math.max(tu, ti) / 1000), uh, ih);

  // 2) reserve an attempt for both counters
  const [nu, , ni] = await pipeline([["INCR", K.fu], ["EXPIRE", K.fu, LOCK], ["INCR", K.fi], ["EXPIRE", K.fi, LOCK]]);
  const over = [];
  if (nu > cfg.maxAttemptsPerAccount) over.push("account");
  if (ni > cfg.maxAttemptsPerIp) over.push("ip");
  if (over.length) {                                   // parallel burst went past the limit
    await pipeline(lockCmds(K, over));
    return await blocked(over, LOCK, uh, ih);
  }

  // 3) check the password
  if (await verify()) {
    await pipeline([["DEL", K.fu], ["DECR", K.fi]]);   // a good login clears the username counter and refunds the IP one
    return { status: "ok" };
  }

  // 4) wrong password
  const newly = [];
  if (nu >= cfg.maxAttemptsPerAccount) newly.push("account");
  if (ni >= cfg.maxAttemptsPerIp) newly.push("ip");
  if (newly.length) await pipeline(lockCmds(K, newly));
  return { status: "failed", locked: newly.length > 0, scopes: newly, retryAfter: newly.length ? LOCK : 0 };
}

function lockCmds(K, scopes) {
  const c = [];
  if (scopes.includes("account")) c.push(["SET", K.lu, "1", "EX", LOCK], ["DEL", K.fu]);
  if (scopes.includes("ip")) c.push(["SET", K.li, "1", "EX", LOCK], ["DEL", K.fi]);
  return c;
}

async function blocked(scopes, retryAfter, uh, ih) {
  // log a "blocked" entry at most once a minute per lock, so an attack cannot flood the audit log
  const flags = await pipeline(scopes.map(s => ["SET", "sc:blklog:" + (s === "account" ? uh : ih), "1", "NX", "EX", 60]));
  return { status: "blocked", scopes, retryAfter, logBlock: flags.some(Boolean) };
}

module.exports = { attempt };

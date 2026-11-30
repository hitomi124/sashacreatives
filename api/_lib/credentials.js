const crypto = require("crypto");
const cfg = require("./config");

const eq = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };

/** Is this username + password the owner's? Always does the same amount of work. */
async function verify(user, pass) {
  user = String(user).trim();
  const envUser = process.env.OWNER_USERNAME, envHash = process.env.OWNER_PASSWORD_HASH;

  if (envUser && envHash) {                       // strong mode: scrypt hash from tools/set-password.js
    const [scheme, saltHex, hashHex] = envHash.split("$");
    if (scheme !== "scrypt" || !saltHex || !hashHex) return false;
    const want = Buffer.from(hashHex, "hex");
    const got = await new Promise((ok, no) => crypto.scrypt(pass, Buffer.from(saltHex, "hex"), want.length, (e, k) => e ? no(e) : ok(k)));
    return eq(envUser.toLowerCase(), user.toLowerCase()) & crypto.timingSafeEqual(got, want) ? true : false;
  }

  // legacy mode: same salted SHA-256 the site used before (the username is part of the hash)
  const calc = crypto.createHash("sha256").update(cfg.legacySalt + user.toLowerCase() + ":" + pass).digest("hex");
  return eq(cfg.legacySha256, calc);
}

module.exports = { verify };

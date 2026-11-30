// Run on your computer:  node tools/set-password.js
// Makes a strong (scrypt) password hash. Nothing is uploaded anywhere.
const crypto = require("crypto"), readline = require("readline");
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = q => new Promise(r => rl.question(q, r));
(async () => {
  const user = (await ask("New username: ")).trim();
  const pass = await ask("New password (min 10 characters, shown on screen): ");
  rl.close();
  if (!user || pass.length < 10) { console.error("Username required and password must be at least 10 characters."); process.exit(1); }
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(pass, salt, 32);
  console.log("\nIn Vercel > Project > Settings > Environment Variables add these two, then redeploy:\n");
  console.log("OWNER_USERNAME=" + user);
  console.log("OWNER_PASSWORD_HASH=scrypt$" + salt.toString("hex") + "$" + hash.toString("hex") + "\n");
})();

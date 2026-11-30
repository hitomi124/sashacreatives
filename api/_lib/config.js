// Owner-login security settings. Edit the numbers here if you ever want different limits.
module.exports = {
  maxAttemptsPerAccount: 5,   // wrong passwords for one username before it locks
  maxAttemptsPerIp: 15,       // wrong passwords from one IP address before it locks
  lockMinutes: 15,            // how long a lock lasts
  sessionHours: 8,
  auditMaxEntries: 5000,      // newest entries kept in the audit log

  // Your existing owner login keeps working with this salted hash (it used to sit in js/auth.js).
  // For a stronger hash, run `node tools/set-password.js` and set the two Vercel environment
  // variables it prints (OWNER_USERNAME, OWNER_PASSWORD_HASH). Those take priority.
  legacySalt: "sasha-creatives::v1::",
  legacySha256: "8e994af06efffdc51dd4ac9e978ea78714751144413c5f4c91a2794a390a0018",
};

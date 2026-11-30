/* Owner sign-in (front end). All checking, lockout and logging now happen on the server in /api.
   Nothing secret lives in this file any more. */
window.SCAuth = (() => {
  const json = async (url, opts = {}) => {
    if (location.protocol === "file:")
      return { status: 0, ok: false, message: "Login only works on the live website (your Vercel link), not from a file opened on this computer." };
    try {
      const res = await fetch(url, { credentials: "same-origin", cache: "no-store", ...opts });
      let data = {};
      try { data = await res.json(); } catch (e) {
        if (res.status === 404 || res.status === 405)
          return { status: res.status, ok: false, message: "Login server not found. This page must run on Vercel (or `vercel dev`), where the /api folder works." };
      }
      return { status: res.status, ...data };
    } catch (e) {
      return { status: 0, ok: false, message: "Cannot reach the server. Check your connection." };
    }
  };
  const csrf = () => { const m = document.querySelector('meta[name="csrf-token"]'); return m ? m.content : ""; };

  return {
    async login(username, password) {
      const r = await json("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });
      return { ok: !!r.ok, locked: !!r.locked, wait: (r.retry_after || 0) * 1000, message: r.message, status: r.status, redirect: r.redirect };
    },
    async isAuthed() { const r = await json("/api/session"); return !!r.authed; },
    async logout() { await json("/api/logout", { method: "POST", headers: { "Content-Type": "application/json", "X-CSRF-Token": csrf() }, body: "{}" }); },
    async auditLog(limit = 200) { return json("/api/audit-log?limit=" + limit); }
  };
})();

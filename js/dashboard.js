document.addEventListener("DOMContentLoaded", () => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
  const D = window.SITE, A = window.SCAuth;
  const svg = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const I = {
    home: svg('<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>'),
    img: svg('<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17l5-4 4 3 3-2 4 3"/>'),
    star: svg('<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8 6.8 19.6l1-5.8L3.5 9.7l5.9-.8z"/>'),
    mail: svg('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7.5l8 6 8-6"/>'),
    fb: svg('<circle cx="12" cy="12" r="9"/><path d="M13.4 20.5v-7h2.4l.4-2.8h-2.8V9.1c0-.8.3-1.3 1.4-1.3h1.5V5.3c-.3 0-1.1-.1-2.1-.1-2.1 0-3.5 1.3-3.5 3.6v2h-2.4v2.8h2.4v7"/>'),
    chat: svg('<path d="M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-6l-4 3v-3H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/>'),
    globe: svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9S14.6 18.4 12 21c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z"/>'),
    grid: svg('<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>'),
    shield: svg('<path d="M12 3l7 3v5c0 4.6-3 8.4-7 10-4-1.6-7-5.4-7-10V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>'),
    users: svg('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><path d="M16 5a3.5 3.5 0 0 1 0 6.5M18 14.8c1.8.7 3 2.5 3.5 5.2"/>')
  };

  const cats = D.categories.map(c => ({ ...c, imgs: (c.images || []).map(x => typeof x === "string" ? { src: x } : x) }));
  const totalWorks = cats.reduce((n, c) => n + c.imgs.length, 0);
  const commissions = (D.commissions || []).filter(c => c.images.length);
  const commImgs = commissions.reduce((n, c) => n + c.images.length, 0);
  const tpl = cats.find(c => c.id === "templates");

  /* ---------- navigation ---------- */
  const VIEWS = [
    { id: "overview",    label: "Overview",    icon: I.home, sub: () => new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" }) },
    { id: "portfolio",   label: "Portfolio",   icon: I.img,  sub: () => "Everything visitors see in your portfolio." },
    { id: "commissions", label: "Commissions", icon: I.star, sub: () => "Your successful commissions (logos and posters)." },
    { id: "activity",    label: "Login activity", icon: I.shield, sub: () => "Who signed in, failed attempts and lockouts." },
    { id: "inbox",       label: "Inbox & Setup", icon: I.mail, sub: () => "How client messages reach your Gmail." }
  ];
  $("#menu").innerHTML = VIEWS.map(v => `<button type="button" data-view="${v.id}">${v.icon}<span>${v.label}</span></button>`).join("");
  function go(id) {
    const v = VIEWS.find(x => x.id === id) || VIEWS[0];
    $$(".view").forEach(s => s.hidden = s.id !== "v-" + v.id);
    $$("#menu button").forEach(b => b.setAttribute("aria-current", b.dataset.view === v.id ? "page" : "false"));
    $("#pageTitle").textContent = v.label; $("#pageSub").textContent = v.sub();
    try { sessionStorage.setItem("sc_view", v.id); } catch (e) {}
    closeSide(); scrollTo({ top: 0 });
    if (v.id === "overview") animateBars();
    if (v.id === "activity") loadActivity();
  }
  document.addEventListener("click", e => { const b = e.target.closest("[data-view],[data-go]"); if (b) go(b.dataset.view || b.dataset.go); });
  const side = $("#side"), scrim = $("#scrim");
  const closeSide = () => { side.classList.remove("open"); scrim.classList.remove("show"); };
  $("#burger").addEventListener("click", () => { side.classList.add("open"); scrim.classList.add("show"); });
  scrim.addEventListener("click", closeSide);
  $("#logout").addEventListener("click", async () => { await A.logout(); location.replace("login.html"); });

  const toast = msg => { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 1800); };
  const copy = async txt => {
    try { await navigator.clipboard.writeText(txt); }
    catch { const t = document.createElement("textarea"); t.value = txt; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); } catch {} t.remove(); }
    toast("Copied: " + txt);
  };

  /* ---------- overview ---------- */
  const h = new Date().getHours();
  $("#greet").textContent = (h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening") + ", Sasha";
  const stat = (ico, n, label) => `<div class="stat"><div class="ico">${ico}</div><b>${n}</b><span>${label}</span></div>`;
  $("#stats").innerHTML =
    stat(I.img, totalWorks, "Portfolio works") +
    stat(I.grid, cats.length, "Portfolio categories") +
    stat(I.users, commissions.length, "Commission groups") +
    stat(I.star, commImgs, "Commission images");

  const max = Math.max(1, ...cats.map(c => c.imgs.length));
  $("#bars").innerHTML = cats.map(c => `
    <div class="bar"><div class="top">${esc(c.title)}<span>${c.imgs.length ? c.imgs.length + " works" : "Coming soon"}</span></div>
    <div class="track2"><div class="fill" data-w="${Math.round(c.imgs.length / max * 100)}"></div></div></div>`).join("");
  function animateBars() { requestAnimationFrame(() => requestAnimationFrame(() => $$("#bars .fill").forEach(f => f.style.width = f.dataset.w + "%"))); }

  const inbox = "https://mail.google.com/mail/?authuser=" + encodeURIComponent(D.email);
  const qa = (ico, title, small, go, attrs) => `<${attrs.tag} class="qa" ${attrs.a}>${`<span class="ico">${ico}</span>`}<span><b>${title}</b><small>${esc(small)}</small></span><span class="go">${go}</span></${attrs.tag}>`;
  $("#quick").innerHTML =
    qa(I.mail, "Open Gmail inbox", D.email, "Open ↗", { tag: "a", a: `href="${esc(inbox)}" target="_blank" rel="noopener"` }) +
    qa(I.fb, "Facebook page", "Sasha Creatives", "Open ↗", { tag: "a", a: `href="${esc(D.facebook)}" target="_blank" rel="noopener"` }) +
    qa(I.chat, "Discord username", D.discord, "Copy", { tag: "button", a: `type="button" data-copy="${esc(D.discord)}"` }) +
    qa(I.globe, "Live website", "See what clients see", "Open ↗", { tag: "a", a: `href="index.html" target="_blank" rel="noopener"` });
  document.addEventListener("click", e => { const c = e.target.closest("[data-copy]"); if (c) copy(c.dataset.copy); });

  /* ---------- gallery preview ---------- */
  const gal = $("#gallery");
  const preview = (src, title) => { $("#gImg").src = src; $("#gImg").alt = title; $("#gTitle").textContent = title; gal.showModal(); };
  $("#gClose").addEventListener("click", () => gal.close());
  gal.addEventListener("click", e => { if (e.target === gal) gal.close(); });
  document.addEventListener("click", e => { const w = e.target.closest("[data-preview]"); if (w) preview(w.dataset.preview, w.dataset.title); });
  const work = (im, title, fit) => `<button class="work${fit ? " fit" : ""}" type="button" data-preview="${esc(im.src)}" data-title="${esc(title)}"><img src="${esc(im.src)}" alt="${esc(title)}" loading="lazy" decoding="async"></button>`;

  const latest = [];
  cats.forEach(c => c.imgs.slice(0, 6).forEach((im, i) => latest.push({ im, c, i })));
  $("#latest").innerHTML = latest.slice(0, 12).map(x => work(x.im, `${x.c.title} ${x.i + 1}`, x.c.fit)).join("") ||
    `<div class="empty"><div><b>No works yet</b>Add images in js/content.js.</div></div>`;

  /* ---------- portfolio ---------- */
  $("#v-portfolio").innerHTML = cats.map(c => `
    <div class="sec-title"><h3>${esc(c.title)}</h3><span>${c.imgs.length ? c.imgs.length + " works" : "Coming soon"}</span></div>
    ${c.imgs.length
      ? `<div class="works" style="margin-bottom:30px">${c.imgs.map((im, i) => work(im, `${c.title} ${i + 1}`, c.fit)).join("")}</div>`
      : `<div class="empty" style="margin-bottom:30px"><div>${I.grid.replace("<svg", '<svg width="34" height="34"')}</div><div><b>${esc(c.title)} are on the way</b>Send your template pictures and they will appear here and on the website.</div></div>`}`).join("");

  /* ---------- commissions ---------- */
  $("#v-commissions").innerHTML = `
    <div class="sec-title"><h3>${commissions.length} groups</h3><span>${commImgs} images in total</span></div>
    <div class="clients" style="margin-bottom:30px">${commissions.map(c => `
      <button class="client" type="button" data-preview="${esc(c.images[0].src)}" data-title="${esc(c.name)}">
        <img src="${esc(c.images[0].src)}" alt="" loading="lazy" decoding="async">
        <span><b>${esc(c.name)}</b><small>${c.images.length} image${c.images.length > 1 ? "s" : ""}</small></span>
      </button>`).join("")}</div>`;

  /* ---------- inbox & setup ---------- */
  $("#mailTo").textContent = D.email;
  $("#openInbox").href = inbox;
  const TASKS = [
    { id: "activate", t: "Activate your message form", s: "Send one test message from the website, then open the email from FormSubmit in Gmail and click “Activate Form”. This is only needed once." },
    { id: "test",     t: "Confirm a test message arrives", s: "Look in Inbox, Spam, or Promotions for “New message from … | Sasha Creatives”." },
    { id: "templates", t: "Send the Template pictures", s: "Once added, the Templates section on the website fills in automatically." },
    { id: "share",    t: "Share your website link", s: "Post it on Facebook and Discord so clients can find your work." }
  ];
  let done = {};
  try { done = JSON.parse(localStorage.getItem("sc_tasks") || "{}"); } catch {}
  $("#tasks").innerHTML = TASKS.map(k => `<label class="task"><input type="checkbox" data-task="${k.id}"${done[k.id] ? " checked" : ""}><div><b>${esc(k.t)}</b><small>${esc(k.s)}</small></div></label>`).join("");
  $("#tasks").addEventListener("change", e => {
    const c = e.target.closest("[data-task]"); if (!c) return;
    done[c.dataset.task] = c.checked;
    try { localStorage.setItem("sc_tasks", JSON.stringify(done)); } catch {}
  });

  /* ---------- login activity (audit log) ---------- */
  const EV = {
    login_success: ["Signed in", "ok"], login_failed: ["Failed attempt", "warn"], login_blocked: ["Blocked (locked)", "bad"],
    account_locked: ["Account locked", "bad"], ip_locked: ["IP locked", "bad"], logout: ["Signed out", "info"]
  };
  let auditRows = [];
  const fmt = iso => { const d = new Date(iso); return isNaN(d) ? esc(iso) : d.toLocaleString(undefined, { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", second: "2-digit" }); };
  const device = ua => {
    const b = /Edg\//.test(ua) ? "Edge" : /OPR\/|Opera/.test(ua) ? "Opera" : /Chrome\//.test(ua) ? "Chrome" : /Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "";
    const o = /Android/.test(ua) ? "Android" : /iPhone|iPad|iOS/.test(ua) ? "iOS" : /Windows/.test(ua) ? "Windows" : /Mac OS/.test(ua) ? "macOS" : /Linux/.test(ua) ? "Linux" : "";
    return [b, o].filter(Boolean).join(" on ") || "Unknown";
  };
  function renderActivity() {
    const f = $("#auFilter").value;
    const rows = auditRows.filter(e => f === "all" || (f === "locks" ? ["login_blocked", "account_locked", "ip_locked"].includes(e.event) : e.event === f));
    $("#auRows").innerHTML = rows.map(e => {
      const [label, tone] = EV[e.event] || [e.event, "info"];
      return `<tr><td data-l="When">${fmt(e.time)}</td><td data-l="Event"><span class="tag ${tone}">${esc(label)}</span>${e.detail ? `<small>${esc(e.detail)}</small>` : ""}</td><td data-l="Username">${esc(e.username || "-")}</td><td data-l="IP address">${esc(e.ip || "-")}</td><td data-l="Device" title="${esc(e.agent || "")}">${esc(device(e.agent || ""))}</td></tr>`;
    }).join("");
    $("#auEmpty").hidden = rows.length > 0;
    $(".au-wrap").hidden = rows.length === 0;
  }
  async function loadActivity() {
    const r = await A.auditLog(300);
    if (r.status === 401) { location.replace("login.html"); return; }
    if (!r.ok) { $("#auEmpty").hidden = false; $("#auEmpty").textContent = "Could not load the log."; return; }
    auditRows = r.entries;
    $("#auHint").textContent = `Locks after ${r.limit.account} wrong passwords per username or ${r.limit.ip} per IP address, for ${r.limit.minutes} minutes.`;
    const day = Date.now() - 864e5, recent = auditRows.filter(e => new Date(e.time) > day);
    const n = ev => recent.filter(e => ev.includes(e.event)).length;
    $("#auStats").innerHTML =
      stat(I.shield, n(["login_success"]), "Sign-ins, last 24h") +
      stat(I.users, n(["login_failed"]), "Failed attempts, last 24h") +
      stat(I.grid, n(["account_locked", "ip_locked"]), "Lockouts, last 24h") +
      stat(I.star, auditRows.length, "Entries shown");
    renderActivity();
  }
  $("#auFilter").addEventListener("change", renderActivity);

  // open the page you were last on (kept only for this browser tab); the address bar stays clean
  let startView = "overview";
  try { startView = location.hash.slice(1) || sessionStorage.getItem("sc_view") || "overview"; } catch (e) {}
  try { if (location.hash) history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
  go(startView);
});

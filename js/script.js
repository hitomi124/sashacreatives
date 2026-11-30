document.addEventListener("DOMContentLoaded", () => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
  const DATA = window.SITE;

  const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  const CHEV_L = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
  const CHEV_R = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>';
  const ICONS = {
    facebook:'<circle cx="12" cy="12" r="9.2"/><path d="M13.4 20.5v-7h2.4l.4-2.8h-2.8V9.1c0-.8.3-1.3 1.4-1.3h1.5V5.3c-.3 0-1.1-.1-2.1-.1-2.1 0-3.5 1.3-3.5 3.6v2h-2.4v2.8h2.4v7"/>',
    email:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7.5l8 6 8-6"/>',
    discord:'<path d="M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-6l-4 3v-3H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/><circle cx="9" cy="11" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="11" r="1" fill="currentColor" stroke="none"/>'
  };
  const icon = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k]}</svg>`;

  $("#socials").innerHTML = `
    <a class="social" href="${esc(DATA.facebook)}" target="_blank" rel="noopener">
      <span class="ico">${icon("facebook")}</span><span><b>Facebook</b><small>Sasha Creatives</small></span>
    </a>
    <a class="social" href="mailto:${esc(DATA.email)}">
      <span class="ico">${icon("email")}</span><span><b>Gmail</b><small>${esc(DATA.email)}</small></span>
    </a>
    <button class="social" id="copyDiscord" type="button" aria-label="Copy Discord username ${esc(DATA.discord)}">
      <span class="ico">${icon("discord")}</span><span><b>Discord</b><small>${esc(DATA.discord)}</small></span><span class="hint" aria-live="polite">Copy</span>
    </button>`;
  $("#copyDiscord").addEventListener("click", async e => {
    const hint = $(".hint", e.currentTarget);
    try { await navigator.clipboard.writeText(DATA.discord); }
    catch { const t = document.createElement("textarea"); t.value = DATA.discord; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); } catch {} t.remove(); }
    hint.textContent = "Copied!";
    setTimeout(() => hint.textContent = "Copy", 1800);
  });

  const cats = DATA.categories.map(c => {
    const raw = c.images || [];
    return { ...c, dims: raw.map(x => typeof x === "string" ? {} : x), images: raw.map(x => typeof x === "string" ? x : x.src) };
  });
  const ratioOf = d => (d.w && d.h) ? Math.min(Math.max(d.w / d.h, 0.72), 1.8).toFixed(3) : 1;
  $("#jump").innerHTML = cats.map(c => `<a class="chip" href="#cat-${esc(c.id)}">${esc(c.title)}</a>`).join("");
  $("#cats").innerHTML = cats.map(c => !c.images.length ? `
    <article class="cat soon" id="cat-${esc(c.id)}">
      <div class="cat-head"><div><h3>${esc(c.title)}</h3><p>${esc(c.note)}</p></div></div>
      <div class="soon-card">
        <div class="soon-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M3.5 9.5h17M9.5 9.5v11"/></svg></div>
        <div><h4>Templates are coming soon</h4><p>We are preparing a collection of ready-made templates. Check back shortly.</p></div>
      </div>
    </article>` : `
    <article class="cat${c.fit ? " fit" : ""}" id="cat-${esc(c.id)}">
      <div class="cat-head">
        <div><h3>${esc(c.title)}</h3><p>${esc(c.note)}</p></div>
        <div class="cat-tools">
          <button class="see-all" data-see="${esc(c.id)}">See all <small>${c.images.length}</small></button>
          <button class="arrow" data-dir="-1" aria-label="Previous ${esc(c.title)}">${CHEV_L}</button>
          <button class="arrow" data-dir="1" aria-label="Next ${esc(c.title)}">${CHEV_R}</button>
        </div>
      </div>
      <div class="track" tabindex="0" role="group" aria-label="${esc(c.title)} carousel">
        ${c.images.map((k, i) => `<button class="slide" data-cat="${esc(c.id)}" data-i="${i}"${c.fit ? ` style="--r:${ratioOf(c.dims[i])}"` : ""}><img src="${esc(k)}" alt="${esc(c.title)} sample ${i + 1}" width="${c.dims[i].w || 400}" height="${c.dims[i].h || 400}" loading="lazy" decoding="async"></button>`).join("")}
      </div>
    </article>`).join("");

  const commItems = (DATA.commissions || []).flatMap(c => c.images.map(im => ({ ...im, name: c.name })));
  const COMM = { id: "commission", title: "Our Successful Commissions", images: commItems.map(x => x.src), items: commItems };
  const commBox = $("#commissionShowcase");
  if (commItems.length) {
    const ratio = im => (im.w && im.h) ? Math.min(Math.max(im.w / im.h, 0.72), 1.8).toFixed(3) : 1;
    $("#commCount").textContent = commItems.length;
    $('[data-dir="-1"]', commBox).innerHTML = CHEV_L;
    $('[data-dir="1"]', commBox).innerHTML = CHEV_R;
    $("#commTrack").innerHTML = commItems.map((im, i) => `<button class="slide" type="button" data-cat="commission" data-i="${i}" style="--r:${ratio(im)}" aria-label="${esc(im.name)} - ${esc(im.label)}"><img src="${esc(im.src)}" alt="${esc(im.name)} - ${esc(im.label)}" width="${im.w || 400}" height="${im.h || 400}" loading="lazy" decoding="async"><span class="c-name">${esc(im.name)}</span></button>`).join("");
  } else if (commBox) commBox.hidden = true;

  $$(".cat:not(.soon), .showcase").forEach(cat => {
    const track = $(".track", cat), prev = $('[data-dir="-1"]', cat), next = $('[data-dir="1"]', cat);
    const sync = () => {
      const max = track.scrollWidth - track.clientWidth;
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft >= max - 2;
      $(".cat-tools", cat).classList.toggle("no-scroll", max <= 2);
      if (max <= 2) { prev.hidden = next.hidden = true; } else { prev.hidden = next.hidden = false; }
    };
    const step = () => (cat.classList.contains("showcase") || cat.classList.contains("fit")) ? Math.round(track.clientWidth * 0.85) : ($(".slide", track).offsetWidth + 16);
    prev.addEventListener("click", () => track.scrollBy({ left: -step(), behavior: "smooth" }));
    next.addEventListener("click", () => track.scrollBy({ left: step(), behavior: "smooth" }));
    track.addEventListener("scroll", sync, { passive: true });
    track.addEventListener("keydown", e => {
      if (e.key === "ArrowRight") { e.preventDefault(); track.scrollBy({ left: step(), behavior: "smooth" }); }
      if (e.key === "ArrowLeft") { e.preventDefault(); track.scrollBy({ left: -step(), behavior: "smooth" }); }
    });
    addEventListener("resize", sync);
    sync();
  });

  const gal = $("#gallery"), gGrid = $("#gGrid"), gSingle = $("#gSingle"), gImg = $("#gImg");
  let cur = { cat: null, i: 0 };
  const catById = id => id === "commission" ? COMM : cats.find(c => c.id === id);

  function showGrid() {
    const c = catById(cur.cat);
    $("#gTitle").innerHTML = `${esc(c.title)} <small>${c.images.length} works</small>`;
    gGrid.innerHTML = c.images.map((k, i) => {
      const it = c.items && c.items[i];
      const head = it && (i === 0 || c.items[i - 1].name !== it.name)
        ? `<h4 class="g-group">${esc(it.name)} <small>${c.items.filter(x => x.name === it.name).length}</small></h4>` : "";
      const alt = it ? `${it.name} - ${it.label}` : `${c.title} sample ${i + 1}`;
      return head + `<button class="g-thumb${it || c.fit ? " fit" : ""}" data-i="${i}"><img src="${esc(k)}" alt="${esc(alt)}" loading="lazy" decoding="async"></button>`;
    }).join("");
    gGrid.hidden = false; gSingle.hidden = true; $("#gBack").hidden = true;
    $(".g-body", gal).scrollTop = 0;
  }
  function showSingle(i) {
    const c = catById(cur.cat), n = c.images.length;
    cur.i = (i + n) % n;
    const it = c.items && c.items[cur.i];
    gImg.src = c.images[cur.i]; gImg.alt = it ? `${it.name} - ${it.label}` : `${c.title} sample ${cur.i + 1}`;
    $("#gCount").textContent = `${cur.i + 1} / ${n}`;
    $("#gTitle").innerHTML = it ? `${esc(it.name)} <small>${esc(it.label)}</small>` : esc(c.title);
    gGrid.hidden = true; gSingle.hidden = false; $("#gBack").hidden = false;
    $(".g-body", gal).scrollTop = 0;
  }
  function openGallery(id, view, i = 0) {
    cur = { cat: id, i };
    view === "single" ? showSingle(i) : showGrid();
    if (!gal.open) gal.showModal();
  }
  [$("#cats"), commBox].forEach(box => box && box.addEventListener("click", e => {
    const see = e.target.closest("[data-see]"), slide = e.target.closest(".slide");
    if (see) openGallery(see.dataset.see, "grid");
    else if (slide) openGallery(slide.dataset.cat, "single", +slide.dataset.i);
  }));
  gGrid.addEventListener("click", e => { const t = e.target.closest(".g-thumb"); if (t) showSingle(+t.dataset.i); });
  $("#gBack").addEventListener("click", showGrid);
  $("#gPrev").addEventListener("click", () => showSingle(cur.i - 1));
  $("#gNext").addEventListener("click", () => showSingle(cur.i + 1));
  $("#gClose").addEventListener("click", () => gal.close());
  gal.addEventListener("click", e => { if (e.target === gal) gal.close(); });
  gal.addEventListener("keydown", e => {
    if (gSingle.hidden) return;
    if (e.key === "ArrowLeft") showSingle(cur.i - 1);
    if (e.key === "ArrowRight") showSingle(cur.i + 1);
  });
  let sx = null;
  gSingle.addEventListener("touchstart", e => { sx = e.changedTouches[0].clientX; }, { passive: true });
  gSingle.addEventListener("touchend", e => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) > 50) showSingle(cur.i + (dx < 0 ? 1 : -1));
  }, { passive: true });

  $("#typeTags").innerHTML = cats.map(c => `<li>${esc(c.title)}</li>`).join("");
  $("#prepList").innerHTML = DATA.prepare.map(t => `<li>${CHECK}<span>${esc(t)}</span></li>`).join("");
  $("#steps").innerHTML = DATA.process.map((s, i) => `<li><div class="num">${i + 1}</div><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></li>`).join("");

  /* ---------- Message Us popup (delivered straight to email) ---------- */
  const modal = $("#msgModal"), form = $("#msgForm"), status = $("#msgStatus"), sendBtn = $("#msgSend"), done = $("#msgDone");
  $("#mType").innerHTML = '<option value="">Choose a type of work</option>' +
    cats.map(c => `<option>${esc(c.title)}</option>`).join("") + "<option>Others</option>";
  const setErr = (id, msg) => { const el = $(`[data-for="${id}"]`); el.textContent = msg || ""; $("#" + id).setAttribute("aria-invalid", msg ? "true" : "false"); };
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  function openModal() {
    form.reset(); form.hidden = false; done.hidden = true; status.hidden = true;
    $(".m-side", modal).hidden = false; modal.classList.remove("is-done");
    setErr("mName"); setErr("mEmail"); setErr("mMsg"); sendBtn.disabled = false; $("span", sendBtn).textContent = "Send message";
    if (!modal.open) modal.showModal();
    setTimeout(() => $("#mName").focus(), 60);
  }
  const closeModal = () => modal.open && modal.close();
  $$("[data-open-message]").forEach(b => b.addEventListener("click", openModal));
  $("#msgClose").addEventListener("click", closeModal);
  $("#msgDoneClose").addEventListener("click", closeModal);
  modal.addEventListener("click", e => { if (e.target === modal) closeModal(); });
  $("#mName").addEventListener("input", () => setErr("mName"));
  $("#mEmail").addEventListener("input", () => setErr("mEmail"));
  $("#mMsg").addEventListener("input", () => setErr("mMsg"));

  form.addEventListener("submit", async e => {
    e.preventDefault();
    const name = $("#mName").value.trim(), email = $("#mEmail").value.trim();
    const type = $("#mType").value, message = $("#mMsg").value.trim();
    let bad = false;
    if (name.length < 2) { setErr("mName", "Please enter your name."); bad = true; } else setErr("mName");
    if (!EMAIL_RE.test(email)) { setErr("mEmail", "Please enter a valid Gmail address."); bad = true; } else setErr("mEmail");
    if (message.length < 10) { setErr("mMsg", "Please describe what you’d like us to make (at least 10 characters)."); bad = true; } else setErr("mMsg");
    if (bad) { (form.querySelector('[aria-invalid="true"]') || {}).focus?.(); return; }
    if ($("#mHoney").value) { modal.close(); return; }   // spam trap

    sendBtn.disabled = true; $("span", sendBtn).textContent = "Sending…";
    status.hidden = true;
    try {
      const res = await fetch(DATA.formEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({
          name, email,
          "Type of work": type || "Not specified",
          message,
          _subject: `New message from ${name} | Sasha Creatives`,
          _template: "table",
          _captcha: "false"
        })
      });
      const out = await res.json().catch(() => ({}));
      if (!res.ok || String(out.success) === "false") throw new Error(out.message || "send failed");
      form.hidden = true; done.hidden = false; $(".m-side", modal).hidden = true; modal.classList.add("is-done");
    } catch (err) {
      const body = `Name: ${name}\nGmail: ${email}\nType of work: ${type || "-"}\n\n${message}`;
      const href = `mailto:${DATA.email}?subject=${encodeURIComponent("Message from " + name)}&body=${encodeURIComponent(body)}`;
      status.innerHTML = `We couldn’t send that right now. Please try again, or <a href="${esc(href)}">open your email app</a> to send it directly.`;
      status.hidden = false; status.className = "m-status error";
      sendBtn.disabled = false; $("span", sendBtn).textContent = "Try again";
    }
  });

  /* ---------- Owner access: click the logo 5 times ---------- */
  (() => {
    let n = 0, timer = null;
    $("#brandLogo").addEventListener("click", e => {
      n++; clearTimeout(timer);
      timer = setTimeout(() => { n = 0; }, 2200);
      if (n >= 5) { e.preventDefault(); n = 0; location.href = "login.html"; }
    });
  })();

  /* ---------- Clean address bar: scroll to sections without adding #something to the URL ---------- */
  const cleanUrl = () => { try { if (location.hash) history.replaceState(null, "", location.pathname + location.search); } catch (e) {} };
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || a.getAttribute("href").length < 2) return;
    const target = document.getElementById(a.getAttribute("href").slice(1));
    if (!target) return;
    e.preventDefault();
    const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    if (target.id === "home") scrollTo({ top: 0, behavior }); else target.scrollIntoView({ behavior, block: "start" });
    cleanUrl();
  });
  if (location.hash) {                      // someone opened a link that already has a #section
    const t = document.getElementById(location.hash.slice(1));
    if (t) setTimeout(() => { t.scrollIntoView(); cleanUrl(); }, 50); else cleanUrl();
  }

  const menuBtn = $("#menuBtn"), links = $("#navLinks");
  const setMenu = open => { links.classList.toggle("open", open); menuBtn.setAttribute("aria-expanded", open); menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu"); };
  menuBtn.addEventListener("click", () => setMenu(!links.classList.contains("open")));
  links.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });
  matchMedia("(min-width:861px)").addEventListener("change", () => setMenu(false));

  const sections = $$("[data-nav]"), navLinks = $$(".nav-links a"), nav = $("#nav");
  let ticking = false;
  const update = () => {
    ticking = false;
    nav.classList.toggle("scrolled", scrollY > 8);
    const line = innerHeight * 0.35;
    let current = sections[0].dataset.nav;
    for (const s of sections) if (s.getBoundingClientRect().top <= line) current = s.dataset.nav;
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) current = "contact";
    navLinks.forEach(a => a.setAttribute("aria-current", a.dataset.target === current));
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener("resize", update);
  update();
});

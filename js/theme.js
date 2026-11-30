(() => {
  const KEY = "sc_theme", root = document.documentElement;
  const stored = () => { try { const v = localStorage.getItem(KEY); return v === "dark" || v === "light" ? v : null; } catch (e) { return null; } };
  const system = () => (window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches) ? "dark" : "light";
  const current = () => root.getAttribute("data-theme") || "light";

  function sync() {
    const dark = current() === "dark";
    document.querySelectorAll("[data-theme-toggle]").forEach(b => b.setAttribute("aria-checked", String(dark)));
    document.querySelectorAll("[data-theme-state]").forEach(s => s.textContent = dark ? "On" : "Off");
    const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = dark ? "#0E0912" : "#150E1A";
  }
  function set(t, save = true) {
    root.setAttribute("data-theme", t);
    if (save) { try { localStorage.setItem(KEY, t); } catch (e) {} }
    sync();
  }

  root.setAttribute("data-theme", stored() || system());
  window.SCTheme = { get: current, set, toggle: () => set(current() === "dark" ? "light" : "dark") };

  document.addEventListener("DOMContentLoaded", () => {
    sync();
    document.addEventListener("click", e => { if (e.target.closest("[data-theme-toggle]")) window.SCTheme.toggle(); });
  });
  if (window.matchMedia) matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", e => { if (!stored()) set(e.matches ? "dark" : "light", false); });
})();

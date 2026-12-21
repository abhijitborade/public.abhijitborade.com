// Theme toggle, light-mode hint, scroll progress bar, footer year.
(() => {
  const root = document.documentElement;
  const toggle = document.querySelector(".theme-toggle");
  const themeColor = document.getElementById("theme-color");
  const hint = document.querySelector(".theme-hint");
  let hintTimer = null;

  const sync = () => {
    const theme = root.dataset.theme === "dark" ? "dark" : "light";
    const next = theme === "dark" ? "light" : "dark";
    if (toggle) {
      toggle.setAttribute("aria-label", `Switch to ${next} mode`);
      toggle.setAttribute("aria-pressed", String(theme === "dark"));
    }
    if (themeColor) themeColor.content = theme === "dark" ? "#17181b" : "#f4f1ec";
  };

  function showHint() {
    if (!hint) return;
    clearTimeout(hintTimer);
    hint.hidden = false;
    requestAnimationFrame(() => hint.classList.add("is-shown"));
  }

  function hideHint() {
    if (!hint || hint.hidden) return;
    clearTimeout(hintTimer);
    hint.classList.remove("is-shown");
    setTimeout(() => { if (!hint.classList.contains("is-shown")) hint.hidden = true; }, 320);
  }

  toggle?.addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch {}
    sync();
    if (next === "dark") hideHint();
    else showHint();
  });
  sync();

  if (hint && toggle) {
    hint.addEventListener("click", () => toggle.click());
    // Stays up for as long as the page is in light mode.
    setTimeout(() => { if (root.dataset.theme !== "dark") showHint(); }, 3500);
  }

  const header = document.querySelector(".header");
  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    header?.style.setProperty("--progress", String(max > 0 ? Math.min(window.scrollY / max, 1) : 0));
  };
  window.addEventListener("scroll", () => requestAnimationFrame(updateProgress), { passive: true });
  updateProgress();

  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();

// Theme toggle, scroll progress bar, footer year.
(() => {
  const root = document.documentElement;
  const toggle = document.querySelector(".theme-toggle");
  const themeColor = document.getElementById("theme-color");

  const sync = () => {
    const theme = root.dataset.theme === "dark" ? "dark" : "light";
    const next = theme === "dark" ? "light" : "dark";
    if (toggle) {
      toggle.setAttribute("aria-label", `Switch to ${next} mode`);
      toggle.setAttribute("aria-pressed", String(theme === "dark"));
    }
    if (themeColor) themeColor.content = theme === "dark" ? "#17181b" : "#f4f1ec";
  };

  toggle?.addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch {}
    sync();
  });
  sync();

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

// Blog list: filter by category with the chips; the address remembers it (#tag=Angular).
(() => {
  const chips = Array.from(document.querySelectorAll(".chip"));
  const count = document.querySelector(".post-count");
  const items = Array.from(document.querySelectorAll(".post-list li[data-tags]"));
  const years = Array.from(document.querySelectorAll(".year"));
  const clear = document.querySelector(".clear-filter");
  if (!items.length || !chips.length) return;

  const apply = (tag) => {
    let shown = 0;
    items.forEach((li) => {
      const match = !tag || li.dataset.tags.split("|").includes(tag);
      li.hidden = !match;
      if (match) shown++;
    });
    // Hide years with no matching articles.
    years.forEach((y) => { y.hidden = !y.querySelector("li[data-tags]:not([hidden])"); });
    chips.forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.tag === tag)));
    // Count only while a category is selected.
    if (count) {
      count.hidden = !tag;
      count.textContent = tag ? `${shown} article${shown === 1 ? "" : "s"} in ${tag}` : "";
    }
    if (clear) clear.hidden = !tag;
  };

  const fromHash = () => {
    const m = /tag=([^&]+)/.exec(location.hash);
    const tag = m ? decodeURIComponent(m[1]) : "";
    return chips.some((c) => c.dataset.tag === tag) ? tag : "";
  };

  chips.forEach((c) =>
    c.addEventListener("click", () => {
      // Clicking the active category again clears the filter.
      const tag = c.getAttribute("aria-pressed") === "true" ? "" : c.dataset.tag;
      apply(tag);
      history.replaceState(null, "", tag ? `#tag=${encodeURIComponent(tag)}` : location.pathname);
    })
  );
  clear?.addEventListener("click", () => {
    apply("");
    history.replaceState(null, "", location.pathname);
  });
  window.addEventListener("hashchange", () => apply(fromHash()));
  apply(fromHash());
})();

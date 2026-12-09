// Filter + sort for the crackme/writeup ledger (layouts/cards.html).
(() => {
  const root = document.querySelector("[data-ledger]");
  if (!root) return;

  const tbody = root.querySelector("tbody");
  const rows = Array.from(root.querySelectorAll(".ledger-row"));
  const empty = root.querySelector("[data-empty]");
  const hideWip = root.querySelector("[data-hide-wip]");
  let cat = "all";                                              // active category filter
  const labelSel = root.querySelector("[data-label-filter]");   // vuln / technique dropdown (absent if no labels)
  let label = "";                                               // active label filter, "" = any

  // fill the little counts next to each category chip
  root.querySelectorAll("[data-count]").forEach(el => {
    const k = el.dataset.count;
    el.textContent = k === "all" ? rows.length : rows.filter(r => r.dataset.cat === k).length;
  });

  function applyFilter() {
    let shown = 0;
    rows.forEach(r => {
      const okCat = cat === "all" || r.dataset.cat === cat;     // category match
      const okWip = !hideWip.checked || r.dataset.wip === "0";  // hide unsolved when asked
      const okLbl = !label || (r.dataset.labels || "").includes(`|${label}|`);   // vuln / technique match
      const show = okCat && okWip && okLbl;
      r.hidden = !show;
      if (show) shown++;
    });
    empty.hidden = shown !== 0;
  }

  function sortBy(key, dir) {
    const num = key === "date" || key === "diff" || key === "time";  // numeric columns
    const mult = dir === "asc" ? 1 : -1;
    const sorted = rows.slice().sort((a, b) => {
      let av = a.dataset[key], bv = b.dataset[key];
      if (num) { av = +av; bv = +bv; return (av - bv) * mult; }
      return av.localeCompare(bv) * mult;
    });
    sorted.forEach(r => tbody.appendChild(r));                  // reorder in place
  }

  // category chips
  root.querySelectorAll("[data-filter]").forEach(btn => {
    btn.addEventListener("click", () => {
      root.querySelectorAll("[data-filter]").forEach(b => b.classList.toggle("is-on", b === btn));
      cat = btn.dataset.filter;
      applyFilter();
      document.dispatchEvent(new CustomEvent("ledger:filter", { detail: { cat } }));  // keeps the stats ring in step
    });
  });

  hideWip.addEventListener("change", applyFilter);

  // vuln / technique dropdown + clickable label tags in the rows
  function setLabel(v) {
    if (!labelSel) return;
    label = labelSel.querySelector(`option[value="${CSS.escape(v)}"]`) ? v : "";   // ignore unknown labels
    labelSel.value = label;
    labelSel.classList.toggle("is-on", !!label);
    root.querySelectorAll("[data-pick-label]").forEach(b => b.classList.toggle("is-on", b.dataset.pickLabel === label));
    applyFilter();
  }
  if (labelSel) {
    labelSel.addEventListener("change", () => setLabel(labelSel.value));
    root.querySelectorAll("[data-pick-label]").forEach(b => b.addEventListener("click", () => {
      setLabel(label === b.dataset.pickLabel ? "" : b.dataset.pickLabel);         // click again to clear
    }));
    const fromUrl = new URLSearchParams(location.search).get("label");          // links from writeup pages
    if (fromUrl) setLabel(fromUrl);
  }

  // sortable headers: first click on a new column sorts descending (or ascending for text), clicking again flips
  root.querySelectorAll("th.sortable").forEach(th => {
    th.querySelector("button").addEventListener("click", () => {
      const key = th.dataset.sort;
      const textCol = key === "title" || key === "platform" || key === "cat";
      let dir;
      if (th.classList.contains("is-sorted-asc")) dir = "desc";
      else if (th.classList.contains("is-sorted-desc")) dir = "asc";
      else dir = textCol ? "asc" : "desc";                      // sensible default per column type
      root.querySelectorAll("th.sortable").forEach(h => {
        h.classList.remove("is-sorted-asc", "is-sorted-desc");
        h.removeAttribute("aria-sort");
      });
      th.classList.add(dir === "asc" ? "is-sorted-asc" : "is-sorted-desc");
      th.setAttribute("aria-sort", dir === "asc" ? "ascending" : "descending");
      sortBy(key, dir);
    });
  });
})();

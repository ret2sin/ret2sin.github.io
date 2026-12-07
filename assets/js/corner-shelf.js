// Personal corner (/corner/): 3D manga shelf. Data comes from layouts/_partials/anilist.html via data-manga.
// Top shelf: favorites face-out. Below: every series as a spine, sorted by score, thicker = longer series.
// Click anything -> it comes off the shelf and the details panel shows the cover + your AniList stats.
(() => {
  const root = document.querySelector("[data-corner]");
  if (!root) return;

  const data = JSON.parse(root.dataset.manga || "{}");
  const items = data.items || [];
  const favIds = data.favs || [];
  const byId = new Map(items.map(i => [i.id, i]));

  const shelf = root.querySelector("[data-shelf]");
  const scene = root.querySelector("[data-scene]");
  const chips = root.querySelector("[data-chips]");
  const detail = root.querySelector("[data-detail]");
  const detailMeta = root.querySelector("[data-detail-meta]");
  const canHover = window.matchMedia("(hover: hover)").matches;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const STATUS = { CURRENT: "reading", REPEATING: "re-reading", COMPLETED: "completed", PAUSED: "paused" };
  const label = s => STATUS[s] || s.toLowerCase();
  const isReading = i => i.status === "CURRENT" || i.status === "REPEATING";
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ---- colors -------------------------------------------------------------------------------
  const hash = s => { let h = 0; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) | 0; return Math.abs(h); };
  const hexRgb = hex => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const shade = (hex, f) => "#" + hexRgb(hex).map(v => Math.round(Math.min(255, Math.max(0, v * f))).toString(16).padStart(2, "0")).join("");
  const lum = hex => { const [r, g, b] = hexRgb(hex); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
  function colors(i) {                                            // spine color: AniList's cover color, else one from the id
    let base = /^#[0-9a-f]{6}$/i.test(i.color) ? i.color : `hsl(${hash(i.id) % 360} 45% 32%)`;
    if (base.startsWith("hsl")) {                                 // turn the fallback into hex so shade() works
      const c = document.createElement("canvas").getContext("2d"); c.fillStyle = base; base = c.fillStyle;
    }
    const L = lum(base);
    const spine = L > 0.82 ? shade(base, 0.85) : L < 0.12 ? shade(base, 1.9) : base;   // keep spines readable
    return { spine, band: shade(spine, 0.55), accent: shade(spine, 1.6), ink: lum(spine) > 0.55 ? "#141414" : "#f3efe6" };
  }

  // ---- one cover: the real cover if we have it, else generated placeholder art ---------------
  function cover(i, cls = "") {
    if (i.cover) return `<span class="cn-art has-img ${cls}"><img src="${esc(i.cover)}" alt="" loading="lazy" decoding="async"></span>`;
    const c = colors(i), h = hash(i.id);
    return `<span class="cn-art ${cls}" style="--c:${c.spine};--c2:${c.accent};--ang:${20 + (h % 140)}deg;--ox:${25 + (h % 50)}%;--oy:${35 + (h % 35)}%">` +
      `<span class="cn-art-title">${esc(i.title)}</span><span class="cn-art-band"></span></span>`;
  }

  // ---- tilt + glare that follows the mouse ------------------------------------------------------
  function tilt(el, max = 12) {
    if (!canHover || reduced) return;
    el.addEventListener("mousemove", e => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty("--gx", `${x * 100}%`);
      el.style.setProperty("--gy", `${y * 100}%`);
      el.style.setProperty("--rx", `${(0.5 - y) * max}deg`);
      el.style.setProperty("--ry", `${(x - 0.5) * max}deg`);
      el.classList.add("is-tilting");
    });
    el.addEventListener("mouseleave", () => el.classList.remove("is-tilting"));
  }

  // ---- build: display shelf (favorites, face-out) ----------------------------------------------
  const favs = favIds.map(id => byId.get(id)).filter(Boolean);
  const nodes = [];                                               // every clickable book: {el, item}

  function row(cls, labelText) {
    const r = document.createElement("div"); r.className = `cn-row ${cls}`;
    const inner = document.createElement("div"); inner.className = cls === "cn-display-row" ? "cn-display" : "cn-books";
    const plank = document.createElement("div"); plank.className = "cn-plank";
    const lab = document.createElement("span"); lab.className = "cn-row-label"; lab.textContent = labelText;
    r.append(inner, plank, lab);
    return { r, inner };
  }

  if (favs.length) {
    const { r, inner } = row("cn-display-row", "on display");
    favs.forEach(i => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "cn-faceout"; b.dataset.id = i.id;
      b.setAttribute("aria-label", `${i.title}, ${label(i.status)}${i.score ? `, ${i.score} out of 10` : ""}`);
      b.innerHTML = cover(i) + `<span class="cn-stand"></span>` +
        `<span class="cn-tag${isReading(i) ? " is-reading" : ""}">${isReading(i) ? "● reading" : i.score ? `${i.score} / 10` : label(i.status)}</span>`;
      b.addEventListener("click", () => pick(b, i));
      tilt(b);
      inner.appendChild(b);
      nodes.push({ el: b, item: i });
    });
    scene.appendChild(r);
  }

  // ---- build: spines (whole list, sorted by score), wrapped into as many shelves as fit ---------
  const sorted = [...items].sort((a, b) => (b.score - a.score) || a.title.localeCompare(b.title));
  const spines = sorted.map(i => {
    const vols = i.vols || i.volsRead;
    const w = vols ? Math.round(Math.min(58, Math.max(30, 24 + vols * 0.7))) : 36;   // thicker spine = longer series
    const h = 188 + (hash(i.id) % 4) * 7;                          // small height differences, like a real shelf
    const c = colors(i);
    const b = document.createElement("button");
    b.type = "button"; b.className = "cn-book"; b.dataset.id = i.id; b.dataset.w = w;
    b.style.cssText = `--w:${w}px;--h:${h}px;--c:${c.spine};--band:${c.band};--ink:${c.ink}`;
    b.setAttribute("aria-label", `${i.title}, ${label(i.status)}${i.score ? `, ${i.score} out of 10` : ""}`);
    b.innerHTML =
      `<span class="cn-face cn-spine"><span class="cn-spine-band"></span><span class="cn-spine-title">${esc(i.title)}</span>` +
      `<span class="cn-spine-score">${i.score ? i.score : "–"}</span></span>` +
      `<span class="cn-face cn-side">${cover(i, "cn-side-art")}</span>` +
      `<span class="cn-face cn-top"></span>` +
      (isReading(i) ? `<span class="cn-ribbon" title="reading now"></span>` : "");
    b.addEventListener("click", () => pick(b, i));
    nodes.push({ el: b, item: i });
    return b;
  });

  let spineRows = [];
  function layoutSpines() {                                       // pack spines into shelves that fit the width
    const avail = scene.clientWidth - 40;                         // minus scene + row padding
    const gap = 4;
    const groups = [[]]; let used = 0;
    spines.forEach(b => {
      const w = +b.dataset.w;
      if (groups.at(-1).length && used + gap + w > avail) { groups.push([]); used = 0; }
      used += (groups.at(-1).length ? gap : 0) + w;
      groups.at(-1).push(b);
    });
    if (groups.length === spineRows.length && groups.every((g, k) => g.length === spineRows[k].count)) return;
    spineRows.forEach(x => x.r.remove());
    spineRows = groups.map((g, k) => {
      const { r, inner } = row("cn-spine-row", `shelf ${k + 1}`);
      g.forEach(b => inner.appendChild(b));
      scene.appendChild(r);
      return { r, count: g.length };
    });
  }
  layoutSpines();
  let resizeT;
  new ResizeObserver(() => { clearTimeout(resizeT); resizeT = setTimeout(layoutSpines, 120); }).observe(scene);

  // ---- filter chips --------------------------------------------------------------------------
  const groupsDef = [
    ["all", () => true],
    ["reading", isReading],
    ["completed", i => i.status === "COMPLETED"],
    ["paused", i => i.status === "PAUSED"],
  ];
  groupsDef.forEach(([name, test], k) => {
    const n = items.filter(test).length;
    if (!n && name !== "all") return;                              // hide empty groups
    const c = document.createElement("button");
    c.type = "button"; c.className = "chip" + (k === 0 ? " is-on" : "");
    c.innerHTML = `${name} <span class="chip-n">${n}</span>`;
    c.addEventListener("click", () => {
      chips.querySelectorAll(".chip").forEach(x => x.classList.toggle("is-on", x === c));
      nodes.forEach(({ el, item }) => el.classList.toggle("is-hidden", !test(item)));
      if (picked && picked.classList.contains("is-hidden")) unpick();
    });
    chips.appendChild(c);
  });

  root.querySelector("[data-shelf-meta]").textContent = `${items.length} series · ${favs.length} favs`;

  // ---- picking a book -------------------------------------------------------------------------
  let picked = null;
  function pick(el, i) {
    if (picked === el) { unpick(); return; }
    if (picked) picked.classList.remove("is-out");
    picked = el; el.classList.add("is-out"); shelf.classList.add("has-pick");
    showDetail(i);
    if (window.matchMedia("(max-width: 900px)").matches) {        // stacked layout: bring the panel into view
      detail.closest(".corner-detail").scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "nearest" });
    }
  }
  function unpick() {
    if (picked) picked.classList.remove("is-out");
    picked = null; shelf.classList.remove("has-pick"); showEmpty();
  }

  function showDetail(i) {
    const score = i.score ? `${i.score}<span class="cn-dim">/10</span>` : `<span class="cn-dim">unscored</span>`;
    const bar = i.score ? `<span class="cn-scorebar"><i style="width:${i.score * 10}%"></i></span>` : "";
    const rows = [
      ["status", `<span class="${isReading(i) ? "cn-reading" : ""}">${label(i.status)}</span>`],
      ["score", `<span class="cn-score">${score}</span>${bar}`],
      i.chapters ? ["chapters", i.chapters] : null,
      i.volsRead ? ["volumes", i.volsRead] : null,
      favIds.includes(i.id) ? ["", `<span class="cn-fav">★ favorite</span>`] : null,
    ].filter(Boolean);
    detailMeta.textContent = label(i.status);
    detail.innerHTML =
      `<div class="cn-cover-big">${cover(i)}</div>` +
      `<h2 class="cn-title">${esc(i.title)}</h2>` +
      `<dl class="cn-kv">${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl>` +
      (i.take ? `<div class="cn-take"><b>my take</b>${esc(i.take)}</div>` : "") +
      `<a class="cn-link" href="${esc(i.url)}" target="_blank" rel="noopener">view on AniList ↗</a>`;
    tilt(detail.querySelector(".cn-cover-big"), 14);
  }

  function showEmpty() {
    detailMeta.textContent = "";
    detail.innerHTML = `<div class="cn-empty"><span class="cn-empty-glyph">[ ? ]</span>pick a book off the shelf</div>`;
  }

  showEmpty();
  document.addEventListener("keydown", e => { if (e.key === "Escape" && picked) unpick(); });
})();

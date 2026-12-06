// Crackme stats ring (layouts/_partials/crackme-stats.html): every crackme on the site split by difficulty,
// solved vs unsolved. Stays in sync with the ledger's all/pwn/rev chips (assets/js/crackme-table.js).
(() => {
  const boxes = Array.from(document.querySelectorAll("[data-crackme-stats]"));
  if (!boxes.length) return;

  const NS = "http://www.w3.org/2000/svg";
  const DIFFS = ["easy", "medium", "hard", "insane"];             // ring order, clockwise from 12 o'clock
  const CX = 60, CY = 60;                                         // centre of the 120×120 viewBox
  const R = 44;                                                   // ring radius
  const C = 2 * Math.PI * R;                                      // ring circumference
  const GAP = 2.4;                                                // gap between difficulty arcs
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let cat = "all";                                                // active category filter

  const el = (tag, attrs = {}) => {                               // tiny SVG element helper
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  };

  const fmtTime = min => {                                        // 95 -> "1h 35m"
    if (!min) return "0m";
    const h = Math.floor(min / 60), m = Math.round(min % 60);
    return h ? (m ? `${h}h ${m}m` : `${h}h`) : `${m}m`;
  };

  const setArc = (node, start, len) => {                          // draw an arc of `len` starting `start` along the ring
    node.setAttribute("stroke-dasharray", `${Math.max(len, 0)} ${C}`);
    node.setAttribute("stroke-dashoffset", `${-start}`);
  };

  function build(box) {
    const items = JSON.parse(box.dataset.items || "[]");
    const svg = box.querySelector("[data-ring]");
    const wrap = box.querySelector("[data-ring-wrap]");

    // gauge ticks around the outside: 60 small, every 5th long
    const ticks = el("g", { class: "ring-ticks" });
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * 2 * Math.PI;
      const long = i % 5 === 0;
      const r1 = 57, r2 = long ? 52.5 : 54.5;
      ticks.appendChild(el("line", {
        x1: CX + r1 * Math.sin(a), y1: CY - r1 * Math.cos(a),
        x2: CX + r2 * Math.sin(a), y2: CY - r2 * Math.cos(a),
        class: long ? "tick tick-long" : "tick",
      }));
    }
    svg.appendChild(ticks);
    svg.appendChild(el("circle", { cx: CX, cy: CY, r: R, class: "ring-track" }));        // empty groove
    svg.appendChild(el("circle", { cx: CX, cy: CY, r: 34, class: "ring-inner" }));       // dotted inner guide

    const g = el("g", { transform: `rotate(-90 ${CX} ${CY})` });  // start arcs at 12 o'clock
    const arcs = {};
    DIFFS.forEach(d => {
      const done = el("circle", { cx: CX, cy: CY, r: R, class: `ring-arc ring-done ring-${d}`, "data-diff": d });
      const todo = el("circle", { cx: CX, cy: CY, r: R, class: `ring-arc ring-todo ring-${d}`, "data-diff": d });
      setArc(done, 0, 0);                                         // start empty so the first render sweeps in
      setArc(todo, 0, 0);
      g.append(done, todo);
      arcs[d] = { done, todo };
    });
    svg.appendChild(g);

    // legend rows
    const legend = box.querySelector("[data-legend]");
    const rows = {};
    DIFFS.forEach(d => {
      const li = document.createElement("li");
      li.className = `stats-row diff-${d}`;
      li.dataset.diff = d;
      li.innerHTML =
        `<span class="stats-name"><i class="stats-swatch"></i>${d}</span>` +
        `<span class="stats-bar"><i class="bar-done"></i><i class="bar-todo"></i></span>` +
        `<span class="stats-count"><b>0</b>/0</span>`;
      legend.appendChild(li);
      rows[d] = li;
    });

    // chip counts never change with the filter, so fill them once
    box.querySelectorAll("[data-stats-count]").forEach(n => {
      const k = n.dataset.statsCount;
      n.textContent = k === "all" ? items.length : items.filter(i => i.c === k).length;
    });

    const state = { box, items, wrap, arcs, rows, hot: null, data: null };

    // hover a ring arc or a legend row -> focus that difficulty
    const focus = d => { state.hot = d; paintFocus(state); };
    Object.values(arcs).forEach(({ done, todo }) => [done, todo].forEach(n => {
      n.addEventListener("mouseenter", () => focus(n.dataset.diff));
      n.addEventListener("mouseleave", () => focus(null));
    }));
    Object.values(rows).forEach(li => {
      li.addEventListener("mouseenter", () => focus(li.dataset.diff));
      li.addEventListener("mouseleave", () => focus(null));
    });

    // filter chips: drive the table's chips when the table is on the page, so both stay in step
    box.querySelectorAll("[data-stats-filter]").forEach(btn => {
      btn.addEventListener("click", () => {
        const k = btn.dataset.statsFilter;
        const tableChip = document.querySelector(`[data-ledger] [data-filter="${k}"]`);
        if (tableChip) tableChip.click();                         // table fires ledger:filter -> setCat
        else setCat(k);
      });
    });

    return state;
  }

  function compute(items) {
    const list = cat === "all" ? items : items.filter(i => i.c === cat);
    const by = {};
    DIFFS.forEach(d => (by[d] = { all: 0, solved: 0 }));
    list.forEach(i => {
      if (!by[i.d]) return;                                       // unknown/blank difficulty: counted in total only
      by[i.d].all++;
      if (!i.w) by[i.d].solved++;
    });
    const solvedList = list.filter(i => !i.w);
    const minutes = list.reduce((s, i) => s + (+i.m || 0), 0);
    const solvedMin = solvedList.reduce((s, i) => s + (+i.m || 0), 0);
    return {
      total: list.length,
      solved: solvedList.length,
      unsolved: list.length - solvedList.length,
      minutes,
      avg: solvedList.length ? solvedMin / solvedList.length : 0,
      by,
    };
  }

  function paint(state) {
    const data = (state.data = compute(state.items));
    const { total, by } = data;
    const present = DIFFS.filter(d => by[d].all > 0);
    const gap = present.length > 1 ? GAP : 0;                     // no gaps when one difficulty fills the ring

    // ring arcs, laid end to end: [solved][unsolved] per difficulty
    let pos = 0;
    DIFFS.forEach(d => {
      const { all, solved } = by[d];
      const seg = total ? (all / total) * C : 0;
      const usable = all ? Math.max(seg - gap, 0) : 0;
      const doneLen = all ? usable * (solved / all) : 0;
      setArc(state.arcs[d].done, pos, doneLen);
      setArc(state.arcs[d].todo, pos + doneLen, usable - doneLen);
      pos += seg;
    });

    // legend: count in that difficulty out of every crackme in view
    DIFFS.forEach(d => {
      const { all, solved } = by[d];
      const li = state.rows[d];
      li.classList.toggle("is-zero", all === 0);
      li.querySelector(".bar-done").style.width = total ? `${(solved / total) * 100}%` : "0%";
      li.querySelector(".bar-todo").style.width = total ? `${((all - solved) / total) * 100}%` : "0%";
      li.querySelector(".stats-count").innerHTML = `<b>${all}</b>/${total}`;
      li.title = all ? `${all} ${d} · ${solved} solved${all - solved ? `, ${all - solved} unsolved` : ""}` : `no ${d} yet`;
    });

    // footer numbers
    state.box.querySelector("[data-foot]").innerHTML =
      `<div><dt>unsolved</dt><dd class="${data.unsolved ? "is-bad" : ""}">${data.unsolved}</dd></div>` +
      `<div><dt>time</dt><dd>${fmtTime(data.minutes)}</dd></div>` +
      `<div><dt>avg / solve</dt><dd>${fmtTime(data.avg)}</dd></div>`;

    state.box.querySelector("[data-stats-meta]").textContent = total ? `${Math.round((data.solved / total) * 100)}%` : "";
    state.box.querySelectorAll("[data-stats-filter]").forEach(b => b.classList.toggle("is-on", b.dataset.statsFilter === cat));
    paintFocus(state);
  }

  function paintFocus(state) {
    const { hot, data, wrap, rows, arcs } = state;
    if (!data) return;
    wrap.classList.toggle("is-focus", !!hot);
    Object.entries(rows).forEach(([d, li]) => li.classList.toggle("is-hot", d === hot));
    Object.entries(arcs).forEach(([d, a]) => {
      a.done.classList.toggle("is-hot", d === hot);
      a.todo.classList.toggle("is-hot", d === hot);
    });

    const n = state.box.querySelector("[data-center-n]");
    const of = state.box.querySelector("[data-center-of]");
    const label = state.box.querySelector("[data-center-label]");
    if (hot) {                                                    // focused: that difficulty's solved count
      const b = data.by[hot];
      n.textContent = b.solved;
      of.textContent = `/${b.all}`;
      label.textContent = hot;
      label.className = `stats-label diff-${hot}`;
    } else {                                                      // default: overall solved / total
      n.textContent = data.solved;
      of.textContent = `/${data.total}`;
      label.textContent = cat === "all" ? "solved" : `${cat} solved`;
      label.className = "stats-label";
    }
  }

  const states = boxes.map(build);

  function setCat(k) {
    cat = k;
    states.forEach(paint);
  }

  document.addEventListener("ledger:filter", e => setCat(e.detail.cat));

  // first paint on the next frame so the arcs sweep in from empty
  if (reduced) states.forEach(paint);
  else requestAnimationFrame(() => requestAnimationFrame(() => states.forEach(paint)));
})();

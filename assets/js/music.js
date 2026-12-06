// Custom controls for the SoundCloud embed in layouts/_partials/music.html.
// Audio comes from SoundCloud's own player (Widget API); this file only drives it.
(() => {
  const root = document.querySelector("[data-music]");
  if (!root) return;

  const $ = (sel) => root.querySelector(sel);
  const iframe = $("[data-music-embed]");
  const titleEl = $("[data-music-title]");
  const artistEl = $("[data-music-artist]");
  const toggleBtn = $("[data-music-toggle]");
  const prevBtn = $("[data-music-prev]");
  const nextBtn = $("[data-music-next]");
  const listEl = $("[data-music-list]");
  const disc = $("[data-music-disc]");
  const art = $("[data-music-art]");
  const knob = $("[data-music-knob]");
  const volValue = $("[data-music-volume-value]");
  const VOL_KEY = "ret2sin-music-volume";

  let widget = null;
  let sounds = [];
  let current = 0;

  // SoundCloud serves 100px art by default; ask for a bigger copy.
  const bigArt = (url) => (url ? url.replace("-large.", "-t300x300.") : "");
  const artFor = (s) => bigArt(s && (s.artwork_url || (s.user && s.user.avatar_url)));
  const nameFor = (s, i) => (s && s.title) || `track ${i + 1}`;

  function setPlaying(on) {
    root.classList.toggle("is-playing", on);
    toggleBtn.setAttribute("aria-pressed", on ? "true" : "false");
    toggleBtn.setAttribute("aria-label", on ? "Pause" : "Play");
    toggleBtn.innerHTML = on ? "&#10074;&#10074;" : "&#9654;";
  }

  function showSound(s, i) {
    if (!s) return;
    current = i;
    titleEl.textContent = nameFor(s, i);
    artistEl.textContent = (s.user && s.user.username) || "—";
    const url = artFor(s);
    if (url) {
      art.src = url;
      art.hidden = false;
    }
    listEl.querySelectorAll(".music-item").forEach((li, n) => {
      li.classList.toggle("is-current", n === i);
      if (n === i) li.setAttribute("aria-current", "true");
      else li.removeAttribute("aria-current");
    });
  }

  function renderList() {
    listEl.textContent = "";
    sounds.forEach((s, i) => {
      const li = document.createElement("li");
      li.className = "music-item";
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "music-item-button";
      btn.textContent = nameFor(s, i);
      btn.addEventListener("click", () => widget && widget.skip(i)); // skip() also starts playback
      li.appendChild(btn);
      listEl.appendChild(li);
    });
  }

  // Long playlists arrive in pieces: later tracks have no title until loaded. Re-read a few times.
  function refreshSounds() {
    widget.getSounds((list) => {
      if (!Array.isArray(list) || !list.length) return;
      sounds = list;
      renderList();
      widget.getCurrentSoundIndex((i) => showSound(sounds[i || 0], i || 0));
    });
  }

  function syncCurrent() {
    widget.getCurrentSoundIndex((i) => {
      widget.getCurrentSound((s) => {
        if (s && sounds[i] && !sounds[i].title) {
          sounds[i] = s; // fill in a title that wasn't loaded yet
          renderList();
        }
        showSound(s, i);
      });
    });
  }

  // Volume: remembered per visitor, applied to SoundCloud (0-100).
  function readVolume() {
    try {
      const v = parseInt(localStorage.getItem(VOL_KEY), 10);
      if (v >= 0 && v <= 100) return v;
    } catch (e) {}
    return 60;
  }

  let volume = 60;

  function applyVolume(v, save) {
    v = Math.max(0, Math.min(100, Math.round(v)));
    volume = v;
    knob.style.setProperty("--v", v);
    knob.setAttribute("aria-valuenow", v);
    volValue.textContent = v;
    if (widget) widget.setVolume(v);
    if (save) { try { localStorage.setItem(VOL_KEY, String(v)); } catch (e) {} }
  }

  function init() {
    widget = window.SC.Widget(iframe);
    const E = window.SC.Widget.Events;
    widget.bind(E.READY, () => {
      applyVolume(readVolume(), false);
      refreshSounds();
      setTimeout(refreshSounds, 2000);
      setTimeout(refreshSounds, 6000);
    });
    widget.bind(E.PLAY, () => { setPlaying(true); syncCurrent(); widget.setVolume(volume); });
    widget.bind(E.PAUSE, () => setPlaying(false));
    widget.bind(E.FINISH, () => setPlaying(false));
    toggleBtn.addEventListener("click", () => widget.toggle());
    prevBtn.addEventListener("click", () => widget.prev());
    nextBtn.addEventListener("click", () => widget.next());
  }

  // Load SoundCloud's Widget API once, then wire everything up.
  const api = document.createElement("script");
  api.src = "https://w.soundcloud.com/player/api.js";
  api.async = true;
  api.onload = init;
  api.onerror = () => { titleEl.textContent = "player blocked — use the strip below"; };
  document.head.appendChild(api);
  // Knob input: drag (up/right = louder), mouse wheel, or keyboard.
  let drag = null;
  knob.addEventListener("pointerdown", (e) => {
    drag = { x: e.clientX, y: e.clientY, v: volume };
    knob.setPointerCapture(e.pointerId);
    knob.classList.add("is-turning");
    e.preventDefault();
  });
  knob.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const delta = (drag.y - e.clientY) + (e.clientX - drag.x); // ~150px of travel = full range
    applyVolume(drag.v + delta / 1.5, false);
  });
  const endDrag = () => {
    if (!drag) return;
    drag = null;
    knob.classList.remove("is-turning");
    applyVolume(volume, true);
  };
  knob.addEventListener("pointerup", endDrag);
  knob.addEventListener("pointercancel", endDrag);
  knob.addEventListener("wheel", (e) => {
    e.preventDefault();
    applyVolume(volume + (e.deltaY < 0 ? 5 : -5), true);
  }, { passive: false });
  knob.addEventListener("keydown", (e) => {
    const step = { ArrowUp: 5, ArrowRight: 5, ArrowDown: -5, ArrowLeft: -5, PageUp: 10, PageDown: -10 }[e.key];
    if (step) applyVolume(volume + step, true);
    else if (e.key === "Home") applyVolume(0, true);
    else if (e.key === "End") applyVolume(100, true);
    else return;
    e.preventDefault();
  });

  setPlaying(false);
  applyVolume(readVolume(), false);
  disc.classList.add("is-ready");
})();

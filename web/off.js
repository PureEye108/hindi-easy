/* Learning without internet (page #/offline): the learner chooses how many lessons, with or without videos, and new ones come by themselves.
   Voices, pictures and subtitles of a lesson are one file, /pack/<lesson>.bin (made by tools/make_packs.py at every publish; /data/packs.json lists sizes). */
window.HPOff = (() => {
  const FILES = "hp-files", SHELL = "hp-shell", LIST = "/off/have.json", KEY = "hp_off", can = !!(window.isSecureContext && "serviceWorker" in navigator && window.caches);
  const ls = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || "null"); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return null; } };
  // n lessons ahead (0 = all), v: 0 no videos, 1 short ones, 2 all; from: "" = where I am, or a section
  const SET = { on: 0, n: 10, v: 0, auto: 1, wifi: 1, from: "", ...(ls(KEY) || {}) }, keepSet = () => ls(KEY, SET);
  let H = null, P = null, FULL = [], have = { l: {}, v: {}, base: null }, clips = new Set(), busy = null, note = "", full = false, prog = null;
  const mb = (n) => (n >= 1e9 ? `${(n / 1e9).toFixed(1)} GB` : `${n > 0 ? Math.max(1, Math.round(n / 1e6)) : 0} MB`);
  const ruled = () => can && !!navigator.serviceWorker.controller;
  const net = () => navigator.onLine !== false;

  // ---------- what is on this device ----------
  const recount = () => { clips = new Set([have.base, ...Object.values(have.l)].flatMap((x) => (x ? x.c : []))); };
  const saveHave = async () => { recount(); await (await caches.open(FILES)).put(LIST, new Response(JSON.stringify(have), { headers: { "content-type": "application/json" } })); };
  const ready = (async () => {
    if (!can || !SET.on) return;
    try { const r = await (await caches.open(FILES)).match(LIST); if (r) have = { l: {}, v: {}, base: null, ...(await r.json()) }; recount(); navigator.serviceWorker.register("/sw.js").catch(() => {}); } catch {}
  })();
  const audio = (path) => (ruled() && clips.has(path) ? "/off" + path : path);
  const film = (id) => (ruled() && have.v[id] ? `/off/video/${id}.mp4` : "");
  const filmBlob = async (id) => { const r = await (await caches.open(FILES)).match(`/off/video/${id}.mp4`); return r ? URL.createObjectURL(await r.blob()) : ""; };

  // ---------- the plan ----------
  const loadList = async () => {
    const get = (f) => fetch(f, { cache: "no-cache" }).then((r) => { if (!r.ok) throw 0; return r.json(); });
    try { const [p, f] = await Promise.all([get("/data/packs.json"), get("/video/full.json").catch(() => FULL)]); P = p; FULL = f; } catch {}
    return P;
  };
  const films = (id, v = SET.v) => (!P || !v ? [] : [id, ...(v > 1 ? FULL.filter((x) => x.src === id).map((x) => x.id) : [])].map((x) => (H.vi() && P.v["v" + x] ? "v" + x : x)).filter((x) => P.v[x]));   // v<lesson> = spoken in Vietnamese
  const wanted = (n = SET.n) => { const all = H.order(SET.from).filter((id) => P.l[id]); if (!n) return all; const d = H.done(); return all.filter((id) => !d.has(id)).slice(0, n); };
  // the pieces that are missing or have become newer: [kind, id, bytes]
  function todo(n = SET.n, v = SET.v) {
    const out = [], ids = wanted(n);
    if (!have.base || have.base.h !== P.base[1]) out.push(["base", "base", P.base[0]]);
    for (const id of [...ids, ...Object.keys(have.l).filter((x) => P.l[x] && !ids.includes(x))]) {
      if (!have.l[id] || have.l[id].h !== P.l[id][1]) out.push(["pack", id, P.l[id][0]]);
      if (ids.includes(id)) for (const f of films(id, v)) if (have.v[f] !== P.v[f]) out.push(["film", f, P.v[f]]);
    }
    return out;
  }
  const sum = (l) => l.reduce((a, x) => a + x[2], 0);
  const used = () => (have.base ? have.base.b : 0) + Object.values(have.l).reduce((a, x) => a + x.b, 0) + Object.values(have.v).reduce((a, x) => a + x, 0);

  // ---------- downloading ----------
  async function load(url, size, onBytes, stop) {
    for (let t = 0; ; t++) {
      let got = 0;
      try {
        const r = await fetch(url, { signal: stop, cache: "no-store" }); if (!r.ok) throw new Error("answer " + r.status);
        const parts = []; if (r.body && r.body.getReader) { const rd = r.body.getReader(); for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; onBytes(value.length); } } else { const a = await r.arrayBuffer(); parts.push(a); got = a.byteLength; onBytes(got); }
        if (got !== size) throw new Error("size");
        return new Blob(parts);
      } catch (e) { onBytes(-got); if (stop.aborted || t >= 2 || !net()) throw e; await new Promise((ok) => setTimeout(ok, 1500 * (t + 1))); }
    }
  }
  const TYPES = { mp3: "audio/mpeg", jpg: "image/jpeg", vtt: "text/vtt; charset=utf-8" };
  async function unpack(blob) { // 4 bytes: length of the list, the list [[path, bytes], ...], then the files one after another
    const head = new DataView(await blob.slice(0, 4).arrayBuffer()).getUint32(0, true), list = JSON.parse(await blob.slice(4, 4 + head).text()), c = await caches.open(FILES), names = []; let at = 4 + head;
    const jobs = list.map(([p, n]) => { const type = TYPES[p.split(".").pop()], part = blob.slice(at, at + n, type); at += n; if (p.endsWith(".mp3")) names.push(p); return [p.endsWith(".mp3") ? "/off" + p : p, part, type]; });
    for (let i = 0; i < jobs.length; i += 20) await Promise.all(jobs.slice(i, i + 20).map(([p, b, type]) => c.put(p, new Response(b, { headers: { "content-type": type } }))));
    return names;
  }
  async function shellIn() { // the site itself, in both languages
    const c = await caches.open(SHELL), css = await fetch("/app.css", { cache: "no-cache" }).then((r) => r.text());
    const l = ["/", "/app.css", "/app.webmanifest", ...[...document.querySelectorAll("script[src^='/']")].map((s) => s.getAttribute("src")), "/data/vi.json", "/data/yt.json", "/data/ytlater.json", "/data/playlists.json", "/data/packs.json", "/audio/manifest.json", "/video/list.json", "/video/vi.json", "/video/full.json", ...new Set([...css.matchAll(/url\((\/fonts\/[^)]+)\)/g)].map((m) => m[1]))];
    await Promise.all(l.map(async (p) => { const r = await fetch(p, { cache: "no-cache" }); if (r.ok) await c.put(p, r); else if (p === "/" || p.endsWith(".js")) throw new Error(p); }));
  }
  const onMobileData = () => { const c = navigator.connection; return !!(c && c.type === "cellular"); };
  let again = false, held = false; // held: paused by hand, so nothing starts by itself until the next visit
  async function fill(manual) {
    if (busy) { again = true; return; }
    if (!can || !SET.on || !net() || (!manual && (held || !SET.auto || (SET.wifi && onMobileData()) || full))) return;
    const ctl = new AbortController(); busy = ctl; if (manual) held = false; note = ""; full = false; prog = null; paint(); let lock = null;
    try {
      await ready; await loadList(); if (!P) throw new Error("list");
      if (manual || !ls("hp_off_shell") || Date.now() - ls("hp_off_shell") > 864e5) { await shellIn(); ls("hp_off_shell", Date.now()); }
      const jobs = todo(); prog = { all: sum(jobs), got: 0, n: jobs.length, i: 0, name: "" }; paint();
      if (jobs.length && manual && navigator.wakeLock) lock = await navigator.wakeLock.request("screen").catch(() => null);
      const bytes = (n) => { prog.got += n; paint(true); };
      const worker = async () => {
        for (;;) {
          const j = jobs.shift(); if (!j || ctl.signal.aborted) return; const [kind, id, size] = j; prog.i++; prog.name = kind === "base" ? "" : H.title(kind === "film" ? (FULL.find((x) => x.id === id) || { src: id }).src : id); paint();
          const blob = await load(kind === "film" ? `/video/${id}.mp4?v=2&all=1` : `/pack/${id}.bin?h=${kind === "base" ? P.base[1] : P.l[id][1]}`, size, bytes, ctl.signal);
          if (kind === "film") { await (await caches.open(FILES)).put(`/off/video/${id}.mp4`, new Response(blob, { headers: { "content-type": "video/mp4" } })); have.v[id] = size; const o = id[0] === "v" ? id.slice(1) : "v" + id; if (have.v[o]) { await (await caches.open(FILES)).delete(`/off/video/${o}.mp4`); delete have.v[o]; } }
          else { const c = await unpack(blob), x = { h: kind === "base" ? P.base[1] : P.l[id][1], b: size, c }; if (kind === "base") have.base = x; else have.l[id] = x; }
          await saveHave(); paint();
        }
      };
      await Promise.all([worker(), worker()].map((w) => w.catch((e) => { ctl.failed = ctl.failed || e; ctl.abort(); })));
      if (ctl.failed) throw ctl.failed;
      if (ctl.signal.aborted) note = "Paused. What is already here stays.";
      else if (manual || prog.n) note = "Everything you chose is on this device.";
    } catch (e) {
      if (ctl.paused) note = "Paused. What is already here stays.";
      else if (/quota/i.test(e && (e.name + e.message))) { full = true; note = "There is not enough space on this device. Choose fewer lessons or no videos, or remove finished lessons."; }
      else note = "The connection was lost. The download goes on when the internet is back.";
    }
    if (lock) lock.release().catch(() => {});
    busy = null; prog = null; paint(); if (again) { again = false; fill(false); }
  }
  async function begin() {
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    SET.on = 1; keepSet();
    try { await navigator.serviceWorker.register("/sw.js"); await navigator.serviceWorker.ready; } catch { note = "This browser does not allow downloads here. A private window cannot keep lessons."; return paint(); }
    await H.refresh().catch(() => {}); // keeps the account's progress here too
    return fill(true);
  }
  // removing: a voice that another lesson on this device also needs stays
  async function drop(ids) {
    const c = await caches.open(FILES), gone = ids.map((id) => have.l[id]).filter(Boolean);
    for (const id of ids) { for (const f of [id, ...FULL.filter((x) => x.src === id).map((x) => x.id)].flatMap((x) => [x, "v" + x])) { if (have.v[f]) await c.delete(`/off/video/${f}.mp4`); delete have.v[f]; for (const e of ["jpg", "en.vtt", "vi.vtt"]) await c.delete(`/video/${f}.${e}`); } delete have.l[id]; }
    recount(); const dead = [...new Set(gone.flatMap((x) => x.c))].filter((p) => !clips.has(p));
    for (let i = 0; i < dead.length; i += 40) await Promise.all(dead.slice(i, i + 40).map((p) => c.delete("/off" + p)));
    full = false; await saveHave();
  }
  async function clear() {
    if (busy) { busy.paused = true; busy.abort(); while (busy) await new Promise((ok) => setTimeout(ok, 100)); }
    SET.on = 0; keepSet(); have = { l: {}, v: {}, base: null }; recount(); full = false; await caches.delete(FILES); await caches.delete(SHELL); ls("hp_off_shell", null); note = "Everything is removed from this device.";
    for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister();
  }

  // ---------- an account without internet: the last known progress, and a list of changes to send later ----------
  const ACC = "hp_off_acc", qKey = () => "hp_off_q:" + (acc() ? acc().user.email : ""), day = () => { const d = new Date(), p = (n) => String(n).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
  const acc = () => ls(ACC), num = (d) => Math.floor(Date.parse(d + "T00:00:00Z") / 864e5);
  let cardsAt = 0;
  function keep(path, j, raw) { // after a good answer from the site
    if (!SET.on || !j || !j.ok) return;
    if (path === "/logout" || path === "/account/delete") return void ls(ACC, null);
    if (path === "/state") {
      const old = acc(); ls(ACC, { user: j.user, sum: j.summary, cards: old && old.user.email === j.user.email ? old.cards : [] });
      if (Date.now() - cardsAt > 120000) { cardsAt = Date.now(); raw("/cards/due?limit=300&extra=1").then((c) => { const a = acc(); if (c.ok && a) { a.cards = c.cards; ls(ACC, a); } }).catch(() => { cardsAt = 0; }); }
    }
  }
  function call(path, b = {}) {
    const a = SET.on && acc(), no = { ok: false, offline: true, error: "No internet connection." }, [p, q] = path.split("?"); if (!a) return no;
    const today = num(day()), due = () => a.cards.filter((c) => c.due <= today);
    if (p === "/me") return { ok: true, user: a.user };
    if (p === "/state") { a.sum.due = due().length; return { ok: true, user: a.user, summary: a.sum }; }
    if (p === "/cards/due") { const s = new URLSearchParams(q); return { ok: true, cards: (s.get("extra") === "1" ? a.cards : due()).slice(0, Number(s.get("limit")) || 30), due: due().length }; }
    if (!["/practice", "/lesson/complete", "/cards/review", "/settings"].includes(p)) return no;
    const Q = ls(qKey()) || []; Q.push({ p, b: { ...b, off_day: day() } }); if (!ls(qKey(), Q)) return no;
    let r = { ok: true };
    if (p === "/lesson/complete") {
      const was = a.sum.lessons.find((l) => l.lesson_id === b.id); r = { ok: true, first: !was, added: 0 };
      if (was) was.score = Math.max(was.score, b.score); else a.sum.lessons.unshift({ lesson_id: b.id, done_at: Date.now(), day: day(), score: b.score, title: b.title, can: b.can });
      const known = new Set(a.cards.map((c) => c.key)); if (!was) for (const c of b.cards || []) if (!known.has(c.key)) { a.cards.push({ ...c, reps: 0, ivl: 0, lapses: 0, due: today + 1 }); r.added++; }
    } else if (p === "/cards/review") { const c = a.cards.find((x) => x.key === b.key); if (c) c.due = b.grade ? today + Math.max(1, c.ivl || 1) : today; }
    else if (p === "/settings") { Object.assign(a.user, b); r.user = a.user; }
    a.sum.studiedToday = true; ls(ACC, a); return r;
  }
  const waiting = () => (SET.on && acc() ? (ls(qKey()) || []).length : 0);
  let sending = null;
  const send = (raw) => (sending ||= (async () => { // one after another; each leaves the list as soon as the site has it
    while (waiting() && net()) {
      const k = qKey(), x = ls(k)[0]; let j; try { j = await raw(x.p, x.b); } catch { return false; }
      if (!j.ok && (j.status === 401 || j.status === 429 || j.status >= 500)) return false;
      ls(k, (ls(k) || []).slice(1));
    }
    return true;
  })().finally(() => { sending = null; }));

  // ---------- the page ----------
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.platform || "") && navigator.maxTouchPoints > 1), alone = () => navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;
  let ask = null; window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); ask = e; paint(); });
  const box = () => document.getElementById("offbox");
  function status() {
    const n = Object.keys(have.l).length;
    if (busy) return `<p><b>${prog ? `<span>Downloading</span> <span>${prog.i} / ${prog.n}</span>` : "Looking what is new…"}</b>${prog && prog.name ? ` · <i class="tx">${H.esc(prog.name)}</i>` : ""}</p><div class="meter" role="progressbar" aria-label="Download" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct()}"><i id="offbar" style="width:${pct()}%"></i></div><p class="small muted" id="offmb">${prog ? `${mb(prog.got)} / ${mb(prog.all)}` : ""}</p><p class="small muted">Keep this page open. If you close it, the download goes on at your next visit.</p><button class="btn" data-off="pause">Pause</button>`;
    return `${note ? `<p class="note" role="status">${note}</p>` : ""}<p>${n ? `<b>${n} ${n === 1 ? "lesson" : "lessons"} on this device</b> · <span>${mb(used())}</span>${Object.keys(have.v).length ? ` · <span>${Object.keys(have.v).length} videos</span>` : ""}` : "<b>No lessons on this device yet.</b>"}</p>`;
  }
  const pct = () => (prog && prog.all ? Math.min(100, Math.round((100 * prog.got) / prog.all)) : prog ? 100 : 0);
  let last = 0;
  function paint(light) {
    if (!box()) return;
    if (light) { if (Date.now() - last < 250) return; last = Date.now(); const b = document.getElementById("offbar"), t = document.getElementById("offmb"); if (b && prog) { b.style.width = pct() + "%"; b.parentNode.setAttribute("aria-valuenow", pct()); t.textContent = `${mb(prog.got)} / ${mb(prog.all)}`; } return; }
    document.getElementById("offstat").innerHTML = status(); plan(); mine();
  }
  function plan() {
    const el = document.getElementById("offplan"); if (!el) return;
    if (!P) { el.innerHTML = `<p class="note">${net() ? "The list of lessons could not be loaded. Please try again later." : "You are not connected to the internet. The lessons on this device work."}</p>`; return; }
    const opt = (n, t) => `<label class="pick"><input type="radio" name="offn" value="${n}" ${SET.n === n ? "checked" : ""}><span>${t}</span></label>`, ids = wanted(), jobs = todo(), more = sum(jobs);
    const total = (v) => ids.reduce((a, id) => a + P.l[id][0] + films(id, v).reduce((b, f) => b + P.v[f], 0), P.base[0]);
    const vid = (v, t, s) => `<label class="pick wide"><input type="radio" name="offv" value="${v}" ${SET.v === v ? "checked" : ""}><span><b>${t}</b><small>${s}</small><small>${mb(total(v))}</small></span></label>`;
    el.innerHTML = `<fieldset><legend>How many lessons?</legend><div class="picks">${[5, 10, 20, 50].map((n) => opt(n, n)).join("")}${opt(0, "All")}</div></fieldset>
      <label for="offfrom">Starting from</label><select id="offfrom"><option value="">Where I am now</option>${H.sections().map(([k, n]) => `<option value="${k}" ${SET.from === k ? "selected" : ""}>${H.esc(n)}</option>`).join("")}</select>
      <fieldset><legend>With videos?</legend><div class="picks">${vid(0, "Without videos", "Texts, exercises and recorded voices")}${vid(1, "With the short videos", "The introduction at the start of a lesson")}${vid(2, "With all videos", "Also the long, slow video lessons")}</div></fieldset>
      <label class="check"><input type="checkbox" id="offauto" ${SET.auto ? "checked" : ""}><span>Download more by itself. When you finish a lesson, the next one comes, so you always have this many ahead.</span></label>
      ${navigator.connection && navigator.connection.type !== undefined ? `<label class="check"><input type="checkbox" id="offwifi" ${SET.wifi ? "checked" : ""}><span>By itself only on Wi-Fi, not on mobile data</span></label>` : ""}
      <p style="margin-top:14px"><b>${ids.length} ${ids.length === 1 ? "lesson" : "lessons"}</b> · <span>still to download:</span> <b>${mb(more)}</b></p>
      ${busy ? "" : more || !SET.on ? `<button class="btn primary" data-off="go" ${net() ? "" : "disabled"}>Download</button>` : `<p class="good small">✓ <span>Everything you chose is on this device.</span></p>`}`;
  }
  function mine() {
    const el = document.getElementById("offmine"); if (!el) return; const ids = Object.keys(have.l), d = H.done(), fin = ids.filter((id) => d.has(id)), open = el.querySelector("details")?.open;
    const size = (id) => have.l[id].b + [id, ...FULL.filter((x) => x.src === id).map((x) => x.id)].reduce((a, f) => a + (have.v[f] || 0) + (have.v["v" + f] || 0), 0);
    el.innerHTML = ids.length ? `<div class="card"><h2>On this device</h2><details ${open ? "open" : ""}><summary><b>Show the lessons</b></summary>${H.order("*").filter((id) => have.l[id]).map((id) => `<div class="offrow"><a href="#/lesson/${id}">${H.esc(H.title(id))}</a><span class="small muted">${films(id, 2).some((f) => have.v[f] || have.v[f.replace(/^v/, "")]) ? "▶ " : ""}${mb(size(id))}${d.has(id) ? " · ✓" : ""}</span><button class="btn sm ghost" data-off="drop" data-id="${id}" aria-label="Remove">✕</button></div>`).join("")}</details>
      <div class="row" style="margin-top:14px">${fin.length ? `<button class="btn" data-off="fin">Remove finished lessons</button>` : ""}<button class="btn ghost" data-off="clear">Remove everything</button></div></div>` : "";
  }
  async function show() {
    H.shell("offline");
    const app = `<div class="card getapp"><h2>Easier: the app</h2><p>Hindi Easy has all lessons and voices inside, and new lessons come by themselves. Free, for Windows, Android and Mac.</p><a class="btn primary" href="${H.appPage()}" target="_blank" rel="noopener">Get the app</a></div>`;
    if (!can) return H.page(`<h1>Learn without internet</h1><div class="card"><p>This browser cannot keep lessons. Please open the site in Chrome, Edge, Safari or Firefox, not in a private window and not inside another app.</p></div>${app}`);
    H.page(`<h1>Learn without internet</h1><p class="muted">Download lessons here, then learn on a plane, on the road or anywhere without a connection. Your progress is kept, and it is sent to your account when you are online again.</p>
      ${app}<div id="offbox">${apple && !alone() ? `<div class="card"><h2>On iPhone and iPad: do this first</h2><p>Put the site on your home screen: open it in Safari, press the share button, then “Add to Home Screen”. Open it from there and download the lessons there. Otherwise Safari may delete them when you do not visit for a week.</p><p class="small muted">The home screen version starts fresh. Log in there to see your progress.</p></div>` : ""}
      <div class="card" id="offstat">${status()}</div><div class="card" id="offplan"><p class="muted">Loading…</p></div><div id="offmine"></div>
      <div class="card"><h2>Good to know</h2><ul><li>All lesson texts are saved with the first download. The number you choose is for voices and videos.</li><li>These need internet: the microphone check, YouTube, and creating an account.</li><li>New voices and corrections replace the old ones by themselves when you are online.</li></ul>${ask ? `<button class="btn" data-off="install">Put Hindi Path on my home screen</button>` : ""}</div></div>`);
    await ready; await loadList(); if (!box()) return;
    if (!P) { const r = await caches.match("/data/packs.json"); if (r) P = await r.json(); }
    paint();
  }
  document.addEventListener("change", (e) => {
    const t = e.target; if (!t.closest || !t.closest("#offbox")) return;
    if (t.name === "offn") SET.n = +t.value; else if (t.name === "offv") SET.v = +t.value; else if (t.id === "offfrom") SET.from = t.value; else if (t.id === "offauto") SET.auto = +t.checked; else if (t.id === "offwifi") SET.wifi = +t.checked; else return;
    keepSet(); note = ""; full = false; const id = t.id, nm = t.name, v = t.value; paint(); const again = id ? document.getElementById(id) : document.querySelector(`input[name="${nm}"][value="${v}"]`); if (again) again.focus({ preventScroll: true });
  });
  document.addEventListener("click", async (e) => {
    const t = e.target.closest && e.target.closest("[data-off]"); if (!t) return; const k = t.dataset.off;
    if (k === "go") return begin();
    if (k === "pause" && busy) { held = true; busy.paused = true; busy.abort(); return; }
    if (k === "install" && ask) { ask.prompt(); ask = null; return; }
    if (k === "drop") { await drop([t.dataset.id]); return paint(); }
    if (k === "fin") { const d = H.done(); await drop(Object.keys(have.l).filter((id) => d.has(id))); return paint(); }
    if (k === "clear" && confirm(H.T("Remove all downloaded lessons from this device? Your progress stays."))) { await clear(); return paint(); }
  });
  const bar = () => { document.body.classList.toggle("nonet", !net()); };
  window.addEventListener("offline", () => { bar(); paint(); });
  window.addEventListener("online", async () => { bar(); paint(); if (H && waiting()) await H.sync(); fill(false); });
  return { init: (h) => { H = h; bar(); if (window.__TAURI__ || window.__TAURI_INTERNALS__) document.body.classList.add("inapp"); }, can, ready, show, audio, film, filmBlob, fill: () => { setTimeout(() => fill(false), 1500); }, has: (id) => !!have.l[id], keep, call, waiting, send, online: net };
})();

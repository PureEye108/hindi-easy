/* Hindi Easy: what the website gets from the app. Loaded before the website's own code, which stays unchanged.
   1. progress is also kept in a file   2. the website's /api is answered on the device and sent to the account later
   3. videos come from the device       4. links open in the browser */
(() => {
  const B = window.HE_BOOT || {}, I = window.__TAURI_INTERNALS__, invoke = (c, a) => I.invoke(c, a);
  const HE = (window.HE = { boot: B, invoke, videos: window.HE_VIDEOS || { items: [], state: "idle" }, listeners: [] });
  addEventListener("error", (e) => { if (e.message && e.filename && performance.now() < 15000) HE.broken = e.message; }); // new lessons that do not run are taken back, see pages.js
  // every lesson, whatever the website calls its lists: things with an id, a title and sentences or letters
  HE.lessons = () => { const has = (x) => { const o = x && (x.raw || x); return !!(o && o.id && o.title && (o.dialogue || o.lines || o.letters)); }; return Object.values(window.HP || {}).flatMap((v) => (Array.isArray(v) ? v : v && typeof v === "object" ? Object.values(v).filter(Array.isArray).flat() : [])).filter(has); };
  if (B.test) { // test builds: say exactly where an error comes from
    HE.errors = []; const see = (f) => (typeof f !== "function" ? f : function (...a) { try { return f.apply(this, a); } catch (e) { HE.errors.push(String(e && e.stack || e).slice(0, 400)); throw e; } });
    const st = window.setTimeout; window.setTimeout = (f, ...a) => st(see(f), ...a); const ael = EventTarget.prototype.addEventListener, seen = new WeakMap(); EventTarget.prototype.addEventListener = function (t, f, o) { if (typeof f === "function" && !seen.has(f)) seen.set(f, see(f)); return ael.call(this, t, typeof f === "function" ? seen.get(f) : f, o); };
    for (const N of ["MutationObserver", "ResizeObserver", "IntersectionObserver"]) { const O = window[N]; if (O) window[N] = class extends O { constructor(f, ...a) { super(see(f), ...a); } }; }
    for (const n of ["requestAnimationFrame", "setInterval", "queueMicrotask"]) { const f0 = window[n]; window[n] = (f, ...a) => f0.call(window, see(f), ...a); }
  }
  const lang = () => (document.documentElement.lang === "vi" ? 1 : 0);
  HE.t = (k, ...a) => (HE_TEXT[k] ? HE_TEXT[k][lang()] : k).replace(/\{(\d)\}/g, (_, n) => a[n]);

  // ---------- 1. the safe copy: everything the site keeps in localStorage also goes into a file ----------
  const LS = window.localStorage, set0 = Storage.prototype.setItem, del0 = Storage.prototype.removeItem, MINE = /^(hp|he)[_-]/;
  const saved = B.saved && B.saved.ls ? B.saved : null;
  const revNow = () => Number(LS.getItem("he_rev") || 0);
  if (saved && saved.rev > revNow()) { // the web view lost its data, or an older copy came back
    Object.keys(LS).filter((k) => MINE.test(k)).forEach((k) => del0.call(LS, k));
    for (const [k, v] of Object.entries(saved.ls)) set0.call(LS, k, v);
    set0.call(LS, "he_rev", String(saved.rev));
  }
  let saveT = 0;
  const all = () => Object.fromEntries(Object.keys(LS).filter((k) => MINE.test(k) && k !== "he_rev").map((k) => [k, LS.getItem(k)]));
  const saveNow = () => { clearTimeout(saveT); saveT = 0; const rev = revNow() + 1; set0.call(LS, "he_rev", String(rev)); return invoke("save", { data: { rev, ls: all() } }).catch((e) => console.error("save", e)); };
  const later = () => { if (!saveT) saveT = setTimeout(saveNow, 400); };
  Storage.prototype.setItem = function (k, v) { set0.call(this, k, v); if (this === LS && MINE.test(k)) later(); };
  Storage.prototype.removeItem = function (k) { del0.call(this, k); if (this === LS && MINE.test(k)) later(); };
  const flushSave = () => { if (saveT) saveNow(); };
  addEventListener("pagehide", flushSave); document.addEventListener("visibilitychange", () => { if (document.hidden) flushSave(); });
  HE.saveNow = saveNow;
  const get = (k, d) => { try { const v = JSON.parse(LS.getItem(k)); return v === null ? d : v; } catch { return d; } };
  const put = (k, v) => LS.setItem(k, JSON.stringify(v));
  HE.get = get; HE.put = put;

  // ---------- 2. the account: the same rules as the website's server, worked out here ----------
  const p2 = (n) => String(n).padStart(2, "0"), DAY = 86400000;
  HE.day = () => { const d = new Date(); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; };
  const day = () => HE.day(), num = (s) => Math.floor(Date.parse(s + "T00:00:00Z") / DAY), str = (n) => new Date(n * DAY).toISOString().slice(0, 10);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), F = ["reviews", "correct", "lessons", "new_cards"];
  let A = get("he_account", null); // {v, user, lessons, cards, activity, queue, server: {activity}, fly, needLogin, last}
  const keep = () => { if (A) put("he_account", A); else LS.removeItem("he_account"); };
  const fresh = (user) => ({ v: 1, user, lessons: {}, cards: {}, activity: {}, queue: [], server: {}, fly: null, needLogin: false, last: 0 });
  const bump = (d, f, by) => { const a = (A.activity[d] ||= { reviews: 0, correct: 0, lessons: 0, new_cards: 0 }); a[f] += by; };
  function schedule(c, grade, today) { // = schedule() in the website's src/index.js
    if (grade === 0) { c.lapses++; c.reps = 0; c.ivl = 0; c.ease = Math.max(1.3, c.ease - 0.2); c.due = today; return; }
    let ivl = c.ivl;
    if (c.reps === 0) ivl = grade === 3 ? 3 : 1; else if (c.reps === 1) ivl = grade === 1 ? 2 : grade === 2 ? 3 : 5;
    else ivl = Math.max(ivl + 1, Math.round(ivl * (grade === 1 ? 1.2 : grade === 2 ? c.ease : c.ease * 1.3)));
    if (ivl > 7) ivl = Math.max(8, Math.round(ivl * (0.95 + Math.random() * 0.1)));
    c.ivl = Math.min(ivl, 365); c.ease = clamp(c.ease + (grade === 1 ? -0.15 : grade === 3 ? 0.15 : 0), 1.3, 3); c.reps++; c.due = today + c.ivl;
  }
  function summary() {
    const t = num(day()), cards = Object.entries(A.cards).map(([key, c]) => ({ key, ...c })), act = (n) => { const a = A.activity[str(n)]; return a && (a.reviews > 0 || a.lessons > 0) ? a : null; };
    let streak = 0, k = act(t) ? t : t - 1; while (act(k)) { streak++; k--; }
    const week = { reviews: 0, correct: 0, lessons: 0, new_cards: 0, activeDays: 0 };
    for (let n = t - 6; n <= t; n++) { const a = A.activity[str(n)]; if (!a) continue; F.forEach((f) => (week[f] += a[f])); if (act(n)) week.activeDays++; }
    const kinds = {}; cards.forEach((c) => { const x = (kinds[c.kind] ||= { kind: c.kind, n: 0, strong: 0, growing: 0, fresh: 0 }); x.n++; if (c.ivl >= 21) x.strong++; else if (c.reps > 0) x.growing++; if (c.reps === 0) x.fresh++; });
    return { today: day(), streak, due: cards.filter((c) => c.due <= t).length, week, studiedToday: !!act(t), cards: Object.values(kinds),
      lessons: Object.entries(A.lessons).map(([lesson_id, l]) => ({ lesson_id, ...l })).sort((a, b) => b.done_at - a.done_at),
      activity: Object.entries(A.activity).map(([d, a]) => ({ day: d, ...a })).sort((a, b) => (a.day < b.day ? -1 : 1)),
      weak: cards.filter((c) => c.lapses > 0).sort((a, b) => b.lapses - a.lapses || a.ease - b.ease).slice(0, 12),
      recent: cards.filter((c) => c.added_day >= str(t - 6)).sort((a, b) => (a.added_day < b.added_day ? 1 : -1)).slice(0, 60) };
  }
  const later2 = () => { clearTimeout(later2.t); later2.t = setTimeout(sync, 2500); };
  const push = (op) => { A.queue.push({ day: day(), ...op }); keep(); later2(); };
  const addCard = (c, lesson_id, d, due) => { if (A.cards[c.key]) return false; A.cards[c.key] = { front: c.front, back: c.back, kind: c.kind, lesson_id, due, ivl: 0, ease: 2.5, reps: 0, lapses: 0, added_day: d, last_day: "" }; return true; };
  function mergePack(p) { // progress made without an account comes into this account, on the device first
    for (const l of p.lessons || []) { const o = A.lessons[l.id]; A.lessons[l.id] = o ? { ...o, score: Math.max(o.score, l.score) } : { done_at: l.done_at, day: l.day, score: l.score, title: l.title, can: l.can }; }
    for (const c of p.cards || []) if (!A.cards[c.key]) { const { key, ...x } = c; A.cards[key] = x; }
    for (const a of p.activity || []) F.forEach((f) => bump(a.day, f, a[f] || 0));
  }
  function local(path, b) {
    const [p, q] = path.split("?"), t = num(day());
    if (p === "/me") return { ok: true, user: A.user };
    if (p === "/state") return { ok: true, user: A.user, summary: summary() };
    if (p === "/practice") { const n = clamp(b.n | 0, 0, 50), c = clamp(b.correct | 0, 0, n); if (n) { bump(day(), "reviews", n); bump(day(), "correct", c); push({ k: "practice", n, correct: c }); } return { ok: true }; }
    if (p === "/lesson/complete") {
      const first = !A.lessons[b.id], at = Date.now(); let added = 0;
      A.lessons[b.id] = first ? { done_at: at, day: day(), score: b.score, title: b.title, can: b.can } : { ...A.lessons[b.id], score: Math.max(A.lessons[b.id].score, b.score) };
      const fresh = (b.cards || []).filter((c) => addCard(c, b.id, day(), t + 1)); added = fresh.length;
      if (first) bump(day(), "lessons", 1); if (added) bump(day(), "new_cards", added);
      push({ k: "lesson", id: b.id, at, score: b.score, title: b.title, can: b.can, first, cards: b.cards || [], fresh: fresh.map((c) => c.key) });
      return { ok: true, added, first };
    }
    if (p === "/cards/due") {
      const s = new URLSearchParams(q), a = Object.entries(A.cards).map(([key, c]) => ({ key, ...c })).sort((x, y) => x.due - y.due || y.lapses - x.lapses), due = a.filter((c) => c.due <= t);
      return { ok: true, cards: (s.get("extra") === "1" ? a : due).slice(0, Number(s.get("limit")) || 30), due: due.length };
    }
    if (p === "/cards/review") {
      const c = A.cards[b.key]; if (!c) return { ok: false, error: "no_card" };
      schedule(c, b.grade, t); c.last_day = day(); delete c.guess; bump(day(), "reviews", 1); if (b.grade > 0) bump(day(), "correct", 1);
      push({ k: "review", key: b.key, grade: b.grade }); return { ok: true, next: c.ivl };
    }
    if (p === "/settings") {
      for (const k of ["name", "lang", "show_roman", "show_vi", "remind", "weekly", "remind_hour", "tz"]) if (b[k] !== undefined) A.user[k] = b[k];
      A.queue = A.queue.filter((o) => o.k !== "settings"); push({ k: "settings", body: { ...A.user, retry_mail: b.retry_mail } }); return { ok: true, user: { ...A.user } };
    }
    if (p === "/import") { mergePack(b); push({ k: "import", pack: b }); return { ok: true, lessons: (b.lessons || []).length, cards: (b.cards || []).length }; }
    return null;
  }

  // the way to the website; "offline" is thrown when there was no real answer
  async function server(path, body) { const r = await invoke("api", { path, body: body === undefined ? null : body }); return { status: r.status, ...r.json }; }
  const NET = ["/signup", "/login", "/recover", "/reset"];
  async function answer(path, body) {
    const p = path.split("?")[0];
    if (NET.includes(p)) {
      let j; try { j = await server(path, body); } catch { return { ok: false, error: HE.t("needNetLogin") }; }
      if (j.ok && j.user) {
        const mail = j.user.email, old = A && A.user.email === mail ? A : get("he_left:" + mail, null);
        A = old || fresh(j.user); A.user = { ...A.user, ...j.user }; A.needLogin = false; LS.removeItem("he_left:" + mail); keep();
        await Promise.race([sync(), new Promise((r) => setTimeout(r, 12000))]);
      }
      return j;
    }
    if (p === "/forgot") { try { return await server(path, body); } catch { return { ok: false, error: HE.t("needNet") }; } }
    if (p === "/hear") { try { return await server(path, body); } catch { return { ok: false, error: "off" }; } } // the speaking check works without an account, but not without the internet
    if (p === "/me" && !A) return { ok: true, user: null };
    if (!A) return { ok: false, error: "login_required" };
    if (p === "/logout") {
      await sync();
      if (A.queue.length || A.fly) put("he_left:" + A.user.email, A); // sent at the next log-in with the same email
      try { await server("/logout", {}); } catch {}
      A = null; keep(); invoke("forget_login"); return { ok: true };
    }
    const l = local(path, body || {}); if (l) return l;
    let j; try { j = await server(path, body); } catch { return { ok: false, error: HE.t("needNet") }; }
    if (p === "/account/delete" && j.ok) { A = null; keep(); invoke("forget_login"); }
    return j;
  }
  const fetch0 = window.fetch.bind(window), ok = (j) => new Response(JSON.stringify(j), { status: 200, headers: { "content-type": "application/json; charset=utf-8" } });
  window.fetch = (u, o) => (typeof u === "string" && u.startsWith("/api/") ? answer(u.slice(4), o && o.body ? JSON.parse(o.body) : undefined).then(ok) : fetch0(u, o));

  // ---------- sending: what was learned offline goes to the account, once ----------
  const snap = (acts) => Object.fromEntries((acts || []).map((a) => [a.day, F.map((f) => a[f] || 0)]));
  const atLeast = (now, before, plus) => Object.entries(plus).every(([d, x]) => F.every((_, i) => (now[d] ? now[d][i] : 0) >= (before[d] ? before[d][i] : 0) + x[i]));
  function lessonCards(id) { // the cards of a lesson, as the website makes them (lessonCards in app.js)
    const l = HE.lessons().find((x) => x.id === id); if (!l) return [];
    const o = l.raw || l, out = [], strip = (s) => String(s).replace(/<[^>]+>/g, ""), track = HP.start.includes(l) ? "start" : HP.script.includes(l) ? "script" : "";
    (o.letters || []).forEach(([d, r, en]) => out.push({ key: "L:" + d, front: d, back: r + " · " + strip(en), kind: "letter" }));
    (o.words || o.vocab || []).map((w) => w.split("|")).filter(([, en]) => !en.startsWith("(")).forEach(([d, en]) => out.push({ key: "W:" + d, front: d, back: en, kind: d.includes(" ") ? "phrase" : "word" }));
    const lines = (o.dialogue || o.lines || []).map((x) => x.split("|"));
    (track === "start" ? lines : track === "script" ? [] : lines.filter((x) => x[1].trim().split(/\s+/).length > 1).slice(0, 4)).forEach(([, d, en]) => out.push({ key: "P:" + d, front: d, back: en, kind: "phrase" }));
    return out;
  }
  HE.lessonCards = lessonCards;
  class Login extends Error {}
  const must = async (path, body) => { const j = await server(path, body); if (j.status === 401) throw new Login(); if (j.status === 429 || j.status >= 500) throw new Error("later " + j.status); return j; };
  async function pull() {
    const s = await must("/state"); if (!s.ok) throw new Error("state"); A.server = snap(s.summary.activity);
    const due = await must("/cards/due?extra=1&limit=60"), all = await server("/cards/all").catch(() => ({})); // "/cards/all": if the website offers it one day (see WEBSITE CHANGES NEEDED)
    return { s, due, all };
  }
  // the account as the website has it, together with what is still waiting here
  function take({ s, due, all }) {
    const t = num(day()), W = A.queue.length > 0;
    if (!A.queue.some((o) => o.k === "settings")) A.user = { ...A.user, ...s.user };
    for (const l of s.summary.lessons) { const o = A.lessons[l.lesson_id], { lesson_id, ...x } = l; A.lessons[lesson_id] = o ? { ...o, ...x, score: Math.max(o.score, x.score) } : x; }
    for (const a of s.summary.activity) { const o = A.activity[a.day]; A.activity[a.day] = Object.fromEntries(F.map((f) => [f, W && o ? Math.max(o[f], a[f]) : a[f]])); }
    if (all && all.ok && Array.isArray(all.cards)) { const busy = new Set(A.queue.filter((o) => o.k === "review").map((o) => o.key)); for (const c of all.cards) if (!busy.has(c.key)) { const { key, user_id, ...x } = c; A.cards[key] = x; } return; }
    for (const id of Object.keys(A.lessons)) for (const c of lessonCards(id)) if (addCard(c, id, A.lessons[id].day, t + 2)) A.cards[c.key].guess = 1;
    const busy = new Set(A.queue.filter((o) => o.k === "review").map((o) => o.key));
    (due.cards || []).forEach((c, i) => { // the 60 cards that come up first; the website does not tell the exact day of those that are not due yet
      const o = A.cards[c.key]; if (o && busy.has(c.key)) return;
      const same = o && !o.guess && o.reps === c.reps && o.ivl === c.ivl && o.lapses === c.lapses, isDue = i < due.due;
      A.cards[c.key] = { ease: 2.5, added_day: day(), last_day: "", lesson_id: "", ...o, front: c.front, back: c.back, kind: c.kind, reps: c.reps, ivl: c.ivl, lapses: c.lapses, due: isDue ? Math.min(o && same ? o.due : t, t) : same && o.due > t ? o.due : t + 1 }; delete A.cards[c.key].guess;
    });
    const seen = new Set((due.cards || []).map((c) => c.key)); // everything else is certainly not due today
    if (due.cards && due.cards.length >= 60) for (const [k, c] of Object.entries(A.cards)) if (!seen.has(k) && !busy.has(k) && c.due <= t) { c.due = t + 1 + (c.ivl > 1 ? 1 : 0); c.guess = 1; }
  }
  // one parcel for everything that was learned on earlier days, with the right days
  function parcel(ops) {
    const lessons = {}, cards = {}, act = {}, add = (d, f, n) => { (act[d] ||= [0, 0, 0, 0])[F.indexOf(f)] += n; }, known = [], own = new Set(ops.filter((o) => o.k === "lesson").flatMap((o) => o.fresh));
    ops.filter((o) => o.k === "import").forEach((o) => (o.pack.cards || []).forEach((c) => own.add(c.key)));
    for (const o of ops) {
      if (o.k === "lesson") { lessons[o.id] = { id: o.id, done_at: o.at, day: o.day, score: Math.max(o.score, lessons[o.id] ? lessons[o.id].score : 0), title: o.title, can: o.can }; if (o.first) add(o.day, "lessons", 1); if (o.fresh.length) add(o.day, "new_cards", o.fresh.length); o.cards.forEach((c) => { if (A.cards[c.key]) cards[c.key] = { key: c.key, ...A.cards[c.key] }; }); }
      else if (o.k === "practice") { add(o.day, "reviews", o.n); add(o.day, "correct", o.correct); }
      else if (o.k === "import") { (o.pack.lessons || []).forEach((l) => { lessons[l.id] = lessons[l.id] || l; }); (o.pack.cards || []).forEach((c) => { cards[c.key] = { key: c.key, ...(A.cards[c.key] || c) }; }); (o.pack.activity || []).forEach((a) => F.forEach((f) => add(a.day, f, a[f] || 0))); }
      else if (o.k === "review") { if (own.has(o.key)) { add(o.day, "reviews", 1); if (o.grade > 0) add(o.day, "correct", 1); } else known.push(o); }
    }
    // the website counts reviews of cards it knows on the day they arrive; one review on the real day keeps the streak
    for (const o of known) if (!o.counted && (o.counted = true) && o.day !== day() && !(act[o.day] && (act[o.day][0] || act[o.day][2]))) { add(o.day, "reviews", 1); if (o.grade > 0) add(o.day, "correct", 1); }
    const activity = Object.entries(act).map(([d, x]) => ({ day: d, ...Object.fromEntries(F.map((f, i) => [f, x[i]])) }));
    return { body: { lessons: Object.values(lessons), cards: Object.values(cards), activity }, plus: act, known };
  }
  let busy = null;
  HE.syncState = () => (A ? { waiting: A.queue.length + (A.fly ? 1 : 0), needLogin: A.needLogin, last: A.last } : null);
  function sync() { if (!A || A.needLogin && !sync.force) return Promise.resolve(false); return (busy ||= run().finally(() => { busy = null; })); }
  async function run() {
    const mine = A; let changed = false;
    try {
      let got = await pull(); if (A !== mine) return false;
      // a parcel whose answer never came: did it arrive?
      if (A.fly) { if (atLeast(A.server, A.fly.before, A.fly.plus)) { A.queue.splice(0, A.fly.n); A.queue.unshift(...A.fly.rest); A.fly = null; } else A.fly = null; keep(); }
      if (A.queue.some((o) => o.k === "import" || (o.k !== "settings" && !o.counted && o.day !== day()))) {
        const n = A.queue.length, ops = A.queue.slice(0, n), { body, plus, known } = parcel(ops), rest = [...known, ...ops.filter((o) => o.k === "settings")];
        A.fly = { n, before: A.server, plus, rest }; keep();
        const j = await must("/import", body); if (A !== mine) return false; if (!j.ok) throw new Error("import");
        A.queue.splice(0, n); A.queue.unshift(...rest); A.fly = null; keep(); changed = true;
        got = await pull();
      }
      while (A === mine && A.queue.length) {
        const o = A.queue[0], d = A.server[day()] || [0, 0, 0, 0];
        if (o.k !== "settings" && o.day !== day() && o.k !== "review") break; // midnight passed: the parcel comes next time
        if (o.sent !== undefined && o.sent !== null) { // asked before, but no answer came: look whether it counted
          const by = o.k === "practice" ? o.n : 1; if ((o.k === "practice" || o.k === "review") && d[0] >= o.sent + by) { A.queue.shift(); keep(); continue; }
        }
        o.sent = d[0]; keep();
        const [path, body] = o.k === "practice" ? ["/practice", { n: o.n, correct: o.correct }] : o.k === "review" ? ["/cards/review", { key: o.key, grade: o.grade }] : o.k === "lesson" ? ["/lesson/complete", { id: o.id, score: o.score, title: o.title, can: o.can, cards: o.cards }] : ["/settings", o.body];
        await must(path, body); if (A !== mine) return false; // "no such card" and the like: nothing more to do for it
        const x = (A.server[day()] ||= [0, 0, 0, 0]); if (o.k === "practice") { x[0] += o.n; x[1] += o.correct; } else if (o.k === "review") { x[0]++; if (o.grade) x[1]++; }
        const at = A.queue.indexOf(o); if (at >= 0) A.queue.splice(at, 1); keep(); changed = true;
      }
      if (changed) got = await pull(); if (A !== mine) return false;
      const was = JSON.stringify([A.lessons, A.activity]); take(got); A.last = Date.now(); A.needLogin = false; keep();
      if (was !== JSON.stringify([A.lessons, A.activity])) HE.redraw();
      HE.listeners.forEach((f) => f("sync")); return true;
    } catch (e) {
      if (A === mine && e instanceof Login) { A.needLogin = true; keep(); }
      if (A === mine) HE.listeners.forEach((f) => f("sync"));
      return false;
    }
  }
  HE.sync = () => { sync.force = true; const p = sync(); sync.force = false; return p; };
  addEventListener("online", () => sync()); setInterval(sync, 5 * 60000); document.addEventListener("visibilitychange", () => { if (!document.hidden) sync(); });
  if (A) setTimeout(sync, 1500);
  // the pages that show numbers are drawn again when news come from the account
  HE.redraw = () => { if (/^#\/(home|progress|learn(\/\d+)?|talk)$/.test(location.hash)) dispatchEvent(new HashChangeEvent("hashchange")); };
  HE.account = () => A; HE.accountSummary = () => summary();

  // ---------- 3. videos ----------
  HE.has = (id) => { const v = HE.videos.items.find((x) => x.id === id); return !!v && v.have; };
  HE.video = (id) => HE.videos.items.find((x) => x.id === id);
  HE.onVideos = (s) => { if (s.seq < HE.videos.seq) return; const before = new Set(HE.videos.items.filter((v) => v.have).map((v) => v.id)); HE.videos = s; HE.listeners.forEach((f) => f("videos", s.items.filter((v) => v.have !== before.has(v.id)).map((v) => v.id))); };

  // ---------- new lessons ----------
  HE.les = { n: 0, state: "idle", auto: true };
  HE.onLessons = (s) => { HE.les = s; HE.listeners.forEach((f) => f("lessons")); };

  // ---------- 4. links to other websites open in the browser ----------
  addEventListener("click", (e) => { const a = e.target.closest && e.target.closest("a[href]"); if (!a) return; const h = a.getAttribute("href"); if (/^https?:\/\//.test(h)) { e.preventDefault(); e.stopPropagation(); invoke("open_link", { url: h }); } }, true);
})();

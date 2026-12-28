/* Learning without an account: the same answers as the server gives, but everything stays in this browser (localStorage "hp_guest"). */
window.HPGuest = (() => {
  const KEY = "hp_guest", clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const p2 = (n) => String(n).padStart(2, "0"), now = () => new Date();
  const day = () => { const d = now(); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; };
  const dayNum = (s) => Math.floor(Date.parse(s + "T00:00:00Z") / 86400000), dayStr = (n) => new Date(n * 86400000).toISOString().slice(0, 10);
  let D = null, kept = true;
  const read = () => { try { const j = JSON.parse(localStorage.getItem(KEY) || "null"); return j && j.v === 1 && j.user && j.lessons && j.cards && j.activity ? j : null; } catch { return null; } };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); kept = true; } catch { kept = false; } };
  D = read();
  const start = (lang) => { D = D || read() || { v: 1, user: { name: "", lang, show_roman: true, show_vi: false }, lessons: {}, cards: {}, activity: {} }; save(); return user(); };
  const user = () => ({ guest: true, email: "", has_code: true, mail_note: "", ...D.user });
  const bump = (f, by = 1) => { const a = (D.activity[day()] ||= { reviews: 0, correct: 0, lessons: 0, new_cards: 0 }); a[f] += by; };
  // same rules as schedule() in src/index.js
  function schedule(c, grade, today) {
    if (grade === 0) { c.lapses++; c.reps = 0; c.ivl = 0; c.ease = Math.max(1.3, c.ease - 0.2); c.due = today; return; }
    let ivl = c.ivl;
    if (c.reps === 0) ivl = grade === 3 ? 3 : 1;
    else if (c.reps === 1) ivl = grade === 1 ? 2 : grade === 2 ? 3 : 5;
    else ivl = Math.max(ivl + 1, Math.round(ivl * (grade === 1 ? 1.2 : grade === 2 ? c.ease : c.ease * 1.3)));
    if (ivl > 7) ivl = Math.max(8, Math.round(ivl * (0.95 + Math.random() * 0.1)));
    c.ivl = Math.min(ivl, 365); c.ease = clamp(c.ease + (grade === 1 ? -0.15 : grade === 3 ? 0.15 : 0), 1.3, 3); c.reps++; c.due = today + c.ivl;
  }
  function summary() {
    const t = dayNum(day()), cards = Object.entries(D.cards).map(([key, c]) => ({ key, ...c })), act = (n) => { const a = D.activity[dayStr(n)]; return a && (a.reviews > 0 || a.lessons > 0) ? a : null; };
    let streak = 0, k = act(t) ? t : t - 1; while (act(k)) { streak++; k--; }
    const week = { reviews: 0, correct: 0, lessons: 0, new_cards: 0, activeDays: 0 };
    for (let n = t - 6; n <= t; n++) { const a = D.activity[dayStr(n)]; if (!a) continue; for (const f of ["reviews", "correct", "lessons", "new_cards"]) week[f] += a[f]; if (act(n)) week.activeDays++; }
    const kinds = {}; cards.forEach((c) => { const x = (kinds[c.kind] ||= { kind: c.kind, n: 0, strong: 0, growing: 0, fresh: 0 }); x.n++; if (c.ivl >= 21) x.strong++; else if (c.reps > 0) x.growing++; if (c.reps === 0) x.fresh++; });
    return {
      today: day(), streak, due: cards.filter((c) => c.due <= t).length, week, studiedToday: !!act(t), cards: Object.values(kinds),
      lessons: Object.entries(D.lessons).map(([lesson_id, l]) => ({ lesson_id, ...l })).sort((a, b) => b.done_at - a.done_at),
      activity: Object.entries(D.activity).map(([d, a]) => ({ day: d, ...a })).sort((a, b) => (a.day < b.day ? -1 : 1)),
      weak: cards.filter((c) => c.lapses > 0).sort((a, b) => b.lapses - a.lapses || a.ease - b.ease).slice(0, 12),
      recent: cards.filter((c) => c.added_day >= dayStr(t - 6)).sort((a, b) => (a.added_day < b.added_day ? 1 : -1)).slice(0, 60),
    };
  }
  function call(path, b = {}) {
    const [p, q] = path.split("?"), t = dayNum(day());
    if (p === "/state") return { ok: true, user: user(), summary: summary() };
    if (p === "/practice") { bump("reviews", b.n); bump("correct", b.correct); }
    else if (p === "/lesson/complete") {
      const first = !D.lessons[b.id]; let added = 0;
      D.lessons[b.id] = first ? { done_at: Date.now(), day: day(), score: b.score, title: b.title, can: b.can } : { ...D.lessons[b.id], score: Math.max(D.lessons[b.id].score, b.score) };
      for (const c of b.cards || []) if (!D.cards[c.key]) { D.cards[c.key] = { front: c.front, back: c.back, kind: c.kind, lesson_id: b.id, due: t + 1, ivl: 0, ease: 2.5, reps: 0, lapses: 0, added_day: day(), last_day: "" }; added++; }
      if (first) bump("lessons"); if (added) bump("new_cards", added);
      save(); return { ok: true, added, first };
    } else if (p === "/cards/due") {
      const s = new URLSearchParams(q), all = Object.entries(D.cards).map(([key, c]) => ({ key, ...c })).sort((a, z) => a.due - z.due || z.lapses - a.lapses), due = all.filter((c) => c.due <= t);
      return { ok: true, cards: (s.get("extra") === "1" ? all : due).slice(0, Number(s.get("limit")) || 30), due: due.length };
    } else if (p === "/cards/review") {
      const c = D.cards[b.key]; if (!c) return { ok: false, error: "no_card" };
      schedule(c, b.grade, t); c.last_day = day(); bump("reviews"); if (b.grade > 0) bump("correct");
    } else if (p === "/settings") { for (const k of ["name", "lang", "show_roman", "show_vi"]) if (b[k] !== undefined) D.user[k] = b[k]; save(); return { ok: true, user: user() }; }
    else return { ok: false, error: "Create a free account to use this." };
    save(); return { ok: true };
  }
  return {
    exists: () => !!D, start, user, call, kept: () => kept,
    hasProgress: () => !!D && (Object.keys(D.lessons).length > 0 || Object.keys(D.activity).length > 0),
    pending: (v) => { if (D && v !== undefined) { D.pending = v; save(); } return !!(D && D.pending); },
    // what goes to the server when an account is made
    pack: () => ({ lessons: Object.entries(D.lessons).map(([id, l]) => ({ id, ...l })), cards: Object.entries(D.cards).map(([key, c]) => ({ key, ...c })), activity: Object.entries(D.activity).map(([d, a]) => ({ day: d, ...a })) }),
    clear: () => { D = null; try { localStorage.removeItem(KEY); } catch {} },
  };
})();

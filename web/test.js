/* Test yourself: practice papers in the shape of the Aarambhika exam (theory 50 marks, practical 50, pass 33 % in each). Data: data/tests.js. */
window.HPTest = (() => {
  let H, K = null, run = 0, urls = {}; // H = helpers of app.js, K = the open test
  const PARTS = [["q", "Theory A: choose the answer", 20], ["s", "Theory B: write short answers", 30], ["l", "Listening", 15], ["r", "Reading aloud", 15], ["p", "Speaking", 20]];
  const load = () => { try { return JSON.parse(localStorage.getItem("hp_test") || "{}"); } catch { return {}; } };
  const save = () => { try { const a = load(); a[K.t.id] = K.d; localStorage.setItem("hp_test", JSON.stringify(a)); } catch {} };
  const fresh = () => ({ a: {}, m: {}, done: {} }), best = (d) => d && d.best;
  // options in a fixed mixed order: the same for every visit, the right one (number 0) anywhere
  const order = (seed, n) => { let h = 7; for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0; const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { h = (h * 1103515245 + 12345) >>> 0; const j = (h >>> 8) % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const deva = (s) => /[\u0900-\u097F]/.test(s);
  // typed answers: Hindi letters or roman letters, small spelling differences do not count
  const flat = (s) => (deva(s) ? H.roman(s) : s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z\s]/g, " ").replace(/viyatnam/g, "vietnam").replace(/\b(yeh|yah)\b/g, "ye").replace(/\b(voh|woh|vah|wah)\b/g, "vo").replace(/\bmein\b/g, "me").replace(/\bmain\b/g, "mai").replace(/\bnahin\b/g, "nahi").replace(/\bhain\b/g, "hai").replace(/aa/g, "a").replace(/ee|ii/g, "i").replace(/oo|uu/g, "u").replace(/w/g, "v").replace(/chh/g, "ch").replace(/z/g, "j").replace(/q/g, "k").replace(/ph/g, "f").replace(/n(?=\s|$)/g, "").replace(/m(?=[bp])/g, "n").replace(/\s+/g, "");
  function near(a, b) { const n = a.length, m = b.length; if (!n || !m) return 0; let p = [...Array(m + 1).keys()]; for (let i = 1; i <= n; i++) { const c = [i]; for (let j = 1; j <= m; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return 1 - p[m] / Math.max(n, m); }
  const typed = (s, list) => { const v = Math.max(...list.map((x) => near(flat(s), flat(x)))); return v >= 0.88 ? 2 : v >= 0.7 ? 1 : 0; };

  const items = (k) => (k === "l" ? K.t.l.flatMap((x) => x.q) : K.t[k]);
  const each = { q: 1, s: 2, l: 3, r: 5, p: 5 };
  const sum = (k) => items(k).reduce((n, _, i) => n + (K.d.m[k + i] || 0), 0);
  const val = (o) => (deva(o) ? H.hi(H.X(o)) : H.esc(H.X(o)));
  const mix = (s) => H.esc(H.X(s)).replace(/[\u0900-\u097F][\u0900-\u097F\s,।?!_-]*/g, (x) => `<span class="hi" lang="hi">${x}</span>`);

  // ---------- pages ----------
  function list() {
    H.shell("test"); const all = load(); K = null;
    H.page(`<h1>Test yourself</h1><p>Three practice tests in the shape of the Aarambhika exam, the beginner certificate of NIOS, India's national open school.</p>
      ${HP.tests.map((t) => { const d = all[t.id], b = best(d), going = d && Object.keys(d.a).length + Object.keys(d.done).length > 0; return `<div class="card"><h2>${H.esc(H.X(t.title))}</h2><p class="muted">${H.esc(H.X(t.sub))}</p>${b ? `<p><span>Your best result:</span> <b class="tx">${b.th} / 50 + ${b.pr} / 50</b></p>` : ""}<a class="btn primary" href="#/test/${t.id}">${going ? "Continue" : "Start"}</a></div>`; }).join("")}
      <div class="card"><h2>The real exam</h2><ul><li>Theory: 50 marks, 2½ hours, at home on the computer with an online supervisor.</li><li>Practical: 50 marks, 2 hours: listening 15, reading 15, speaking 20. You record your answers and upload them.</li><li>To pass you need 33% in the theory and 33% in the practical.</li></ul>
      <p class="small muted">Marks and times come from the guidelines of NIOS. The questions here are our own, not questions of a real exam, and the real ones can look different. Check dates and fees with NIOS before you pay.</p><p><a href="https://aarambhika.nios.ac.in/" target="_blank" rel="noopener">aarambhika.nios.ac.in ↗</a></p></div>`);
  }
  function open(id, part) {
    const t = HP.tests.find((x) => x.id === id); if (!t) return list();
    if (!K || K.t !== t) { K = { t, d: { ...fresh(), ...(load()[id] || {}) } }; urls = {}; } run++; HPHear.stop();
    if (part === "end") return result(); if (PARTS.some((p) => p[0] === part)) return draw(part);
    H.shell("test");
    const nx = PARTS.find(([k]) => !K.d.done[k]);
    H.page(`<p class="small muted"><a href="#/test">← Tests</a></p><h1>${H.esc(H.X(t.title))}</h1><p class="muted">Take the parts in order, or only the one you want. After each part you see your marks and the right answers. Your answers are kept on this device.</p>
      <div class="card">${PARTS.map(([k, n, m]) => `<a class="lesson ${K.d.done[k] ? "done" : ""} ${nx && nx[0] === k ? "next" : ""}" href="#/test/${id}/${k}"><span class="t"><b>${n}</b><span class="tx">${K.d.done[k] ? sum(k) + " / " : ""}${m}</span></span><span class="st">${K.d.done[k] ? "✓ Finished" : nx && nx[0] === k ? "Next →" : "Open"}</span></a>`).join("")}</div>
      <div class="row">${nx ? "" : `<a class="btn primary" href="#/test/${id}/end">See my result</a>`}<button class="btn ghost" data-t="wipe">Start this test again</button></div>`);
  }
  const choice = (k, i, q, done) => { const got = K.d.a[k + i]; return `<div class="tq"><p><b class="tx">${i + 1}.</b> ${mix(q.q)}</p><div class="topts">${order(K.t.id + k + i, q.o.length).map((o) => `<button class="opt ${done ? (o === 0 ? "right" : got === o ? "wrong" : "") : got === o ? "picked" : ""}" ${done ? "disabled" : ""} aria-pressed="${got === o}" data-t="pick" data-k="${k + i}" data-o="${o}">${val(q.o[o])}</button>`).join("")}</div>${done && q.why ? `<p class="small muted">${mix(q.why)}</p>` : ""}</div>`; };
  const markRow = (key, max, steps) => `<div class="row tmark"><span class="small">Your marks:</span>${steps.map((n) => `<button class="btn sm ${K.d.m[key] === n ? "primary" : "ghost"} tx" aria-pressed="${K.d.m[key] === n}" data-t="mark" data-k="${key}" data-o="${n}">${n}</button>`).join("")}<span class="small muted tx">/ ${max}</span></div>`;
  function draw(k, keep) {
    H.shell("test"); const [, name, max] = PARTS.find((p) => p[0] === k), t = K.t, done = !!K.d.done[k], y = window.scrollY, nx = PARTS[PARTS.findIndex((p) => p[0] === k) + 1]; let h = "";
    if (k === "q") h = `<p class="muted">One mark each.</p>${t.q.map((q, i) => choice("q", i, q, done)).join("")}`;
    if (k === "s") h = `<p class="muted">Two marks each. Type in Hindi letters or in roman letters (mera naam ...).</p>${t.s.map((q, i) => `<div class="tq"><label for="s${i}"><b class="tx">${i + 1}.</b> ${mix(q.q)}</label><input id="s${i}" type="text" data-k="s${i}" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="160" value="${H.esc(K.d.a["s" + i] || "")}" ${done ? "disabled" : ""}>${done ? `<div class="line"><div class="body">${H.hi(q.a[0])}<br><span class="rom">${H.esc(H.roman(q.a[0]))}</span>${q.a.length > 1 ? `<div class="small muted"><span>Also right:</span> <span class="hi" lang="hi">${q.a.slice(1, 4).map(H.esc).join(" · ")}</span></div>` : ""}</div>${H.sayBtn(q.a[0])}</div>${markRow("s" + i, 2, [0, 1, 2])}` : ""}</div>`).join("")}${done ? `<p class="small muted">The computer compared your spelling with the model answers. If your sentence is right in another way, change the marks yourself.</p>` : ""}`;
    if (k === "l") { let n = 0; h = `<p class="muted">Three marks each. Listen first, then answer. You may listen again.</p>${t.l.map((x, j) => { const l = H.byId[x.id]; return `<div class="card inner"><p><button class="btn primary" data-t="play" data-o="${j}">▶ <span>Listen to the conversation</span></button></p>${done ? l.lines.map((e) => `<div class="line"><div class="who" lang="hi">${H.esc(e.who)}</div><div class="body">${H.hi(e.dev)}<div class="en">${H.esc(e.en)}</div></div>${H.sayBtn(e.dev, H.lineVoice(e.who))}</div>`).join("") : ""}${x.q.map((q) => choice("l", n++, q, done)).join("")}</div>`; }).join("")}`; }
    if (k === "r") h = `<p class="muted">Five marks each. Read the text once in silence, then aloud. The computer writes down what it understood and suggests marks.</p>${t.r.map((x, i) => `<div class="card inner"><p class="hi treadp" lang="hi">${H.esc(x.t)}</p>${rec("r" + i)}${K.d.m["r" + i] !== undefined || done ? `<p class="rom">${H.esc(H.roman(x.t))}</p><p class="muted">${H.esc(H.X(x.en))}</p><p>${H.sayBtn(x.t)}</p>${markRow("r" + i, 5, [0, 1, 2, 3, 4, 5])}` : ""}</div>`).join("")}`;
    if (k === "p") h = `<p class="muted">Five marks each. Think for a minute, then speak. Press the button again when you have finished. Then listen to yourself and give marks.</p>${t.p.map((x, i) => `<div class="card inner"><p><b>${mix(x.q)}</b></p>${rec("p" + i)}${urls["p" + i] || K.d.a["p" + i] || done ? `<div class="note"><b>One possible answer</b><p class="hi" lang="hi">${H.esc(x.t)}</p><p class="rom">${H.esc(H.roman(x.t))}</p><p class="muted">${H.esc(H.X(x.en))}</p>${H.sayBtn(x.t)}</div><ul class="small"><li>1 mark: I said at least one sentence.</li><li>3 marks: I said what was asked, with some mistakes.</li><li>5 marks: I spoke three sentences or more, without long stops.</li></ul>${markRow("p" + i, 5, [0, 1, 2, 3, 4, 5])}` : ""}</div>`).join("")}`;
    H.page(`<p class="small muted"><a href="#/test/${t.id}">← <span class="tx">${H.esc(H.X(t.title))}</span></a></p><h1>${name}</h1>${done ? `<div class="note big"><b class="tx" id="tsum">${sum(k)} / ${max}</b></div>` : ""}<div class="tpart">${h}</div>
      <div class="row spread" style="margin-top:18px">${done ? `<button class="btn ghost" data-t="redo" data-k="${k}">Do this part again</button><a class="btn primary" href="#/test/${t.id}/${nx ? nx[0] : "end"}">${nx ? "Next part" : "See my result"}</a>` : `<span></span><button class="btn primary" data-t="finish" data-k="${k}">${k === "q" || k === "s" || k === "l" ? "Mark my answers" : "Finish this part"}</button>`}</div>`);
    if (keep) window.scrollTo(0, y);
  }
  const rec = (key) => `<div class="trec" id="rec-${key}">${HPHear.can() ? `<button class="btn" data-t="rec" data-k="${key}">🎤 <span>${urls[key] || K.d.a[key] ? "Record again" : "Record"}</span></button>${urls[key] ? ` <button class="btn" data-t="mine" data-k="${key}">▶ <span>My voice</span></button>` : ""}` : `<button class="btn" data-t="said" data-k="${key}">I have said it</button>`}<div class="tmsg" role="status">${K.d.a[key] && K.d.a[key] !== true ? `<p class="small"><span>The computer understood:</span> <span class="hi" lang="hi">${H.esc(K.d.a[key])}</span></p>` : ""}</div></div>`;
  function result() {
    H.shell("test"); const g = (k) => sum(k), th = g("q") + g("s"), pr = g("l") + g("r") + g("p"), open_ = PARTS.filter(([k]) => !K.d.done[k]), ok = th >= 17 && pr >= 17;
    if (!open_.length) { const b = best(K.d); if (!b || b.th + b.pr < th + pr) K.d.best = { th, pr }; save(); }
    const low = PARTS.filter(([k]) => K.d.done[k]).map(([k, n, m]) => [k, n, g(k) / m]).sort((a, b) => a[2] - b[2])[0];
    const HELP = { q: ["Read the grammar cards in “Everyday Hindi” again.", "#/learn"], s: ["Write by hand and review your cards every day.", "#/review"], l: ["Play conversations with closed eyes, then read them.", "#/talk"], r: ["Read the stories aloud with the 🎤 button.", "#/learn"], p: ["Act out a conversation every day.", "#/talk"] };
    H.page(`<p class="small muted"><a href="#/test/${K.t.id}">← <span class="tx">${H.esc(H.X(K.t.title))}</span></a></p><h1>Your result</h1><div class="grid g2"><div class="card stat"><div class="v tx">${th} / 50</div><div class="k">Theory</div></div><div class="card stat"><div class="v tx">${pr} / 50</div><div class="k">Practical</div></div></div>
      ${open_.length ? `<div class="note">Some parts are still open. The result is complete when all five are done.</div>` : `<div class="note big"><b>${ok ? "This would be a pass." : "Not a pass yet. You need 17 of 50 in each half."}</b> <span>${ok && th + pr >= 80 ? "Very strong. Try the next test." : "You gave some of the marks yourself, so take them as a guide."}</span></div>`}
      <div class="card">${PARTS.map(([k, n, m]) => `<a class="lesson" href="#/test/${K.t.id}/${k}"><span class="t"><b>${n}</b></span><span class="st tx">${K.d.done[k] ? g(k) : "–"} / ${m}</span></a>`).join("")}</div>
      ${low && low[2] < 0.8 ? `<div class="card"><h2>Practise this next</h2><p><b>${low[1]}</b></p><p>${HELP[low[0]][0]}</p><a class="btn primary" href="${HELP[low[0]][1]}">Practise</a></div>` : ""}<p><a class="btn" href="#/test">All tests</a></p>`);
  }

  // ---------- actions ----------
  function finish(k) {
    const empty = k === "s" ? items(k).filter((_, i) => !(K.d.a["s" + i] || "").trim()).length : k === "r" || k === "p" ? items(k).filter((_, i) => !K.d.a[k + i]).length : items(k).filter((_, i) => K.d.a[k + i] === undefined).length;
    if (empty && !confirm(H.T("Some questions are still empty. Finish this part anyway?"))) return;
    items(k).forEach((q, i) => { const key = k + i, a = K.d.a[key]; if (k === "q" || k === "l") K.d.m[key] = a === 0 ? each[k] : 0; else if (k === "s") K.d.m[key] = (a || "").trim() ? typed(a, q.a) : 0; else if (K.d.m[key] === undefined) K.d.m[key] = 0; });
    K.d.done[k] = 1; save(); const right = items(k).filter((_, i) => K.d.m[k + i] >= each[k] * 0.6).length; H.api("/practice", { n: items(k).length, correct: right }); draw(k);
  }
  async function record(key, btn) {
    if (HPHear.busy()) return HPHear.stop();
    const box = btn.closest(".trec").querySelector(".tmsg"), me = ++run, k = key[0], item = items(k)[+key.slice(1)];
    let ok = false; try { ok = localStorage.getItem("hp-mic") === "1"; } catch {}
    if (!ok) { box.innerHTML = `<p class="small">Your recording goes to Cloudflare, where a speech program (Whisper) turns it into text. Hindi Path does not keep it.</p><button class="btn primary sm" data-t="micok" data-k="${key}">OK, use the microphone</button>`; return; }
    H.hush(); box.innerHTML = `<p><b>Speak now.</b> <span>Press the button again when you have finished.</span></p><div class="vu"><i></i></div>`; btn.classList.add("on"); btn.querySelector("span").textContent = H.T("Stop"); let blob;
    try { const bar = box.querySelector(".vu i"); blob = await HPHear.listen(k === "p" ? 60 : 25, (l) => { bar.style.width = Math.min(100, l * 450) + "%"; }, k === "p" ? 1e9 : 2500); } catch { btn.classList.remove("on"); box.innerHTML = `<p>The microphone is closed. Allow it for this page in your browser. Inside Zalo or Facebook, open the page in Safari or Chrome first.</p>`; return; }
    if (me !== run) return; if (urls[key]) URL.revokeObjectURL(urls[key]); urls[key] = URL.createObjectURL(blob); btn.classList.remove("on"); box.innerHTML = `<p>Listening to it …</p>`;
    let heard = "";
    try { const w = await HPHear.wav(await blob.arrayBuffer()); if (!w) { if (me === run) box.innerHTML = `<p>I could not hear a voice. Come closer to the microphone.</p>`; return; } if (w.size < 1000000) heard = (await HPHear.ask(w)).trim(); } catch {}
    if (me !== run || !box.isConnected) return;
    K.d.a[key] = heard || true;
    if (k === "r") { if (heard) K.d.m[key] = Math.round(5 * Math.min(1, HPHear.compare(item.t, heard).score / 0.95)); else if (K.d.m[key] === undefined) K.d.m[key] = 0; }
    save(); draw(k, true); if (k === "r" && !heard) document.querySelector(`#rec-${key} .tmsg`).innerHTML = `<p>The check does not answer now. You can still compare the two voices.</p>`;
  }
  document.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-t]"); if (!b || !K) return; const { t, k, o } = b.dataset;
    if (t === "pick") { K.d.a[k] = +o; save(); b.parentElement.querySelectorAll(".opt").forEach((x) => { x.classList.toggle("picked", x === b); x.setAttribute("aria-pressed", x === b); }); }
    if (t === "finish") finish(k);
    if (t === "mark") { K.d.m[k] = +o; save(); b.parentElement.querySelectorAll("[data-t]").forEach((x) => { x.classList.toggle("primary", x === b); x.classList.toggle("ghost", x !== b); x.setAttribute("aria-pressed", x === b); }); const s = document.querySelector("#tsum"); if (s) s.textContent = `${sum(k[0])} / ${PARTS.find((p) => p[0] === k[0])[2]}`; }
    if (t === "redo") { items(k).forEach((_, i) => { delete K.d.a[k + i]; delete K.d.m[k + i]; delete urls[k + i]; }); delete K.d.done[k]; save(); draw(k); }
    if (t === "wipe" && confirm(H.T("Delete your answers of this test? Your best result stays."))) { const b2 = K.d.best; K.d = { ...fresh(), ...(b2 ? { best: b2 } : {}) }; urls = {}; save(); open(K.t.id); }
    if (t === "play") { const l = H.byId[K.t.l[+o].id], me = ++run; for (const x of l.lines) { if (me !== run || !location.hash.startsWith("#/test")) return; await H.sayWait(x.dev, H.lineVoice(x.who)); } }
    if (t === "micok") { try { localStorage.setItem("hp-mic", "1"); } catch {} record(k, document.querySelector(`#rec-${k} [data-t=rec]`)); }
    if (t === "rec") record(k, b);
    if (t === "said") { K.d.a[k] = true; if (K.d.m[k] === undefined && k[0] === "r") K.d.m[k] = 0; save(); draw(k[0], true); }
    if (t === "mine") { H.hush(); new Audio(urls[k]).play().catch(() => {}); }
  });
  document.addEventListener("input", (e) => { const k = e.target.dataset && e.target.dataset.k; if (K && k && /^s\d/.test(k)) { K.d.a[k] = e.target.value; save(); } });
  return { init: (h) => { H = h; }, show: (id, part) => (id ? open(id, part) : list()), leave: () => { run++; if (HPHear.busy()) HPHear.stop(); }, typed: (s, l) => typed(s, l) };
})();

/* "Write it yourself": single sentences that the page checks, and one free text with a checklist. Texts stay in the browser (hp_pen). */
window.HPPen = (() => {
  let H, L = null;
  const all = () => { try { return JSON.parse(localStorage.getItem("hp_pen") || "{}"); } catch { return {}; } };
  const keep = (k, v) => { try { const a = all(); if (v) a[k] = v; else delete a[k]; localStorage.setItem("hp_pen", JSON.stringify(a)); } catch {} };
  const deva = (s) => /[\u0900-\u097F]/.test(s);
  // spelling counts, but not the dot under a letter, punctuation, or हिन्दी / हिंदी
  const same = (s) => String(s).normalize("NFD").replace(/\u093c/g, "").replace(/[ङञणनम]्(?=[क-ह])/g, "ं").replace(/[^\u0900-\u0963\u0966-\u097f]/g, "");
  const judge = (s, list) => { if (deva(s)) return list.some((a) => same(a) === same(s)) ? "right" : HPTest.typed(s, list) ? "near" : "wrong"; const v = HPTest.typed(s, list); return v === 2 ? "roman" : v ? "near" : "wrong"; };
  // the words of the nearest right answer, those that differ are marked
  function marked(s, list) { const w = s.split(/\s+/).map(same).filter(Boolean), best = list.find((x) => same(x) === same(s)) || [...list].sort((a, b) => b.split(/\s+/).filter((x) => w.includes(same(x))).length - a.split(/\s+/).filter((x) => w.includes(same(x))).length)[0]; return [best, best.split(/\s+/).map((x) => (deva(s) && !w.includes(same(x)) ? `<mark>${H.esc(x)}</mark>` : H.esc(x))).join(" ")]; }
  function show(l) {
    L = l; const a = all(), t = l.task;
    return `<div class="card"><h2>Write it yourself</h2><p class="small muted">Type with a Hindi keyboard, or in roman letters (mera naam ...). Writing on paper is just as good.</p>${l.fill.map((f, i) => `<div class="tq"><label for="pf${i}"><b class="tx">${i + 1}.</b> ${H.esc(f.q).replace(/[\u0900-\u097F][\u0900-\u097F\s,।]*/g, (x) => `<span class="hi" lang="hi">${x}</span>`)}</label><div class="row penrow"><input id="pf${i}" type="text" data-pen="f${i}" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="200" value="${H.esc(a[l.id + "f" + i] || "")}"><button class="btn" data-p="check" data-i="${i}">Check</button></div><div class="penfb" id="pr${i}" role="status"></div></div>`).join("")}</div>
      ${t ? `<div class="card"><h2>Your text</h2><p>${H.esc(t.q)}</p><textarea id="pent" data-pen="t" rows="7" maxlength="4000" aria-label="Your text" spellcheck="false">${H.esc(a[l.id + "t"] || "")}</textarea><p class="small muted">Your text is kept only on this device.</p>
      <h3>Look at it again</h3>${t.check.map((c, i) => `<label class="check"><input type="checkbox" data-pen="c${i}" ${a[l.id + "c" + i] ? "checked" : ""}> <span>${H.esc(c)}</span></label>`).join("")}
      <div class="row" style="margin-top:12px"><button class="btn" data-p="hear">🔊 <span>Hear my text</span></button><button class="btn" data-p="model">Show one example</button></div><div id="penm"></div></div>` : ""}`;
  }
  // "Translate it" (long texts): each paragraph into your own language, then back into Hindi; compared sentence by sentence
  let TR = [];
  function showTr(l, paras) {
    L = l; TR = paras; const a = all();
    const part = (d) => paras.map((p, i) => `<div class="tq"><div class="small muted">Paragraph ${i + 1} of ${paras.length}</div>${d === "a" ? `<p class="lhi" lang="hi">${p.map((x) => H.esc(x.dev)).join(" ")}</p>` : `<p class="tx">${p.map((x) => H.esc(x.en)).join(" ")}</p>`}<textarea class="trt" data-pen="${d}${i}" rows="4" maxlength="3000" aria-label="Your translation" spellcheck="false">${H.esc(a[l.id + d + i] || "")}</textarea><div class="row"><button class="btn" data-p="cmp" data-d="${d}" data-i="${i}">Compare</button></div><div class="penfb" id="tr${d}${i}" role="status"></div></div>`).join("");
    return `<div class="card"><h2>1. Into your own language</h2><p class="small muted">Say what the paragraph means, as you would say it to a friend. Do not go word by word. Then compare.</p>${part("a")}</div><div class="card"><h2>2. Back into Hindi</h2><p class="small muted">Now the other way. This is hard, and it is the best practice there is. One paragraph a day is enough. Hindi letters, roman letters or paper, as you like.</p>${part("b")}<p class="small muted">Your translations are kept only on this device.</p></div>`;
  }
  function compare(d, i) {
    const v = document.querySelector(`[data-pen="${d}${i}"]`).value.trim(), w = v.split(/\s+/).map(same).filter(Boolean), mark = d === "b" && deva(v);
    const word = (x) => (mark && same(x) && !w.includes(same(x)) ? `<mark>${H.esc(x)}</mark>` : H.esc(x));
    document.querySelector(`#tr${d}${i}`).innerHTML = `<div class="note"><p class="small muted">${!v ? "You have not written anything yet. Try it first next time." : mark ? "The marked words are not in your text. Another word can be just as right." : "Only one of many good ways. Is anything missing in yours? Did you add something?"}</p>${TR[i].map((x) => `<div class="line"><div class="body"><span class="hi" lang="hi">${x.dev.split(/\s+/).map(word).join(" ")}</span>${d === "b" && !mark ? `<br><span class="rom">${H.esc(H.roman(x.dev))}</span>` : ""}<div class="en">${H.esc(x.en)}</div></div>${H.sayBtn(x.dev)}</div>`).join("")}</div>`;
    if (v) H.api("/practice", { n: 1, correct: 1 });
  }
  document.addEventListener("input", (e) => { const k = e.target.dataset && e.target.dataset.pen; if (k && L) keep(L.id + k, e.target.type === "checkbox" ? (e.target.checked ? 1 : 0) : e.target.value); });
  document.addEventListener("keydown", (e) => { const k = e.target.dataset && e.target.dataset.pen; if (k && k[0] === "f" && e.key === "Enter" && !e.isComposing) check(+k.slice(1)); });
  function check(i) {
    const f = L.fill[i], box = document.querySelector("#pr" + i), v = document.querySelector("#pf" + i).value.trim(); if (!v) { box.innerHTML = `<p class="small">Write something first. A mistake is no problem.</p>`; return; }
    const r = judge(v, f.a), [best, html] = marked(v, f.a), msg = { right: "✓ Correct.", roman: "✓ Correct. Now write it in Hindi letters too.", near: "Almost. Compare it letter by letter.", wrong: "✗ Not quite. There can be other right ways; compare with this one." }[r];
    box.innerHTML = `<div class="fb ${r === "right" || r === "roman" ? "good" : "bad"}"><b>${msg}</b><div class="row">${H.sayBtn(best)}<div class="body"><span class="hi" lang="hi">${html}</span><br><span class="rom">${H.esc(H.roman(best))}</span></div></div></div>`;
    H.api("/practice", { n: 1, correct: r === "right" || r === "roman" ? 1 : 0 });
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-p]"); if (!b || !L) return; const p = b.dataset.p;
    if (p === "check") check(+b.dataset.i);
    if (p === "cmp") compare(b.dataset.d, +b.dataset.i);
    if (p === "hear") { const v = document.querySelector("#pent").value.trim(); H.stop(); if (v && deva(v)) H.speak(v); else document.querySelector("#penm").innerHTML = `<p class="small">Write some Hindi letters first, then the voice of your device reads them.</p>`; }
    if (p === "model") { const t = L.task; document.querySelector("#penm").innerHTML = `<div class="note"><p class="small muted">Only one of many ways. Yours can be quite different.</p>${t.t.split(/(?<=[।?!”])\s+/).map((s) => `<div class="line"><div class="body">${H.hi(s)}</div>${H.sayBtn(s)}</div>`).join("")}<p class="rom">${H.esc(H.roman(t.t))}</p><p class="muted">${H.esc(t.en)}</p></div>`; }
  });
  return { init: (h) => { H = h; }, show, showTr, judge };
})();

// Little arrows between a Hindi sentence and its translation: which word belongs to which.
// Data: HP.tie["Hindi sentence"] = "english code|vietnamese code" (made by tools/arrows/build.js).
(function () {
  const INK = ["#9a3412", "#2b3a67", "#1f6b45", "#8a5a00", "#7a2a6b", "#0b6477", "#5a4636"];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const words = (s) => s.trim().split(/\s+/);
  const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
  const cache = new Map();

  // -> { h: [{t, c}], t: [{t, c}], links: [[h, t]], note } or null when the sentence has no matching
  function parse(dev, text, vi) {
    const key = words(dev).join(" "), codes = HP.tie && HP.tie[key]; if (!codes || !text) return null;
    const id = key + "|" + text; if (cache.has(id)) return cache.get(id);
    const [e, v] = codes.split("|"), code = (HP.tieX || {})[key + "|" + text.trim()] || (vi && v ? v : e), u = code.match(/\([0-9a-z]+\)|[0-9a-z-]/g) || [];
    let tw = words(text), out = null;
    if (u.length === tw.length && u.some((x) => x !== "-")) {
      const sets = u.map((x) => (x === "-" ? [] : [...x.replace(/[()]/g, "")].map((k) => parseInt(k, 36) - 1)));
      // a note in brackets at the end belongs to the whole sentence, not to a word
      let note = ""; const open = tw.findIndex((w, i) => i && w[0] === "(" && sets.slice(i).every((s) => !s.length));
      if (open > 0 && /\)[.]?$/.test(tw[tw.length - 1])) { note = tw.slice(open).join(" "); tw = tw.slice(0, open); sets.length = open; }
      const t = [];
      tw.forEach((w, i) => { const l = t[t.length - 1]; if (l && same(l.s, sets[i]) && !/[.?!;:]["”]?$/.test(l.t)) l.t += " " + w; else t.push({ t: w, s: sets[i] }); });
      const hw = words(dev), hs = hw.map((_, k) => t.flatMap((x, i) => (x.s.includes(k) ? [i] : []))), h = [], at = [];
      hw.forEach((w, k) => { const l = h[h.length - 1]; if (l && same(l.s, hs[k]) && !/[।.?!;:]["”]?$/.test(l.t)) l.t += " " + w; else h.push({ t: w, s: hs[k] }); at[k] = h.length - 1; });
      const links = []; h.forEach((x, i) => x.s.forEach((j) => links.push([i, j])));
      // one colour for each group of words that belong together
      let n = 0; const paint = (list, i) => { const x = list === 0 ? h[i] : t[i]; if (x.c !== undefined) return; x.c = n; links.forEach(([a, b]) => { if (list === 0 && a === i) paint(1, b); if (list === 1 && b === i) paint(0, a); }); };
      h.forEach((x, i) => { if (x.s.length && x.c === undefined) { paint(0, i); n++; } });
      out = { h, t, links, note };
    }
    cache.set(id, out); return out;
  }

  // plain = what is shown without arrows (also used until the page has been measured)
  window.tieHtml = (dev, text, plain, o = {}) => (o.on && parse(dev, text, o.vi)
    ? `<div class="tie${o.cls ? " " + o.cls : ""}" data-tie="${esc(dev)}" data-text="${esc(text)}" data-vi="${o.vi ? 1 : ""}" data-rom="${o.rom ? 1 : ""}">${plain}</div>` : plain);

  const chunk = (x, top, rom, num) => `<span class="tw${x.c === undefined ? " no" : ""}"${x.c === undefined ? "" : ` style="--k:${INK[x.c % INK.length]}"`}>${top ? `<span class="hi" lang="hi">${esc(x.t)}</span>${rom ? `<span class="rom">${esc(roman(x.t))}</span>` : ""}` : `<span class="en">${esc(x.t)}</span>`}${num && x.c !== undefined ? `<sup>${x.c + 1}</sup>` : ""}</span>`;

  function layout(root = document) {
    const list = [...root.querySelectorAll(".tie")].map((el) => ({ el, p: parse(el.dataset.tie, el.dataset.text, el.dataset.vi) })).filter((x) => x.p);
    // 1. draw every word once on one long line and measure it
    list.forEach((x) => { x.w = x.el.clientWidth; if (!x.w) return; const rom = x.el.dataset.rom; x.el.innerHTML = `<div class="tm"><div class="tr">${x.p.h.map((y) => chunk(y, 1, rom)).join("")}</div></div><div class="tm"><div class="tr">${x.p.t.map((y) => chunk(y, 0)).join("")}</div></div>`; });
    list.forEach((x) => { if (!x.w) return; const [a, b] = x.el.querySelectorAll(".tr"); x.hw = [...a.children].map((c) => c.getBoundingClientRect().width); x.tw = [...b.children].map((c) => c.getBoundingClientRect().width); x.gap = parseFloat(getComputedStyle(a).columnGap) || 0; });
    // 2. cut long sentences where no arrow is crossed
    list.forEach((x) => { if (x.w) x.el.innerHTML = split(x).map((s) => row(x, s)).join("") + (x.p.note ? `<div class="en small">${esc(x.p.note)}</div>` : ""); });
    // 3. measure where the words landed, then draw the arrows
    const todo = []; list.forEach((x) => { if (x.w) x.el.querySelectorAll(".tb:not(.nums)").forEach((b) => { const o = b.getBoundingClientRect(), [r1, r2] = b.querySelectorAll(".tr"); const mid = (c) => { const r = c.getBoundingClientRect(); return [r.left + r.width / 2 - o.left, r.top - o.top, r.bottom - o.top]; }; todo.push([b, o.width, o.height, [...r1.children].map(mid), [...r2.children].map(mid), x.p]); }); });
    todo.forEach(([b, w, h, a, c, p]) => {
      const [h0, t0] = b.dataset.from.split(",").map(Number); let s = "";
      p.links.forEach(([i, j]) => { const f = a[i - h0], g = c[j - t0]; if (!f || !g) return; const y1 = f[2] + 1, y2 = g[1] - 2, m = (y2 - y1) / 2, k = INK[p.h[i].c % INK.length]; s += `<path d="M${f[0].toFixed(1)} ${y1.toFixed(1)}C${f[0].toFixed(1)} ${(y1 + m).toFixed(1)} ${g[0].toFixed(1)} ${(y2 - m - 4).toFixed(1)} ${g[0].toFixed(1)} ${(y2 - 4).toFixed(1)}" stroke="${k}"/><path d="M${(g[0] - 4).toFixed(1)} ${(y2 - 6).toFixed(1)}h8l-4 6z" fill="${k}" stroke="none"/>`; });
      b.insertAdjacentHTML("beforeend", `<svg width="100%" height="100%" aria-hidden="true">${s}</svg>`);
    });
  }
  function split({ p, w, hw, tw, gap }) {
    const H = p.h.length, T = p.t.length, ok = (i, j) => p.links.every(([a, b]) => (a < i) === (b < j));
    const wide = (list, a, b) => { let s = 0; for (let k = a; k < b; k++) s += list[k] + (k > a ? gap : 0); return s; };
    const end = (s) => /[।.?!]["”]?$/.test(s), soft = (s) => /[,;:]["”]?$/.test(s);
    const out = []; let h = 0, t = 0;
    while (h < H || t < T) {
      let best = null, first = null, stop = false;
      for (let i = h + 1; i <= H && !stop; i++) for (let j = t + 1; j <= T; j++) {
        if ((i === H) !== (j === T) || !ok(i, j)) continue;
        const A = p.h[i - 1].t, B = p.t[j - 1].t, e = end(A) && end(B);
        const c = { h, t, i, j, v: (e ? 3 : soft(A) && soft(B) ? 2 : i === H ? 3 : 1) + (B && (end(B) || soft(B)) === (end(A) || soft(A)) ? 0.5 : 0) };
        if (!first || (i === first.i && c.v > first.v)) first = first && i !== first.i ? first : c;
        if (wide(hw, h, i) <= w && wide(tw, t, j) <= w) {
          if (!best || c.v >= best.v || (i - h) > 2 * (best.i - h)) best = c;
          if (e && i < H) { best = c; stop = true; break; } // the end of a sentence always starts a new row
        }
      }
      const c = best || { ...(first || { h, t, i: H, j: T }), nums: true };
      out.push(c); h = c.i; t = c.j;
    }
    // rows with numbers that follow each other read better as one
    return out.reduce((a, c) => { const l = a[a.length - 1]; if (l && l.nums && c.nums) { l.i = c.i; l.j = c.j; } else a.push(c); return a; }, []);
  }
  const row = (x, s) => `<div class="tb${s.nums ? " nums" : ""}" data-from="${s.h},${s.t}"><div class="tr">${x.p.h.slice(s.h, s.i).map((y) => chunk(y, 1, x.el.dataset.rom, s.nums)).join("")}</div><div class="tr">${x.p.t.slice(s.t, s.j).map((y) => chunk(y, 0, 0, s.nums)).join("")}</div></div>`;

  window.tieLayout = layout; window.tieParse = parse;
  let wait, last = 0; const again = () => { clearTimeout(wait); wait = setTimeout(() => layout(), 120); };
  addEventListener("resize", () => { if (innerWidth !== last) { last = innerWidth; again(); } });
  if (document.fonts) { document.fonts.ready.then(again); document.fonts.addEventListener?.("loadingdone", again); }
})();

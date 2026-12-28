/* How a letter is written: the strokes draw themselves in order, a row of small steps, and a pad that checks each stroke the learner draws. */
window.HPWrite = (() => {
  const NS = "http://www.w3.org/2000/svg", D = () => (window.HP && HP.strokes) || {};
  const has = (dev) => !!D()[dev];
  let uid = 0;
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  // square view around the letter, in the units of the font
  function view(g) { const [x0, y0, x1, y1] = g.box, w = x1 - x0, h = y1 - y0, s = Math.max(w, h) + 130; return [x0 - (s - w) / 2, y0 - (s - h) / 2, s]; }
  const pts = (s) => (s[0] === "." ? [s.slice(1).split(" ").map(Number)] : s.replace("h1", "").slice(1).split("L").map((p) => p.split(" ").map(Number)));
  const dot = (s) => s[0] === ".";
  function ink(s, cls, extra = "") { const p = pts(s); return dot(s) ? `<circle class="${cls} dot" cx="${p[0][0]}" cy="${p[0][1]}" r="62" ${extra}/>` : `<path class="${cls}" d="${s}" ${extra}/>`; }
  // thin line with a start dot and an arrow head: where to begin and which way to go
  function arrow(s, k = 1) {
    const p = pts(s), [x, y] = p[0]; if (dot(s)) return `<circle class="go" cx="${x}" cy="${y}" r="${20 * k}"/>`;
    const e = p[p.length - 1]; let i = p.length - 2; while (i > 0 && Math.hypot(e[0] - p[i][0], e[1] - p[i][1]) < 40) i--;
    const a = Math.atan2(e[1] - p[i][1], e[0] - p[i][0]), q = (r, t) => `${(e[0] + r * Math.cos(a + t)).toFixed(0)},${(e[1] + r * Math.sin(a + t)).toFixed(0)}`;
    return `<path class="way" style="stroke-width:${11 * k}" d="${s}"/><polygon class="go" points="${q(26 * k, 0)} ${q(44 * k, 2.45)} ${q(44 * k, -2.45)}"/><circle class="go" cx="${x}" cy="${y}" r="${24 * k}"/>`;
  }
  function svg(dev, inner, cls = "") {
    const g = D()[dev], [x, y, s] = view(g), id = "hw" + ++uid;
    return `<svg class="${cls}" viewBox="${x} ${y} ${s} ${s}" xmlns="${NS}" aria-hidden="true"><clipPath id="${id}"><path d="${g.d}"/></clipPath><path class="ghost" d="${g.d}"/>${inner.replace(/CLIP/g, `clip-path="url(#${id})"`)}</svg>`;
  }

  // ---------- the letter that writes itself ----------
  function show(dev) {
    const g = D()[dev], n = g.s.length;
    const steps = n < 2 ? "" : `<div class="hw-steps">${g.s.map((s, k) => `<button class="hw-step" data-hw="step" data-k="${k}" aria-label="Show this step">${svg(dev, `<g CLIP>${g.s.slice(0, k).map((p) => ink(p, "ink")).join("")}${ink(s, "ink now")}</g>${arrow(s, 1.5)}`)}<b>${k + 1}</b></button>`).join("")}</div>`;
    return `<div class="hw" data-dev="${dev}"><div class="hw-main">${svg(dev, `<g CLIP>${g.s.map((s) => ink(s, "ink", 'style="visibility:hidden"')).join("")}</g><path class="full" d="${g.d}"/><g class="tip"></g>`)}</div>
      <div class="row hw-row"><button class="btn sm" data-hw="play">▶ Watch it being written</button></div>${steps}</div>`;
  }
  function play(box, only) {
    const g = D()[box.dataset.dev], els = [...box.querySelectorAll(".hw-main .ink")], full = box.querySelector(".full"), tip = box.querySelector(".tip");
    const run = (box._run = (box._run || 0) + 1), alive = () => box.isConnected && box._run === run;
    els.forEach((e, i) => { e.style.visibility = only !== undefined && i < only ? "visible" : "hidden"; e.style.strokeDasharray = ""; }); full.style.opacity = 0; tip.innerHTML = "";
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    (async () => {
      await wait(250);
      for (let i = only ?? 0; i < els.length && alive(); i++) {
        const e = els[i], s = g.s[i], p = pts(s);
        tip.innerHTML = `<circle class="pen" cx="${p[0][0]}" cy="${p[0][1]}" r="26"/>`; const pen = tip.firstChild;
        await wait(260); if (!alive()) return;
        if (dot(s)) { e.style.visibility = "visible"; await wait(300); }
        else {
          const L = e.getTotalLength(), ms = Math.max(420, L * 1.15); e.style.strokeDasharray = `0 ${L + 200}`; e.style.visibility = "visible";
          await new Promise((done) => { let t0 = null; const f = (t) => { if (!alive()) return done(); t0 ??= t; const k = Math.min(1, (t - t0) / ms), at = L * k; e.style.strokeDasharray = `${at} ${L + 200}`; const c = e.getPointAtLength(at); pen.setAttribute("cx", c.x); pen.setAttribute("cy", c.y); k < 1 ? requestAnimationFrame(f) : done(); }; requestAnimationFrame(f); });
          e.style.strokeDasharray = "";
        }
        if (only !== undefined) break;
        await wait(180);
      }
      if (!alive()) return; tip.innerHTML = "";
      if (only === undefined || only === els.length - 1) full.style.opacity = 1;
    })();
  }

  // ---------- the pad ----------
  const ROUND = ["Follow the arrow. Begin at the dot.", "Now without arrows.", "Now from memory. The letter is hidden."];
  function pad(dev) {
    return `<div class="hwpad" data-dev="${dev}"><p class="small center hw-say" role="status"></p><div class="pad"><div class="hw-under"></div><canvas aria-label="Write the letter here"></canvas></div>
      <div class="row hw-row"><button class="btn sm" data-hw="again">Start again</button><button class="btn sm" data-hw="hint">Show me the next stroke</button><button class="btn sm ghost" data-hw="free">Write freely</button></div></div>`;
  }
  const along = (p, n = 28) => { // n points at equal distances
    if (p.length < 2) return Array(n).fill(p[0]);
    const L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const o = []; let j = 0; for (let k = 0; k < n; k++) { const t = (L[L.length - 1] * k) / (n - 1); while (j < p.length - 2 && L[j + 1] < t) j++; const f = L[j + 1] > L[j] ? (t - L[j]) / (L[j + 1] - L[j]) : 0; o.push([p[j][0] + f * (p[j + 1][0] - p[j][0]), p[j][1] + f * (p[j + 1][1] - p[j][1])]); }
    return o;
  };
  const len = (p) => p.reduce((a, q, i) => (i ? a + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0), 0);
  // compares one drawn stroke with the right one -> "ok", "way" (other direction), "start", "shape", "short"
  function judge(user, s, size, round) {
    const T = size * (round === 2 ? 0.125 : 0.095), want = pts(s), a = along(user), d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
    if (dot(s)) return d(a[14], want[0]) < T * 1.6 && len(user) < size * 0.25 ? "ok" : "start";
    const b = along(want), mean = (x, y) => x.reduce((t, p, i) => t + d(p, y[i]), 0) / x.length, f = mean(a, b), r = mean(a, b.slice().reverse()), Lw = len(want), Lu = len(user);
    if (r < f * 0.6 && r < T * 1.4 && d(want[0], want[want.length - 1]) > T) return "way";
    if (f < T && d(a[0], b[0]) < T * 2.1) return Lu < Lw * 0.5 ? "short" : "ok";
    if (d(a[0], b[0]) > T * 2.1) return "start";
    return Lu < Lw * 0.6 ? "short" : "shape";
  }
  const WHY = { way: "The other way round: begin at the dot.", start: "Begin at the dot.", shape: "Stay a little closer to the letter.", short: "Go all the way to the end." };
  function initPad(root = document) {
    const box = root.querySelector(".hwpad"); if (!box) return;
    const dev = box.dataset.dev, g = D()[dev], [vx, vy, vs] = view(g), c = box.querySelector("canvas"), ctx = c.getContext("2d"), under = box.querySelector(".hw-under"), say = box.querySelector(".hw-say");
    const st = { round: 0, k: 0, miss: 0, free: false };
    const r0 = c.getBoundingClientRect(); c.width = r0.width * 2; c.height = r0.height * 2; ctx.scale(2, 2); ctx.lineWidth = Math.max(8, (r0.width * 70) / vs); ctx.lineCap = ctx.lineJoin = "round"; ctx.strokeStyle = "#251c14";
    const clear = () => ctx.clearRect(0, 0, c.width, c.height);
    const draw = (hint) => {
      const s = g.s[st.k], showWay = !st.free && s && (st.round === 0 || hint);
      under.innerHTML = svg(dev, `<g CLIP>${st.free ? "" : g.s.slice(0, st.k).map((p) => ink(p, "ink")).join("")}</g>${st.k >= g.s.length ? `<path class="full" style="opacity:1" d="${g.d}"/>` : ""}${showWay ? arrow(s) : ""}`, st.round === 2 && !st.free && !hint ? "hide" : "");
    };
    const tell = (t, cls = "") => { say.className = "small center hw-say " + cls; say.textContent = t; };
    const begin = (round) => { st.round = round; st.k = 0; st.miss = 0; clear(); draw(); tell(ROUND[round]); };
    box._do = (what) => {
      if (what === "free") { st.free = !st.free; box.querySelector('[data-hw="free"]').textContent = st.free ? "Check my strokes" : "Write freely"; box.querySelector('[data-hw="hint"]').hidden = st.free; if (st.free) { clear(); draw(); tell("Write as often as you like. Nothing is checked."); } else begin(0); }
      if (what === "again") { if (st.free) clear(); else begin(st.k >= g.s.length ? 0 : st.round); }
      if (what === "hint") { if (st.k >= g.s.length) return begin(0); clear(); draw(true); tell("Begin at the dot and follow the arrow."); }
    };
    let cur = null;
    const pos = (e) => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top, r.width]; };
    c.onpointerdown = (e) => { e.preventDefault(); if (!st.free && st.k >= g.s.length) return; c.setPointerCapture(e.pointerId); if (!st.free) clear(); cur = []; ctx.beginPath(); const [x, y] = pos(e); ctx.moveTo(x, y); ctx.lineTo(x + 0.1, y + 0.1); ctx.stroke(); cur.push(pos(e)); };
    c.onpointermove = (e) => { if (!cur) return; const p = pos(e); ctx.lineTo(p[0], p[1]); ctx.stroke(); cur.push(p); };
    c.onpointercancel = () => { cur = null; clear(); };
    c.onpointerup = () => {
      const u = cur; cur = null; if (!u || st.free) return;
      const user = u.map(([x, y, w]) => [vx + (x / w) * vs, vy + (y / w) * vs]), res = judge(user, g.s[st.k], vs, st.round);
      if (res === "ok") {
        clear(); st.k++; st.miss = 0; draw();
        if (st.k < g.s.length) return tell(st.round === 0 ? "Good. Next stroke." : "Good.", "ok");
        if (st.round < 2) { const n = st.round + 1; tell("Well written!", "ok"); return setTimeout(() => { if (box.isConnected && !st.free && st.round === n - 1 && st.k >= g.s.length) begin(n); }, 1100); }
        return tell("You can write this letter. Say its sound once more.", "ok");
      }
      st.miss++; const hint = st.miss > 1 || st.round === 0 || res === "way"; tell(hint || res !== "start" ? WHY[res] : "Not here. Which stroke comes first?", "bad");
      setTimeout(() => { if (!cur) { clear(); draw(hint); } }, 450);
    };
    begin(0);
  }
  function init(root = document) { root.querySelectorAll(".hw").forEach((b) => (calm() ? (b.querySelector(".full").style.opacity = 1) : play(b))); initPad(root); }
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-hw]"); if (!t) return;
    const w = t.dataset.hw; if (w === "play") return play(t.closest(".hw")); if (w === "step") return play(t.closest(".hw"), Number(t.dataset.k));
    const p = t.closest(".hwpad"); if (p) p._do(w);
  });
  return { has, show, pad, init, judge, pts, view };
})();

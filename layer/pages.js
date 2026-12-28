/* Hindi Easy: the app's own pages (welcome, videos on this device, reminder, more) and small changes to the website's pages */
(() => {
  const HE = window.HE, t = HE.t, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const vi = () => document.documentElement.lang === "vi", call = (c, a) => HE.invoke(c, a).catch((e) => { console.error(c, e); return null; });
  const size = (n) => { const mb = n / 1e6; const f = (x, d) => x.toLocaleString(vi() ? "vi-VN" : "en-GB", { minimumFractionDigits: d, maximumFractionDigits: d }); return !n ? "0 MB" : mb >= 1000 ? f(mb / 1000, 1) + " GB" : mb >= 10 ? f(mb, 0) + " MB" : f(mb, 1) + " MB"; };
  document.documentElement.classList.add("he", "he-" + (HE.boot.platform || "web")); document.body.classList.add("inapp"); // "inapp": the website hides its own "learn without internet" page

  if (HE.boot.platform === "ios") { // an iPhone that is turned, or lies on its side when the app starts, sometimes goes on telling the free edges of the other position; then the camera hole stands on the text. So they are put right here.
    const root = document.documentElement, probe = document.createElement("div"); probe.style.cssText = "position:fixed;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)"; document.body.append(probe);
    const edges = () => { const c = getComputedStyle(probe), [o, r, u, l] = ["paddingTop", "paddingRight", "paddingBottom", "paddingLeft"].map((k) => parseFloat(c[k]) || 0), flat = innerWidth > innerHeight, big = Math.max(o, l, r); let e = null;
      const phone = Math.min(innerWidth, innerHeight) < 500; if (phone && big > 30 && flat && o > 30 && !l && !r) e = [0, big, 21, big]; else if (phone && big > 30 && !flat && (l > 30 || r > 30)) e = [big, 0, 34, 0]; // told for the other position
      ["--et", "--er", "--eb", "--el"].forEach((n, i) => (e ? root.style.setProperty(n, e[i] + "px") : root.style.removeProperty(n))); };
    edges(); for (const ms of [500, 1500, 4000]) setTimeout(edges, ms); addEventListener("resize", () => { edges(); setTimeout(edges, 400); setTimeout(edges, 1500); });
  }

  // ---------- questions in the app's own style (the systems' boxes are missing on Apple) ----------
  let yes = null, typed = null, pressed = null; // yes: what the person has already answered
  addEventListener("click", (e) => { pressed = e.target; }, true);
  window.confirm = (text) => { // the page asks and wants the answer at once: it gets "no", the person is asked, and after a yes the same button is pressed again
    if (yes !== null) { const y = yes; yes = null; return y; } const el = pressed; if (el && text) ask(text, { ok: vi() ? "Đồng ý" : "Yes" }).then((v) => { if (v && el.isConnected) { yes = true; el.click(); yes = null; } }); return false;
  };
  window.alert = (text) => { ask(text); };
  window.prompt = () => { const x = typed; typed = null; return x; };
  function ask(text, { ok = "OK", input = false } = {}) {
    return new Promise((done) => {
      const back = document.activeElement, d = document.createElement("div"); d.className = "he-ask";
      d.innerHTML = `<form class="card" role="dialog" aria-modal="true"><p>${esc(text)}</p>${input ? `<input type="password" autocomplete="current-password" aria-label="Password">` : ""}<div class="row"><button type="button" class="btn" data-no>${vi() ? "Không" : "Cancel"}</button><button class="btn primary">${esc(ok)}</button></div></form>`;
      const end = (v) => { d.remove(); removeEventListener("keydown", key, true); removeEventListener("hashchange", gone); if (back && back.isConnected) back.focus(); done(v); };
      const key = (e) => { if (e.key === "Escape") { e.stopPropagation(); end(null); } };
      $("form", d).onsubmit = (e) => { e.preventDefault(); e.stopPropagation(); end(input ? $("input", d).value : true); };
      $("[data-no]", d).onclick = (e) => { e.stopPropagation(); end(null); }; d.onclick = (e) => { if (e.target === d) end(null); };
      const gone = () => end(null); addEventListener("hashchange", gone); // the back button of a phone closes the question too
      addEventListener("keydown", key, true); document.body.append(d); $(input ? "input" : ".primary", d).focus();
    });
  }
  HE.ask = ask;
  // the website asks these questions itself with confirm() and prompt(); here they are asked first and the answer is handed on
  const again = (el) => { el.dataset.asked = "1"; el.click(); delete el.dataset.asked; };
  addEventListener("click", async (e) => {
    const b = e.target.closest && e.target.closest("[data-gclear],[data-delete],[data-logout]"); if (!b || b.dataset.asked) return;
    if (b.dataset.logout !== undefined && !(HE.syncState() || {}).waiting) return;
    e.preventDefault(); e.stopPropagation();
    if (b.dataset.logout !== undefined) { await HE.sync(); const n = (HE.syncState() || {}).waiting; if (!n || (await ask(t("outAsk", n), { ok: b.textContent }))) again(b); return; }
    if (b.dataset.gclear !== undefined) { if (await ask(vi() ? "Xóa mọi thứ bạn đã học trên máy này?" : "Delete everything you have learned on this device?", { ok: t("del") })) { yes = true; again(b); } return; }
    const pw = await ask(vi() ? "Việc này xóa vĩnh viễn tài khoản và mọi tiến độ. Nhập mật khẩu để xác nhận." : "This deletes your account and all progress for good. Type your password to confirm.", { ok: t("del"), input: true }); if (pw) { typed = pw; again(b); }
  }, true);
  addEventListener("submit", async (e) => {
    const f = e.target; if (f.id !== "auth" || f.dataset.asked || !["login", "recover"].includes(f.dataset.mode) || !HPGuest.exists() || !HPGuest.hasProgress()) return;
    e.preventDefault(); e.stopPropagation();
    yes = !!(await ask(vi() ? "Bạn cũng đã học trên máy này khi chưa có tài khoản. Thêm tiến độ đó vào tài khoản này?" : "You also learned on this device without an account. Add that progress to this account?", { ok: vi() ? "Thêm" : "Add it" }));
    f.dataset.asked = "1"; f.requestSubmit(); setTimeout(() => delete f.dataset.asked, 0);
  }, true);

  // ---------- videos on this device ----------
  const GROUPS = [["q", "Speak first and small talk", "Nói trước và chuyện trò đơn giản"], ["s", "The script", "Chữ viết"], ["c", "Everyday Hindi", "Tiếng Hindi hằng ngày"], ["t", "Talks and bhajans", "Bài nói và bhajan"], ["a", "Going further", "Tiến xa hơn"], ["r", "Stories to read", "Truyện đọc"], ["k", "More conversations", "Thêm hội thoại"], ["f1", "Long video lessons 1–20", "Video bài học dài 1–20"], ["f2", "Long video lessons 21–39", "Video bài học dài 21–39"], ["f3", "Long video lessons 40–64", "Video bài học dài 40–64"], ["f4", "Long video lessons 65–84", "Video bài học dài 65–84"],
    ["f5", "Long: academic Hindi and science", "Dài: tiếng Hindi học thuật và khoa học"], ["f6", "Long: history, society, ideas", "Dài: lịch sử, xã hội, tư tưởng"], ["f7", "Long: the Hindi language", "Dài: ngôn ngữ Hindi"], ["f8", "Long: poetry", "Dài: thơ"], ["f9", "Long: stories and criticism", "Dài: truyện và phê bình"], ["fa", "Long: life in India today", "Dài: đời sống Ấn Độ hôm nay"], ["z", "Other lessons", "Các bài khác"]];
  const LAST = [["f1", 20], ["f2", 39], ["f3", 64], ["f4", 84], ["f5", 112], ["f6", 136], ["f7", 148], ["f8", 168], ["f9", 192], ["fa", 1e9]], KNOWN = new Set(GROUPS.map((g) => g[0]));
  const groupOf = (v) => { if (!v.long) return KNOWN.has(v.id[0]) ? v.id[0] : "z"; const n = Number(v.id.slice(1)) || 0; return LAST.find((x) => n <= x[1])[0]; };
  const sums = (l) => ({ n: l.length, have: l.filter((v) => v.have).length, all: l.reduce((a, v) => a + v.size, 0), got: l.filter((v) => v.have).reduce((a, v) => a + v.size, 0) });
  const metered = async () => (HE.metered = await call("metered")) === true;
  function status() {
    const V = HE.videos, s = sums(V.items), busy = V.state === "working", part = V.now ? V.now.got : 0, got = s.got + (V.now && !HE.has(V.now.file.replace(".mp4", "")) ? part : 0), rest = V.items.filter((v) => v.queued || (V.now && V.now.file === v.file)).reduce((a, v) => a + v.size, 0) - part;
    const secs = V.speed > 1000 ? rest / V.speed : 0, time = !secs ? "" : secs < 60 ? t("less") : secs < 5400 ? t("min", Math.round(secs / 60)) : t("hour", Math.round(secs / 3600));
    const failed = V.items.filter((v) => v.failed).length;
    const line = V.state === "full" ? t("full") : V.state === "mobile" ? t("mobile") : V.state === "waiting" ? t("waiting") : V.state === "paused" ? t("paused") : busy ? `${t("working")}${V.speed > 5e4 ? " · " + size(V.speed) + "/s" : ""}${time ? " · " + t("left", time) : ""}` : s.n && s.have === s.n ? t("done") : s.have ? t("some", s.have, s.n) : t("idle");
    return { V, s, got, pc: s.all ? Math.min(100, (100 * got) / s.all) : 0, line, busy, failed, active: ["working", "waiting", "mobile"].includes(V.state) };
  }
  // the box with bar and buttons, used on the welcome page and on the videos page
  function box(welcome) {
    const x = status(), { V, s } = x, need = s.all - s.got, tight = V.free && need + 2e8 > V.free && V.state !== "full" && s.have < s.n;
    const b = (act, label, cls = "") => `<button class="btn ${cls}" data-v="${act}">${esc(label)}</button>`;
    const buttons = s.n && s.have === s.n && !x.active ? "" : V.state === "mobile" ? b("mobile", t("mobileYes")) + b("later", t("later"), "ghost") : x.active ? b("pause", t("pause")) + (welcome ? b("later", t("later"), "ghost") : "") : V.state === "paused" || V.state === "full" || x.failed ? b("start", t("resume"), "primary") + (V.state === "paused" ? b("later", t("later"), "ghost") : "") : b("start", t("downloadAll"), welcome ? "" : "primary");
    const sh = V.items.filter((v) => !v.long), few = V.state === "mobile" || !sh.length || sh.length === V.items.length || !V.items.some((v) => v.long && !v.have && (v.queued || !x.active)) || (!x.active && sh.every((v) => v.have)) ? "" : b("short", t("shortOnly", size(sums(sh).all)), "ghost"); // the long ones are the big part
    return `<div class="he-facts"><div><b>${size(s.all)}</b><span>${t("total")} (${s.n})</span></div><div><b>${size(x.got)}</b><span>${t("onDevice")} (${s.have})</span></div><div><b>${V.free ? size(V.free) : "–"}</b><span>${t("free")}</span></div></div>
      <div class="meter he-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(x.pc)}"><i style="width:${x.pc}%"></i></div>
      <p class="he-line" role="status">${esc(x.line)}</p>${tight ? `<p class="note">${esc(t("tight", size(need), size(V.free)))}</p>` : ""}${x.failed && !x.active ? `<p class="note">${esc(t("failed", x.failed))}</p>` : ""}<div class="row">${buttons}${few}</div>`;
  }
  function manage() {
    const m = $("#main"), V = HE.videos;
    m.innerHTML = `<div class="wrap he-page"><p class="small muted"><a href="#/settings">← ${t("settings")}</a></p><h1>${t("manage")}</h1><div class="card" data-box></div>
      <div class="card"><h2>${t("groups")}</h2><div data-groups></div></div>
      <div class="card"><div class="row">${`<button class="btn" data-v="look">${t("look")}</button><button class="btn" data-v="check">${t("check")}</button>`}</div><p class="he-line" data-msg role="status"></p></div></div>`;
    paint(); scrollTo(0, 0); call("videos_state").then((s) => s && HE.onVideos(s));
  }
  function groups() {
    return GROUPS.map(([k, en, v]) => { const l = HE.videos.items.filter((x) => groupOf(x) === k); if (!l.length) return ""; const s = sums(l), q = l.some((x) => x.queued || (HE.videos.now && HE.videos.now.file === x.file));
      return `<div class="he-group"><div><b>${vi() ? v : en}</b><span class="small muted">${s.have} / ${s.n} · ${size(s.got)}${s.have < s.n ? ` / ${size(s.all)}` : ""}</span></div><div class="row">${s.have < s.n && !q ? `<button class="btn sm" data-v="group" data-g="${k}">${t("download")}</button>` : ""}${s.have ? `<button class="btn sm ghost" data-v="del" data-g="${k}">${t("del")}</button>` : ""}</div></div>`; }).join("");
  }
  const put = (el, html) => { if (el && el._h !== html) { const f = document.activeElement, a = f && el.contains(f) ? f.dataset.v + (f.dataset.g || "") : ""; el._h = html; el.innerHTML = html; if (a) { const n = $$("[data-v]", el).find((b) => b.dataset.v + (b.dataset.g || "") === a); if (n) n.focus({ preventScroll: true }); } } };
  function paint() {
    $$("[data-box]").forEach((e) => put(e, box(!!e.closest("#he-welcome")))); put($("[data-groups]"), groups()); pill();
  }
  async function begin(ids = [], quiet) {
    const need = HE.videos.items.filter((v) => !v.have && (!ids.length || ids.includes(v.id))).reduce((a, v) => a + v.size, 0); let mobile = false;
    if (await metered()) { if (!quiet && !(await ask(t("mobileAsk", size(need)), { ok: t("mobileYes") }))) return; mobile = !quiet; }
    await call("videos_start", { ids, mobile });
  }
  addEventListener("click", async (e) => {
    const b = e.target.closest && e.target.closest("[data-v]"); if (!b || b.closest(".says") || !["pause", "later", "short", "start", "mobile", "group", "del", "look", "check", "one", "online"].includes(b.dataset.v)) return;
    e.preventDefault(); e.stopPropagation(); const a = b.dataset.v, msg = $("[data-msg]"), ids = () => HE.videos.items.filter((v) => groupOf(v) === b.dataset.g).map((v) => v.id);
    if (a === "pause") return call("videos_pause"); if (a === "later") return call("videos_later"); if (a === "short") { await call("videos_later"); return begin(HE.videos.items.filter((v) => !v.long).map((v) => v.id)); }
    if (a === "start") return begin(); if (a === "mobile") return call("videos_start", { ids: [], mobile: true });
    if (a === "one") return begin([b.dataset.id]); if (a === "group") return begin(ids());
    if (a === "online") { const f = b.closest(".film"), v = $("video", f); $(".he-novid", f).remove(); v.hidden = false; v.src = "https://hindi.pureeye.art/video/" + b.dataset.id + ".mp4"; return v.play().catch(() => {}); }
    if (a === "del") { const l = HE.videos.items.filter((v) => groupOf(v) === b.dataset.g && v.have), s = sums(l); if (await ask(t("delAsk", s.have, size(s.got)), { ok: t("del") })) call("videos_delete", { ids: ids() }); return; }
    b.disabled = true;
    if (a === "look") { const n = HE.videos.items.length, s = await call("videos_refresh"); if (s) { HE.onVideos(s); const k = s.items.length - n; msg.textContent = s.offline ? t("offline") : k > 0 ? t("newOnes", k) : t("looked"); if (k > 0 && s.auto) begin([], true); } }
    if (a === "check") { msg.textContent = t("checking"); const r = await call("videos_check"); if (r) msg.textContent = r.bad.length ? t("repaired", r.bad.length) : t("checked", r.checked); }
    b.disabled = false;
  }, true);
  // a small line at the bottom while videos are coming
  let quiet = 0; // without internet it is shown for six seconds only (20 when it asks about mobile data), so that it does not stand on the text all day
  function pill() {
    let p = $("#he-pill"); const x = status(), now = performance.now(); if (x.busy && x.V.now) quiet = 0; else if (["waiting", "mobile"].includes(x.V.state) && !quiet && !$("#he-welcome")) { const ms = x.V.state === "mobile" ? 20000 : 6000; quiet = now + ms; setTimeout(pill, ms + 100); }
    const show = x.active && !(quiet && now >= quiet) && !$("#he-welcome") && !location.hash.startsWith("#/app/videos");
    if (!show) { if (p) p.remove(); return; }
    if (!p) { p = document.createElement("a"); p.id = "he-pill"; p.href = "#/app/videos"; document.body.append(p); }
    put(p, `<i style="width:${x.pc}%"></i><span>${x.busy ? t("working") : esc(x.line).split(".")[0]} · ${x.s.have} / ${x.s.n}</span>`);
  }

  // ---------- a lesson's video: from the device, or a friendly box when it is not there yet ----------
  function film(v) {
    const m = /^\/video\/([\w-]+)\.mp4(?:\?.*)?$/.exec(v.getAttribute("src") || v.dataset.src || ""); if (!m) return;
    const id = m[1], f = v.closest(".film"), old = $(".he-novid", f); v.dataset.src = m[0];
    if (HE.has(id)) { if (old || v.hidden) { if (old) old.remove(); v.hidden = false; v.src = m[0]; } return; }
    if (v.src.startsWith("https://hindi.pureeye.art")) return;
    const it = HE.video(id), q = it && (it.queued || (HE.videos.now && HE.videos.now.file === it.file)); if (v.hasAttribute("src")) { v.removeAttribute("src"); v.load(); } v.hidden = true;
    const html = `<img src="${esc(v.getAttribute("poster") || "")}" alt=""><div><p><b>${t("notHere")}</b> ${q ? { working: t("coming"), waiting: t("comingLater") }[HE.videos.state] || "" : ""}</p><div class="row">${it ? `<button class="btn primary" data-v="one" data-id="${id}">${esc(t("getThis", size(it.size)))}</button>` : ""}${navigator.onLine ? `<button class="btn" data-v="online" data-id="${id}">${t("online")}</button>` : ""}</div>${navigator.onLine ? "" : `<p class="small muted">${t("noNet")}</p>`}</div>`;
    if (old) return put(old, html); const d = document.createElement("div"); d.className = "he-novid"; put(d, html); v.after(d); const i = $("img", d); i.onerror = () => i.remove();
  }
  // some web views cannot play from the app's own address: then the whole file is handed over
  addEventListener("error", async (e) => {
    const v = e.target; if (!v || v.tagName !== "VIDEO" || !v.dataset.src) return;
    if (v.src.startsWith("https://")) { e.stopImmediatePropagation(); v.removeAttribute("src"); return film(v); }
    e.stopImmediatePropagation(); if (!v.hasAttribute("src")) return;
    if (v.src.startsWith("blob:")) { if (!$(".he-nop", v.parentNode)) { const p = document.createElement("p"); p.className = "small he-nop"; p.setAttribute("role", "status"); p.textContent = t("noPlay"); v.after(p); } return; }
    const at = v.currentTime; try { const b = await (await fetch(v.dataset.src)).blob(); v.src = URL.createObjectURL(b); if (at) v.currentTime = at; HE.blobVideo = true; } catch { film(v); }
  }, true);

  // ---------- the website's pages, with the app's additions ----------
  const ICON = { home: "M3 11 12 4l9 7v9h-6v-6H9v6H3z", learn: "M4 5h7v14H4zM13 5h7v14h-7z", videos: "M4 5h16v14H4zM10 9v6l5-3z", talk: "M4 5h16v11H10l-5 4v-4H4z", review: "M5 8h11v12H5zM8 5h11v12", more: "M5 12h.01M12 12h.01M19 12h.01" };
  const svg = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
  function nav() {
    const o = $("#foot a[href='#/offline']"); if (o) { if (o.previousSibling) o.previousSibling.remove(); o.remove(); } // the app has its own page for that
    const f = $("#foot .wrap"); if (f && !$(".he-ct", f)) { const s = document.createElement("span"); s.className = "he-ct"; s.innerHTML = ` · <a href="#/app/contact">${t("contact")}</a>`; f.append(s); }
    const n = $("#top nav"); if (!n || n.dataset.he) return; const links = $$("a[href^='#/']", n); if (links.length < 4) return; n.dataset.he = "1";
    links.forEach((a) => { const k = a.getAttribute("href").slice(2); if (["home", "learn", "videos", "talk", "review"].includes(k)) { a.classList.add("he-tab"); const s = document.createElement("span"); s.className = "he-i"; s.innerHTML = svg(k); a.prepend(s); } });
    const m = document.createElement("a"); m.href = "#/app/more"; m.className = "he-tab he-more"; m.innerHTML = `<span class="he-i">${svg("more")}</span>${t("more")}`; if (/^#\/(app|sounds|write|test|progress|settings|about)/.test(location.hash)) m.setAttribute("aria-current", "page"); n.append(m);
  }
  function more() {
    const row = (h, k, note = "") => `<a class="lesson" href="${h}"><span class="t"><b>${t(k)}</b>${note ? `<span>${esc(note)}</span>` : ""}</span><span class="st">→</span></a>`, x = status();
    $("#main").innerHTML = `<div class="wrap he-page"><h1>${t("more")}</h1><div class="card">${row("#/sounds", "sounds")}${row("#/write", "write")}${row("#/test", "tests")}${row("#/progress", "progress")}${row("#/app/videos", "manage", x.line)}${row("#/settings", "settings")}${row("#/about", "about")}${row("#/app/contact", "contact", t("contactSub"))}</div></div>`; scrollTo(0, 0);
  }
  // how to reach the maker, and the links of the app. The address stands in two parts, so that programs that collect addresses do not find it in the code.
  const MAIL = ["Hung108Phung", "gmail.com"].join("@"), pageLink = () => "https://pureeye.art/software/hindi-easy" + (vi() ? "-vi" : "");
  const contactCard = () => card("he-set he-contact", `<h2>${t("contact")}</h2><p>${esc(t("contactText"))}<br><span class="muted">Phùng Quang Hưng</span></p><p>WhatsApp: <b class="he-copy">+84 948 546 920</b><br>Email: <b class="he-copy">${MAIL}</b></p><div class="row"><a class="btn primary" href="https://wa.me/84948546920?text=${encodeURIComponent(`Hindi Easy ${HE.boot.version} (${HE.boot.platform}): `)}">${t("whats")}</a><button class="btn" data-copy="mail">${t("copyMail")}</button></div>`);
  const linkCard = () => card("he-set", `<h2>${t("links")}</h2><p>${t("appPage")}:<br><a class="he-copy" href="${pageLink()}">${pageLink().slice(8)}</a></p><div class="row"><button class="btn" data-copy="page">${t("copyLink")}</button><a class="btn" href="https://hindi.pureeye.art/">${t("site")}</a><a class="btn" href="https://pureeye.art/">${t("pure")}</a></div>`);
  function contact() { $("#main").innerHTML = `<div class="wrap he-page"><h1>${t("contact")}</h1></div>`; const c = contactCard(); $("h2", c).remove(); $("#main .wrap").append(c, linkCard()); scrollTo(0, 0); }
  addEventListener("click", async (e) => {
    const b = e.target.closest && e.target.closest("[data-copy]"); if (!b) return; const s = b.dataset.copy === "mail" ? MAIL : pageLink(), old = b.textContent; let ok = false;
    try { await navigator.clipboard.writeText(s); ok = true; } catch (_) { const x = document.createElement("textarea"); x.value = s; x.setAttribute("readonly", ""); x.style.cssText = "position:fixed;top:0;opacity:0;-webkit-user-select:text;user-select:text"; document.body.append(x); x.select(); try { ok = document.execCommand("copy"); } catch (_) {} x.remove(); b.focus({ preventScroll: true }); }
    if (ok) { b.textContent = "✓ " + t("copied"); setTimeout(() => { b.textContent = old; }, 2000); }
    else { const c = b.closest(".card"), w = $$(".he-copy", c).pop(); getSelection().selectAllChildren(w); } // not allowed here: the text is marked, so that it can be copied by hand
  });
  const card = (cls, html) => { const d = document.createElement("div"); d.className = "card " + cls; d.innerHTML = html; return d; };
  function additions() {
    const m = $("#main .wrap"), h = location.hash; if (!m) return;
    $$(".film video", m).forEach(film);
    // the reminder of the device takes the place of the reminder emails
    ["s-remind", "s-weekly", "remind"].forEach((i) => { const e = $("#" + i); if (e) { const l = e.closest("label"); l.hidden = true; } });
    ["s-hour", "hour"].forEach((i) => { const e = $("#" + i); if (e) { e.hidden = true; const l = $(`label[for="${i}"]`); if (l) l.hidden = true; } });
    if ($("#remind") && $("#remind").checked) $("#remind").checked = false;
    const tm = $("[data-mail='daily']", m); if (tm) tm.hidden = true;
    if ($("#s-remind")) { const e = $("#s-remind").closest("form"); $$("h2", e).forEach((x) => { if (/^(Emails|Thư|Email)/.test(x.textContent)) x.hidden = true; }); }
    if (h.startsWith("#/settings") && !$(".he-set", m)) { m.children[0].after(remCard(), lesCard(), vidCard()); const s = syncCard(); if (s) m.children[0].after(s); m.append(contactCard(), appCard()); }
    if (h.startsWith("#/about") && !$(".he-set", m)) m.children[0].after(appCard(), contactCard(), lesCard());
    if (h === "#/home" && !$(".he-news", m)) { const d = newsCard(); if (d) m.children[0].after(d); }
    if (h.startsWith("#/videos") && !$(".he-link", m)) { const p = document.createElement("p"); p.className = "he-link small"; p.innerHTML = `<a href="#/app/videos">${t("manage")}</a>`; m.append(p); }
    if (h === "#/home" && !$(".he-hint", m)) { const s = syncNote(); if (s) m.append(s); const r = HE.get("he_rem", null), sum = HE.sum(); if (!r && sum && sum.lessons.length) { const d = card("he-hint he-set", `<div class="todo"><div class="grow"><b>${t("remTitle")}</b><br><span class="muted">${t("remText")}</span></div><div class="row"><button class="btn" data-rem="no">${vi() ? "Không" : "No, thanks"}</button><button class="btn primary" data-rem="yes">${t("remOn")}</button></div></div>`); m.append(d); } }
  }
  const vidCard = () => { const x = status(); return card("he-set", `<h2>${t("vidsTitle")}</h2><p data-vline>${esc(x.line)}</p><a class="btn" href="#/app/videos">${t("manage")}</a>`); };
  const appCard = () => card("he-set", `<h2>${t("appTitle")}</h2><p>${esc(t("appText", HE.boot.version))}</p><div class="row"><a class="btn" href="https://hindi.pureeye.art/">${t("site")}</a><a class="btn" href="https://pureeye.art/">${t("pure")}</a></div>`);
  const syncLine = (s) => (s.needLogin ? t("syncLogin") : s.waiting ? t("syncWait", s.waiting) : t("syncOk"));
  const syncCard = () => { const s = HE.syncState(); return s && card("he-set he-sync", `<h2>${t("account")}</h2><p role="status">${esc(syncLine(s))}</p>${s.needLogin ? `<button class="btn primary" data-relog>${t("login")}</button>` : s.waiting ? `<button class="btn" data-sync>${t("syncNow")}</button>` : ""}`); };
  const syncNote = () => { const s = HE.syncState(); if (!s || !s.needLogin) return null; const d = document.createElement("div"); d.className = "note he-hint"; d.innerHTML = `${esc(t("syncLogin"))} <a href="#/settings">${t("login")}</a>`; return d; };
  addEventListener("click", async (e) => {
    const b = e.target.closest && e.target.closest("[data-sync],[data-relog]"); if (!b) return; e.stopPropagation(); b.disabled = true;
    if (b.dataset.sync !== undefined) { await HE.sync(); } else {
      const pw = await ask(HE.account().user.email, { ok: t("login"), input: true }); if (pw) { const j = await (await fetch("/api/login", { method: "POST", body: JSON.stringify({ email: HE.account().user.email, password: pw }) })).json(); if (!j.ok) { const p = $(".he-sync p"); if (p) p.textContent = j.error; b.disabled = false; return; } }
    }
    const o = $(".he-sync"), n = syncCard(); if (o && n) o.replaceWith(n);
  }, true);

  // ---------- new lessons come by themselves, and new versions of the app ----------
  const dayText = (d) => { const x = new Date(d + "T12:00:00"); return isNaN(x) ? d : x.toLocaleDateString(vi() ? "vi-VN" : "en-GB", { day: "numeric", month: "long", year: "numeric" }); };
  const when = (s) => { const d = new Date(s * 1000), same = d.toDateString() === new Date().toDateString(); return (same ? "" : d.toLocaleDateString(vi() ? "vi-VN" : "en-GB", { day: "numeric", month: "long" }) + ", ") + d.toLocaleTimeString(vi() ? "vi-VN" : "en-GB", { hour: "2-digit", minute: "2-digit" }); };
  function lesInner() {
    const L = HE.les, a = L.app, line = { looking: t("lesLooking"), loading: t("lesLoading", size(L.got), size(L.size)), mobile: t("lesMobile", size(L.size)), ready: t("lesReady"), offline: t("lesOffline"), needapp: t("lesNeedApp"), full: t("lesFull", size(L.size)) }[L.state] || (L.looked ? t("lesFresh", when(L.looked)) : t("lesNever"));
    const news = !a ? "" : a.self && L.appReady ? `<p>${esc(t("appReady", a.version))}</p><button class="btn primary" data-les="restart">${t("restart")}</button>` : `<p>${esc(t(a.self ? "appComing" : "appNew", a.version))}</p><a class="btn" href="${esc(a.url)}">${esc(t("appGet", a.version))}</a>`;
    return `<h2>${t("lesTitle")}</h2><p>${esc(t("lesText", HE.lessons().length, dayText(L.day || "")))}</p><p class="he-line" role="status">${esc(line)}</p><div class="row">${L.state === "mobile" ? `<button class="btn primary" data-les="mobile">${t("lesNow")}</button>` : `<button class="btn" data-les="look" ${["looking", "loading"].includes(L.state) ? "disabled" : ""}>${t("lesLook")}</button>`}</div><label class="check"><input type="checkbox" id="he-lesauto" ${L.auto ? "checked" : ""}><span>${t("lesAuto")}</span></label>${news ? `<h3>${t("appNewTitle")}</h3>${news}` : ""}`;
  }
  const lesCard = () => card("he-set he-les", lesInner());
  function newsCard() { // on "Today": which lessons are new, and on a phone the way to a new version
    const n = HE.get("he_news", null), a = HE.les.app, no = HE.get("he_appno", ""), names = n && n.ids.length ? HE.lessons().filter((l) => n.ids.includes(l.id)).slice(0, 5).map((l) => `<a href="#/lesson/${l.id}">${esc(l.title)}</a>`) : []; let h = "";
    if (names.length) h += `<div class="todo"><div class="grow"><b>${esc(t(n.ids.length === 1 ? "newsOne" : "newsTitle", n.ids.length))}</b><br><span class="tx">${names.join(" · ")}${n.ids.length > names.length ? " …" : ""}</span></div><button class="btn" data-les="seen">OK</button></div>`;
    if (a && !a.self && no !== a.version) h += `<div class="todo"><div class="grow"><b>${esc(t("appNew", a.version))}</b><br><span class="muted">${t("appHow")}</span></div><div class="row"><button class="btn" data-les="appno">${t("notNow")}</button><a class="btn primary" href="${esc(a.url)}">${t("download")}</a></div></div>`;
    return h && card("he-news", h);
  }
  addEventListener("click", async (e) => {
    const b = e.target.closest && e.target.closest("[data-les]"); if (!b) return; e.preventDefault(); e.stopPropagation(); const k = b.dataset.les;
    if (k === "seen") { HE.put("he_news", null); b.closest(".todo").remove(); } if (k === "appno") { HE.put("he_appno", HE.les.app.version); b.closest(".todo").remove(); }
    if (k === "seen" || k === "appno") { const c = $(".he-news"); if (c && !$(".todo", c)) c.hidden = true; return; }
    if (k === "restart") { b.disabled = true; await HE.saveNow(); if (!(await call("update_now"))) b.disabled = false; return; }
    b.disabled = true; const s = await call("lessons_look", { mobile: k === "mobile" }); if (s) HE.onLessons(s);
  }, true);
  addEventListener("change", (e) => { if (e.target.id === "he-lesauto") { HE.les.auto = e.target.checked; call("lessons_auto", { on: e.target.checked }); } }, true);
  // the change to new lessons happens between two things, never inside a lesson, a test or a review
  let touched = performance.now(), changing = false; for (const k of ["pointerdown", "keydown", "wheel", "touchmove"]) addEventListener(k, () => { touched = performance.now(); }, { capture: true, passive: true });
  const calm = () => /^(#\/(home|learn(\/\d+)?|talk|videos|progress|about|settings|app\/\w+)?)?$/.test(location.hash) && !$("#he-welcome") && !$(".he-ask") && !document.hidden && ![...document.querySelectorAll("video,audio")].some((m) => !m.paused) && !/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || "");
  async function change() { if (changing || HE.les.state !== "ready" && !HE.les.ready || !calm()) return; changing = true; await HE.saveNow(); if (await call("lessons_apply")) location.reload(); else changing = false; }
  HE.change = change; addEventListener("hashchange", () => setTimeout(change, 50)); setInterval(() => { if (performance.now() - touched > 5000) change(); }, 5000);
  addEventListener("online", () => setTimeout(async () => { if (HE.les.auto && HE.les.state === "offline") { const s = await call("lessons_look", { mobile: false }); if (s) HE.onLessons(s); } }, 4000));
  async function started() { // after every start: say that these lessons run, and find out which ones are new
    for (let i = 0; i < 100 && !($("#he-welcome") || ($("#main").innerText || "").trim().length > 40); i++) await new Promise((r) => setTimeout(r, 200));
    const ids = HE.lessons().map((l) => l.id); if (HE.broken || ids.length < 84 || !$("#top nav, #he-welcome, #main .btn")) { console.error("not running", HE.broken); await new Promise((r) => setTimeout(r, 1500)); return call("lessons_bad"); }
    await call("lessons_ok"); const s = await call("lessons_state"); if (s) HE.onLessons(s);
    const was = HE.get("he_ids", null); if (was) { const add = ids.filter((x) => !was.includes(x)); if (add.length) { const o = HE.get("he_news", null); HE.put("he_news", { ids: [...new Set([...(o ? o.ids : []), ...add])] }); HE.redraw(); } } if (!was || was.length !== ids.length || was.some((x, i) => x !== ids[i])) HE.put("he_ids", ids);
  }

  // ---------- reminder ----------
  HE.sum = () => (HE.account() ? HE.accountSummary() : HPGuest.exists() ? HPGuest.call("/state").summary : null);
  function notes() {
    const r = HE.get("he_rem", null); if (!r || !r.on) return []; const [h, m] = r.time.split(":").map(Number), s = HE.sum(), out = [], now = Date.now();
    for (let i = 0; i < 14; i++) { const d = new Date(); d.setDate(d.getDate() + i); d.setHours(h, m, 0, 0); if (d.getTime() < now + 5000 || (i === 0 && s && s.studiedToday)) continue; const first = i === (s && s.studiedToday ? 1 : 0); out.push({ at: d.getTime(), title: t("n1"), body: first && s && s.streak > 1 ? t("n3", s.streak) : first && s && s.due > 0 ? t("n4", s.due) : t("n2") }); }
    return out;
  }
  let planned = "";
  async function plan(askFirst) { const n = notes(), key = JSON.stringify(n); if (key === planned && !askFirst) return true; const ok = await call("remind", { notes: n, ask: !!askFirst }); if (ok) planned = key; return ok; }
  HE.plan = plan; HE.notes = notes;
  function remCard() {
    const r = HE.get("he_rem", { on: false, time: "18:00" });
    return card("he-set he-rem", `<h2>${t("remTitle")}</h2><p class="muted">${t("remText")}</p><label class="check"><input type="checkbox" id="he-on" ${r && r.on ? "checked" : ""}><span>${t("remOn")}</span></label><label for="he-time">${t("remTime")}</label><input type="time" id="he-time" value="${(r && r.time) || "18:00"}"><p class="he-line" role="status" data-remmsg></p>`);
  }
  async function setRem(on, time) { HE.put("he_rem", { on, time }); const hint = on && setTimeout(() => { const m = $("[data-remmsg]"); if (m) m.textContent = t("remAsk"); }, 1500), ok = await plan(on), msg = $("[data-remmsg]"); clearTimeout(hint); if (on && !ok) { HE.put("he_rem", { on: false, time }); if ($("#he-on")) $("#he-on").checked = false; } if (msg) msg.textContent = !on ? t("remOff") : ok ? t("remOk", time) : t("remNo"); return ok; }
  addEventListener("change", (e) => { if (e.target.id === "he-on" || e.target.id === "he-time") setRem($("#he-on").checked, $("#he-time").value || "18:00"); }, true);
  addEventListener("click", async (e) => { const b = e.target.closest && e.target.closest("[data-rem]"); if (!b) return; e.stopPropagation(); if (b.dataset.rem === "no") HE.put("he_rem", { on: false, time: "18:00" }); else await setRem(true, "18:00"); const c = b.closest(".card"); c.innerHTML = `<p>${b.dataset.rem === "no" ? t("remOff") : HE.get("he_rem", {}).on ? t("remOk", "18:00") : t("remNo")} <a href="#/settings">${t("settings")}</a></p>`; }, true);
  setTimeout(() => plan(), 4000); addEventListener("hashchange", () => setTimeout(plan, 1500)); document.addEventListener("visibilitychange", () => { if (document.hidden) plan(); });

  // ---------- first start ----------
  function welcome() {
    const s = sums(HE.videos.items), n = HE.lessons().length; let w = $("#he-welcome");
    if (!w) { w = document.createElement("div"); w.id = "he-welcome"; document.body.append(w); document.body.classList.add("he-open"); }
    w.innerHTML = `<div class="wrap"><div class="row langs"><button class="btn sm ${vi() ? "" : "primary"}" data-lang="en" lang="en">English</button><button class="btn sm ${vi() ? "primary" : ""}" data-lang="vi" lang="vi">Tiếng Việt</button></div>
      <p class="he-logo" lang="hi">हिंदी</p><h1>${t("welcome")}</h1><p>${t("ready", n)}</p><p><button class="btn primary big-btn" data-go="1">${t("startLearning")}</button></p><p class="he-login"><button class="linkb" data-go="login">${t("haveAccount")}</button></p><div class="card"><h2>${t("vidsTitle")}</h2><p>${t(HE.metered ? "vidsIntro0" : "vidsIntro", s.n)}</p><div data-box></div></div></div>`; paint();
  }
  addEventListener("click", (e) => { const b = e.target.closest && e.target.closest("[data-go]"); if (!b) return; e.stopPropagation(); HE.put("he_welcomed", 1); $("#he-welcome").remove(); document.body.classList.remove("he-open"); pill(); scrollTo(0, 0); const g = $("[data-guest]"); if (b.dataset.go === "login") location.hash = "#/login"; else if (g) g.click(); }, true); // one press and the learning starts, no second start page
  new MutationObserver(() => { if ($("#he-welcome")) welcome(); planned = ""; }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  // ---------- pages of the app come before the website's router ----------
  addEventListener("hashchange", (e) => { const p = location.hash; if (p.startsWith("#/offline")) { e.stopImmediatePropagation(); return location.replace("#/app/videos"); } if (!p.startsWith("#/app/")) return pill(); e.stopImmediatePropagation(); const x = $("#top nav a[aria-current]"); if (x) x.removeAttribute("aria-current"); const mm = $(".he-more"); if (mm) mm.setAttribute("aria-current", "page"); (p === "#/app/videos" ? manage : p === "#/app/contact" ? contact : more)(); pill(); });
  HE.listeners.push((what, ids) => {
    if (what === "videos") { paint(); const l = $("[data-vline]"); if (l) l.textContent = status().line; $$(".film video").forEach((v) => film(v)); }
    if (what === "lessons") { const o = $(".he-les"), f = document.activeElement, a = o && o.contains(f) && f.dataset.les; if (o) { o.innerHTML = lesInner(); if (a) { const b = $("[data-les]", o); if (b) b.focus({ preventScroll: true }); } } if (location.hash === "#/home" && !$(".he-news")) additions(); }
    if (what === "sync") { const o = $(".he-sync"), n = o && syncCard(); if (n) o.replaceWith(n); }
  });
  new MutationObserver(() => { nav(); additions(); }).observe($("#main"), { childList: true, subtree: true });
  new MutationObserver(nav).observe($("#top"), { childList: true });
  addEventListener("online", () => $$(".film video").forEach(film)); addEventListener("offline", () => $$(".film video").forEach(film));
  if (HE.boot.test) { const s = document.createElement("script"); s.src = "/_test/run.js"; addEventListener("load", () => document.head.append(s)); } // only in test builds
  if (location.hash.startsWith("#/app/")) history.replaceState(null, "", "#/home");
  addEventListener("load", async () => {
    started(); call("videos_state").then((s) => s && HE.onVideos(s));
    if (!HE.get("he_welcomed", 0)) { // the page comes at once; the slow answers only renew it, and only while it is still open
      const again = () => { if ($("#he-welcome")) welcome(); }; welcome(); await metered(); again(); const s = await call("videos_refresh"); if (s) { HE.onVideos(s); again(); } if (!HE.boot.quiet) await call("videos_start", { ids: [], mobile: false }); }
    else pill();
  });
})();

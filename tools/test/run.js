/* Uses the app like a person and reports what works. Only in test builds. HE_PLAN (comma list) says which parts run; each start of the app does one part. */
(async () => {
  const HE = window.HE, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const say = (l) => HE.invoke("report", { line: l }), ctl = (what, value = null) => HE.invoke("control", { what, value });
  let bad = 0, good = 0; const ok = (name, c, more = "") => { c ? good++ : bad++; return say(`${c ? "PASS" : "FAIL"} ${name}${more !== "" ? "  (" + more + ")" : ""}`); };
  const until = async (f, ms = 8000, step = 40) => { const t = performance.now(); for (;;) { let v; try { v = await f(); } catch {} if (v) return v; if (performance.now() - t > ms) return null; await sleep(step); } };
  const shot = async (n) => { await sleep(500); await say("SHOT " + n); if (HE.boot.platform === "ios") { for (let i = 0; i < 100 && (await ctl("ack")) !== n; i++) await sleep(250); } else await sleep(HE.boot.platform === "linux" || HE.boot.platform === "windows" ? 1300 : 3500); };
  const go = async (h, f = () => true) => { if (location.hash === h) dispatchEvent(new HashChangeEvent("hashchange")); else location.hash = h; await sleep(60); return until(f, 5000); };
  const txt = (s = "#main") => ($(s) ? $(s).innerText : ""), click = (s) => { const e = typeof s === "string" ? $(s) : s; if (!e) throw new Error("no " + s); e.click(); };
  const realDate = Date; const travel = (days) => { const add = days * 86400000; window.Date = class extends realDate { constructor(...a) { if (a.length) super(...a); else super(realDate.now() + add); } static now() { return realDate.now() + add; } }; };
  const T0 = Number(localStorage.getItem("he_test_days") || 0); if (T0) travel(T0);
  const errors = []; addEventListener("error", (e) => { if (e.message) errors.push(e.message + " " + (e.filename || "").split("/").pop() + ":" + e.lineno + " at " + location.hash + " " + Math.round(performance.now() / 1000) + " s" + (e.error ? " " + String(e.error.stack || e.error).slice(0, 200) : "")); }); addEventListener("unhandledrejection", (e) => errors.push("promise " + (e.reason && e.reason.message || e.reason)));
  const all = HE.lessons();
  const net = (q) => ctl("get", q);
  const vids = () => HE.videos.items, have = () => vids().filter((v) => v.have).length;

  // one lesson from the first page to the result
  async function lesson(id, { wrong = 0, shots = false } = {}) {
    await go("#/lesson/" + id, () => $("#main h1") && HE_L() && HE_L().l.id === id); const L = HE_L(), seen = [];
    for (let n = 0; n < 40 && L.steps[L.step] !== "practice"; n++) {
      const s = L.steps[L.step]; if (!seen.includes(s)) { seen.push(s); if (txt().length < 60) throw new Error(id + " empty step " + s); if (shots) await shot(`lesson-${id}-${s}`); }
      if ($("[data-act]") && !seen.includes("act")) { seen.push("act"); click("[data-act]"); for (let k = 0; k < 60 && !$("[data-chat='again']"); k++) click($("[data-chat='show']") || $("[data-chat='next']")); if (!$("[data-chat='again']")) throw new Error(id + " chat has no end"); }
      if (s === "chat" && !seen.includes("chatted")) { seen.push("chatted"); for (let k = 0; k < 60 && !$("[data-chat='again']"); k++) click($("[data-chat='show']") || $("[data-chat='next']")); if (shots) await shot(`lesson-${id}-chat-end`); }
      if (s === "write" && !seen.includes("wrote")) { seen.push("wrote"); $("#pf0").value = L.l.fill[0].a[0]; click("[data-p='check']"); if (!$("#pr0 .good")) throw new Error(id + " a right sentence is not accepted"); if (L.l.task) click("[data-p='model']"); }
      if (s === "translate" && !seen.includes("compared")) { seen.push("compared"); click("[data-p='cmp']"); if (!$(".penfb .note")) throw new Error(id + " no translation to compare"); }
      if (s === "read" && L.l.paras && !seen.includes("long")) { seen.push("long"); click("[data-longtr]"); if (!$$(".ltr").every((e) => !e.hidden)) throw new Error(id + " no translation beside the text"); }
      click($("[data-letter='1']") || $("[data-step='1']")); await sleep(5);
    }
    let q = 0; while (HE_L() === L && L.qs && L.qs[L.qi] && q++ < 60) {
      const x = L.qs[L.qi], miss = wrong-- > 0; if (shots && q <= 3) await shot(`practice-${id}-${x.type}-${q}`);
      if (x.type === "mc") click($$(".opt")[x.options.findIndex((o) => o.ok !== miss)]);
      else { const words = x.answer.split(" "); if (miss) words.reverse(); for (const w of words) click($$("#bank .tile").find((b) => b.textContent === w)); click("[data-check]"); }
      const right = $("#fb .good"); if (!!right === miss && !(miss && x.type === "build")) throw new Error(`${id} question ${q}: ${x.prompt}`); click("[data-nextq]"); await sleep(2);
    }
    if (!(await until(() => $("[data-again]"), 6000))) throw new Error(id + " no result page"); return { seen, text: txt() };
  }
  const play = (path) => new Promise((done) => { const a = new Audio(path); a.muted = false; const t = setTimeout(() => done("no sound event"), 6000); a.onplaying = () => { clearTimeout(t); a.pause(); done(""); }; a.onerror = () => { clearTimeout(t); done("error " + (a.error && a.error.code)); }; a.play().catch((e) => { clearTimeout(t); done(e.name); }); });

  const begin = async () => { if ($("[data-go]")) click("[data-go]"); if (!(await until(() => location.hash === "#/home", 3000))) { await go("#/"); await until(() => $("[data-guest]")); click("[data-guest]"); await until(() => location.hash === "#/home"); } };

  const parts = {
    async first() { // the very first start
      ok("welcome page is shown", await until(() => $("#he-welcome h1"))); ok("free space is shown", HE.videos.free > 0, HE.videos.free); await shot("welcome-en");
      click("#he-welcome [data-lang='vi']"); ok("Vietnamese welcome", await until(() => /Chào mừng/.test($("#he-welcome").innerText))); await shot("welcome-vi"); click("#he-welcome [data-lang='en']"); await until(() => /Welcome/.test($("#he-welcome").innerText));
      click("[data-go]"); ok("welcome page closes", !$("#he-welcome")); ok("learning starts without an account", await until(() => location.hash === "#/home" && /Namaste/.test(txt()))); await shot("home-new");
      if (HE.boot.site && await until(() => HE.videos.state === "mobile", 6000)) { // a phone with mobile data only: nothing may be loaded before the person says yes
        await go("#/app/videos", () => $("[data-v='mobile']")); ok("mobile data: the app asks before it loads videos", have() === 0 && /mobile data/.test(txt())); await shot("mobile-data"); click("[data-v='mobile']"); ok("mobile data: after yes the videos come", await until(() => have() > 0, 60000)); await go("#/home"); }
      if (HE.boot.site) { ok("all videos come down", await until(() => HE.videos.state === "idle" && have() === vids().length, 240000, 300), `${have()} of ${vids().length}`); }
    },
    async lessons() {
      if (!HPGuest.exists() && !HE.account()) await begin();
      let n = 0, t = performance.now(); const types = new Set(), sent = {}, call0 = HPGuest.call; HPGuest.call = (p, b) => { if (p === "/lesson/complete") sent[b.id] = b.cards; return call0(p, b); };
      for (const l of all) { try { const r = await lesson(l.id); r.seen.forEach((s) => types.add(s)); if (!/100%/.test(r.text)) throw new Error(l.id + ": " + r.text.slice(0, 60)); n++; } catch (e) { await say("  problem " + e.message); } }
      ok("every lesson from start to result", n === all.length, `${n} of ${all.length}, ${Math.round((performance.now() - t) / 1000)} s`); ok("all kinds of steps were seen", ["intro", "letters", "words", "say", "chat", "peek", "read", "grammar", "act", "translate", "write", "long"].every((x) => types.has(x)), [...types].join(" "));
      HPGuest.call = call0; const other = Object.keys(sent).filter((id) => JSON.stringify(sent[id]) !== JSON.stringify(HE.lessonCards(id))); ok("the app knows the cards of every lesson", Object.keys(sent).length === all.length && !other.length, `${Object.keys(sent).length} lessons, different: ${other.slice(0, 5)}`);
      await go("#/home", () => txt().includes(all.length)); ok("Today shows all finished lessons", new RegExp(`^${all.length}\\s*/\\s*${all.length}`, "m").test(txt())); await shot("home-done");
      const r = await lesson("q1", { wrong: 6 }); ok("too many mistakes: not finished", /Almost there/.test(r.text)); 
    },
    async shots() { for (const id of ["q1", "s02", "c03", "a03", "r01", "k01", "w01", "x01", "y01"]) { try { await lesson(id, { shots: true }); } catch (e) { ok("pictures of " + id, false, e.message); } } await shot("result"); },
    async sound() {
      const man = await (await fetch("/audio/manifest.json")).json(), files = Object.values(man.clips).flatMap((c) => ["n", "f", "m"].filter((v) => c[v]).map((v) => `/audio/${v}/${c.id}.mp3`)); let miss = 0;
      for (let i = 0; i < files.length; i += 40) (await Promise.all(files.slice(i, i + 40).map((f) => fetch(f).then(async (r) => r.ok && (await r.arrayBuffer()).byteLength > 500).catch(() => false)))).forEach((x) => { if (!x) miss++; });
      ok("every recorded voice is inside the app", miss === 0, `${files.length} recordings, ${miss} missing`);
      let e = []; for (const f of [files[0], files[500], files[1500], files[files.length - 1]]) { const r = await play(f); if (r) e.push(r); } if (e.length && HE.boot.platform === "linux") await say("  note: this test computer cannot play mp3: " + e[0]); else ok("recordings play", !e.length, e.join(", "));
      let none = new Set(), some = 0; for (const l of all) for (const x of (l.raw.dialogue || l.raw.lines || [])) { const d = HP.sayText(x.split("|")[1]); man.clips[d] ? some++ : none.add(d); } ok("sentences of the lessons have a voice", some > 300, `${some} with, ${none.size} without a recording`);
      await go("#/lesson/c01", () => $("[data-say]")); click("[data-say]"); await sleep(300); click("[data-say][data-slow]"); await sleep(300); ok("listen buttons", !errors.length, errors.join("; "));
      await go("#/sounds", () => $("[data-pair]")); click("[data-pair]"); await until(() => $("[data-hear]")); click("[data-hear='0']"); ok("sounds page", await until(() => $("[data-hearnext]"))); await shot("sounds");
    },
    async tests() { // the practice papers
      await go("#/test", () => $$("#main .card").length > 2); await shot("tests"); const T1 = HP.tests[0], id = T1.id, part = (k) => go(`#/test/${id}/${k}`, () => $("[data-t='finish']"));
      await part("q"); $$(".tq").forEach((q) => click($("[data-o='0']", q))); await shot("test-part"); click("[data-t='finish']"); ok("practice test: all right answers count", await until(() => /^20 \/ 20/.test($("#tsum").textContent)), txt("#tsum"));
      await part("s"); T1.s.forEach((q, i) => { const e = $("#s" + i); e.value = q.a[0]; e.dispatchEvent(new Event("input", { bubbles: true })); }); click("[data-t='finish']"); ok("practice test: written answers", await until(() => /^30 \/ 30/.test($("#tsum").textContent)), txt("#tsum"));
      await part("l"); click("[data-t='finish']"); ok("the app asks when answers are missing", await until(() => $(".he-ask .primary"))); await shot("test-question"); click(".he-ask .primary"); ok("and goes on after a yes", await until(() => $("#tsum"))); await part("r"); click("[data-t='finish']"); await until(() => $(".he-ask .primary")); click(".he-ask .primary"); await until(() => $("#tsum")); await go(`#/test/${id}`, () => /See|Next/.test(txt())); ok("the answers are kept", JSON.parse(localStorage.getItem("hp_test"))[id].done.q === 1);
    },
    async hear() { // the speaking check: a recording goes to the website and comes back as text (here from a stand-in)
      ok("microphone check is offered", HPHear.can(), HPHear.can() ? "" : "this system does not offer recording"); const heard = await HPHear.ask(new Blob([new Uint8Array(90000)], { type: "audio/wav" })).catch((e) => "error " + e.message); ok("the recording is understood, without an account", heard === "मेरा नाम लान है", heard); ok("and compared", HPHear.compare("मेरा नाम लान है।", heard).score > 0.95 && HPHear.compare("आप कैसे हैं?", heard).score < 0.6);
      await net("/__set?down=1").catch(() => {}); const e = await HPHear.ask(new Blob([new Uint8Array(900)])).catch((x) => x.message); await net("/__set?down=0"); ok("without internet it says so", e === "off", e); await go("#/lesson/c01", () => $("[data-mic]") || !HPHear.can()); if (HPHear.can()) { click("[data-mic]"); await until(() => $(".heard")); await shot("hear"); }
    },
    async update() { // new lessons come while the app is open; this part goes on after each reload of the page
      const st = Number(localStorage.getItem("he_test_up") || 0), step = (n) => localStorage.setItem("he_test_up", n), S0 = await HE.invoke("lessons_state"), base = Number(localStorage.getItem("he_test_base") || S0.n), les = (k) => net("/__set?les=" + k), wait = () => sleep(180000); localStorage.setItem("he_test_base", base);
      if (st === 0) { ok("the lessons of the app itself", S0.n === base && !HE.lessons().some((l) => l.id === "m00")); await go("#/lesson/q1", () => $("[data-step='1']")); step(1); await net("/__set?cut=1500000&les=2"); const a = await HE.invoke("lessons_look", { mobile: true }); ok("connection lost inside the pack", a.state === "offline", a.state); const part = (await ctl("lessons")).find((f) => /pack\.part/.test(f[0]) && f[1] > 100000); const b = await HE.invoke("lessons_look", { mobile: true }); ok("it goes on from there", b.state === "ready" && part && (await net("/__log")).some((l) => /lessons-.*pack/.test(l[1]) && l[2] === `bytes=${part[1]}-`), b.state + " " + (part && part[1])); HE.onLessons(b);
        await sleep(7000); ok("an open lesson is not disturbed", location.hash === "#/lesson/q1" && (await HE.invoke("lessons_state")).n === base); await go("#/settings", () => $(".he-les")); return wait(); }
      if (st === 1) { ok("the new lessons are in use", S0.n === base + 2, S0.n); ok("one lesson more, one with a new title", HE.lessons().some((l) => l.id === "m00") && HE.lessons().find((l) => l.id === "m01").title === "My childhood, new title"); ok("they report that they run", await until(async () => (await HE.invoke("lessons_state")).ok, 20000)); await go("#/home", () => $(".he-news")); ok("Today names the new lesson", /A brand new lesson/.test(txt(".he-news")), txt(".he-news").slice(0, 80)); await shot("news"); const r = await lesson("m00"); ok("the new lesson can be learned", /100%/.test(r.text)); ok("progress is still there", HE.sum() && HE.sum().lessons.length >= 1); await go("#/settings", () => $(".he-les")); $(".he-les").scrollIntoView(); await shot("lessons-card");
        step(2); await les(3); const a = await HE.invoke("lessons_look", { mobile: true }); ok("the broken lessons arrive too", a.state === "ready", a.state); HE.onLessons(a); await go("#/home"); return wait(); }
      if (st === 2) { if (S0.n === base + 3) return wait(); ok("lessons that do not run are taken back", S0.n === base + 2 && (S0.again || S0.bad.includes(base + 3)), JSON.stringify([S0.n, S0.again, S0.bad])); ok("and everything works again", HE.lessons().some((l) => l.id === "m00") && (await go("#/learn", () => $$("#main .lesson").length > 3))); const a = await HE.invoke("lessons_look", { mobile: true }); ok("they are not taken again now", a.state === "idle" && !a.ready, a.state); step(3); await HE.saveNow(); return; }
    },
    async updateagain() { // a new start: the lessons that failed once get one more chance, and fail again
      const S0 = await HE.invoke("lessons_state"), base = Number(localStorage.getItem("he_test_base")); if (S0.n === base + 3) return sleep(180000); { ok("after the second failure they are never taken again", S0.n === base + 2 && S0.bad.includes(base + 3) && !S0.again, JSON.stringify([S0.n, S0.bad])); const a = await HE.invoke("lessons_look", { mobile: true }); ok("also not when the app looks again", a.state === "idle" && !a.ready, a.state); await net("/__set?corrupt=1&les=4"); const b = await HE.invoke("lessons_look", { mobile: true }); ok("wrong bytes are noticed, the pack comes again", b.state === "ready", b.state); await HE.saveNow(); }
    },
    async updated() { // a new start of the app: the lessons that were ready are used from the first moment
      const S0 = await HE.invoke("lessons_state"), base = Number(localStorage.getItem("he_test_base")); ok("after a new start the newest lessons are there", S0.n === base + 4 && HE.lessons().find((l) => l.id === "m01").title === "My childhood, once more", S0.n); ok("they run", await until(async () => (await HE.invoke("lessons_state")).ok, 20000)); await sleep(500); const f = await ctl("lessons"); ok("only what is needed stays on the device", f.filter((x) => /^\d+\.json$/.test(x[0])).length === 1 && !f.some((x) => /part/.test(x[0]) && x[1] > 0), JSON.stringify(f)); const man = await (await fetch("/audio/manifest.json")).json(), c = Object.values(man.clips).find((x) => x.f); ok("old recordings are still inside", (await fetch(`/audio/f/${c.id}.mp3`)).ok);
      if (HE.boot.platform !== "ios") { ok("a new version of the app is announced", await until(() => HE.les.app && HE.les.app.version === "9.9.9", 15000), JSON.stringify(HE.les.app)); await go("#/home"); await sleep(400); await shot("app-news"); }
    },
    async updatetake() { // the job that publishes lessons: the app takes the new pack like every app will; the page loads itself again and this part begins once more
      const want = (await net("/lessons/latest.json")).n, S0 = await HE.invoke("lessons_state"); if (S0.n !== want) { await say(`  lessons ${S0.n}, waiting for ${want}`); if ($("#he-welcome")) await begin(); await go("#/home"); await until(async () => /needapp|idle|full/.test(HE.les.state) && HE.les.looked, 120000); if (HE.les.state !== "ready" && !HE.les.ready) return ok("the new lessons are taken", false, HE.les.state); return sleep(120000); }
      ok("the new lessons are in use", S0.n === want, `${S0.n}, ${all.length} lessons`); ok("they report that they run", await until(async () => (await HE.invoke("lessons_state")).ok, 20000)); await go("#/home"); await shot("home");
    },
    async updateapp() { // a new version of the app is loaded, checked and put in place
      if ($("#he-welcome")) await begin(); await net("/__set?les=4"); await HE.invoke("lessons_look", { mobile: true }); ok("the new version of the app is ready", await until(() => HE.les.appReady, 90000), JSON.stringify(HE.les.app)); await go("#/settings", () => $("[data-les='restart']")); $(".he-les").scrollIntoView(); await shot("app-ready"); await say("restarting as the new version"); await HE.saveNow(); await HE.invoke("update_now"); await sleep(20000);
    },
    async video() {
      const id = have() ? vids().find((v) => v.have && !v.long).id : null; if (!id) return ok("a video is on the device", false);
      const pick = HE.has("q1") ? "q1" : id; await go("#/lesson/" + pick, () => $(".film video")); const v = $(".film video"); v.muted = true;
      ok("video opens", await until(() => v.readyState >= 1, 10000), `${pick} ${v.videoWidth}x${v.videoHeight}, ${Math.round(v.duration)} s${v.error ? ", error " + v.error.code : ""}${HE.blobVideo ? ", whole file" : ""}`);
      await v.play().catch((e) => say("  play: " + e.name)); ok("video plays", await until(() => v.currentTime > 0.5, 10000), v.currentTime.toFixed(1)); 
      ok("both subtitles are in the player", await until(() => v.textTracks.length >= 2, 6000), v.textTracks.length); await sleep(900); for (const [i, tr] of [...v.textTracks].entries()) { tr.mode = "showing"; ok(`subtitles ${tr.language}`, await until(() => tr.cues && tr.cues.length > 3, 6000), tr.cues ? tr.cues.length + " lines: " + tr.cues[0].text.slice(0, 40) : "none"); if (i < v.textTracks.length - 1) tr.mode = "disabled"; }
      const jumps = []; let okj = true; for (const f of [0.6, 0.15, 0.85, 0.4]) { const to = v.duration * f, t0 = performance.now(); v.currentTime = to; okj = !!(await until(() => !v.seeking && Math.abs(v.currentTime - to) < 3, 25000)) && okj; jumps.push(((performance.now() - t0) / 1000).toFixed(1) + " s"); await sleep(400); } ok("jump inside the video, four times", okj, jumps.join(", ") + (v.error ? ", error " + v.error.code : "")); await sleep(700); v.pause(); await shot("video");
    },
    async store() { // pictures for the stores, in both languages, after two weeks of learning
      if (await until(() => $("[data-go]"), 4000)) await begin(); // the iPhone shows the welcome page a moment later
      const ids = "q1 q2 s01 s02 q3 s03 s04 q4 s05 s06 s07 q5 c01 c02".split(" "); for (let i = 0; i < ids.length; i++) { travel(i - ids.length); await lesson(ids[i], { wrong: i % 3 ? 1 : 0 }); } travel(0);
      for (const lg of ["en", "vi"]) {
        await go("#/settings", () => $("#lang")); $("#lang").value = lg; $("#prefs").requestSubmit(); await until(() => document.documentElement.lang === lg); await sleep(500); const s = (n) => shot(`store-${lg}-${n}`), down = async (q) => { const e = $(q); if (e) { e.scrollIntoView({ block: "start", behavior: "instant" }); scrollBy({ top: -90, behavior: "instant" }); } await sleep(2600); };
        await go("#/home"); await sleep(2600); await s("1-today"); await go("#/lesson/c03", () => $(".line")); await down(".line"); await s("2-arrows"); await go("#/lesson/s05", () => $("[data-step='1']")); click("[data-step='1']"); await sleep(300); scrollTo(0, 0); await sleep(2300); await s("3-letters");
        await go("#/lesson/q3", () => $("[data-step='1']")); click("[data-step='1']"); for (let k = 0; k < 4; k++) { const b = $("[data-chat='show']") || $("[data-chat='next']"); if (b) click(b); await sleep(300); } await sleep(2300); await s("4-conversation");
        await go("#/review", () => $("[data-show]")); click("[data-show]"); await sleep(2600); await s("5-review"); await go("#/talk"); await sleep(400); await s("6-talk"); await go("#/lesson/k01", () => $(".film")); await sleep(1500); await s("7-video"); await go("#/progress"); await sleep(300); await s("8-progress");
      }
      ok("store pictures", true);
    },
    async back() { // the back button of the phone (the runner presses it when it reads BACK)
      await go("#/home"); await go("#/learn"); await go("#/lesson/q1"); await say("BACK"); ok("back button: from the lesson to the list", await until(() => location.hash === "#/learn", 8000), location.hash); await sleep(1500); await say("BACK"); ok("back button: to Today", await until(() => location.hash === "#/home", 8000), location.hash);
    },
    async record() {
      await go("#/sounds", () => $("[data-pair]")); click("[data-pair]"); await until(() => $("[data-rec]")); click("[data-rec]"); const on = await until(() => /Stop/.test($("[data-rec]").textContent), 15000); await sleep(1500); if (on) click("[data-rec]"); ok("record yourself", on && (await until(() => $("[data-mine]"), 8000)), on ? "" : "no microphone here: " + ($("#toast") || {}).textContent); await shot("record");
    },
    async longvideo() { // the long video lessons, which came after this version of the app
      await go("#/videos", () => $(".vcard") || /being made/.test(txt())); const n = $$(".vcard").length; ok("long lessons appear without a new app", n === 2, n); if (!n) return; ok("their covers are there", await until(() => $$(".vcard img").every((i) => i.complete && i.naturalWidth > 0))); await shot("videos-long");
      await go("#/videos/f01", () => $("#longv")); const v = $("#longv"); v.muted = true; ok("long lesson opens", await until(() => v.readyState >= 1, 10000), Math.round(v.duration) + " s"); $$("[data-seek]")[1].click(); ok("jump to a part", await until(() => v.currentTime > 9.5 && !v.seeking, 8000), v.currentTime.toFixed(1)); v.pause(); await shot("video-long");
    },
    async review() {
      await go("#/review", () => /Nothing due|\d+ left/.test(txt())); travel(1); const s = HE.sum(); ok("cards are due the next day", s.due > 20, s.due); await go("#/review", () => $("[data-show]")); await shot("review-front");
      for (let i = 0; i < 8; i++) { click("[data-show]"); if (i === 0) { await until(() => $("[data-grade]")); await shot("review-back"); } const g = [2, 0, 1, 3, 2, 2, 2, 2][i]; click(`[data-grade='${g}']`); await sleep(30); }
      const s2 = HE.sum(); ok("answers move the cards", s2.due < s.due && s2.week.reviews >= s.week.reviews + 8, `${s.due} -> ${s2.due}`); travel(T0);
    },
    async pages() {
      for (const [h, re] of [["#/learn", /Lessons/], ["#/talk", /Surprise me/], ["#/write", /Write by hand/], ["#/test", /Test yourself/], ["#/progress", /What you have learned/], ["#/videos", /Video lessons/], ["#/settings", /Daily reminder/], ["#/about", /About this app/], ["#/offline", /Videos on this device/], ["#/app/more", /Videos on this device/], ["#/app/videos", /Check all files/]]) { await go(h, () => re.test(txt())); ok("page " + h, re.test(txt())); await shot("page-" + h.slice(2).replace("/", "-")); }
      ok("links to both websites", $$("#main a").length > 0 && (await go("#/about", () => $("a[href='https://hindi.pureeye.art/']"))) && $("a[href='https://pureeye.art/']")); ok("credits of the voices", /Wikimedia Commons/.test(txt()) && /OmniVoice/.test(txt()) && /CC BY-NC/.test(txt()));
      await go("#/settings", () => $("#lang")); $("#lang").value = "vi"; $("#prefs").requestSubmit(); ok("change to Vietnamese", await until(() => /Cài đặt/.test(txt()) && document.documentElement.lang === "vi"));
      for (const [h, re] of [["#/home", /Hôm nay|Ôn/], ["#/learn", /Bài/], ["#/lesson/c03", /[ăâđêôơư]/], ["#/app/more", /Thêm/], ["#/app/videos", /Kiểm tra tất cả tệp/], ["#/settings", /Nhắc học mỗi ngày/], ["#/about", /Về ứng dụng này/]]) { await go(h, () => re.test(txt())); ok("Vietnamese " + h, re.test(txt())); await shot("vi-" + h.slice(2).replace("/", "-")); }
      const m = [...(window.__miss || [])].filter((x) => x.length > 2 && !/^(Hindi Easy|English|Tiếng Việt|pureeye|\d)/.test(x)); await say("  texts without Vietnamese: " + JSON.stringify(m.slice(0, 40)));
      $("#lang") || (await go("#/settings", () => $("#lang"))); $("#lang").value = "en"; $("#prefs").requestSubmit(); ok("back to English", await until(() => /Settings/.test(txt()) && document.documentElement.lang === "en"));
    },
    async reminder() {
      await go("#/settings", () => $("#he-on")); $("#he-time").value = "19:30"; $("#he-on").checked = true; $("#he-on").dispatchEvent(new Event("change", { bubbles: true }));
      const r = await until(() => /press Allow/.test($("[data-remmsg]").textContent) ? "" : $("[data-remmsg]").textContent, 170000), n = HE.notes(); ok("reminder can be switched on", /19:30/.test(r || ""), r); ok("reminders for the next two weeks", n.length >= 13 && n.every((x) => x.at > Date.now()), n.length + ", first " + new Date(n[0].at).toString().slice(0, 21)); await say("  texts: " + n[0].title + " / " + n[0].body); await shot("reminder");
    },
    async soon() { const ok1 = await HE.invoke("remind", { notes: [{ at: Date.now() + 15000, title: "Time for a little Hindi", body: "Ten minutes today are enough." }], ask: true }); ok("a reminder in 15 seconds is accepted", ok1); await say("NOTIFY"); await sleep(28000); await shot("notification"); if (HE.boot.platform === "macos") { const n = await ctl("notes"); ok("the Mac has shown the reminder", n.shown >= 1, JSON.stringify(n)); } },
    async edges() { // iPhone: the camera hole must not stand on the text, also when the phone lies on its side
      await go("#/home"); await sleep(3000); const d = document.createElement("div"); d.style.cssText = "position:fixed;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)"; document.body.append(d); const c = getComputedStyle(d), v = ["paddingTop", "paddingRight", "paddingBottom", "paddingLeft"].map((k) => parseFloat(c[k])), side = innerWidth > innerHeight; d.remove(); ok(side ? "free edges on the side" : "free edges upright", side ? v[3] > 30 && v[0] < 30 : v[0] > 30 && v[3] < 5, `${innerWidth} x ${innerHeight}: ${v.join(" ")}`); await shot("edges" + (side ? "-side" : ""));
    },
    async links() { ok("another website is refused inside the app", !(await HE.invoke("open_link", { url: "file:///etc/passwd" }).then(() => true, () => false))); },
    async faults() { // downloads that go wrong
      const start = (ids) => HE.invoke("videos_start", { ids, mobile: !!HE.videos.mobile }), del = (ids) => HE.invoke("videos_delete", { ids }), size = vids().find((v) => v.id === "q1").size;
      await del(["q1"]); ok("a video can be deleted", await until(() => !HE.has("q1"))); await go("#/lesson/q1", () => $(".he-novid")); ok("lesson shows a friendly box instead", !!$(".he-novid [data-v='one']")); await shot("video-missing");
      await ctl("slow", 700000); await start(["q1"]); await until(() => HE.videos.now && HE.videos.now.got > 1500000, 15000); await go("#/app/videos", () => $("[data-v='pause']")); await shot("downloading"); click("[data-v='pause']"); await until(() => HE.videos.state === "paused"); await sleep(700);
      const p = (await ctl("files")).find((f) => f[0] === "q1.mp4.part"); ok("pause keeps the piece", p && p[1] > 1000000, p && p[1]); await shot("paused"); await net("/__log"); const before = p ? p[1] : 0; await ctl("slow", 0); click("[data-v='start']"); ok("goes on and finishes", await until(() => HE.has("q1"), 30000));
      const log = (await net("/__log")).filter((l) => l[1] === "/video/q1.mp4"), last = log[log.length - 1]; ok("only the missing part was fetched", Number(/bytes=(\d+)-/.exec(last[2])?.[1]) >= before && before > 0, last[2]);
      await del(["q1"]); await net("/__set?cut=4000000"); await start(["q1"]); ok("connection lost half-way: finishes by itself", await until(() => HE.has("q1"), 40000)); const l2 = (await net("/__log")).filter((l) => l[1] === "/video/q1.mp4").slice(-1)[0]; ok("and went on from the same place", /bytes=\d{6,}-/.test(l2[2]), l2[2]);
      await del(["q1"]); await net("/__set?slow=3000000"); await start(["q1"]); await until(() => HE.videos.now && HE.videos.now.got > 1000000, 15000); await net("/__set?down=1&slow=0").catch(() => {}); ok("internet gone: the app waits", await until(() => HE.videos.state === "waiting", 40000)); await go("#/app/videos"); await shot("waiting"); await go("#/home"); await sleep(8000); ok("the label at the bottom goes away without internet", !$("#he-pill")); await go("#/app/videos"); await net("/__set?down=0"); ok("internet back: finishes by itself", await until(() => HE.has("q1"), 60000));
      await del(["q1"]); await net("/__set?corrupt=2"); await start(["q1"]); ok("wrong bytes are noticed and fetched again", await until(() => HE.has("q1"), 60000)); await net("/__set?corrupt=9"); await del(["q2"]); await start(["q2"]); ok("a file that stays wrong is not accepted", await until(() => (HE.video("q2").failed || "") === "damaged", 30000)); await net("/__set?corrupt=0"); await start([]); ok("and can be fetched later", await until(() => HE.has("q2"), 30000));
      await ctl("damage", "q1.mp4"); await go("#/app/videos", () => $("[data-v='check']")); click("[data-v='check']"); ok("a damaged file is found", await until(() => /damaged/.test($("[data-msg]").textContent), 30000), $("[data-msg]").textContent); ok("and repaired", await until(() => HE.has("q1"), 30000));
      await del(["q1"]); await ctl("free", 100000000); await start(["q1"]); ok("no space left: says so", await until(() => HE.videos.state === "full" && /not enough free space/.test(txt()), 15000)); await shot("no-space"); await ctl("free", null); click("[data-v='start']"); ok("after making space it goes on", await until(() => HE.has("q1"), 30000));
      { await go("#/app/videos", () => $("[data-v='check']")); await HE.invoke("videos_delete", { ids: ["f01", "f02", "q2", "k01"] }); ok("the button for the short videos is there", await until(() => $("[data-box] [data-v='short']"))); click("[data-box] [data-v='short']"); if (await until(() => $(".he-ask .primary"), 1500)) click(".he-ask .primary"); ok("only the short videos come", (await until(() => HE.has("q2") && HE.has("k01") && HE.videos.state === "idle", 60000)) && !HE.has("f01") && !HE.has("f02"), have()); await start(["f01", "f02"]); await until(() => HE.has("f01") && HE.has("f02"), 60000); await start([]); }
      ok("no unfinished pieces are left", !(await ctl("files")).some((f) => /part|tag/.test(f[0]))); await HE.invoke("videos_later"); await del(["k01"]); await sleep(300); ok("deleted videos do not come back by themselves", !HE.has("k01")); await start([]); await until(() => HE.has("k01"));
    },
    async crash() { await HE.invoke("videos_delete", { ids: ["q1"] }); await ctl("slow", 1500000); HE.invoke("videos_start", { ids: [], mobile: !!HE.videos.mobile }); await until(() => HE.videos.now && HE.videos.now.file === "q1.mp4" && HE.videos.now.got > 2000000, 30000); await say("the app is ended in the middle of a download"); await HE.saveNow(); await ctl("exit", 7); await sleep(9999); },
    async revive() { ok("after a sudden end the download goes on by itself", await until(() => HE.has("q1"), 40000)); const l = (await net("/__log")).filter((x) => x[1] === "/video/q1.mp4").slice(-1)[0]; ok("from where it was", /bytes=\d{6,}-/.test(l[2]), l[2]); },
    async kept() { const s = HE.sum(); ok("progress is still there", s && s.lessons.length === all.filter((l) => l.id !== "m00").length, s && s.lessons.length + " lessons, " + s.cards.reduce((a, c) => a + c.n, 0) + " cards"); ok("no welcome page again", !$("#he-welcome")); },
    async signup() {
      const g = HE.sum(), mail = "t" + Date.now() + "@example.com"; localStorage.setItem("he_test_mail", mail); await go("#/signup", () => $("#auth")); await shot("signup"); $("#email").value = mail; $("#pw").value = "test-password-1"; $("#name").value = "Meena"; $("#auth").requestSubmit();
      ok("account is made", await until(() => /recovery code/i.test(txt()), 20000)); await go("#/home", () => /Meena/.test(txt())); ok("progress came along", HE.sum().lessons.length === g.lessons.length, HE.sum().lessons.length); ok("sent to the website", await until(() => HE.syncState().waiting === 0, 20000)); await go("#/settings", () => $(".he-sync")); await shot("settings-account");
      const s = (await HE.invoke("api", { path: "/state", body: null })).json.summary; ok("the website has the same lessons and cards", s.lessons.length === g.lessons.length && s.cards.reduce((a, c) => a + c.n, 0) === g.cards.reduce((a, c) => a + c.n, 0), `${s.lessons.length}, ${s.cards.reduce((a, c) => a + c.n, 0)}`); ok("answers were counted once", s.week.reviews === g.week.reviews, `${s.week.reviews} / ${g.week.reviews}`);
    },
    async offline() { // learn while the website cannot be reached, on two days, then connect
      await net("/__set?down=1").catch(() => {}); const a = HE.sum(); await lesson("k02"); await HE.sync(); const due0 = (travel(T0 + 1), HE.sum().due); await go("#/review", () => $("[data-show]")); for (let i = 0; i < 5; i++) { click("[data-show]"); click("[data-grade='2']"); await sleep(20); }
      const b = HE.sum(); ok("learning works offline with an account", b.due === due0 - 5, `${due0} -> ${b.due}`); ok("changes wait on the device", HE.syncState().waiting >= 6, HE.syncState().waiting); await go("#/settings", () => $(".he-sync")); await shot("sync-waiting"); travel(T0); localStorage.setItem("he_test_reviews", b.week.reviews);
      await HE.saveNow(); await net("/__set?down=0"); await HE.sync(); ok("everything is sent when the internet is back", await until(() => HE.syncState().waiting === 0, 15000), HE.syncState().waiting);
    },
    async lost() { // the website gets a change, but its answer never arrives
      const st = async () => (await HE.invoke("api", { path: "/state", body: null })).json.summary, a = await st(); await net("/__set?lost=1"); await fetch("/api/practice", { method: "POST", body: JSON.stringify({ n: 7, correct: 5 }) }); await HE.sync(); await HE.sync(); const b = await st(); ok("a change is never counted twice", b.week.reviews === a.week.reviews + 7, `${a.week.reviews} + 7 = ${b.week.reviews}`); ok("nothing waits any more", HE.syncState().waiting === 0);
    },
    async relog() { // log out, learn as guest, log in again
      await go("#/settings", () => $("[data-logout]")); const n = HE.sum().lessons.length; click("[data-logout]"); ok("log out", await until(() => !HE.account(), 15000)); ok("the key is gone", (await HE.invoke("api", { path: "/me", body: null })).json.user === null);
      await begin(); await lesson("q1"); await go("#/login", () => $("#auth")); $("#email").value = localStorage.getItem("he_test_mail"); $("#pw").value = "wrong-password"; $("#auth").requestSubmit(); await until(() => $(".he-ask .primary")); await shot("question"); click(".he-ask .primary"); ok("wrong password is explained", await until(() => $("#autherr .err"), 15000), txt("#autherr"));
      $("#pw").value = "test-password-1"; $("#auth").requestSubmit(); await until(() => $(".he-ask .primary")); click(".he-ask .primary"); ok("log in again", await until(() => HE.account() && location.hash === "#/home", 25000)); await until(() => HE.sum().lessons.length >= n && !HE.syncState().waiting, 15000); ok("all lessons are back from the website", HE.sum().lessons.length === n, `${HE.sum().lessons.length} / ${n}`); ok("cards are back", HE.sum().cards.reduce((a, c) => a + c.n, 0) > 500, HE.sum().cards.reduce((a, c) => a + c.n, 0)); ok("guest progress has moved", !HPGuest.exists());
    },
  };
  await until(() => document.readyState === "complete"); await sleep(600);
  const plan = (HE.boot.plan || "first").split(","); await say("START " + plan.join(",") + " on " + HE.boot.platform + " " + navigator.userAgent);
  for (const p of plan) { await say("== " + p); try { await parts[p](); } catch (e) { bad++; await say(`FAIL ${p} stopped: ${e.message}`); } }
  if (HE.get("he_welcomed", 0) && $("#he-welcome")) ok("the welcome page stays closed", false);
  const dumb = errors.filter((e) => /^Script error\. :0/.test(e)), real = errors.filter((e) => !dumb.includes(e)); // the iPhone's own player sometimes reports an error without any details when pages change faster than a person can press; every function of the app is watched (HE.errors)
  if (dumb.length) await say(`  note: ${dumb.length} messages without details, first ${dumb[0]}`); ok("no script errors", !real.length && !(HE.errors || []).length, real.slice(0, 5).join(" | ") + " " + (HE.errors || []).slice(0, 3).join(" || ")); await HE.saveNow(); await sleep(300); await say(`END good ${good} bad ${bad}`); await sleep(500); if (!HE.boot.stay) ctl("exit", bad ? 1 : 0);
})();

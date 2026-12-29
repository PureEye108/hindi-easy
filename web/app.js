/* Hindi Path: front end (no build step, no framework) */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const strip = (s) => String(s).replace(/<[^>]+>/g, "");
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const sample = (a, n) => shuffle(a).slice(0, n);
  const hasDeva = (s) => /[\u0900-\u097F]/.test(s);
  const PASS = 80;

  // ---------- content ----------
  const TRACKS = [
    { key: "start", name: "1. Speak first", sub: "Two short lessons, only by ear. Let’s try to say some simple sentences. After that we learn properly, starting with the characters.", list: HP.start.slice(0, 2) },
    { key: "script", name: "2. The script", sub: "Read and write Devanagari in 14 short lessons", list: HP.script },
    { key: "small", as: "start", name: "3. Small talk", sub: "Now you can read. Four easy chats: tea, prices, the way, a new friend", list: HP.start.slice(2) },
    { key: "core", name: "4. Everyday Hindi", sub: "Conversation and grammar, from greetings to the past and future", list: HP.course },
    { key: "talks", name: "5. Talks and bhajans", sub: "The words, old forms and joined letters of spiritual Hindi", list: HP.talks },
    { key: "more", name: "6. Going further", sub: "Longer thoughts: if and when, who and which, idioms and big numbers", list: HP.more },
    { key: "read", name: "7. Stories to read", sub: "Whole stories, a letter and a recipe, with questions about what you read", list: HP.read },
    { key: "conv", name: "8. More conversations", sub: "Taxi, hotel, doctor, phone, temple. Take any one, in any order", list: HP.conv },
    // sections 9 to 20: advanced talking (tools/adv, Hung, 26 Dec 2026)
    ...[["life", "Stories of my life", "Childhood, how we met, a big change, dreams"], ["opinion", "My opinion", "Agree, disagree, give reasons, change your mind"], ["heart", "Matters of the heart", "Comfort a friend, say sorry, clear a misunderstanding, thank someone"],
      ["roads", "On the road", "Train friends, a mountain walk, when everything goes wrong, a village home"], ["wild", "Nature and photography", "Birds, a safari, a portrait, saving a river"], ["feast", "Festivals and family", "Diwali, Holi, a wedding, brothers and sisters"],
      ["kitchen", "Food and kitchen talk", "Cook together, compare tastes, complain kindly, old remedies"], ["office", "Work and business", "Interview, meeting, bargaining, a difficult phone call"], ["today", "The world today", "News, artificial intelligence, school, the city of tomorrow"],
      ["silence", "Silence and meditation", "Explain meditation, invite people, guide them, answer questions"], ["art", "Films, music, poetry", "Talk about a film, learn a note, a line of Kabir, jokes"], ["stage", "Speak freely", "Tell a tale, give a speech, an interview, a farewell"],
      // 21 to 30 writing, 31 to 40 advanced grammar
      ["spell", "Spelling", "Short and long vowels, dots, double letters, the forms of र"], ["joinup", "Good sentences", "Commas and quotation marks, short sentences joined into flowing ones"], ["message", "Messages and invitations", "Chat messages, a note, a notice, an invitation"], ["diary", "Diary and portraits", "One moment of your day, a person you love"], ["paint", "Places and pictures", "Describe with all senses, write a caption for a photo"],
      ["letter", "Letters", "To a friend, and a formal application"], ["mail", "Email and complaints", "A clear work email, a complaint that works"], ["tale", "Writing stories", "How a story begins, dialogue and ending"], ["thought", "Opinion and essay", "One good paragraph, two sides of a question"], ["polish", "Polish and poetry", "Improve your own text, a small poem, your life in eight sentences"],
      ["gender", "Gender and agreement", "Guess masculine or feminine, verbs with several subjects"], ["oblique", "Postpositions in depth", "Everything bends together, the many lives of को, से, पर"], ["perfect", "The past in depth", "गया, गया है, गया था, and ने without fear"], ["aspect", "Shades of time", "Going on and on, must be, might be"], ["compound", "Helper verbs in depth", "लेना, देना, जाना, and the sudden ones: उठना, पड़ना, बैठना"],
      ["participle", "Verbs that describe", "A flowing river, while singing, as soon as"], ["relative", "Long sentences", "Who, whom, whose, so much that, just as"], ["voice", "Passive and causative", "It was built, I had it built"], ["emphasis", "Emphasis and word order", "ही, भी, तो, तक, turned sentences, doubled words"], ["words", "Word families and style", "Take long words apart, everyday and formal Hindi"],
      // 41 to 44 long texts with translation (Hung, 27 Dec 2026)
      ["longlife", "Long texts: life", "A morning in Varanasi, grandmother’s kitchen, a letter to yourself"], ["longnature", "Long texts: nature", "The river tells her story, waiting for a bird, the first rain"], ["longmind", "Long texts: ideas and news", "An essay, a newspaper report, a film review"], ["longheart", "Long texts: tale, speech, reflection", "Akbar and Birbal, a farewell speech, what silence is"],
      // 45 to 71: academic Hindi, science, society, language, literature (Hung, 27 Dec 2026)
      ["acwords", "Academic Hindi: words", "Take long words apart, define, name ideas, learned and everyday words"], ["acargue", "Academic Hindi: argument", "A claim and its reason, comparison, cause and effect, the other side"], ["acresearch", "Academic Hindi: research", "A good question, numbers, quoting, a short summary"], ["aclecture", "Lectures and interviews", "Open a lecture, follow the signposts, ask a question, a scholarship interview"], ["science1", "Science: water, light, birds", "The journey of a drop, the camera, migration, a seed"], ["science2", "Science: body, sky, numbers", "Sleep, the monsoon, a landing on the moon, zero"], ["science3", "Science: shapes, averages, machines", "Geometry, a dangerous average, thinking machines, a graph"], ["history1", "History", "A city of bricks, Ashoka, the walk for salt, India and Vietnam"], ["society1", "Society", "Village and city, the market, a school for girls, the many languages of India"], ["official", "Official Hindi", "An application, a notice, the office note, the words of the Constitution"], ["press", "The newspaper", "Headlines, an editorial, an interview, the portrait of a life"], ["thought1", "Philosophy: old wisdom", "How we know, work without grasping, the four truths, the chariot"], ["thought2", "Philosophy: modern voices", "Non-violence, a speech in Chicago, what time is, the use of doubt"], ["langhist", "The history of Hindi", "From Sanskrit to Hindi, Hindi and Urdu, Braj and Awadhi, borrowed words"], ["langform", "How the language works", "The silent a, joining sounds, compounds, one sentence five ways"], ["langlife", "The life of words", "Body idioms, proverbs, sound words, the art of politeness"], ["bhakti1", "Poets: Kabir, Rahim, Raidas", "Old couplets and songs, word by word"], ["bhakti2", "Poets: Tulsidas, Surdas, Meera", "The great singers of devotion"], ["riti", "Poets: from Bihari to modern Hindi", "A river in a cup, talking with the eyes, one’s own language, who were we"], ["ghazal", "Couplets: Mir, Ghalib, Nazir", "The heart of the Urdu couplet in Hindi letters"], ["poetics", "How poems are made", "Counting the doha, the chaupai, figures of speech, the nine moods"], ["oldtales", "Old tales", "The talking tortoise, the golden deer, the king and the ghost, the clever poet"], ["classics", "Classic stories", "Guleri, Premchand and Tagore, retold in easy words"], ["craft", "The craft of prose", "Who is telling, dialogue, description, irony"], ["forms", "Plays, diaries, journeys", "A scene from a play, a life told, a travel text, a letter"], ["critic", "Reading like a critic", "Read a poem closely, review a book, compare two poems, the critic’s words"], ["master", "Mastery", "Translate a poem, change the tone, a speech for students, the last letter"], ["cinema", "Cinema in Hindi", "The first film, on the set, arguing about a film, the man behind the light"], ["music", "Music and dance", "Ragas and their hours, the language of the drum, feet that tell stories, master and pupil"], ["festival", "Festivals of the year", "Diwali, Holi, the kites of January, seven steps of a wedding"], ["nature", "Nature and travellers", "The cranes of Khichan, women who held the trees, the tiger’s path, a river speaks"], ["digital", "Phones and machines", "Updates, artificial intelligence, a trick on the phone, a day without signal"], ["work", "Business Hindi", "A first meeting, a fair price, an honest apology, the last day of work"], ["dialects", "The Hindi of the street", "Mumbai Hindi, Bhojpuri, Hinglish, and the words of Urdu"], ["inner", "The inner life", "A quiet room inside, names of feelings, a letter to the child I was, a song of thanks"],
    ].filter(([k]) => HP.adv[k]).map(([key, n, sub], i) => ({ key, as: "more", name: `${i + 9}. ${n}`, sub, list: HP.adv[key] })),
  ];
  // Two lessons only to speak, then all the letters, then small talk that can already be read (Hung, 25 Dec 2026).
  const PATH = "q1 q2 s01 s02 s03 s04 s05 s06 s07 s08 s09 s10 s11 s12 s13 s14 q3 q4 q5 q6".split(" ");
  // After the everyday track and the first talks: two lessons of grammar, then a story that uses them.
  const FURTHER = "t01 t02 t03 t04 t05 a01 a02 r01 a03 a04 r02 a05 a06 r03 t06 a07 a08 r06 a09 a10 r04 t07 a11 r05 a12".split(" ");

  // ---------- the learner's own language ----------
  let DICT = null; // null = English; otherwise {ui, text, about}
  const miss = (window.__miss = new Set());
  const lookup = (s) => {
    const nums = [], key = s.replace(/\s+/g, " ").trim().replace(/\d+/g, (n) => (nums.push(n), "#"));
    const v = DICT.ui[key];
    if (v === undefined) return null;
    let i = 0;
    return s.match(/^\s*/)[0] + v.replace(/#/g, () => nums[i++]) + s.match(/\s*$/)[0];
  };
  const T = (s, ...a) => ((DICT && (DICT.ui[s] || lookup(s))) || s).replace(/\{(\d)\}/g, (_, n) => a[n]); // interface text
  const X = (s) => (DICT && DICT.text[s]) || s; // lesson text
  function translate(root) {
    if (!DICT) return;
    const one = (n) => { const s = n.nodeValue; if (!/[A-Za-z]{2}/.test(s) || n.parentElement?.closest('[lang="hi"],.rom,script,style')) return; const v = lookup(s); if (v === null) miss.add(s.trim()); else if (v !== s) n.nodeValue = v; };
    if (root.nodeType === 3) return one(root);
    if (root.nodeType !== 1) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); while (w.nextNode()) one(w.currentNode);
    for (const at of ["aria-label", "title", "placeholder"]) [root, ...root.querySelectorAll(`[${at}]`)].forEach((e) => { const v = e.getAttribute(at); if (v && !e.closest('[lang="hi"]')) { const t = lookup(v); if (t && t !== v) e.setAttribute(at, t); } });
  }
  new MutationObserver((ms) => { if (DICT) ms.forEach((m) => (m.type === "characterData" ? translate(m.target) : m.addedNodes.forEach(translate))); }).observe(document.body, { childList: true, subtree: true, characterData: true });
  const isVi = () => !!DICT;

  const LESSONS = [];
  const INDEX = {}; // card key -> {dev, en: meaning in the learner's language, alt: the second language}
  // the separate meanings of a gloss, without notes in brackets: used to avoid two right answers in one question
  const senses = (s) => String(s).toLowerCase().replace(/\([^)]*\)/g, "").split(/[;,]/).map((t) => t.trim()).filter(Boolean);
  const meet = (a, b) => senses(a).some((t) => senses(b).includes(t));
  const clash = (a, b) => a.dev === b.dev || roman(a.dev) === roman(b.dev) || meet(a.en, b.en) || (!!a.e0 && !!b.e0 && meet(a.e0, b.e0));
  // letters that most speakers pronounce the same must never compete in a listening question
  const sound = (r) => r.replace("ḳ", "k").replace("q", "k").replace("ġ", "g");
  // e0 is always the English text: it decides which entries are notes, not words
  const pair = (dev, en, vi, more = {}) => (isVi() ? { dev, en: vi || en, alt: vi ? en : "", e0: en, ...more } : { dev, en, alt: vi || "", e0: en, ...more });
  const parseWord = (w) => { const [dev, en, vi] = w.split("|"); return pair(dev, en, vi || ""); };
  const parseLine = (l) => { const [who, dev, en, vi] = l.split("|"); return { ...pair(dev, en, vi || (isVi() ? X(en) : "")), who, v: exVoice(en) }; };
  const isNote = (w) => w.e0.startsWith("(");
  function build() {
    LESSONS.length = 0; Object.keys(INDEX).forEach((k) => delete INDEX[k]);
    TRACKS.forEach((t) => t.list.forEach((l, i) => {
      const o = l.raw || (l.raw = { ...l }), vi = isVi();
      l.track = t.as || t.key; l.sec = t.key; l.at = l.track === "start" ? HP.start.indexOf(l) + 1 : 0; l.no = i + 1;
      l.title = (vi && o.titleVi) || X(o.title); l.can = (vi && o.canVi) || X(o.can); l.tip = (vi && o.tipVi) || (o.tip && X(o.tip)); l.lineLabel = o.lineLabel && X(o.lineLabel);
      l.intro = (o.intro || []).map(X); if (o.fill) l.fill = o.fill.map((f) => ({ ...f, q: X(f.q) })); if (o.task) l.task = { ...o.task, q: X(o.task.q), en: X(o.task.en), check: o.task.check.map(X) };
      l.words = (o.words || o.vocab || []).map(parseWord);
      l.lines = (o.dialogue || o.lines || []).map(parseLine);
      l.chat = (o.talk || []).map(parseLine);
      l.letters = (o.letters || []).map(([dev, rom, en, v]) => pair(dev, en, v, { rom }));
      if (o.grammar) l.grammar = o.grammar.map((g) => ({ h: X(g.h), p: g.p && X(g.p), ex: g.ex.map((e) => { const [dev, en, v] = e.split("|"); return `${dev}|${(vi && v) || X(en)}|${exVoice(en)}`; }) }));
      if (o.quiz) l.quiz = o.quiz.map((q) => ({ ...q, q: X(q.q), o: q.o.map(X), why: q.why && X(q.why) }));
      LESSONS.push(l);
      l.letters.forEach((x) => { INDEX["L:" + x.dev] = { dev: x.dev, en: x.rom + " · " + strip(x.en), alt: strip(x.alt), rom: x.rom }; });
      l.words.forEach((x) => {
        const k = "W:" + x.dev, old = INDEX[k];
        if (!old) { INDEX[k] = { ...x }; return; }
        const more = (a, b) => { const have = senses(a); return senses(b).every((t) => have.includes(t)) ? a : a + "; " + b.split(/[;,]/).map((t) => t.trim()).filter((t) => !have.includes(senses(t)[0])).join("; "); };
        old.en = more(old.en, x.en); old.alt = more(old.alt, x.alt);
      });
      l.lines.forEach((x) => { INDEX["P:" + x.dev] ||= { dev: x.dev, en: x.en, alt: x.alt }; });
    }));
    LESSONS.forEach((l) => { byId[l.id] = l; });
  }
  const byId = {};
  async function setLang(lang) {
    lang = lang || "en"; S.lang = lang;
    try { localStorage.setItem("hp_lang", lang); } catch {}
    const next = lang === "vi" ? await fetch("/data/vi.json").then((r) => r.json()).catch(() => null) : null;
    DICT = next; document.documentElement.lang = DICT ? "vi" : "en"; document.title = T("Hindi Path: learn Hindi step by step");
    build();
  }
  const lessonCards = (l) => {
    const out = [];
    l.letters.forEach((x) => out.push({ key: "L:" + x.dev, front: x.dev, back: x.rom + " · " + strip(x.en), kind: "letter" }));
    l.words.filter((x) => !isNote(x)).forEach((x) => out.push({ key: "W:" + x.dev, front: x.dev, back: x.en, kind: x.dev.includes(" ") ? "phrase" : "word" }));
    if (l.track === "start") l.lines.forEach((x) => out.push({ key: "P:" + x.dev, front: x.dev, back: x.en, kind: "phrase" }));
    else if (l.track !== "script") l.lines.filter((x) => x.dev.trim().split(/\s+/).length > 1).slice(0, 4).forEach((x) => out.push({ key: "P:" + x.dev, front: x.dev, back: x.en, kind: "phrase" }));
    return out;
  };

  // ---------- state ----------
  const S = { user: null, sum: null, roman: true, vi: false, lang: "en", voice: null, voicesChecked: false };
  const done = () => new Set((S.sum?.lessons || []).map((l) => l.lesson_id));
  const nextIn = (list) => { const d = done(); return list.find((l) => !d.has(l.id)); };
  const scriptDone = () => { const d = done(); return HP.script.every((l) => d.has(l.id)); };
  const nextLesson = () => { const d = done(), id = PATH.find((x) => !d.has(x)); return id ? byId[id] : null; };
  const nextUp = () => nextLesson() || nextIn(HP.script) || nextIn(HP.course) || nextIn(FURTHER.map((id) => byId[id])) || nextIn(TRACKS.slice(8).flatMap((t) => t.list)) || nextIn(HP.conv);
  const guest = () => !!(S.user && S.user.guest);

  const ACCOUNT = ["/signup", "/login", "/forgot", "/recover", "/reset", "/me"];
  async function api(path, body) {
    if (guest() && !ACCOUNT.includes(path)) { const j = HPGuest.call(path, body); if (!HPGuest.kept() && !api.warned) { api.warned = true; toast("This browser does not keep data. Your progress is lost when you close it."); } return j; }
    if (HPOff.waiting() && !ACCOUNT.includes(path)) await HPOff.send(raw);
    let j; try { j = await raw(path, body); } catch { return HPOff.call(path, body); }
    if (j.status === 401 && j.error === "login_required") { S.user = null; location.hash = "#/"; }
    HPOff.keep(path, j, raw);
    return j;
  }
  async function raw(path, body) {
    const r = await fetch("/api" + path, body === undefined ? { credentials: "same-origin" } : { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({ ok: false, error: "Bad answer from the server." }));
    if (!j.ok) j.status = r.status;
    return j;
  }
  async function refresh() {
    const j = await api("/state");
    if (j.ok) { S.user = j.user; S.sum = j.summary; S.roman = j.user.show_roman; S.vi = j.user.show_vi; if (j.user.lang && j.user.lang !== S.lang) await setLang(j.user.lang); }
    return j.ok;
  }
  let toastT;
  function toast(msg) { const t = $("#toast"); t.textContent = T(msg); t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 2600); }

  // ---------- speech ----------
  function loadVoice() {
    if (!("speechSynthesis" in window)) { S.voicesChecked = true; return; }
    const vs = speechSynthesis.getVoices();
    if (vs.length) { S.voice = vs.find((v) => /^hi/i.test(v.lang)) || null; S.voicesChecked = true; }
  }
  if ("speechSynthesis" in window) { loadVoice(); speechSynthesis.onvoiceschanged = loadVoice; }
  let MAN = null, player = null, turn = 0;
  const loadAudio = fetch("/audio/manifest.json").then((r) => (r.ok && (r.headers.get("content-type") || "").includes("json") ? r.json() : null)).then((j) => { MAN = j; }).catch(() => {});
  const clip = (text) => MAN && MAN.clips[text];
  const canPlay = (text) => !!clip(text) || !!S.voice;
  function speak(text, opt = {}) {
    text = HP.sayText(text);
    const c = clip(text);
    if (!c) return speakDevice(text, opt.slow);
    // a = real speaker, f / m = the two course voices; repeated presses go round the voices
    const have = ["n", "f", "m"].filter((v) => c[v]);
    const v = opt.voice && c[opt.voice] ? opt.voice : opt.slow && speak.last === text ? speak.lastV : have[speak.last === text ? ++turn % have.length : (turn = 0)];
    speak.last = text; speak.lastV = v;
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    if (player) player.pause();
    player = new Audio(HPOff.audio(`/audio/${v}/${c.id}.mp3`));
    player.preservesPitch = true; player.playbackRate = opt.slow ? 0.65 : 1;
    player.play().catch((e) => { if (e.name !== "AbortError" && e.name !== "NotAllowedError") speakDevice(text, opt.slow); });
  }
  function speakDevice(text, slow) {
    if (!("speechSynthesis" in window)) return toast("This browser cannot speak. Try Chrome or Edge.");
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(String(text).replace(/[।॥|]/g, ". "));
    u.lang = "hi-IN"; if (S.voice) u.voice = S.voice; u.rate = slow ? 0.6 : 0.85;
    speechSynthesis.speak(u);
    if (S.voicesChecked && !S.voice && !speak.warned) { speak.warned = true; toast("No Hindi voice found on this device. See About for how to add one."); }
  }
  const sayBtn = (text, voice = "", slow = true, mic = "") => `<span class="says"><button class="say" data-say="${esc(text)}" data-v="${voice}" aria-label="Listen">🔊</button>${slow ? `<button class="say slow" data-say="${esc(text)}" data-v="${voice}" data-slow="1" aria-label="Listen slowly">slow</button>` : ""}${mic}</span>`;
  // ---------- speaking check (hear.js + /api/hear) ----------
  const micBtn = (text) => (HPHear.can() ? `<button class="say mic" data-mic="${esc(text)}" aria-label="Say it and let the computer check">🎤</button>` : "");
  const duoBtn = (text) => (HPHear.can() ? `<button class="say mic" data-mic="${esc(text)}" data-duo="1" aria-label="Record yourself and compare">🎤</button>` : "");
  const voiceBtn = (text) => (HPHear.long(text) ? micBtn(text) : duoBtn(text));
  const HEAR = { "breath+": "{0} in {1}: let out more air after it.", "breath-": "{0} in {1}: hold the air back.", curl: "{0} in {1}: curl the tip of the tongue up and back.", teeth: "{0} in {1}: put the tip of the tongue on the teeth.", long: "{0} in {1}: make it longer.", short: "{0} in {1}: make it shorter." };
  let mineUrl = null, micRun = 0;
  async function mic(btn) {
    const text = btn.dataset.mic, duo = !!btn.dataset.duo, host = btn.closest(".line, tr, .lit, .talkrow, .row") || btn.parentElement, next = host.nextElementSibling;
    let box = next && (next.classList.contains("heard") ? next : next.classList.contains("heardrow") ? $(".heard", next) : null);
    if (HPHear.busy()) { const was = document.querySelector(".mic.on"); HPHear.stop(); if (was === btn) return; }
    const run = ++micRun; document.querySelectorAll(".heard").forEach((e) => e !== box && (e.closest(".heardrow") || e).remove()); document.querySelectorAll(".mic.on").forEach((e) => e.classList.remove("on"));
    if (player) player.pause(); if ("speechSynthesis" in window) speechSynthesis.cancel();
    if (!box) { box = document.createElement("div"); box.className = "heard"; box.setAttribute("role", "status"); if (host.tagName === "TR") { const r = document.createElement("tr"), c = document.createElement("td"); r.className = "heardrow"; c.colSpan = 3; c.append(box); r.append(c); host.after(r); } else host.after(box); }
    box._btn = btn;
    let ok = false; try { ok = localStorage.getItem("hp-mic") === "1"; } catch {}
    if (!ok && !duo) { box.innerHTML = `<p>Say it, and the computer writes down what it understood.</p><p class="small muted">Your recording goes to Cloudflare, where a speech program (Whisper) turns it into text. Hindi Path does not keep it.</p><button class="btn primary sm" data-micok="1">OK, use the microphone</button>`; return; }
    box.innerHTML = `<p><b>Speak now.</b> <span>It stops by itself when you are silent.</span></p><div class="vu"><i></i></div>`; btn.classList.add("on");
    let blob;
    try { const bar = $(".vu i", box); blob = await HPHear.listen(12, (l) => { bar.style.width = Math.min(100, l * 450) + "%"; }); }
    catch (e) { btn.classList.remove("on"); box.innerHTML = `<p>The microphone is closed. Allow it for this page in your browser. Inside Zalo or Facebook, open the page in Safari or Chrome first.</p>`; return; }
    btn.classList.remove("on"); if (run !== micRun || !box.isConnected) return;
    const again = `<button class="btn sm" data-mic="${esc(text)}" data-in="1">🎤 <span>Try again</span></button>`;
    if (mineUrl) URL.revokeObjectURL(mineUrl); mineUrl = URL.createObjectURL(blob);
    if (duo) {
      const both = async () => { const a = new Audio(mineUrl); await new Promise((r) => { a.onended = r; a.onerror = r; a.play().catch(r); }); if (run === micRun && box.isConnected) setTimeout(() => speak(text), 250); };
      box.innerHTML = `<p><b>First you, then the teacher.</b> <span>Do they sound the same? For one short sound your ear is a better judge than the computer.</span></p><div class="row"><button class="btn sm" data-both="1">▶ <span>Both again</span></button>${again.replace('data-in', 'data-duo="1" data-in')}</div>`; box._both = both; return both();
    }
    box.innerHTML = `<p>Listening to it …</p>`;
    try {
      const w = await HPHear.wav(await blob.arrayBuffer()); if (!w) { box.innerHTML = `<p>I could not hear a voice. Come closer to the microphone.</p>${again}`; return; }
      const heard = await HPHear.ask(w); if (run !== micRun || !box.isConnected) return;
      const r = HPHear.compare(text, heard), cls = (v) => (v >= 0.9 ? "good" : v >= 0.6 ? "near" : "miss"), top = r.score >= 0.93 && r.words.every((x) => x.score >= 0.9) ? "Very good. A Hindi speaker would understand you." : r.score >= 0.75 ? "Almost. Look at the coloured words." : r.score >= 0.4 ? "Partly understood. Listen once more, then say it slowly." : "Not understood yet. Listen first, then try again.";
      box.innerHTML = `<p class="big"><b>${top}</b></p><p class="hw-words">${r.words.map((x) => `<span class="${cls(x.score)}"><span class="hi" lang="hi">${esc(x.t)}</span><span class="rom">${esc(roman(x.t))}</span></span>`).join(" ")}</p>
        <p class="small"><span>The computer understood:</span> <span class="hi" lang="hi">${heard.trim() ? esc(heard) : "…"}</span></p>${r.score >= 0.4 && r.tips.length ? `<ul class="small">${r.tips.slice(0, 3).map(([k, ch, w2]) => `<li class="tx">${T(HEAR[k], `<b class="hi" lang="hi">${ch}</b>`, `<span class="hi" lang="hi">${esc(w2)}</span>`)}</li>`).join("")}</ul>` : ""}
        <div class="row"><button class="btn sm" data-mymic="1">▶ <span>My voice</span></button><button class="btn sm" data-say="${esc(text)}" data-v="">🔊 <span>The teacher</span></button>${again}</div><p class="small muted">The computer guesses whole words, so it can miss a small mistake, or misunderstand a good sentence. Compare the two voices yourself too.</p>`;
      api("/practice", { n: 1, correct: r.score >= 0.75 ? 1 : 0 });
    } catch (e) {
      box.innerHTML = `<p>${e.message === "day" ? "The free listening time for today is used up. It starts again tomorrow. You can still compare the two voices." : e.message === "slow" ? "That was a lot in a short time. Wait a few minutes." : "The check does not answer now. You can still compare the two voices."}</p><div class="row"><button class="btn sm" data-mymic="1">▶ <span>My voice</span></button><button class="btn sm" data-say="${esc(text)}" data-v="">🔊 <span>The teacher</span></button>${again}</div>`;
    }
  }
  const WOMEN = ["Meena", "मीना", "अनु", "सीमा", "लान", "पत्नी", "नेहा", "दादी", "नानी", "आंटी", "चाची", "अनु", "कविता", "रीना", "पूजा", "गीता", "बेटी", "माँ"];
  const lineVoice = (who) => (!who ? "" : WOMEN.includes(who) ? "f" : "m");
  function exVoice(en) { return exV(en); }
  const exV = (en) => (/man \/ woman/.test(en) ? "m" : /\(woman|woman\)/.test(en) ? "f" : /\(man/.test(en) ? "m" : "");
  const hi = (text, cls = "") => `<span class="hi ${cls}" lang="hi">${esc(text)}</span>`;
  // a sentence with its translation; arrows show which word is which (tie.js). plain = the same without arrows
  let TIE = true; try { TIE = localStorage.getItem("hp-arrows") !== "off"; } catch {}
  const tie = (dev, text, plain, cls = "", r = S.roman) => tieHtml(dev, text, plain, { on: TIE, vi: isVi(), rom: r, cls });
  const tieBtn = () => `<button class="btn sm ghost" data-arrows="1" aria-pressed="${TIE}">${TIE ? "✓" : "○"} <span>Arrows</span></button>`;
  const rom = (text) => (S.roman ? `<span class="rom">${esc(roman(text))}</span>` : "");

  // ---------- shell ----------
  // the app Hindi Easy has its own page; the link is hidden inside the app, and on iPhone and iPad, where there is no app
  const appPage = () => `https://pureeye.art/software/hindi-easy${isVi() ? "-vi" : ""}`;
  if (/iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.platform || "") && navigator.maxTouchPoints > 1)) document.body.classList.add("noapp");
  let shown = null; // the menu again when the list of long videos has arrived
  function shell(active) {
    shown = active;
    const due = S.sum?.due || 0;
    const link = (href, label, key, extra = "") => `<a href="${href}" ${active === key ? 'aria-current="page"' : ""}>${label}${extra}</a>`;
    $("#top").innerHTML = `<div class="wrap bar"><a class="brand" href="#/${S.user ? "home" : ""}"><b lang="hi">ह</b><span>Hindi Path</span></a>
      <nav aria-label="Main">${S.user
        ? link("#/home", "Today", "home") + link("#/learn", isVi() ? "Bài" : "Lessons", "learn") + (FULL_ && FULL_.length ? link("#/videos", "Videos", "videos") : "") + link("#/talk", "Talk", "talk") + link("#/review", isVi() ? "Ôn" : "Review", "review", due ? `<span class="n">${due}</span>` : "") + link("#/sounds", "Sounds", "sounds") + link("#/write", `<span class="wr">Write</span>`, "write") + link("#/test", `<span class="wr">Tests</span>`, "test") + link("#/progress", "Progress", "progress") + link("#/settings", `<span class="full">Settings</span><span class="ico" role="img" aria-label="Settings">⚙</span>`, "settings")
        : link("#/about", "About", "about") + `<a href="https://pureeye.art/" target="_blank" rel="noopener">pureeye.art ↗</a>`}</nav></div>`;
    $("#foot").innerHTML = `<div class="wrap">Made by <a href="https://pureeye.art/" target="_blank" rel="noopener">Phùng Quang Hưng · pureeye.art</a>. Hindi Path is free and non-commercial. <a href="#/about">About, method, sources and credits</a>${S.user ? ` · <a href="#/offline">Learn without internet</a>` : ""}<span class="getapp"> · <a href="${appPage()}" target="_blank" rel="noopener">Get the app</a></span></div>`;
  }
  const page = (html) => { $("#main").innerHTML = `<div class="wrap">${html}</div>`; tieLayout($("#main")); window.scrollTo(0, 0); };

  // ---------- which language do you already speak? ----------
  const FULL = ["en", "vi"];
  const langField = (cur) => {
    const other = !FULL.includes(cur);
    return `<label for="lang">Which language do you speak best?</label><select id="lang"><option value="en" lang="en" ${cur === "en" ? "selected" : ""}>English</option><option value="vi" lang="vi" ${cur === "vi" ? "selected" : ""}>Tiếng Việt</option><option value="other" ${other ? "selected" : ""}>Another language</option></select>
      <div id="otherlang" ${other ? "" : "hidden"}><label for="langname">Your language</label><input id="langname" type="text" maxlength="40" list="langs" value="${esc(other ? cur.slice(6) : "")}"><datalist id="langs">${["Français", "Español", "Deutsch", "Italiano", "Português", "Nederlands", "Русский", "Українська", "Polski", "Română", "Türkçe", "العربية", "中文", "日本語", "한국어", "ไทย", "Bahasa Indonesia", "Bahasa Melayu", "தமிழ்", "తెలుగు", "বাংলা", "मराठी", "ગુજરાતી", "नेपाली"].map((l) => `<option value="${l}">`).join("")}</datalist><p class="small muted">The lessons are explained in English and Vietnamese so far. You will see English for now, and your answer shows which language to add next.</p></div>`;
  };
  const readLang = () => { const v = $("#lang").value; return v === "other" ? "other:" + $("#langname").value.trim() : v; };
  function chooseLang() {
    shell("");
    page(`<form class="card narrow" id="langform"><h1>Your language</h1><p class="muted">Lessons, meanings and emails will be in the language you choose. You can change it in Settings.</p>${langField(S.lang)}<p style="margin-top:16px"><button class="btn primary">Continue</button></p></form>`);
  }
  // ---------- recovery code and password reset ----------
  function showCode(code, next) {
    shell("");
    page(`<div class="card narrow center"><h1>Save your recovery code</h1><p>If you ever forget your password, this code lets you back in. It is shown only once.</p><p class="code">${esc(code)}</p>
      <div class="row" style="justify-content:center"><button class="btn" data-copy="${esc(code)}">Copy</button><a class="btn primary" href="#/${next}">I have saved it</a></div><p class="small muted">Take a screenshot or write it on paper. Anyone with this code and your email can open your account, so keep it private.</p></div>`);
  }
  function resetPage(token) {
    shell("");
    page(`<form class="card narrow" id="resetform" data-token="${esc(token)}"><h1>Choose a new password</h1><label for="r-pw">New password</label><input id="r-pw" type="password" autocomplete="new-password" minlength="8" required><p class="small muted">At least 8 characters.</p><div id="reseterr"></div><p style="margin-top:14px"><button class="btn primary">Save and log in</button></p></form>`);
  }

  // ---------- landing ----------
  function landing(mode = "signup") {
    shell("");
    const hours = Array.from({ length: 24 }, (_, h) => `<option value="${h}" ${h === 6 ? "selected" : ""}>${String(h).padStart(2, "0")}:00</option>`).join("");
    page(`<div class="hero">
      <div>
        <div class="row langs" role="group" aria-label="Language"><button class="btn sm ${isVi() ? "" : "primary"}" data-lang="en" lang="en">English</button><button class="btn sm ${isVi() ? "primary" : ""}" data-lang="vi" lang="vi">Tiếng Việt</button></div>
        <p class="big" lang="hi">हिंदी</p>
        <h1>Learn Hindi, one small step a day</h1>
        <p>Say your first Hindi sentences in the first five minutes. Then learn the letters, build everyday conversation, and follow talks and bhajans.</p>
        <div class="free"><button class="btn primary big-btn" data-guest="1">${guest() ? "Continue without an account" : "Start now, no account needed"}</button><p class="small muted">All lessons are open. Your progress is saved on this device. You can create an account later and keep it.</p><p class="small getapp">Also as an app, for learning without internet: <a href="${appPage()}" target="_blank" rel="noopener">Hindi Easy for Windows, Android and Mac</a></p></div>
        <ul class="points">
          <li data-n="1">Two quick lessons to try some simple sentences, then fourteen short ones that teach you to read and write properly.</li>
          <li data-n="2">Four easy chats and nineteen lessons build real sentences, up to the past and the future.</li>
          <li data-n="3">Seven lessons open the language of prayer, song and spiritual talks.</li>
          <li data-n="4">Twelve lessons go further: if and when, who and which, idioms and big numbers.</li>
          <li data-n="5">Six stories to read, with questions about what you understood.</li>
          <li data-n="7">Twelve advanced sections let you talk freely: your life, opinions, work, nature, film, meditation, a speech.</li>
          <li data-n="8">Ten sections teach you to write, from a message to a story, and ten more explain advanced grammar.</li>
          <li data-n="11">Twelve long texts with full translations: a journey, a letter, a news report, a speech. You translate them in both directions.</li>
          <li data-n="9">Recorded voices, and a trainer for the sounds learners mix up.</li>
          <li data-n="10">Daily review brings each word back just before you would forget it.</li>
        </ul>
        <p class="small muted">Free. No ads. <a href="#/about">How it works and where the lessons come from</a></p>
      </div>
      <div class="card">
        <div class="tabs" role="tablist"><button role="tab" aria-selected="${mode === "signup"}" data-auth="signup">Create account</button><button role="tab" aria-selected="${mode === "login"}" data-auth="login">Log in</button></div>
        <form id="auth" data-mode="${mode}" novalidate>
          ${mode === "forgot" ? `<h2>Forgot your password?</h2><p class="small muted">Write the email of your account. We send a link to choose a new password.</p>` : ""}
          ${mode === "recover" ? `<h2>Use your recovery code</h2><p class="small muted">It is the code you saved when you created your account.</p>` : ""}
          ${mode === "signup" ? `<p class="small muted">With an account your progress is safe, follows you to every device, and reminders can reach you.${guest() && HPGuest.hasProgress() ? " <b>What you have learned so far comes along.</b>" : ""}</p>${langField(S.lang)}<label for="name">Your name</label><input id="name" type="text" autocomplete="name" maxlength="60">` : ""}
          <label for="email">Email</label><input id="email" type="email" autocomplete="email" required>
          ${mode === "recover" ? `<label for="code">Recovery code</label><input id="code" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD-EFGH-JKMN-PQRS">` : ""}
          ${mode === "forgot" ? "" : `<label for="pw">${mode === "recover" ? "New password" : "Password"}</label><input id="pw" type="password" autocomplete="${mode === "login" ? "current-password" : "new-password"}" required minlength="8">`}
          ${mode === "signup" ? `<p class="small muted" style="margin:4px 0 0">At least 8 characters.</p>
          <label class="check"><input id="remind" type="checkbox" checked><span>Email me a daily reminder and a weekly summary</span></label>
          <label for="hour">Reminder time (your local time)</label><select id="hour">${hours}</select>` : ""}
          <div id="autherr"></div>
          <p style="margin-top:16px"><button class="btn primary" style="width:100%;justify-content:center">${{ signup: "Start learning", login: "Log in", forgot: "Send me the link", recover: "Set the new password" }[mode]}</button></p>
          ${mode === "login" ? `<p class="center"><button type="button" class="linkb" data-auth="forgot">Forgot your password?</button></p>` : ""}
          ${mode === "forgot" ? `<p class="center"><button type="button" class="linkb" data-auth="recover">I have a recovery code</button></p>` : ""}
          ${mode === "recover" ? `<p class="center"><button type="button" class="linkb" data-auth="forgot">Send me an email link instead</button></p>` : ""}
        </form>
      </div></div>`);
  }

  // ---------- home ----------
  function home() {
    shell("home");
    const s = S.sum, nx = nextUp(), d = done();
    const name = S.user.name ? ", " + esc(S.user.name.split(" ")[0]) : "";
    const total = s.cards.reduce((a, c) => a + c.n, 0);
    const lessonToday = s.lessons.some((l) => l.day === s.today);
    page(`<h1>Namaste${name}</h1>
      <div class="grid g4" style="margin-bottom:16px">
        <div class="card stat"><div class="v">${s.streak}</div><div class="k">day streak</div></div>
        <div class="card stat"><div class="v">${d.size}<span class="muted" style="font-size:1rem"> / ${LESSONS.length}</span></div><div class="k">lessons finished</div></div>
        <div class="card stat"><div class="v">${total}</div><div class="k">letters and words in training</div></div>
        <div class="card stat"><div class="v">${s.week.activeDays}<span class="muted" style="font-size:1rem"> / 7</span></div><div class="k">days studied this week</div></div>
      </div>
      <div class="card"><h2>Today's study</h2>
        <div class="todo ${s.due === 0 && total > 0 ? "done" : ""}"><div class="num">${s.due === 0 && total > 0 ? "✓" : "1"}</div><div class="grow"><b>Review</b><br><span class="muted">${total === 0 ? "Finish your first lesson and its letters will come back here for review." : s.due ? `${s.due} ${s.due === 1 ? "card is" : "cards are"} due. About ${Math.max(1, Math.round(s.due / 6))} minutes.` : "Nothing is due. Well done."}</span></div>${s.due ? `<a class="btn primary" href="#/review">Review</a>` : ""}</div>
        <div class="todo ${lessonToday ? "done" : ""}"><div class="num">${lessonToday ? "✓" : "2"}</div><div class="grow"><b>${lessonToday ? "Lesson done today" : "New lesson"}</b><br><span class="muted">${nx ? `Next: <i class="tx">${esc(nx.title)}</i>` : "You have finished every lesson. Keep reviewing."}</span></div>${nx ? `<a class="btn ${s.due ? "" : "primary"}" href="#/lesson/${nx.id}">${lessonToday ? "One more" : "Start"}</a>` : ""}</div>
        <div class="todo"><div class="num">3</div><div class="grow"><b>Write by hand</b><br><span class="muted">Five minutes of tracing and writing from memory fixes the letters.</span></div><a class="btn" href="#/write">Write</a></div>
        <div class="todo"><div class="num">4</div><div class="grow"><b>Talk</b><br><span class="muted">Act out a conversation: in a taxi, at the doctor, on the phone.</span></div><a class="btn" href="#/talk">Talk</a></div>
        <div class="todo"><div class="num">5</div><div class="grow"><b>Test yourself</b><br><span class="muted">Practice tests like the Aarambhika exam for a Hindi certificate from India.</span></div><a class="btn" href="#/test">Tests</a></div>
      </div>
      ${guest() ? `<div class="note"><b>You are learning without an account.</b> <span>Your progress is saved only in this browser, on this device.</span> <a href="#/signup">Create a free account</a> <span>to keep it safe. What you have learned so far comes along.</span></div>` : ""}
      ${S.user.has_code ? "" : `<div class="note"><b>Save a recovery code.</b> It lets you back in if you forget your password. <a href="#/settings">Make one in Settings</a></div>`}
      ${S.user.mail_note ? `<div class="note">Reminder emails cannot be sent to <b>${esc(S.user.email)}</b> yet. The site's email service only reaches approved addresses for now. Your progress is saved either way.</div>` : ""}
      <p class="muted small">One hour a day works best: 10 minutes of review, a lesson, some writing, and Hindi audio while you walk. On a busy day, do the review only.</p>`);
  }

  // ---------- course map ----------
  // the parts of the course: [name, first section, end]; each one is a tab of the page
  const GROUPS = [["Start here", 0, 8], ["Advanced talking", 8, 20], ["Writing", 20, 30], ["Advanced grammar", 30, 40], ["Long texts and translation", 40, 44], ["Academic Hindi and science", 44, 51], ["History, society, ideas", 51, 57], ["The Hindi language", 57, 60], ["Poetry", 60, 65], ["Stories and criticism", 65, 71], ["Life in India today", 71, 79]];
  const partOf = (sec) => Math.max(0, GROUPS.findIndex(([, a, b]) => { const k = TRACKS.findIndex((t) => t.key === sec); return k >= a && k < b; }));
  function learn(tab) {
    shell("learn");
    const d = done(), nx = nextUp(), g = GROUPS[tab - 1] ? tab - 1 : nx ? partOf(nx.sec) : 0;
    page(`<h1>Lessons</h1><p class="muted">Follow the lesson marked “Next”. First you try a few simple sentences, then you learn the characters, then everything else. A lesson counts as finished when you score ${PASS}% or more in its practice.</p><p class="row" style="gap:8px"><a class="btn sm" href="#/offline">⤓ <span>Download for learning without internet</span></a> <a class="btn sm" href="#/test">Test yourself</a></p><div class="parts-nav" role="navigation" aria-label="Parts of the course">${GROUPS.map(([n], i) => `<a href="#/learn/${i + 1}" ${i === g ? 'aria-current="page"' : ""}>${n}</a>`).join("")}</div><h2 class="part">${GROUPS[g][0]}</h2>` + TRACKS.slice(GROUPS[g][1], GROUPS[g][2]).map((t) => {
      const n = t.list.filter((l) => d.has(l.id)).length;
      return `<section class="track card" id="sec-${t.key}"><h2>${t.name} <small>${n} of ${t.list.length} finished</small></h2><p class="muted">${t.sub}</p><div class="meter" role="img" aria-label="${n} of ${t.list.length} finished"><i style="width:${(100 * n) / t.list.length}%"></i></div><div style="margin-top:14px">` +
        t.list.map((l) => `<a class="lesson ${d.has(l.id) ? "done" : ""} ${nx && nx.id === l.id ? "next" : ""}" href="#/lesson/${l.id}"><span class="no">${l.no}</span><span class="t"><b>${esc(l.title)}</b><span>You will be able to <i class="tx">${esc(l.can)}</i></span></span><span class="st">${d.has(l.id) ? "✓ Finished" : nx && nx.id === l.id ? "Next →" : "Open"}${HPOff.has(l.id) ? `<small class="ondev" title="On this device">⤓</small>` : ""}</span></a>`).join("") + `</div></section>`;
    }).join("") + `<p class="center"><a href="#/videos">Video lessons</a> · <a href="${chLists}" target="_blank" rel="noopener">All playlists on YouTube</a></p>`);
  }

  // ---------- videos: the whole course as long, slow video lessons, for people who learn only by watching ----------
  let FULL_ = null; const fulls = fetch("/video/full.json").then((r) => (r.ok && (r.headers.get("content-type") || "").includes("json") ? r.json() : [])).then((j) => { FULL_ = j; if (j.length && shown !== null) shell(shown); }).catch(() => { FULL_ = []; });
  const LEVELS = [["Beginner", (n) => n <= 20], ["Everyday Hindi", (n) => n > 20 && n <= 39], ["Going further", (n) => n > 39 && n <= 64], ["Conversations", (n) => n > 64 && n <= 84], ["Academic Hindi and science", (n) => n > 84 && n <= 112], ["History, society, ideas", (n) => n > 112 && n <= 136], ["The Hindi language", (n) => n > 136 && n <= 148], ["Poetry", (n) => n > 148 && n <= 168], ["Stories and criticism", (n) => n > 168 && n <= 192], ["Life in India today", (n) => n > 192]];
  const seenV = (id) => { let l = []; try { l = JSON.parse(localStorage.getItem("hp_seen") || "[]"); } catch {} if (id && !l.includes(id)) { l.push(id); try { localStorage.setItem("hp_seen", JSON.stringify(l)); } catch {} } return l; };
  const mins = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;
  async function videosPage(id) {
    await fulls; await vivs; shell("videos"); const seen = seenV(), name = (v) => (isVi() ? v.vi : v.title);
    if (!FULL_.length) return page(`<h1>Video lessons</h1><div class="card"><p>The first long video lessons are being made. Please come back soon.</p></div>`);
    const k = FULL_.findIndex((v) => v.id === id), v = FULL_[k];
    if (!v) {
      const next = FULL_.find((x) => !seen.includes(x.id)) || FULL_[0];
      return page(`<h1>Video lessons</h1><p class="muted">Learn Hindi only by watching. The lessons are slow. Every sentence comes several times, and a circle shows when it is your turn to speak. Watch them in order.</p><p class="small"><a href="#/offline">⤓ <span>Download for learning without internet</span></a></p><p><a class="btn primary" href="#/videos/${next.id}">▶ <span>${seen.length ? "Continue" : "Start"}</span> → ${next.no}. ${esc(name(next))}</a></p>
        ${LEVELS.map(([t, ok]) => { const l = FULL_.filter((x) => ok(x.no)); return l.length ? `<h2>${t}</h2><div class="vgrid">${l.map((x) => `<a class="vcard" href="#/videos/${x.id}"><img src="/video/${fid(x.id)}.jpg" alt="" loading="lazy" width="480" height="270"><b>${x.no}. ${esc(name(x))}</b><span class="small muted">${mins(fdur(x))}${seen.includes(x.id) ? " · ✓" : ""}</span></a>`).join("")}</div>` : ""; }).join("")}${listCard(await ytLists)}`);
    }
    const nx = FULL_[k + 1], pv = FULL_[k - 1];
    page(`<p class="small muted"><a href="#/videos">← Videos</a> · <span>lesson ${v.no}</span></p><h1>${esc(name(v))}</h1>
      <div class="card film long">${film(v.id, "longv")}
      <div class="parts">${v.parts.map(([, n, w], i) => [fat(v, i), n, w]).map(([t, n, w]) => `<button class="btn sm ghost" data-seek="${t}">${mins(t)} ${esc(isVi() ? w : n)}</button>`).join("")}</div>${ytLink(v.id)}</div>
      <div class="row spread" style="margin-top:18px">${pv ? `<a class="btn" href="#/videos/${pv.id}">Back</a>` : "<span></span>"}${nx ? `<a class="btn primary" href="#/videos/${nx.id}"><span>Next</span> → ${nx.no}. ${esc(name(nx))}</a>` : ""}</div>
      <p class="small" style="margin-top:18px"><a href="#/lesson/${v.src}">Practise this lesson with letters, words and questions</a></p>`);
  }
  // ---------- talk: every conversation, free choice ----------
  const PLACES = [["way", "On the way"], ["food", "Food and shopping"], ["people", "With people"], ["help", "When you need help"], ["heart", "Temple, meditation, nature"]];
  const twoSpeak = (l) => new Set(l.lines.map((x) => x.who)).size > 1;
  function talk() {
    shell("talk");
    const d = done();
    const row = (l, note) => `<a class="lesson ${d.has(l.id) ? "done" : ""}" href="#/lesson/${l.id}"><span class="t"><b>${esc(l.title)}</b><span>You will be able to <i class="tx">${esc(l.can)}</i></span></span><span class="st">${d.has(l.id) ? "✓ Finished" : note}</span></a>`;
    const more = [["start", "Speak first"], ["small", "Small talk"], ["core", "Everyday Hindi"], ["more", "Going further"], ["read", "Stories to read"], ...TRACKS.slice(8).filter((t) => t.list.some(twoSpeak)).map((t) => [t.key, t.name.replace(/^\d+\. /, "")])].map(([k, n]) => [n, TRACKS.find((t) => t.key === k).list.filter((l) => k === "start" || k === "small" || twoSpeak(l))]).filter(([, a]) => a.length);
    page(`<h1>Talk</h1><p class="muted">Pick a situation. Listen to the whole conversation, take a part and act it out, then swap parts. You can start with any of them.</p>
      <p><button class="btn primary" data-rand="1">Surprise me</button></p>` +
      PLACES.map(([k, n]) => `<section class="track card"><h2>${n}</h2>${HP.conv.filter((l) => l.s === k).map((l) => row(l, l.lv === 1 ? "Easy" : "A bit longer")).join("")}</section>`).join("") +
      `<section class="track card"><h2>Conversations from the lessons</h2><p class="muted">These come with the course. You can open them here at any time.</p>${more.map(([n, a]) => `<details><summary><b>${n}</b> <small class="muted">${a.length}</small></summary><div style="margin-top:10px">${a.map((l) => row(l, "Open")).join("")}</div></details>`).join("")}</section>`);
  }
  // plays a whole conversation, line by line
  let playing = 0;
  async function playAll() {
    const my = ++playing, l = L && L.l, btn = $("[data-playall]"); if (!l) return;
    btn.dataset.playall = "stop"; btn.textContent = "■ Stop";
    const wait = (ms) => new Promise((ok) => setTimeout(ok, ms)), here = () => my === playing && L && L.l === l && L.steps[L.step] === "read";
    const rows = document.querySelectorAll(l.paras ? ".ltx .sen" : ".line"), label = btn.dataset.label || "▶ Play the whole conversation";
    for (let i = 0; i < l.lines.length && here(); i++) {
      const x = l.lines[i]; rows[i].classList.add("now"); rows[i].scrollIntoView({ block: "nearest", behavior: "smooth" });
      speak(x.dev, { voice: lineVoice(x.who) }); const viaClip = !!clip(HP.sayText(x.dev)), t0 = Date.now(); await wait(400);
      while (here() && Date.now() - t0 < 15000 && (viaClip ? player && !player.ended && !player.error : "speechSynthesis" in window && speechSynthesis.speaking)) await wait(80);
      rows[i].classList.remove("now"); if (here()) await wait(350);
    }
    if (my === playing && btn.isConnected) { btn.dataset.playall = "1"; btn.textContent = label; }
  }
  const stopAll = () => { playing++; if (player) player.pause(); if ("speechSynthesis" in window) speechSynthesis.cancel(); const b = $("[data-playall]"); if (b) { b.dataset.playall = "1"; b.textContent = b.dataset.label || "▶ Play the whole conversation"; } document.querySelectorAll(".line.now,.sen.now").forEach((e) => e.classList.remove("now")); };

  // ---------- letters that people write in two ways: [css class, language form of the font] ----------
  const TWO = { "ख": ["old", "hi"], "झ": ["", "ne"], "ल": ["", "mr"], "श": ["", "mr"], "ऋ": ["old", "hi"], "१": ["old", "hi"], "५": ["old", "hi"], "८": ["old", "hi"], "९": ["old", "hi"] };
  const also = (dev) => (TWO[dev] ? `<div class="also"><b class="${TWO[dev][0]}" lang="${TWO[dev][1]}">${dev}</b><span>${dev === "ख" ? "Also written like this, with the two parts apart. Both are correct. Today schools and phones join them at the bottom, so nobody reads it as र + व." : "Also written like this. Both are correct. Learn to write the big one, and only recognise this one."}</span></div>` : "");

  // ---------- drawing pad ----------
  function pad(glyph, id = "pad") {
    if (HPWrite.has(glyph)) return HPWrite.pad(glyph);
    return `<div class="pad" id="${id}"><div class="guide" lang="hi" style="font-size:${glyph.length > 1 ? 130 : 190}px">${esc(glyph)}</div><canvas aria-label="Trace the letter here"></canvas></div>
      <div class="row" style="justify-content:center;margin-top:8px"><button class="btn sm" data-pad="clear">Clear</button><button class="btn sm" data-pad="guide">Hide the letter</button></div>`;
  }
  function initPad(root = document) {
    HPWrite.init(root);
    const box = $(".pad", root); if (!box || box.closest(".hwpad")) return;
    const c = $("canvas", box), ctx = c.getContext("2d");
    const fit = () => { const r = box.getBoundingClientRect(); c.width = r.width * 2; c.height = r.height * 2; ctx.scale(2, 2); ctx.lineWidth = 9; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = "#251c14"; };
    fit();
    let down = false;
    const pos = (e) => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    c.onpointerdown = (e) => { down = true; c.setPointerCapture(e.pointerId); ctx.beginPath(); const [x, y] = pos(e); ctx.moveTo(x, y); ctx.lineTo(x + 0.1, y + 0.1); ctx.stroke(); };
    c.onpointermove = (e) => { if (!down) return; const [x, y] = pos(e); ctx.lineTo(x, y); ctx.stroke(); };
    c.onpointerup = c.onpointercancel = () => { down = false; };
    box._clear = () => { ctx.clearRect(0, 0, c.width, c.height); };
  }

  // ---------- questions ----------
  function mc(prompt, right, wrongs, opts = {}) {
    const options = shuffle([{ t: right, ok: true }, ...wrongs.slice(0, 3).map((t) => ({ t, ok: false }))]);
    return { type: "mc", prompt, options, why: opts.why || "", say: opts.say || "", devaOpts: !!opts.devaOpts };
  }
  const uniq = (arr, key) => { const seen = new Set(); return arr.filter((x) => { const k = key(x); if (seen.has(k)) return false; seen.add(k); return true; }); };
  // wrong options that do not repeat each other's meaning either
  const pick3 = (pool) => { const out = []; for (const o of shuffle(pool)) { if (out.length < 3 && !out.some((x) => clash(x, o))) out.push(o); } return out; };
  function buildQuestions(l) {
    const qs = [];
    const earlier = LESSONS.filter((x) => x.track === l.track && (l.at ? x.at < l.at : x.no < l.no));
    const poolLetters = uniq([...l.letters, ...earlier.flatMap((x) => x.letters)], (x) => x.rom);
    const realWords = l.words.filter((w) => !isNote(w));
    const poolWords = uniq([...realWords, ...earlier.flatMap((x) => x.words).filter((w) => !isNote(w))], (x) => x.en);
    if (l.track === "start") {
      const pool = uniq(LESSONS.filter((x) => x.track === "start" && x.at <= l.at).flatMap((x) => x.lines), (x) => x.dev);
      l.lines.forEach((x, i) => {
        const o = pick3(pool.filter((y) => !clash(x, y)));
        if (canPlay(x.dev)) qs.push({ ...mc("Listen. What does it mean?", x.en, o.map((y) => y.en), { say: x.dev, why: `${x.dev} (${roman(x.dev)})` }), autoSay: true });
        else qs.push(mc(`What does this mean?<br><span class="rom" style="font-size:1.5rem">${esc(roman(x.dev))}</span>`, x.en, o.map((y) => y.en), { say: x.dev }));
        qs.push(mc(`How do you say “<i class="tx">${esc(x.en.replace(/\.$/, ""))}</i>”?`, roman(x.dev), o.map((y) => roman(y.dev)), { say: x.dev }));
        const words = x.dev.replace(/[।?!,]/g, "").trim().split(/\s+/);
        if (words.length >= 3 && new Set(words).size === words.length) qs.push({ type: "build", rom: true, prompt: `Put the words in order: <b>${esc(x.en)}</b>`, answer: words.map(roman).join(" "), tiles: shuffle(words.map(roman)), full: x.dev });
      });
      const parts = uniq(HP.start.filter((x) => x.at <= Math.max(3, l.at)).flatMap((x) => x.peek.parts), (p) => p[0]);
      const first = l.peek.parts[0], others = parts.filter((p) => p[1] !== first[1]);
      const last = mc(`You just met this letter. Which sound is it?${hi(first[0])}`, first[1], sample(uniq(others, (p) => p[1]), 3).map((p) => p[1]));
      return [...shuffle(qs).slice(0, 10), last];
    }
    if (l.track === "script") {
      l.letters.forEach((x) => {
        const others = poolLetters.filter((o) => o.rom !== x.rom);
        if (others.length >= 2) {
          qs.push(mc(`What sound is this?${hi(x.dev)}`, x.rom, sample(others, 3).map((o) => o.rom), { say: x.dev }));
          qs.push(canPlay(x.dev) && others.filter((o) => sound(o.rom) !== sound(x.rom)).length >= 3
            ? { ...mc(`Listen. Which letter did you hear?`, x.dev, sample(others.filter((o) => sound(o.rom) !== sound(x.rom)), 3).map((o) => o.dev), { say: x.dev, devaOpts: true }), autoSay: true }
            : mc(`Which letter is “<i class="tx">${esc(x.rom)}</i>”?`, x.dev, sample(others.filter((o) => o.dev !== x.dev), 3).map((o) => o.dev), { say: x.dev, devaOpts: true }));
        }
      });
      sample(realWords, 6).forEach((w) => {
        const others = poolWords.filter((o) => !clash(o, w));
        if (others.length >= 2) {
          qs.push(mc(`Read this word. How is it said?${hi(w.dev, w.dev.length > 8 ? "long" : "")}`, roman(w.dev), pick3(others).map((o) => roman(o.dev)), { say: w.dev, why: `${w.dev}: ${w.en}` }));
          if (others.length >= 3) qs.push(mc(`What does this mean?${hi(w.dev, w.dev.length > 8 ? "long" : "")}`, w.en, pick3(others).map((o) => o.en), { say: w.dev }));
        }
      });
      return shuffle(qs).slice(0, 14);
    }
    (l.quiz || []).forEach((q) => qs.push(mc(esc(q.q), q.o[q.a], q.o.filter((_, i) => i !== q.a), { why: q.why, devaOpts: hasDeva(q.o[0]) })));
    sample(l.words, 6).forEach((w, i) => {
      const others = poolWords.filter((o) => !clash(o, w));
      if (others.length < 3) return;
      qs.push(i % 3 === 2 && canPlay(w.dev)
        ? { ...mc("Listen. What does it mean?", w.en, pick3(others).map((o) => o.en), { say: w.dev, why: `${w.dev} (${roman(w.dev)})` }), autoSay: true }
        : i % 3 === 0
        ? mc(`What does this mean?${hi(w.dev, w.dev.length > 8 ? "long" : "")}`, w.en, pick3(others).map((o) => o.en), { say: w.dev })
        : mc(`Which is “<i class="tx">${esc(w.en)}</i>”?`, w.dev, pick3(others).map((o) => o.dev), { say: w.dev, devaOpts: true }));
    });
    const sentences = [...l.lines.map((x) => [x.dev, x.en]), ...(l.grammar || []).flatMap((g) => g.ex.map((e) => e.split("|")))]
      .filter(([dev]) => { const n = dev.trim().split(/\s+/).length; return n >= 3 && n <= 7 && !dev.includes("/") && !dev.includes("·") && !dev.includes("=") && !dev.includes("+"); });
    sample(sentences, 4).forEach(([dev, en]) => {
      const clean = dev.replace(/[।॥?!,:“”]/g, "").replace(/\s+/g, " ").trim();
      qs.push({ type: "build", prompt: `Put the words in order: <b>${esc(en)}</b>`, answer: clean, tiles: shuffle(clean.split(/\s+/)), full: dev });
    });
    return shuffle(qs).slice(0, 14);
  }

  // ---------- lesson ----------
  let L = null; // running lesson
  function lesson(id, test) { // test: straight to the questions
    const l = byId[id]; C = null;
    if (!l) return learn();
    shell(l.track === "conv" ? "talk" : "learn");
    const steps = l.track === "script" ? ["intro", "letters", "words", "practice"] : l.track === "start" ? ["say", "chat", "peek", "practice"] : ["read", "words", "grammar", ...(l.paras ? ["translate"] : []), ...(l.fill ? ["write"] : []), "practice"];
    L = { l, steps, step: 0, letter: 0, qs: null, qi: 0, firstRight: 0, asked: 0, retry: [], answered: false, pick: [] };
    if (test) L.step = steps.length - 1;
    drawLesson();
  }
  const altLang = () => (isVi() ? "en" : "vi");
  const toolbar = () => `<div class="tools"><button class="btn sm ghost" data-toggle="roman" aria-pressed="${S.roman}">${S.roman ? "✓" : "○"} Roman letters</button><button class="btn sm ghost" data-toggle="vi" aria-pressed="${S.vi}">${S.vi ? "✓" : "○"} <span lang="${altLang()}">${isVi() ? "English" : "Tiếng Việt"}</span></button>${L && ["read", "grammar"].includes(L.steps[L.step]) ? tieBtn() : ""}</div>`;
  function wordsTable(words) {
    return `<table class="words">${words.map((w) => `<tr><td class="s">${sayBtn(w.dev, "", true, voiceBtn(w.dev))}</td><td>${hi(w.dev)}${S.roman ? `<br>${rom(w.dev)}` : ""}</td><td>${esc(w.en)}${S.vi && w.alt ? `<br><span class="muted small" lang="${altLang()}">${esc(w.alt)}</span>` : ""}</td></tr>`).join("")}</table>`;
  }
  // ---------- introduction videos: /video/list.json says which lessons have one and which subtitles exist ----------
  let VID = null; const vids = fetch("/video/list.json").then((r) => r.json()).then((j) => { VID = j; }).catch(() => { VID = { langs: [], ids: {} }; });
  // video/vi.json = { lesson: [seconds, [start of each part]] }: the same films spoken in Vietnamese (files v<lesson>.*). Who reads the site in Vietnamese gets these.
  let VIV = {}; const vivs = fetch("/video/vi.json").then((r) => (r.ok && (r.headers.get("content-type") || "").includes("json") ? r.json() : {})).then((j) => { VIV = j; }).catch(() => {});
  const viFilm = (id) => isVi() && !!VIV[id] && (HPOff.online() || !!HPOff.film("v" + id) || !HPOff.film(id)), fid = (id) => (viFilm(id) ? "v" + id : id), fdur = (v) => (viFilm(v.id) ? VIV[v.id][0] : v.dur), fat = (v, i) => (viFilm(v.id) && VIV[v.id][1] ? VIV[v.id][1][i] : v.parts[i][0]);
  // iPhones refused every video (error 4) while the subtitle tracks stood in the page from the start. So the player begins without them and gets them when the film is known.
  const film = (id, dom = "", more = "") => `<video ${dom ? `id="${dom}"` : ""} data-id="${id}" data-file="${fid(id)}" data-try="${more ? more.split("|")[0] : 1}" controls playsinline preload="${more ? "auto" : "metadata"}" ${more ? "" : `poster="/video/${fid(id)}.jpg"`} src="${more ? more.split("|")[1] : HPOff.film(fid(id)) || `/video/${fid(id)}.mp4?v=2`}"></video>`;
  // /oops/... leaves only the lesson and a number in the server count
  const oops = (id, what) => { fetch(`/oops/${id}/${what}`, { cache: "no-store" }).catch(() => {}); };
  const onFilm = (type, f) => document.addEventListener(type, (e) => { const v = e.target; if (v && v.tagName === "VIDEO" && v.dataset.id) f(v, v.dataset.id); }, true);
  const longKey = (id) => "hp_at_" + id;
  onFilm("loadedmetadata", (v, id) => {
    if (v.dataset.meta) return; v.dataset.meta = "1"; if (v.dataset.try !== "1") oops(id, `loads-${v.dataset.try}`);
    if (v.id === "longv") { let at = 0; try { at = Number(localStorage.getItem(longKey(v.dataset.file))) || 0; } catch {} if (at > 5 && at < v.duration - 15) v.currentTime = at; } // go on where you stopped
    if (v.dataset.bare) return;
    vids.then(() => VID.langs.forEach(([k, n]) => { const t = document.createElement("track"); t.kind = "subtitles"; t.srclang = k; t.label = n; t.src = `/video/${v.dataset.file}.${k}.vtt`; v.append(t); }) || [60, 600].forEach((ms) => setTimeout(() => { if (!v.dataset.subs) [...v.textTracks].forEach((t) => { t.mode = t.language === S.lang && S.lang !== "en" && v.dataset.file === id ? "showing" : "disabled"; }); if (ms > 99) v.dataset.subs = "1"; }, ms)));
  });
  onFilm("timeupdate", (v, id) => {
    if (!v.dataset.ran && v.currentTime > 1 && !v.paused) { v.dataset.ran = "1"; if (/iPhone|iPad/.test(navigator.userAgent)) oops(id, `plays-${v.dataset.try}`); }
    if (v.id !== "longv") return; const at = v.currentTime;
    if (Math.abs(at - (Number(v.dataset.at) || 0)) > 4) { v.dataset.at = at; try { localStorage.setItem(longKey(v.dataset.file), Math.round(at)); } catch {} }
    if (at > v.duration * 0.9) seenV(id);
  });
  // A video that will not play gets a new player: plain, then with the whole file at once, then the same video from YouTube inside the page.
  onFilm("error", async (v, id) => {
    if (!v.isConnected || v.dataset.gone) return; v.dataset.gone = "1";
    const file = v.dataset.file, box = v.parentNode, n = Number(v.dataset.try), say = (t) => { let p = box.querySelector(".vnote"); if (!t) { if (p) p.remove(); return; } if (!p) { p = document.createElement("p"); p.className = "small vnote"; p.setAttribute("role", "status"); (box.querySelector("video") || box.firstElementChild).after(p); } p.textContent = T(t); };
    oops(id, `error-${n}-${v.error ? v.error.code : 0}${v.dataset.meta ? "-late" : ""}`);
    const again = (src) => { const d = document.createElement("div"); d.innerHTML = film(id, v.id, `${n + 1}|${src}`); const w = d.firstElementChild; w.dataset.bare = "1"; v.replaceWith(w); return w; };
    if (n === 1 && HPOff.film(file)) { const u = await HPOff.filmBlob(file).catch(() => ""); if (u && v.isConnected) return void again(u); }
    if (!HPOff.online()) return say(HPOff.film(file) ? "This video does not play here. Please try another browser." : "This video is not on this device. You need internet to watch it.");
    if (n === 1) return void again(`/video/${file}.mp4?v=2&t=2`);
    if (n === 2) {
      say("Loading the whole video. One moment.");
      try {
        const r = await fetch(`/video/${file}.mp4?v=2&all=1`); if (!r.ok) throw r.status;
        const b = new Blob([await r.arrayBuffer()], { type: "video/mp4" }); if (!v.isConnected) return;
        again(URL.createObjectURL(b)); return say("The video is ready. Press play.");
      } catch (x) { oops(id, `file-${+x || 0}`); }
    }
    if (!v.isConnected) return;
    if (YT[id]) { try { sessionStorage.setItem("hp-yt", "1"); } catch {} say(""); v.outerHTML = ytFrame(id); }
    else say("This video does not play here. Please try another browser.");
  });
  const ytFrame = (id) => `<iframe class="ytf" title="YouTube" src="https://www.youtube-nocookie.com/embed/${esc(YT[id])}?playsinline=1&rel=0&cc_load_policy=1&cc_lang_pref=${S.lang === "vi" ? "vi" : "en"}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
  // this device could not play our files a moment ago: the next lessons show the YouTube player at once
  const viaYt = (id) => { try { return HPOff.online() && !HPOff.film(fid(id)) && !!YT[id] && sessionStorage.getItem("hp-yt") === "1"; } catch { return false; } };
  // the same videos on YouTube: /data/yt.json = { lesson: youtube id }, written by the uploader
  let YT = {}; const ytj = (f) => fetch("/data/" + f).then((r) => r.json()).catch(() => ({}));
  // ytlater.json = { lesson: [youtube id, time] }: scheduled on YouTube, the link appears when the video is public (5 minutes later)
  Promise.all([ytj("yt.json"), ytj("ytlater.json")]).then(([j, w]) => { YT = j; for (const k in w) if (!YT[k] && Date.now() > w[k][1] + 3e5) YT[k] = w[k][0]; const f = L && $(".film"); if (f && !f.querySelector(".ytl")) f.insertAdjacentHTML("beforeend", ytLink(L.l.id)); }).catch(() => {});
  // the playlists of the channel: /data/playlists.json (id, name, about, and both in Vietnamese)
  const ytLists = ytj("playlists.json").then((x) => (Array.isArray(x) ? x : []));
  const listUrl = (id) => `https://www.youtube.com/playlist?list=${encodeURIComponent(id)}`, chLists = "https://www.youtube.com/@LearnHindi108/playlists";
  const listCard = (P) => (P.length ? `<div class="card" id="yt-lists"><h2>Our playlists on YouTube</h2><p class="muted">The same videos, sorted into lists. Choose one, press play, and YouTube shows one lesson after another.</p><div class="ylists">${P.map((x) => `<a class="ylist" href="${listUrl(x.id)}" target="_blank" rel="noopener"><b>▶ <i class="tx">${esc(isVi() ? x.vi : x.name)}</i></b><span class="small muted tx">${esc(isVi() ? x.avi : x.about)}</span></a>`).join("")}</div><p class="small"><a href="${chLists}" target="_blank" rel="noopener">All playlists on YouTube</a></p></div>` : "");
  const ytLink = (id) => (YT[id] ? `<p class="small ytl"><a href="https://youtu.be/${esc(YT[id])}" target="_blank" rel="noopener">▶ <span>Watch on YouTube</span></a> · <a href="${chLists}" target="_blank" rel="noopener">All playlists on YouTube</a></p>` : "");
  function intro(l) {
    if (!VID) { Promise.all([vids, vivs]).then(() => { if (L && L.l === l && L.step === 0 && VID.ids[l.id]) drawLesson(); }); return ""; }
    const sec = VID.ids[l.id]; if (!sec) return "";
    return `<div class="card film"><h2>Watch first</h2>${viaYt(l.id) ? ytFrame(l.id) : film(l.id)}<p class="small muted">A short introduction. You can switch the subtitles on, off or to another language with the button in the player.</p>${ytLink(l.id)}</div>`;
  }
  // the sentence as it was recorded (with its commas and question mark) for one word-by-word row
  const bare = (t) => t.replace(/[।?!,]/g, " ").replace(/\s+/g, " ").trim();
  function whole(l, row) { const k = row.map((w) => w[0]).join(" "); for (const t of [...l.lines, ...(l.chat || [])].flatMap((x) => [x.dev, ...x.dev.split(/(?<=[।?!])\s+/)])) if (bare(t) === k) return t; return k; }
  // long texts (sections 41 to 44): the whole text in paragraphs, its translation beside it on request
  const paras = (l) => l.paras.map((a, i) => l.lines.slice(a, l.paras[i + 1]));
  const longText = (l) => `<div class="card"><p class="muted">After this lesson you will be able to <i class="tx">${esc(l.can)}</i>.</p><h2>The whole text</h2><p class="small muted">First read or listen to all of it, without stopping at every new word. Press a sentence to hear it.</p>
    <div class="row" style="margin-bottom:12px"><button class="btn primary" data-playall="1" data-label="▶ Listen to the whole text">▶ Listen to the whole text</button><button class="btn" data-longtr="1" aria-expanded="false">Show the translation</button></div>
    <div class="ltx">${paras(l).map((p) => `<div class="lpar"><p class="lhi" lang="hi">${p.map((x) => `<span class="sen" role="button" tabindex="0" data-say="${esc(x.dev)}">${esc(x.dev)}</span>`).join(" ")}</p><p class="ltr" hidden>${p.map((x) => esc(x.en)).join(" ")}</p></div>`).join("")}</div></div>`;
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-longtr]"); if (!b) return; const on = b.getAttribute("aria-expanded") !== "true"; b.setAttribute("aria-expanded", on); b.textContent = on ? "Hide the translation" : "Show the translation"; document.querySelectorAll(".ltx").forEach((x) => x.classList.toggle("two", on)); document.querySelectorAll(".ltr").forEach((x) => { x.hidden = !on; }); });
  document.addEventListener("keydown", (e) => { if (e.target.classList && e.target.classList.contains("sen") && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.target.click(); } });
  function drawLesson() {
    const { l, steps, step } = L, name = steps[step];
    const head = `<p class="small muted">${l.track === "conv" ? `<a href="#/talk">← Talk</a>` : `<a href="#/learn/${partOf(l.sec) + 1}">← Lessons</a>`} · <span>${TRACKS.find((t) => t.key === l.sec).name}</span> · <span>lesson ${l.no}</span></p><h1>${esc(l.title)}</h1><div class="steps" aria-hidden="true">${steps.map((_, i) => `<i class="${i <= step ? "on" : ""}"></i>`).join("")}</div>`;
    const film = step === 0 ? intro(l) : "";
    const nav = (nextLabel = "Continue") => `<div class="row spread" style="margin-top:18px">${step > 0 ? `<button class="btn" data-step="-1">Back</button>` : "<span></span>"}<button class="btn primary" data-step="1">${nextLabel}</button></div>`;
    let body = "";
    if (name === "intro") {
      body = `<div class="card"><p class="muted">After this lesson you will be able to <i class="tx">${esc(l.can)}</i>.</p>${l.intro.map((p) => `<p>${p}</p>`).join("")}${l.tip ? `<div class="note"><b>Tip.</b> ${l.tip}</div>` : ""}</div>${nav("Meet the letters")}`;
    } else if (name === "letters") {
      const x = l.letters[L.letter];
      body = `${toolbar()}<div class="card"><p class="small muted">Letter ${L.letter + 1} of ${l.letters.length}</p><div class="letter-grid"><div class="center">${HPWrite.has(x.dev) ? HPWrite.show(x.dev) : `<div class="glyph" lang="hi">${esc(x.dev)}</div>`}<div class="row" style="justify-content:center">${sayBtn(x.dev, "", true, duoBtn(x.dev))}<span class="rom" style="font-size:1.6rem">${esc(x.rom)}</span></div><p style="margin-top:12px">${x.en}</p>${S.vi && x.alt ? `<p class="muted" lang="${altLang()}">${x.alt}</p>` : ""}${also(x.dev)}</div><div>${pad(x.dev)}<p class="small muted center" style="margin-top:8px">${HPWrite.has(x.dev) ? "Write it three times: with arrows, without them, then from memory. Say the sound each time." : "Trace it three times, then hide it and write it from memory. Say the sound each time."}</p></div></div></div>
        <div class="row spread" style="margin-top:18px"><button class="btn" data-letter="-1">Back</button><button class="btn primary" data-letter="1">${L.letter + 1 < l.letters.length ? "Next letter" : "Read some words"}</button></div>`;
    } else if (name === "say") {
      body = `<div class="card"><p class="muted">After this lesson you will be able to <i class="tx">${esc(l.can)}</i>.</p>${l.sec === "start" ? `<div class="note"><b>Let’s just try to speak.</b> <span>Two short lessons with simple sentences, only by ear. After them we learn properly, starting with the characters.</span></div>` : ""}<p class="small muted">${l.sec === "start" ? "Press 🔊, then say it aloud three times. Do not worry about the letters yet." : "Press 🔊, then say it aloud three times."}</p><div class="tools">${tieBtn()}</div>
        ${l.lines.map((x) => `<div class="line"><div class="body">${tie(x.dev, x.en, `<span class="rom big">${esc(roman(x.dev))}</span><div class="en">${esc(x.en)}</div>${hi(x.dev, "faint")}`, "first", true)}${S.vi && x.alt ? `<div class="en small" lang="${altLang()}">${esc(x.alt)}</div>` : ""}</div>${sayBtn(x.dev, "", true, micBtn(x.dev))}</div>`).join("")}</div>
        <div class="card"><h2>Word by word</h2><p class="small muted">Every sentence of this lesson in Hindi order. Press a word to hear it.</p>${l.lit.map((sen) => `<div class="lit">${sayBtn(whole(l, sen), "", false, voiceBtn(whole(l, sen)))}${sen.map(([dev, en, vi]) => `<button class="litw" data-say="${esc(dev)}"><span class="rom">${esc(roman(dev))}</span><span>${esc(isVi() ? vi : en)}</span></button>`).join("")}</div>`).join("")}<div class="note"><b>Tip.</b> <i class="tx">${l.tip}</i></div></div>${nav("Try a conversation")}`;
    } else if (name === "chat") {
      if (!C || C.id !== l.id) C = { id: l.id, lines: l.chat, me: "you", i: 0, shown: false };
      page(head + `<div id="chat"></div>` + nav("Now meet the letters")); drawChat(true); return;
    } else if (name === "peek") {
      const k = l.peek;
      body = `<div class="card center"><h2>Read a word you already say</h2><div class="peek">${k.parts.map(([d, rm]) => `<div><div class="hi" lang="hi">${esc(d)}</div><span class="rom">${esc(rm)}</span></div>`).join(`<div class="plus" aria-hidden="true">+</div>`)}</div>
        <div class="glyph word" lang="hi">${esc(k.dev)}</div><div class="row" style="justify-content:center">${sayBtn(k.dev, "", true, voiceBtn(k.dev))}<span class="rom" style="font-size:1.6rem">${esc(roman(k.dev))}</span></div><p style="font-size:1.2rem">${esc(isVi() ? k.vi : k.en)}</p><p class="tx">${esc(isVi() ? k.noteVi : k.note)}</p></div>${nav("Practise")}`;
    } else if (name === "read") {
      body = `${toolbar()}${l.paras ? longText(l) : ""}<div class="card">${l.paras ? "" : `<p class="muted">After this lesson you will be able to <i class="tx">${esc(l.can)}</i>.</p>`}<h2>${l.lineLabel || "Conversation"}</h2><p class="small muted">Listen to each line, then say it aloud. Understanding comes before grammar.</p>
        ${["core", "more", "read", "conv"].includes(l.track) && twoSpeak(l) ? `<div class="row" style="margin-bottom:12px"><button class="btn" data-playall="1">▶ Play the whole conversation</button><button class="btn ${l.track === "conv" ? "primary" : ""}" data-act="1">Act it out: take a part</button></div>` : ""}
        ${l.lines.map((x) => `<div class="line">${x.who ? `<div class="who" lang="hi">${esc(x.who)}</div>` : ""}<div class="body">${tie(x.dev, x.en, `${hi(x.dev)}${S.roman ? `<br>${rom(x.dev)}` : ""}<div class="en">${esc(x.en)}</div>`)}</div>${sayBtn(x.dev, lineVoice(x.who), true, micBtn(x.dev))}</div>`).join("")}
        </div><div id="chat"></div>${nav("See the words")}`;
    } else if (name === "words") {
      body = `${toolbar()}<div class="card"><h2>Words</h2><p class="small muted">Cover the right-hand side and test yourself before you move on.</p>${wordsTable(l.words)}${l.track === "script" && l.tip ? `<div class="note"><b>Tip.</b> ${l.tip}</div>` : ""}</div>${nav(l.track === "script" ? "Practise" : l.track === "conv" ? "Say more" : "How it works")}`;
    } else if (name === "grammar") {
      body = `${toolbar()}<div class="card gram"><h2>${l.track === "conv" ? "Say more" : "How it works"}</h2>${l.grammar.map((g) => `<h3>${esc(g.h)}</h3>${g.p ? `<p>${g.p.replace(/([\u0900-\u097F][\u0900-\u097F\u200d ]*[\u0900-\u097F]|[\u0900-\u097F])/g, '<span class="hi" lang="hi">$1</span>')}</p>` : ""}${g.ex.map((e) => { const [dev, en, vc] = e.split("|"); return `<div class="ex"><div class="row">${sayBtn(dev, vc, true, voiceBtn(dev))}<div class="body">${tie(dev, en, `${hi(dev)}${S.roman ? ` ${rom(dev)}` : ""}<br><span class="muted">${esc(en)}</span>`)}</div></div></div>`; }).join("")}`).join("")}</div>${nav(l.paras ? "Translate it" : l.fill ? "Write it yourself" : "Practise")}`;
    } else if (name === "translate") {
      body = HPPen.showTr(l, paras(l)) + nav("Write it yourself");
    } else if (name === "write") {
      body = HPPen.show(l) + nav("Practise");
    } else if (name === "practice") {
      if (!L.qs) { L.qs = buildQuestions(l); L.total = L.qs.length; }
      return drawQuestion(head);
    }
    page(head + film + body);
    initPad();
  }
  // ---------- act out a conversation: the site plays one part, the learner says the other ----------
  let C = null;
  function drawChat(auto) {
    const box = $("#chat"); if (!box || !C) return;
    const x = C.lines[C.i], end = !x, mine = x && x.who === C.me, sp = C.lines.map((l) => l.who);
    const bubble = (l) => `<div class="bub ${l.who === C.me ? "me" : ""}"><div class="small muted">${l.who === C.me ? "You" : `<i class="tx" lang="hi">${esc(l.who)}</i>`}</div><div class="talkrow"><div class="body">${tie(l.dev, l.en, `<span class="rom">${esc(roman(l.dev))}</span><br>${hi(l.dev)}<div class="en">${esc(l.en)}</div>`, "", true)}</div>${sayBtn(l.dev, lineVoice(l.who), false, micBtn(l.dev))}</div></div>`;
    box.innerHTML = `<div class="card"><h2>Your turn to talk</h2>${C.i === 0 ? `<p class="small muted">Answer out loud when it is your turn. Then check yourself.</p>` : ""}
      ${C.lines.slice(0, C.i + (x && (!mine || C.shown) ? 1 : 0)).map(bubble).join("")}
      ${end ? `<p><b>That was a real conversation in Hindi.</b></p><div class="row"><button class="btn" data-chat="again">Again</button><button class="btn" data-chat="swap">Swap parts</button></div>`
      : mine && !C.shown ? `<div class="bub me ask"><div class="small muted">Your turn. Say:</div><b class="tx" style="font-size:1.25rem">${esc(x.en)}</b></div><div class="row">${HPHear.can() ? `<button class="btn primary mic" data-mic="${esc(x.dev)}">🎤 <span>Say it, the computer checks</span></button>` : ""}<button class="btn ${HPHear.can() ? "" : "primary"}" data-chat="show">I said it. Let me hear it</button></div>`
      : `<div class="row"><button class="btn primary" data-chat="next">Continue</button></div>`}</div>`;
    tieLayout(box);
    if (auto && x && !mine) speak(x.dev, { voice: lineVoice(x.who) });
    if (C.i || C.shown) box.lastElementChild.scrollIntoView({ block: "end", behavior: "smooth" });
  }
  function drawQuestion(head) {
    const q = L.qs[L.qi];
    if (!q) return finishLesson();
    L.answered = false; L.pick = [];
    const count = `<p class="small muted">Question ${Math.min(L.asked + 1, L.total)} of ${L.total}${L.qi >= L.total ? " · second try" : ""}</p>`;
    let body;
    if (q.type === "mc") {
      body = `<div class="card q">${count}<div class="prompt">${q.prompt} ${q.autoSay ? sayBtn(q.say) : ""}</div><div class="opts">${q.options.map((o, i) => `<button class="opt" data-opt="${i}">${q.devaOpts ? hi(o.t) : esc(o.t)}</button>`).join("")}</div><div id="fb"></div></div>`;
    } else {
      body = `<div class="card q">${count}<div class="prompt">${q.prompt}</div><div class="tiles answer" id="ans" aria-label="Your sentence"></div><div class="tiles" id="bank">${q.tiles.map((t, i) => `<button class="tile ${q.rom ? "rom" : ""}" ${q.rom ? "" : `lang="hi"`} data-tile="${i}">${esc(t)}</button>`).join("")}</div><div class="row" style="margin-top:12px"><button class="btn primary" data-check="1">Check</button><button class="btn" data-reset="1">Start again</button></div><div id="fb"></div></div>`;
    }
    page((head || `<p class="small muted"><a href="#/learn">← Lessons</a></p><h1>${esc(L.l.title)}</h1>`) + body);
    if (q.autoSay) setTimeout(() => speak(q.say), 350);
  }
  function answer(ok, why, sayText) {
    if (L.answered) return; L.answered = true;
    const q = L.qs[L.qi], first = L.qi < L.total;
    if (first) { L.asked++; if (ok) L.firstRight++; else L.retry.push(q); }
    if (sayText) speak(sayText);
    $("#fb").innerHTML = `<div class="fb ${ok ? "good" : "bad"}"><b>${ok ? "✓ Correct." : "✗ Not quite."}</b> ${why || ""}</div><p style="margin-top:14px"><button class="btn primary" id="nextq" data-nextq="1">Next</button></p>`;
    $("#nextq").focus();
  }
  async function finishLesson() {
    if (L.retry.length && !L.retried) { L.retried = true; L.qs = L.qs.concat(L.retry.map((q) => (q.type === "mc" ? { ...q, options: shuffle(q.options) } : { ...q, tiles: shuffle(q.tiles) }))); L.retry = []; return drawQuestion(); }
    const { l, firstRight, total } = L, score = Math.round((100 * firstRight) / Math.max(1, total)), passed = score >= PASS;
    const here = location.hash;
    page(`<div class="card center"><p class="muted">Saving your result…</p></div>`);
    api("/practice", { n: total, correct: firstRight });
    let added = 0;
    if (passed) { const r = await api("/lesson/complete", { id: l.id, score, title: l.title, can: l.can, cards: lessonCards(l) }); if (!r.ok) toast("Could not save. Check your connection and do the practice again."); added = r.added || 0; HPOff.fill(); }
    await refresh();
    if (location.hash !== here) return; // the learner has moved on; the result is saved
    shell("learn");
    const nx = l.track === "conv" ? nextIn(HP.conv) || nextUp() : nextUp();
    page(`<div class="card center"><h1>${passed ? "Lesson finished" : "Almost there"}</h1><p class="stat"><span class="v">${score}%</span></p><p>${firstRight} of ${total} right on the first try.</p>
      ${passed ? `<p><b>You can now <i class="tx">${esc(l.can)}</i>.</b></p><p class="muted">${added ? `${added} new cards will come up for review from tomorrow.` : "Its cards are already in your review deck."}</p>` : `<p>You need ${PASS}% to finish the lesson. Try the questions again, or read the lesson once more first.</p>`}
      <div class="row" style="justify-content:center;margin-top:16px">${passed && nx ? `<a class="btn primary" href="#/lesson/${nx.id}">Next lesson</a>` : ""}${passed ? "" : `<a class="btn primary" href="#/lesson/${l.id}" data-again="test">Try again</a>`}<a class="btn" href="#/lesson/${l.id}" data-again="1">${passed ? "Do it again" : "Read the lesson again"}</a><a class="btn" href="#/home">Today</a></div></div>`);
    L = null;
  }

  // ---------- review ----------
  let R = null;
  async function review(extra) {
    shell("review");
    page(`<p class="muted">Loading your cards…</p>`);
    const j = await api("/cards/due?limit=30" + (extra ? "&extra=1" : ""));
    if (!j.ok) return;
    if (!j.cards.length) {
      return page(`<div class="card center"><h1>${extra ? "No cards yet" : "Nothing due"}</h1><p>${extra ? "Finish a lesson first; its letters and words become cards." : "Every card is resting until the day you are about to forget it."}</p><div class="row" style="justify-content:center">${extra ? "" : `<button class="btn" data-extra="1">Practise ahead anyway</button>`}<a class="btn primary" href="#/learn">Go to lessons</a></div></div>`);
    }
    R = { queue: j.cards.map((c) => ({ ...c, rev: c.kind !== "letter" && c.reps >= 2 && Math.random() < 0.4 })), shown: false, done: 0, total: j.cards.length };
    drawCard();
  }
  function drawCard() {
    const c = R.queue[0];
    if (!c) { refresh().then(() => { shell("review"); page(`<div class="card center"><h1>Review done</h1><p>${R.done} cards reviewed. ${S.sum.due ? `${S.sum.due} more are due.` : "That is all for today."}</p><div class="row" style="justify-content:center">${S.sum.due ? `<a class="btn primary" href="#/review" data-more="1">Continue</a>` : ""}<a class="btn" href="#/home">Today</a></div></div>`); }); return; }
    const info = INDEX[c.key] || { dev: c.front, en: c.back, alt: "" };
    const long = c.front.length > 10;
    const front = c.rev ? `<div class="front plain">${esc(info.en)}</div><p class="muted">Say it in Hindi, then write it on paper.</p>` : `<div class="front ${long ? "long" : ""}" lang="hi">${esc(c.front)}</div>${c.kind !== "letter" && !scriptDone() ? `<p class="rom" style="font-size:1.3rem">${esc(roman(c.front))}</p>` : ""}<div>${sayBtn(c.front, "", true, voiceBtn(c.front))}</div>`;
    const back = c.rev
      ? `<div class="front ${long ? "long" : ""}" lang="hi">${esc(c.front)}</div><div class="row" style="justify-content:center">${sayBtn(c.front, "", true, voiceBtn(c.front))}<span class="rom">${esc(roman(c.front))}</span></div>`
      : `<p style="font-size:1.3rem;margin:10px 0 2px">${esc(info.en)}</p>${c.kind !== "letter" && scriptDone() ? `<p class="rom">${esc(roman(c.front))}</p>` : ""}${S.vi && info.alt ? `<p class="muted" lang="${altLang()}">${esc(info.alt)}</p>` : ""}`;
    page(`<div class="row spread"><h1 style="margin:0">Review</h1><span class="muted">${R.done} done · ${R.queue.length} left</span></div>
      <div class="meter" style="margin:12px 0 16px"><i style="width:${(100 * R.done) / (R.done + R.queue.length)}%"></i></div>
      <div class="card flash">${front}${R.shown ? `<hr style="width:60%;border:0;border-top:1px solid var(--line);margin:16px auto">${back}` : ""}</div>
      ${R.shown ? `<div class="grades"><button class="btn" data-grade="0">Again<small>forgot · 1</small></button><button class="btn" data-grade="1">Hard<small>barely · 2</small></button><button class="btn primary" data-grade="2">Good<small>knew it · 3</small></button><button class="btn" data-grade="3">Easy<small>instantly · 4</small></button></div>`
        : `<p class="center"><button class="btn primary" data-show="1" style="min-width:220px;justify-content:center">Show answer <span class="small" style="opacity:.8">(space)</span></button></p><p class="center small muted">Answer in your head first. The effort of recalling is what builds memory.</p>`}`);
  }
  async function grade(g) {
    const c = R.queue.shift(); R.shown = false;
    if (g === 0) R.queue.splice(Math.min(R.queue.length, 4), 0, c); else R.done++;
    drawCard();
    api("/cards/review", { key: c.key, grade: g });
  }

  // ---------- write ----------
  let W = { i: 0 };
  function write() {
    shell("write");
    const d = done();
    let pool = HP.script.filter((l) => d.has(l.id) && l.id !== "s14").flatMap((l) => l.letters);
    const all = !pool.length;
    if (all) pool = HP.script[0].letters;
    W.pool = pool; W.i = W.i % pool.length;
    const x = pool[W.i];
    page(`<h1>Write by hand</h1><p class="muted">${all ? "These are the first four letters. Letters from each script lesson you finish are added here." : `${pool.length} letters from the lessons you have finished.`} Writing by hand makes letters stick better than looking or typing does.</p>
      <div class="card"><div class="letter-grid"><div class="center"><div class="row" style="justify-content:center">${sayBtn(x.dev, "", true, duoBtn(x.dev))}<span class="rom" style="font-size:2rem">${esc(x.rom)}</span></div><p>${x.en}</p>${S.vi && x.alt ? `<p class="muted" lang="${altLang()}">${x.alt}</p>` : ""}${HPWrite.has(x.dev) ? HPWrite.show(x.dev) : ""}<p class="small muted">Write it three times on the screen, then five times on paper.</p>${also(x.dev)}</div><div>${pad(x.dev)}</div></div></div>
      <div class="row spread"><button class="btn" data-w="-1">Back</button><button class="btn" data-w="r">Random</button><button class="btn primary" data-w="1">Next letter</button></div>`);
    initPad();
  }

  // ---------- sounds: tell hard pairs apart, then record yourself ----------
  let P = null, rec = null, mine = null;
  function sounds() {
    shell("sounds");
    const g = P && HP.pairs.find((x) => x.id === P.id);
    const list = HP.pairs.map((x) => `<button class="btn sm ${g && g.id === x.id ? "primary" : "ghost"}" data-pair="${x.id}">${esc(X(x.title))}</button>`).join("");
    let body = `<h1>Sounds</h1><p class="muted">These pairs change the meaning of a word. Train your ear first, then your mouth. Five minutes a day is plenty.</p><div class="row card">${list}</div>`;
    if (g) {
      const all = g.pairs.flat().map(parseWord);
      const uniqWords = all.filter((w, i) => all.findIndex((o) => o.dev === w.dev) === i);
      body += `<div class="card"><h2>${esc(X(g.title))}</h2><p>${esc(isVi() ? g.vi : g.tip)}</p>${S.vi ? `<p class="muted" lang="${altLang()}">${esc(isVi() ? g.tip : g.vi)}</p>` : ""}${wordsTable(uniqWords)}</div>
        <div class="card q"><h2>Which word do you hear?</h2><p class="small muted">${P.n} answered, ${P.ok} right.</p>
        <div class="row" style="margin-bottom:12px">${sayBtn(P.word.dev, P.voice)}</div>
        <div class="opts">${P.opts.map((w, i) => `<button class="opt ${P.picked === null ? "" : w.dev === P.word.dev ? "right" : i === P.picked ? "wrong" : ""}" data-hear="${i}" ${P.picked === null ? "" : "disabled"}>${hi(w.dev)} ${P.picked === null ? "" : `<span class="muted">${esc(w.en)}</span>`}</button>`).join("")}</div>
        ${P.picked === null ? "" : `<p style="margin-top:14px"><button class="btn primary" data-hearnext="1">Next</button></p>`}</div>
        <div class="card"><h2>Now you</h2><p>Press the button, say <b>${uniqWords.map((w) => hi(w.dev)).join(" , ")}</b>, and press again to stop. Then compare yourself with the recording. Your voice stays on this device.</p>
        <div class="row"><button class="btn ${rec ? "primary" : ""}" data-rec="1">${rec ? "■ Stop" : "● Record"}</button>${mine ? `<button class="btn" data-mine="1">▶ Hear me</button>` : ""}<button class="btn" data-model="1">▶ Hear the recording</button></div></div>`;
    }
    page(body);
  }
  function newPair(id) {
    const g = HP.pairs.find((x) => x.id === id), keep = P && P.id === id ? P : { n: 0, ok: 0 };
    const pair = g.pairs[Math.floor(Math.random() * g.pairs.length)].map(parseWord);
    P = { id, n: keep.n, ok: keep.ok, opts: pair, word: pair[Math.floor(Math.random() * 2)], voice: Math.random() < 0.5 ? "f" : "m", picked: null };
  }
  async function record() {
    if (rec) return rec.stop();
    if (!navigator.mediaDevices || !window.MediaRecorder) return toast("This browser cannot record.");
    try {
      const st = await navigator.mediaDevices.getUserMedia({ audio: true }), parts = [];
      rec = new MediaRecorder(st);
      rec.ondataavailable = (e) => parts.push(e.data);
      rec.onstop = () => { st.getTracks().forEach((t) => t.stop()); if (mine) URL.revokeObjectURL(mine); mine = URL.createObjectURL(new Blob(parts, { type: rec.mimeType })); rec = null; if (location.hash.startsWith("#/sounds")) { const y = window.scrollY; sounds(); window.scrollTo(0, y); } };
      rec.start(); const y = window.scrollY; sounds(); window.scrollTo(0, y);
    } catch { rec = null; toast("Allow the microphone to record yourself."); }
  }

  // ---------- progress ----------
  // show a stored card in the language chosen now, not the one it was saved in
  const back = (c) => (INDEX[c.key] || INDEX["P:" + c.front] || INDEX["W:" + c.front] || INDEX["L:" + c.front] || { en: c.back }).en;
  function progress() {
    shell("progress");
    const s = S.sum, d = done();
    const days = Object.fromEntries(s.activity.map((a) => [a.day, a]));
    const t = new Date(s.today + "T00:00:00Z");
    let cells = "";
    for (let i = 55; i >= 0; i--) {
      const dt = new Date(t.getTime() - i * 86400000).toISOString().slice(0, 10), a = days[dt];
      const n = a ? a.reviews + a.lessons * 10 : 0;
      cells += `<div class="${n ? (n > 60 ? "a3" : n > 20 ? "a2" : "a1") : ""} ${i === 0 ? "today" : ""}" title="${dt}: ${a ? T(`${a.reviews} answers, ${a.lessons} lessons`) : T("no study")}">${a && (a.reviews || a.lessons) ? a.reviews || "✓" : ""}</div>`;
    }
    const total = s.cards.reduce((a, c) => a + c.n, 0), strong = s.cards.reduce((a, c) => a + (c.strong || 0), 0), growing = s.cards.reduce((a, c) => a + (c.growing || 0), 0);
    const acc = s.week.reviews ? Math.round((100 * s.week.correct) / s.week.reviews) : null;
    const kinds = Object.fromEntries(s.cards.map((c) => [c.kind, c.n]));
    page(`<h1>What you have learned</h1>
      <div class="grid g4" style="margin-bottom:16px">
        <div class="card stat"><div class="v">${kinds.letter || 0}</div><div class="k">letters and signs</div></div>
        <div class="card stat"><div class="v">${kinds.word || 0}</div><div class="k">words</div></div>
        <div class="card stat"><div class="v">${kinds.phrase || 0}</div><div class="k">phrases and sentences</div></div>
        <div class="card stat"><div class="v">${strong}</div><div class="k">strong memories (3 weeks or more between reviews)</div></div>
      </div>
      <div class="card"><h2>This week</h2><p>You studied on <b>${s.week.activeDays}</b> of the last 7 days, finished <b>${s.week.lessons}</b> lesson${s.week.lessons === 1 ? "" : "s"}, and gave <b>${s.week.reviews}</b> answers${acc !== null ? `, <b>${acc}%</b> of them right` : ""}. Your streak is <b>${s.streak}</b> day${s.streak === 1 ? "" : "s"}.</p>
        <p class="small muted">Of ${total} items in training: ${strong} strong, ${growing} growing, ${total - strong - growing} new.</p>
        ${guest() ? "" : `<button class="btn sm" data-mail="weekly">Email me this summary</button>`}</div>
      <div class="card"><h2>Last 8 weeks</h2><p class="small muted">Each square is a day; the number is how many answers you gave. Today has the dark outline.</p><div class="cal">${cells}</div></div>
      <div class="card"><h2>You can now…</h2>${s.lessons.length ? `<ul class="can">${s.lessons.slice().reverse().map((l) => { const o = byId[l.lesson_id] || l; return `<li>${esc(o.can || o.title)} <span class="muted small">· ${esc(o.title)}, ${l.day}</span></li>`; }).join("")}</ul>` : `<p class="muted">Finish your first lesson and it will be listed here.</p>`}
        <p class="small muted" style="margin-top:12px">${d.size} of ${LESSONS.length} lessons finished.</p></div>
      ${s.recent.length ? `<div class="card"><h2>New in the last 7 days</h2><div class="chips">${s.recent.map((c) => `<div class="chip">${hi(c.front)}<span>${esc(back(c))}</span></div>`).join("")}</div></div>` : ""}
      ${s.weak.length ? `<div class="card"><h2>Worth another look</h2><p class="small muted">The items you have forgotten most often.</p><div class="chips">${s.weak.map((c) => `<div class="chip">${hi(c.front)}<span>${esc(back(c))} · <i class="tx">forgotten ${c.lapses}×</i></span></div>`).join("")}</div></div>` : ""}`);
  }

  // ---------- settings ----------
  const offCard = () => `<div class="card offcard"><h2>Learn without internet</h2><p>Download lessons to this device, with or without videos.</p><a class="btn" href="#/offline">Choose lessons</a></div>`;
  function settings() {
    shell("settings");
    const u = S.user;
    if (u.guest) return page(`<h1>Settings</h1>
      <form class="card" id="prefs"><h2>${isVi() ? "Bạn" : "You"}</h2>
        <label for="s-name">Name</label><input id="s-name" type="text" maxlength="60" value="${esc(u.name)}">
        ${langField(u.lang || S.lang)}
        <h2 style="margin-top:22px">Lessons</h2>
        <label class="check"><input id="s-roman" type="checkbox" ${u.show_roman ? "checked" : ""}><span>Show roman letters under Hindi. Switch this off after the script lessons.</span></label>
        <label class="check"><input id="s-vi" type="checkbox" ${u.show_vi ? "checked" : ""}><span>${isVi() ? "Also show the English meanings" : "Also show Vietnamese meanings and sound hints (Tiếng Việt)"}</span></label>
        <div class="row" style="margin-top:16px"><button class="btn primary">Save</button></div></form>
      ${offCard()}<div class="card"><h2>Account</h2><p>You are learning without an account. If you clear this browser or change device, your progress is gone. An account is free, keeps it safe and can send reminders.</p>
        <div class="row"><a class="btn primary" href="#/signup">Create a free account</a><a class="btn" href="#/login">Log in</a><button class="btn ghost" data-gclear="1">Delete my progress on this device</button></div></div>`);
    const hours = Array.from({ length: 24 }, (_, h) => `<option value="${h}" ${h === u.remind_hour ? "selected" : ""}>${String(h).padStart(2, "0")}:00</option>`).join("");
    page(`<h1>Settings</h1>
      <form class="card" id="prefs"><h2>${isVi() ? "Bạn" : "You"}</h2>
        <label for="s-name">Name</label><input id="s-name" type="text" maxlength="60" value="${esc(u.name)}">
        <p class="small muted" style="margin-top:8px">Account email: <b>${esc(u.email)}</b></p>
        ${langField(u.lang || S.lang)}
        <h2 style="margin-top:22px">Lessons</h2>
        <label class="check"><input id="s-roman" type="checkbox" ${u.show_roman ? "checked" : ""}><span>Show roman letters under Hindi. Switch this off after the script lessons.</span></label>
        <label class="check"><input id="s-vi" type="checkbox" ${u.show_vi ? "checked" : ""}><span>${isVi() ? "Also show the English meanings" : "Also show Vietnamese meanings and sound hints (Tiếng Việt)"}</span></label>
        <h2 style="margin-top:22px">Emails</h2>
        ${u.mail_note ? `<div class="note">Emails cannot reach this address yet. The site's free email service only sends to addresses the site owner has approved. Saving these settings makes the site try again.</div>` : ""}
        <label class="check"><input id="s-remind" type="checkbox" ${u.remind ? "checked" : ""}><span>Daily reminder, only on days when I have not studied yet</span></label>
        <label class="check"><input id="s-weekly" type="checkbox" ${u.weekly ? "checked" : ""}><span>Weekly summary of what I learned, every Sunday</span></label>
        <label for="s-hour">Send at</label><select id="s-hour">${hours}</select>
        <label for="s-tz">Time zone</label><input id="s-tz" type="text" value="${esc(u.tz)}"><p class="small muted">Your device says: <b>${esc(Intl.DateTimeFormat().resolvedOptions().timeZone)}</b></p>
        <div class="row" style="margin-top:16px"><button class="btn primary">Save</button><button class="btn" type="button" data-mail="daily">Send a test reminder</button></div>
      </form>
      <form class="card" id="pwform"><h2>Change password</h2><label for="p-old">Current password</label><input id="p-old" type="password" autocomplete="current-password"><label for="p-new">New password</label><input id="p-new" type="password" autocomplete="new-password" minlength="8"><div id="pwerr"></div><p style="margin-top:14px"><button class="btn">Change password</button></p></form>
      <form class="card" id="codeform"><h2>Recovery code</h2><p class="muted">${u.has_code ? "You have a recovery code. If you lost it, make a new one; the old one stops working." : "You have no recovery code yet. Make one now, so you can get back in if you forget your password."}</p><label for="c-pw">Current password</label><input id="c-pw" type="password" autocomplete="current-password"><div id="codeerr"></div><p style="margin-top:14px"><button class="btn">Make a new code</button></p></form>
      ${offCard()}<div class="card"><h2>Account</h2><div class="row"><button class="btn" data-logout="1">Log out</button><button class="btn ghost" data-delete="1">Delete my account and all progress</button></div></div>`);
  }

  // ---------- about ----------
  function about() {
    shell("about");
    const cred = MAN && MAN.credits.length ? MAN.credits.map((c) => `<span lang="hi">${esc(c.word)}</span>: <a href="${esc(c.page)}">${esc(c.by || "Wikimedia Commons")}</a>, ${c.licence_url ? `<a href="${esc(c.licence_url)}">${esc(c.licence)}</a>` : esc(c.licence)}`).join(" · ") : "";
    if (isVi()) return page(DICT.about.replace(/\{n\}/g, MAN ? MAN.credits.length : 0).replace("{cred}", cred).replace(/<!--audio-->([\s\S]*?)<!--\/audio-->/g, MAN ? "$1" : "").replace(/<!--real-->([\s\S]*?)<!--\/real-->/g, cred ? "$1" : "").replace("{join}", S.user ? "" : `<p class="center"><a class="btn primary" href="#/">Tạo tài khoản miễn phí</a></p>`));
    page(`<h1>About Hindi Path</h1>
      <div class="card"><h2>Who made this</h2>
        <p>I'm <b>Phùng Quang Hưng</b>, a wildlife and documentary photographer in Da Nang, Vietnam. I speak Vietnamese and English and I'm learning Hindi. I wanted one place that starts with the script, explains things clearly and shows me what I have learned, so I had this site built, with the help of AI. It is free for anyone who wants to learn too.</p>
        <p><a class="btn primary" href="https://pureeye.art/" target="_blank" rel="noopener">Visit my main website: pureeye.art ↗</a></p></div>
      <div class="card"><h2>The method</h2>
        <p><b>Try to speak first.</b> Two short lessons let you say some simple sentences, only by ear, with a small chat in each. That is enough to get the taste of it.</p>
        <p><b>Then learn properly, starting with the characters.</b> Devanagari is regular: one letter, one sound. Roman spelling hides the differences that matter most, such as the two kinds of t. The script lessons take two to three weeks. After them come four easy chats that you can already read.</p>
        <p><b>Write by hand.</b> Studies of adults learning a new script found that writing letters by hand led to faster and more lasting recognition than typing or only looking. Every letter writes itself stroke by stroke, and a pad checks the order and direction of your own strokes. The order follows the Hindi Praveshika. Some people begin क with the upright line, and that is fine too.</p>
        <p><b>Recall, do not reread.</b> Trying to remember an answer before seeing it builds memory far better than reading it again. Lessons end with questions, and missed questions come back once.</p>
        <p><b>Spaced review.</b> Each letter and word returns after 1 day, then 3, then about a week, then longer, and sooner if you forget it. Ten minutes a day is enough.</p>
        <p><b>Meaning before rules.</b> Each lesson starts with real sentences to hear and say. The grammar note comes after, as a map of what you just met.</p>
        <p><b>Short and daily.</b> A reminder email arrives only on days you have not studied, and a weekly summary lists what you learned.</p></div>
      <div class="card"><h2>Listening</h2><p>${MAN ? "Almost every letter, word and sentence has a recorded voice, a woman, a man or both. Press 🔊 again to hear the other voice, or <b>slow</b> to hear it stretched out. Where no recording was good enough, you hear the Hindi voice of your phone or browser." : "The 🔊 buttons use the Hindi voice of your phone or browser."}</p>
        ${MAN && MAN.credits.length ? `<p>For ${MAN.credits.length} common words you first hear a real Hindi speaker, recorded by volunteers of Wikimedia Commons.</p>` : ""}
        ${MAN ? `<p>The two course voices are made by a computer (OmniVoice). They are invented voices, not copies of a real person. Several takes were made of each clip, a speech recogniser listened to all of them, and the clearest was kept. No native teacher has checked them one by one, so also listen to real speakers every day: talks, films, bhajans and a tutor.</p>` : ""}
        <p>The <b>Sounds</b> page trains the pairs learners mix up, such as क and ख, and lets you record yourself and compare.</p><p><b>Let the computer listen.</b> Press 🎤 beside a sentence and say it. The recording goes to Cloudflare, where a speech program (Whisper) turns it into text, and the page shows which words it understood. Hindi Path does not keep the recording. It costs you nothing. The program guesses whole words, so it cannot judge every small sound.</p></div>
      <div class="card"><h2>In your language</h2><p>The whole site, lessons included, is in English and in Vietnamese. Choose yours when you sign up or in Settings. <b lang="vi">Trang này có đầy đủ tiếng Việt.</b></p></div>
      <div class="card"><h2>With or without an account</h2><p>Every lesson is open to everyone. Without an account your progress stays only in your browser and nothing about it is sent to the site. With a free account it is saved on the site, works on all your devices, and reminders become possible. You can start without one and take your progress along later.</p></div>
      <div class="card"><h2>Sources and credits</h2>
        <p>The lessons are written for this site. Their order and coverage follow these books:</p>
        <ul><li>Herman van Olphen, <i>Hindi Praveshika: Beginners Hindi, writing and conversation</i> and <i>First-Year Hindi Course</i>, parts 1 and 2 (University of Texas at Austin). The script track follows the Praveshika's order of letters.</li>
        <li>Rajiv Ranjan, <i>Basic Hindi</i> (Michigan State University Libraries, 2021), an open textbook under the Creative Commons Attribution-NonCommercial 4.0 licence. Its chapter topics shaped the everyday track.</li>
        <li>Central Hindi Directorate, <i>A Basic Grammar of Modern Hindi</i> (Government of India), used to check the grammar notes on agreement, ने, commands and the future.</li>
        <li>Word genders and meanings were compared with the Hindi entries of Wiktionary.</li></ul>
        <p>The Kabir couplets, the proverbs, the old folk tales behind two of the stories, and the aarti “Om Jai Jagdish Hare” (written around 1870) are out of copyright.</p>
        <p>Course voices: <a href="https://github.com/k2-fsa/OmniVoice">OmniVoice</a> by the k2-fsa team, model licence CC BY-NC.</p>
        ${MAN && MAN.credits.length ? `<details><summary>Real speakers: ${MAN.credits.length} recordings from Wikimedia Commons</summary><p class="small">Shortened and evened out in volume. ${MAN.credits.map((c) => `<span lang="hi">${esc(c.word)}</span>: <a href="${esc(c.page)}">${esc(c.by || "Wikimedia Commons")}</a>, ${c.licence_url ? `<a href="${esc(c.licence_url)}">${esc(c.licence)}</a>` : esc(c.licence)}`).join(" · ")}</p></details>` : ""}
        <p class="small muted">Hindi Path is free and carries no advertising.</p></div>
      ${S.user ? "" : `<p class="center"><a class="btn primary" href="#/">Create a free account</a></p>`}`);
  }

  // ---------- router ----------
  async function route() {
    const [, name = "", arg, sub] = location.hash.split("/");
    if (name !== "test") HPTest.leave();
    if (playing) stopAll();
    if (L && name !== "lesson") L = null;
    if (name !== "lesson") C = null;
    if (name === "reset") return resetPage(arg);
    if ((!S.user || guest()) && ["signup", "login", "forgot", "recover"].includes(name)) return landing(name);
    // a link straight to a lesson opens for everyone
    if (!S.user && ["learn", "lesson", "talk", "videos", "sounds", "write", "test", "offline"].includes(name)) await beGuest();
    if (!S.user) { if (name === "about") return about(); return landing("signup"); }
    if (!S.user.lang) return chooseLang();
    if (["", "signup", "login", "forgot", "recover"].includes(name)) return (location.hash = "#/home");
    if (name === "home") { const h = location.hash; await refresh(); if (location.hash !== h) return; return S.user ? home() : landing("login"); }
    if (name === "learn") return learn(Number(arg));
    if (name === "videos") return videosPage(arg);
    if (name === "talk") return talk();
    if (name === "test") return HPTest.show(arg, sub);
    if (name === "lesson") return lesson(arg);
    if (name === "review") return review(false);
    if (name === "write") return write();
    if (name === "sounds") return sounds();
    if (name === "progress") { const h = location.hash; await refresh(); if (location.hash !== h) return; return S.user ? progress() : landing("login"); }
    if (name === "settings") return settings();
    if (name === "offline") return HPOff.show();
    if (name === "about") return about();
    location.hash = "#/home";
  }
  const sayWait = async (text, voice) => { // says one line and waits until it is finished
    speak(text, { voice }); const mine = player, t0 = Date.now(), nap = (ms) => new Promise((r) => setTimeout(r, ms)); await nap(400);
    if (clip(HP.sayText(text))) while (player === mine && !mine.ended && !mine.paused && Date.now() - t0 < 15000) await nap(80); else while (window.speechSynthesis && speechSynthesis.speaking && Date.now() - t0 < 15000) await nap(80);
    await nap(450);
  };
  HPPen.init({ esc, hi, roman, T, sayBtn, speak: (t) => speakDevice(t), stop: () => { if (player) player.pause(); }, api });
  HPTest.init({ shell, page, esc, hi, X, T, api, sayBtn, sayWait, lineVoice, byId, roman, hush: () => { if (player) player.pause(); if ("speechSynthesis" in window) speechSynthesis.cancel(); } });
  // the order in which lessons are downloaded: the same as "Next", or section by section from a chosen one ("*" = all sections)
  const inOrder = (from) => { const flat = TRACKS.flatMap((t) => t.list), k = TRACKS.findIndex((t) => t.key === from); return from === "*" ? flat.map((l) => l.id) : k > -1 ? TRACKS.slice(k).flatMap((t) => t.list).map((l) => l.id) : [...new Set([...PATH, ...[...HP.script, ...HP.course].map((l) => l.id), ...FURTHER, ...TRACKS.slice(8).flatMap((t) => t.list).map((l) => l.id), ...HP.conv.map((l) => l.id), ...flat.map((l) => l.id)])]; };
  HPOff.init({ appPage, shell, page, esc, T, done, order: inOrder, vi: isVi, title: (id) => (byId[id] ? byId[id].title : ""), refresh, sections: () => TRACKS.map((t) => [t.key, T(t.name)]), sync: async () => { if (await HPOff.send(raw)) { await refresh(); toast("Your progress is saved in your account."); } } });
  async function beGuest() { S.user = HPGuest.start(S.lang); await refresh(); }
  // after signing up or logging in: what was learned without an account moves into the account
  async function bringAlong(isNew) {
    if (!HPGuest.exists()) return;
    if (!HPGuest.hasProgress()) return HPGuest.clear();
    if (!isNew && !HPGuest.pending() && !confirm(T("You also learned on this device without an account. Add that progress to this account?"))) return;
    HPGuest.pending(true);
    const j = await api("/import", HPGuest.pack()).catch(() => ({ ok: false }));
    if (j.ok) HPGuest.clear(); else toast("Your earlier progress is not in the account yet. The site tries again next time.");
  }
  let saveT;
  function savePrefs() { clearTimeout(saveT); saveT = setTimeout(() => api("/settings", { ...S.user, show_roman: S.roman, show_vi: S.vi }).then((j) => { if (j.ok) S.user = j.user; }), 600); }

  // ---------- events ----------
  // a video that does not start: say so, and give a way that always works
  document.addEventListener("click", async (e) => {
    const t = e.target.closest("[data-jump],[data-both],[data-mic],[data-micok],[data-mymic],[data-say],[data-auth],[data-step],[data-letter],[data-opt],[data-tile],[data-check],[data-reset],[data-nextq],[data-toggle],[data-arrows],[data-seek],[data-pad],[data-show],[data-grade],[data-extra],[data-more],[data-again],[data-w],[data-mail],[data-logout],[data-delete],[data-pair],[data-hear],[data-hearnext],[data-rec],[data-mine],[data-model],[data-act],[data-chat],[data-copy],[data-lang],[data-guest],[data-gclear],[data-playall],[data-rand]");
    if (!t) return;
    const d = t.dataset, y = window.scrollY;
    if (d.pair) { newPair(d.pair); mine = null; return sounds(); }
    if (d.hearnext) { newPair(P.id); sounds(); window.scrollTo(0, y); return speak(P.word.dev, { voice: P.voice }); }
    if (d.hear !== undefined && P && P.picked === null) { P.picked = Number(d.hear); P.n++; const ok = P.opts[P.picked].dev === P.word.dev; if (ok) P.ok++; api("/practice", { n: 1, correct: ok ? 1 : 0 }); sounds(); window.scrollTo(0, y); return; }
    if (d.mic) return mic(d.in ? t.closest(".heard")._btn : t);
    if (d.micok) { try { localStorage.setItem("hp-mic", "1"); } catch {} return mic(t.closest(".heard")._btn); }
    if (d.jump) return $("#sec-" + d.jump).scrollIntoView({ behavior: "smooth" });
    if (d.both) return t.closest(".heard")._both();
    if (d.mymic) { if (player) player.pause(); return void new Audio(mineUrl).play(); }
    if (d.rec) return record();
    if (d.mine) return void new Audio(mine).play();
    if (d.model) { const ws = [...new Set(HP.pairs.find((x) => x.id === P.id).pairs.flat().map((w) => parseWord(w).dev))]; for (const w of ws) { speak(w, { voice: "f" }); await new Promise((r) => { if (!player || !clip(w)) return setTimeout(r, 1300); player.onended = () => setTimeout(r, 350); setTimeout(r, 3500); }); } return; }
    if (d.guest) { await beGuest(); location.hash = "#/home"; return route(); }
    if (d.gclear) { if (!confirm(T("Delete everything you have learned on this device?"))) return; HPGuest.clear(); S.user = null; S.sum = null; location.hash = "#/"; return route(); }
    if (d.rand) { const dn = done(), open = HP.conv.filter((l) => !dn.has(l.id)); location.hash = "#/lesson/" + sample(open.length ? open : HP.conv, 1)[0].id; return; }
    if (d.playall) return d.playall === "stop" ? stopAll() : playAll();
    if (d.act && L) { if (playing) stopAll(); const who = [...new Set(L.l.lines.map((x) => x.who))]; C = { id: L.l.id, lines: L.l.lines, me: who[1], i: 0, shown: false }; t.remove(); return drawChat(true); }
    if (d.chat && C) {
      if (d.chat === "show") { C.shown = true; drawChat(); const x = C.lines[C.i]; return speak(x.dev, { voice: lineVoice(x.who) }); }
      if (d.chat === "next") { C.i++; C.shown = false; return drawChat(true); }
      if (d.chat === "swap") { const who = [...new Set(C.lines.map((x) => x.who))]; C.me = who[(who.indexOf(C.me) + 1) % who.length]; }
      C.i = 0; C.shown = false; return drawChat(true);
    }
    if (d.copy) { try { await navigator.clipboard.writeText(d.copy); toast("Copied."); } catch { toast("Could not copy. Write it down instead."); } return; }
    if (d.lang) { await setLang(d.lang); if (S.user) savePrefs(); return route(); }
    if (d.say !== undefined) { if ($("[data-playall='stop']")) stopAll(); } if (d.say !== undefined) return speak(d.say, { slow: !!d.slow || e.shiftKey, voice: d.v });
    if (d.auth) return landing(d.auth);
    if (d.seek) { const v = $("#longv"); v.currentTime = Number(d.seek); return void v.play(); }
    if (d.arrows) { TIE = !TIE; try { localStorage.setItem("hp-arrows", TIE ? "on" : "off"); } catch {} const c = !!C && !!$("#chat .card"); drawLesson(); if (c && L.steps[L.step] === "read") drawChat(); return window.scrollTo(0, y); }
    if (d.toggle) { if (d.toggle === "roman") S.roman = !S.roman; else S.vi = !S.vi; savePrefs(); return L ? drawLesson() : null; }
    if (d.pad) { const box = t.closest(".card").querySelector(".pad"); if (d.pad === "clear") box._clear(); else { const g = $(".guide", box); const hid = g.style.visibility === "hidden"; g.style.visibility = hid ? "visible" : "hidden"; t.textContent = hid ? "Hide the letter" : "Show the letter"; box._clear(); } return; }
    if (d.step && L) { L.step = Math.max(0, Math.min(L.steps.length - 1, L.step + Number(d.step))); if (L.steps[L.step] === "letters") L.letter = Number(d.step) > 0 ? 0 : L.l.letters.length - 1; return drawLesson(); }
    if (d.letter && L) { const n = L.letter + Number(d.letter); if (n < 0) L.step--; else if (n >= L.l.letters.length) L.step++; else L.letter = n; return drawLesson(); }
    if (d.opt !== undefined && L && !L.answered) {
      const q = L.qs[L.qi], o = q.options[Number(d.opt)];
      document.querySelectorAll(".opt").forEach((b, i) => { b.disabled = true; if (q.options[i].ok) b.classList.add("right"); else if (b === t) b.classList.add("wrong"); });
      return answer(o.ok, q.why ? esc(q.why) : "", q.say);
    }
    if (d.tile !== undefined && L && !L.answered) { const inAns = t.parentElement.id === "ans"; $(inAns ? "#bank" : "#ans").appendChild(t); return; }
    if (d.reset && L) { document.querySelectorAll("#ans .tile").forEach((b) => $("#bank").appendChild(b)); return; }
    if (d.check && L) { const q = L.qs[L.qi]; const got = [...document.querySelectorAll("#ans .tile")].map((b) => b.textContent).join(" "); if (!got) return toast("Tap the words in order first."); const ok = got === q.answer; return answer(ok, `${hi(q.full)} <span class="rom">${esc(roman(q.full))}</span>${ok ? "" : "<br>Spoken Hindi can move words around; this is the normal order to learn first."}`, q.full); }
    if (d.nextq && L) { L.qi++; return drawQuestion(); }
    if (d.again) { e.preventDefault(); return lesson(location.hash.split("/")[2], d.again === "test"); }
    if (d.show && R) { R.shown = true; drawCard(); if (!R.queue[0].rev) return; return speak(R.queue[0].front); }
    if (d.grade !== undefined && R) return grade(Number(d.grade));
    if (d.extra) return review(true);
    if (d.more) { e.preventDefault(); return review(false); }
    if (d.w) { W.i = d.w === "r" ? Math.floor(Math.random() * W.pool.length) : (W.i + Number(d.w) + W.pool.length) % W.pool.length; return write(); }
    if (d.mail) { t.disabled = true; const j = await api("/test-mail", { kind: d.mail }); t.disabled = false; return toast(j.ok ? T("Sent to {0}.", S.user.email) : j.error === "recipient_not_allowed" ? "Email cannot reach this address yet." : j.error === "mail_not_configured" ? "Email is not set up on the site yet." : j.error || "Could not send."); }
    if (d.logout) { await api("/logout", {}); S.user = null; S.sum = null; location.hash = "#/"; return route(); }
    if (d.delete) { const pw = prompt(T("This deletes your account and all progress for good. Type your password to confirm.")); if (!pw) return; const j = await api("/account/delete", { password: pw }); if (j.ok) { S.user = null; location.hash = "#/"; route(); } else toast(j.error || "Could not delete."); }
  });
  document.addEventListener("change", async (e) => {
    if (e.target.id !== "lang") return;
    const v = e.target.value; $("#otherlang").hidden = v !== "other";
    // on the sign-up page the whole site switches at once; what is already typed stays
    if ($("#auth") && FULL.includes(v) && v !== S.lang) { const keep = ["name", "email", "pw", "hour"].map((i) => [i, $("#" + i).value]); await setLang(v); landing("signup"); keep.forEach(([i, x]) => { $("#" + i).value = x; }); $("#lang").focus(); }
  });
  document.addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.target;
    if (f.id === "auth") {
      const mode = f.dataset.mode, btn = $("button.primary", f); btn.disabled = true;
      const body = { email: $("#email").value };
      if (mode !== "forgot") body.password = $("#pw").value;
      if (mode === "recover") body.code = $("#code").value;
      if (mode === "signup") Object.assign(body, { lang: readLang(), name: $("#name").value, remind: $("#remind").checked, remind_hour: Number($("#hour").value), tz: Intl.DateTimeFormat().resolvedOptions().timeZone });
      const j = await api("/" + mode, body); btn.disabled = false;
      if (!j.ok) return ($("#autherr").innerHTML = `<div class="err" role="alert">${esc(T(j.error))}</div>`);
      if (mode === "forgot") { btn.disabled = true; return ($("#autherr").innerHTML = `<div class="note" role="status">If this email has an account, a link is on its way. It works once, for 30 minutes. Look in the spam folder too.<br><br>No email after five minutes? The site's email service cannot reach every address yet. Use your recovery code instead.</div>`); }
      S.user = j.user; await bringAlong(mode === "signup");
      await refresh();
      if (j.code) return showCode(j.code, "home");
      location.hash = "#/home"; route();
    } else if (f.id === "langform") {
      const lang = readLang(); await setLang(lang);
      const j = await api("/settings", { ...S.user, lang }); if (j.ok) S.user = j.user; else return toast(j.error);
      route();
    } else if (f.id === "resetform") {
      const j = await api("/reset", { token: f.dataset.token, password: $("#r-pw").value });
      if (!j.ok) return ($("#reseterr").innerHTML = `<div class="err" role="alert">${esc(T(j.error))}</div><p><a href="#/forgot">Ask for a new link</a></p>`);
      await refresh(); history.replaceState(null, "", "#/home"); route(); toast("Your new password is saved.");
    } else if (f.id === "codeform") {
      const j = await api("/recovery-code", { password: $("#c-pw").value });
      if (!j.ok) return ($("#codeerr").innerHTML = `<div class="err" role="alert">${esc(T(j.error))}</div>`);
      S.user.has_code = true; showCode(j.code, "home");
    } else if (f.id === "prefs") {
      const lang = readLang(); if (lang !== S.lang) await setLang(lang);
      if (guest()) { const g = await api("/settings", { lang, name: $("#s-name").value.trim(), show_roman: $("#s-roman").checked, show_vi: $("#s-vi").checked }); S.user = g.user; S.roman = g.user.show_roman; S.vi = g.user.show_vi; toast("Saved."); return settings(); }
      const j = await api("/settings", { lang, name: $("#s-name").value, tz: $("#s-tz").value.trim(), remind: $("#s-remind").checked, weekly: $("#s-weekly").checked, remind_hour: Number($("#s-hour").value), show_roman: $("#s-roman").checked, show_vi: $("#s-vi").checked, retry_mail: true });
      if (j.ok) { S.user = j.user; S.roman = j.user.show_roman; S.vi = j.user.show_vi; toast(j.user.tz !== $("#s-tz").value.trim() ? "Saved, but that time zone was not recognised." : "Saved."); settings(); }
    } else if (f.id === "pwform") {
      const j = await api("/password", { old: $("#p-old").value, password: $("#p-new").value });
      $("#pwerr").innerHTML = j.ok ? `<div class="note">Password changed.</div>` : `<div class="err" role="alert">${esc(T(j.error))}</div>`;
      if (j.ok) f.reset();
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.target.matches("input,select,textarea")) return;
    if (R && location.hash.startsWith("#/review")) {
      if (!R.shown && (e.key === " " || e.key === "Enter")) { e.preventDefault(); const b = $("[data-show]"); if (b) b.click(); }
      else if (R.shown && ["1", "2", "3", "4"].includes(e.key)) grade(Number(e.key) - 1);
    } else if (L && L.qs && !L.answered && ["1", "2", "3", "4"].includes(e.key)) { const b = document.querySelectorAll(".opt")[Number(e.key) - 1]; if (b) b.click(); }
  });
  window.addEventListener("hashchange", route);

  (async () => {
    await Promise.race([loadAudio, new Promise((r) => setTimeout(r, 2500))]);
    let first = ""; try { first = localStorage.getItem("hp_lang") || ""; } catch {}
    const me = await api("/me");
    await setLang((me.ok && me.user && me.user.lang) || first || (/^vi/i.test(navigator.language) ? "vi" : "en"));
    if (me.ok && me.user) { S.user = me.user; if (HPGuest.pending()) await bringAlong(true); await refresh(); }
    else if (HPGuest.exists()) { S.user = HPGuest.user(); await refresh(); }
    await HPOff.ready; route(); HPOff.fill();
  })();
})();

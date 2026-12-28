/* Speaking check: records one sentence, the site's server turns it into text (Whisper), and this file compares it with the right sentence. */
window.HPHear = (() => {
  const can = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder && (window.AudioContext || window.webkitAudioContext));

  // ---------- Devanagari -> list of sounds, each with the number of its word ----------
  const CONS = { क: "k", ख: "kh", ग: "g", घ: "gh", ङ: "n", च: "c", छ: "ch", ज: "j", झ: "jh", ञ: "n", ट: "T", ठ: "Th", ड: "D", ढ: "Dh", ण: "n", त: "t", थ: "th", द: "d", ध: "dh", न: "n", प: "p", फ: "ph", ब: "b", भ: "bh", म: "m", य: "y", र: "r", ल: "l", व: "v", श: "sh", ष: "sh", स: "s", ह: "h", ळ: "l" };
  const VOW = { अ: "a", आ: "aa", इ: "i", ई: "ii", उ: "u", ऊ: "uu", ए: "e", ऐ: "ai", ओ: "o", औ: "au", ऑ: "aa", "ा": "aa", "ि": "i", "ी": "ii", "ु": "u", "ू": "uu", "े": "e", "ै": "ai", "ो": "o", "ौ": "au", "ॉ": "aa", "ॅ": "e", ऍ: "e" };
  const NUM = { 0: "शून्य", 1: "एक", 2: "दो", 3: "तीन", 4: "चार", 5: "पाँच", 6: "छह", 7: "सात", 8: "आठ", 9: "नौ", 10: "दस", 11: "ग्यारह", 12: "बारह", 13: "तेरह", 14: "चौदह", 15: "पंद्रह", 16: "सोलह", 17: "सत्रह", 18: "अठारह", 19: "उन्नीस", 20: "बीस", 25: "पच्चीस", 30: "तीस", 40: "चालीस", 50: "पचास", 60: "साठ", 70: "सत्तर", 80: "अस्सी", 90: "नब्बे", 100: "सौ", 200: "दो सौ", 500: "पाँच सौ", 1000: "हज़ार" };
  const tidy = (s) => String(s).normalize("NFD").replace(/\u093c/g, "").normalize("NFC").replace(/[०-९]/g, (d) => "०१२३४५६७८९".indexOf(d)).replace(/\d+/g, (n) => ` ${NUM[n] || n} `).replace(/ॐ/g, "ओम").replace(/ृ/g, "्रि").replace(/ऋ/g, "रि").replace(/\u200d|\u200c/g, "").replace(/[^\u0900-\u0963\u0970-\u097f\s]|[।॥]/g, " ").replace(/\s+/g, " ").trim();
  const SAME = { यह: "ये", वह: "वो", छह: "छे", छः: "छे" };
  function sounds(text) {
    const words = tidy(text).split(" ").filter(Boolean), out = [];
    words.forEach((w0, wi) => { const w = SAME[w0] || w0; for (const ch of w) { if (CONS[ch]) out.push({ s: CONS[ch], w: wi, ch }); else if (VOW[ch]) { if (VOW[ch] !== "a" || ch === "अ") out.push({ s: VOW[ch], w: wi, ch, v: 1 }); } else if (ch === "ं" || ch === "ँ") out.push({ s: "~", w: wi, ch }); else if (ch === "ः") out.push({ s: "h", w: wi, ch }); } });
    return { words, out };
  }
  const VS = new Set(Object.values(VOW)), SHORT = { a: "aa", i: "ii", u: "uu" };
  const breath = (x, y) => x + "h" === y || y + "h" === x, tongue = (x, y) => x !== y && x.toLowerCase() === y.toLowerCase() && /^[td]/i.test(x);
  const long = (x, y) => SHORT[x] === y || SHORT[y] === x;
  function cost(a, b) {
    if (a === b) return 0; if ((a === "~" && /^[nm]$/.test(b)) || (b === "~" && /^[nm]$/.test(a))) return 0;
    if (breath(a, b) && a !== "s" && b !== "s") return 0.5; if (tongue(a, b)) return 0.5; if (long(a, b)) return 0.35;
    if ((a === "e" && b === "ai") || (a === "ai" && b === "e") || (a === "o" && b === "au") || (a === "au" && b === "o")) return 0.35;
    if ((a === "s" && b === "sh") || (a === "sh" && b === "s")) return 0.5;
    if ("k g,c j,T D,t d,p b,kh gh,ch jh,Th Dh,th dh,ph bh".split(",").some((p) => { const [x, y] = p.split(" "); return (a === x && b === y) || (a === y && b === x); })) return 0.6;
    if ((a === "D" && b === "r") || (a === "r" && b === "D")) return 0.4;
    return VS.has(a) === VS.has(b) ? 1 : 1.6;
  }
  const gap = (s) => (s === "~" ? 0.3 : s === "a" || s === "h" ? 0.5 : 1);
  // -> { words: [{t, score}], score, tips: [...] }
  function compare(want, heard) {
    const A = sounds(want), B = sounds(heard), a = A.out, b = B.out, n = a.length, m = b.length, M = Array.from({ length: n + 1 }, () => new Float32Array(m + 1));
    for (let i = 1; i <= n; i++) M[i][0] = M[i - 1][0] + gap(a[i - 1].s); for (let j = 1; j <= m; j++) M[0][j] = M[0][j - 1] + 0.1; // something said before or after the sentence hardly counts
    const extra = (i, j) => (i === n ? 0.1 : gap(b[j - 1].s));
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) M[i][j] = Math.min(M[i - 1][j - 1] + cost(a[i - 1].s, b[j - 1].s), M[i - 1][j] + gap(a[i - 1].s), M[i][j - 1] + extra(i, j));
    const bad = A.words.map(() => 0), all = A.words.map(() => 0), tips = new Set(); a.forEach((x) => { all[x.w] += Math.max(0.5, gap(x.s)); });
    let i = n, j = m; const eq = (x, y) => Math.abs(x - y) < 1e-3;
    while (i || j) {
      if (i && j && eq(M[i][j], M[i - 1][j - 1] + cost(a[i - 1].s, b[j - 1].s))) {
        const x = a[i - 1], y = b[j - 1], c = cost(x.s, y.s); bad[x.w] += c;
        if (c > 0 && c < 1) { const nm = tidy(want).split(" ")[x.w]; if (breath(x.s, y.s)) tips.add([x.s.length > y.s.length ? "breath+" : "breath-", x.ch, nm]); else if (tongue(x.s, y.s)) tips.add([x.s < "a" ? "curl" : "teeth", x.ch, nm]); else if (long(x.s, y.s)) tips.add([x.s.length > 1 ? "long" : "short", x.ch, nm]); }
        i--; j--;
      } else if (i && eq(M[i][j], M[i - 1][j] + gap(a[i - 1].s))) { bad[a[i - 1].w] += gap(a[i - 1].s); i--; }
      else { const w = i ? a[i - 1].w : 0; if (i && i < n && a[i].w === w) bad[w] += gap(b[j - 1].s) * 0.6; j--; }
    }
    const shown = String(want).split(/\s+/).filter((w) => tidy(w)), words = A.words.map((t, k) => ({ t: shown.length === A.words.length ? shown[k] : t, score: all[k] ? Math.max(0, 1 - bad[k] / all[k]) : 1 }));
    const tot = all.reduce((x, y) => x + y, 0) || 1; return { words, score: Math.max(0, 1 - bad.reduce((x, y) => x + y, 0) / tot), tips: [...tips].reverse() };
  }

  // ---------- microphone ----------
  let AC = null; const ac = () => (AC ||= new (window.AudioContext || window.webkitAudioContext)());
  // any sound file -> 16 kHz mono wav, silence cut off, volume evened out
  async function wav(buf) {
    const src = await new Promise((ok, no) => { const p = ac().decodeAudioData(buf, ok, no); if (p && p.then) p.then(ok, no); });
    const N = Math.ceil(src.duration * 16000), off = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, Math.max(1, N), 16000), s = off.createBufferSource(); s.buffer = src; s.connect(off.destination); s.start();
    let x = (await new Promise((ok) => { off.oncomplete = (e) => ok(e.renderedBuffer); const p = off.startRendering(); if (p && p.then) p.then(ok); })).getChannelData(0);
    const F = 320, e = []; for (let i = 0; i + F <= x.length; i += F) { let q = 0; for (let k = 0; k < F; k++) q += x[i + k] ** 2; e.push(Math.sqrt(q / F)); }
    const top = Math.max(0, ...e), floor = [...e].sort((p, q) => p - q)[Math.floor(e.length * 0.15)] || 0, lim = Math.max(top * 0.08, floor * 2.2); if (top < 0.006) return null;
    let a = e.findIndex((v) => v > lim), z = e.length - 1; while (z > 0 && e[z] <= lim) z--; if (a < 0 || z - a < 4) return null;
    x = x.slice(Math.max(0, a - 12) * F, Math.min(x.length, (z + 16) * F)); let pk = 0; for (const v of x) pk = Math.max(pk, Math.abs(v)); const g = Math.min(12, 0.85 / pk), pad = 3200, out = new DataView(new ArrayBuffer(44 + (x.length + 2 * pad) * 2)), n = x.length + 2 * pad;
    const str = (o, t) => [...t].forEach((c, i) => out.setUint8(o + i, c.charCodeAt(0))); str(0, "RIFF"); out.setUint32(4, 36 + n * 2, true); str(8, "WAVEfmt "); out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 1, true); out.setUint32(24, 16000, true); out.setUint32(28, 32000, true); out.setUint16(32, 2, true); out.setUint16(34, 16, true); str(36, "data"); out.setUint32(40, n * 2, true);
    for (let i = 0; i < x.length; i++) out.setInt16(44 + (i + pad) * 2, Math.max(-1, Math.min(1, x[i] * g)) * 32767, true);
    return new Blob([out.buffer], { type: "audio/wav" });
  }
  const b64 = (blob) => new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result.split(",")[1]); r.readAsDataURL(blob); });
  async function ask(blob) {
    const r = await fetch("/api/hear", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ audio: await b64(blob) }) });
    const j = await r.json().catch(() => ({})); if (!r.ok || !j.ok) throw new Error(j.error || "off"); return j.text || "";
  }
  // records until the speaker is silent for a moment, stop() is called, or max seconds
  let live = null;
  async function listen(max = 12, onLevel = () => {}, hush = 1100) {
    const ctx = ac(); if (ctx.state === "suspended") ctx.resume();
    const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    const rec = new MediaRecorder(st), parts = [], an = ctx.createAnalyser(); an.fftSize = 1024; const node = ctx.createMediaStreamSource(st); node.connect(an); const d = new Uint8Array(1024);
    return new Promise((ok) => {
      let base = 1, heard = 0, quiet = 0, t0 = performance.now(), dead = false; const stop = () => { if (dead) return; dead = true; clearInterval(iv); try { rec.stop(); } catch {} }; live = { stop };
      rec.ondataavailable = (e) => parts.push(e.data); rec.onstop = () => { live = null; node.disconnect(); st.getTracks().forEach((t) => t.stop()); ok(new Blob(parts, { type: rec.mimeType })); }; rec.start();
      const iv = setInterval(() => { an.getByteTimeDomainData(d); let q = 0; for (const v of d) q += ((v - 128) / 128) ** 2; const l = Math.sqrt(q / d.length), t = performance.now() - t0; onLevel(l); if (t > 150) base = Math.min(base, l); const on = l > Math.max(0.018, base * 3); if (on) { heard += 60; quiet = 0; } else quiet += 60; if ((heard > 240 && quiet > hush) || (heard <= 240 && t > Math.max(7000, Math.min(hush, 12000))) || t > max * 1000) stop(); }, 60);
    });
  }
  // very short words (one syllable, open) are guessed too often: those are compared by ear
  const isLong = (t) => sounds(t).out.length > 2;
  return { can, long: isLong, compare, wav, ask, listen, stop: () => live && live.stop(), busy: () => !!live, tidy };
})();

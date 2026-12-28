// Devanagari -> learner-friendly roman letters, with Hindi schwa deletion.
(function (root) {
  const V = { "अ": "a", "आ": "ā", "इ": "i", "ई": "ī", "उ": "u", "ऊ": "ū", "ऋ": "ri", "ए": "e", "ऐ": "ai", "ओ": "o", "औ": "au", "ऑ": "ô", "ॲ": "æ" };
  const M = { "ा": "ā", "ि": "i", "ी": "ī", "ु": "u", "ू": "ū", "ृ": "ri", "े": "e", "ै": "ai", "ो": "o", "ौ": "au", "ॉ": "ô", "ॅ": "e" };
  const C = {
    "क": "k", "ख": "kh", "ग": "g", "घ": "gh", "ङ": "ṅ", "च": "ch", "छ": "chh", "ज": "j", "झ": "jh", "ञ": "ñ",
    "ट": "ṭ", "ठ": "ṭh", "ड": "ḍ", "ढ": "ḍh", "ण": "ṇ", "त": "t", "थ": "th", "द": "d", "ध": "dh", "न": "n",
    "प": "p", "फ": "ph", "ब": "b", "भ": "bh", "म": "m", "य": "y", "र": "r", "ल": "l", "व": "v",
    "श": "sh", "ष": "sh", "स": "s", "ह": "h",
    "क़": "q", "ख़": "ḳh", "ग़": "ġ", "ज़": "z", "ड़": "ṛ", "ढ़": "ṛh", "फ़": "f",
  };
  const NUKTA = { "क": "क़", "ख": "ख़", "ग": "ग़", "ज": "ज़", "ड": "ड़", "ढ": "ढ़", "फ": "फ़" };
  const FIX = {
    "दोपहर": "dopahar", "ताजमहल": "tājmahal", "इंतज़ार": "intazār", "आपहु": "āpahu", "रुपया": "rupayā", "रुपये": "rupaye", "बहन": "behen", "बहनें": "behnẽ", "प्रिय": "priya", "शहर": "sheher", "मित्र": "mitra", "ॐ": "om", "ज्ञान": "gyān", "ब्रह्म": "brahm", "ब्राह्मण": "brāhmaṇ", "चिह्न": "chihn",
    "यह": "ye", "वह": "vo", "न": "na", "व": "va", "संस्कृत": "sanskrit", "कृष्ण": "krishṇa", "ऋषि": "rishi",
    "सत्य": "satya", "धर्म": "dharm", "कर्म": "karm", "जन्म": "janm", "शब्द": "shabd", "प्रश्न": "prashn",
  };
  const VIRAMA = "्", ANUS = "ं", CHANDRA = "ँ", VISARGA = "ः", NUK = "़";
  const TILDE = "\u0303";
  const isDeva = (ch) => ch >= "\u0900" && ch <= "\u097F";

  function nasalFor(next) {
    if (!next) return null;
    if ("पफबभम".includes(next[0])) return "m";
    return "n";
  }
  function addTilde(v) {
    // put the tilde on the last vowel letter
    return v + TILDE;
  }

  function word(w) {
    if (FIX[w]) return FIX[w];
    const chars = [];
    for (let i = 0; i < w.length; i++) {
      let ch = w[i];
      if (w[i + 1] === NUK && NUKTA[ch]) { ch = NUKTA[ch]; i++; }
      chars.push(ch);
    }
    const units = []; // {c, v, inherent, virama, nasalV, after}
    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];
      if (C[ch]) {
        const u = { c: C[ch], raw: ch, v: "a", inherent: true, virama: false, nasalV: false, after: "" };
        const nx = chars[i + 1];
        if (nx === VIRAMA) { u.v = ""; u.inherent = false; u.virama = true; i++; }
        else if (M[nx]) { u.v = M[nx]; u.inherent = false; i++; }
        units.push(u);
      } else if (V[ch]) {
        units.push({ c: "", raw: ch, v: V[ch], inherent: false, virama: false, nasalV: false, after: "" });
      } else if (ch === ANUS || ch === CHANDRA) {
        const u = units[units.length - 1];
        if (!u) continue;
        const next = chars[i + 1];
        const longV = u.v && u.v !== "a" && u.v !== "i" && u.v !== "u";
        if (ch === CHANDRA || !next || !C[next] || (longV && "नमह".includes(next))) u.nasalV = true;
        else { u.after += nasalFor(next); u.closed = true; }
      } else if (ch === VISARGA) {
        const u = units[units.length - 1];
        if (u) u.after += "ḥ";
      }
    }
    const n = units.length;
    const sounding = (u) => u && !u.virama && u.v !== "";
    // final schwa
    const last = units[n - 1];
    if (last && last.inherent && !last.nasalV && !last.after) {
      const pv = units[n - 2];
      const keepY = last.raw === "य" && pv && (pv.virama || pv.v === "ī");
      if (n > 1 && !keepY) last.v = "";
    }
    // medial schwa, right to left: delete in V C _ C V
    for (let i = n - 2; i >= 1; i--) {
      const u = units[i];
      if (!u.inherent || u.nasalV || u.after) continue;
      const prev = units[i - 1], next = units[i + 1];
      if (sounding(prev) && next.c && sounding(next)) u.v = "";
    }
    let out = "";
    for (const u of units) {
      let v = u.v;
      if (u.nasalV && v) v = addTilde(v);
      out += u.c + v + u.after;
    }
    return out;
  }

  function roman(text) {
    let out = "", buf = "";
    const flush = () => { if (buf) { out += word(buf); buf = ""; } };
    for (const ch of String(text)) {
      if (ch === "।" || ch === "॥") { flush(); out += "."; }
      else if (ch === "ॐ") { flush(); out += "om"; }
      else if (isDeva(ch)) buf += ch;
      else { flush(); out += ch; }
    }
    flush();
    return out.normalize("NFC");
  }

  root.roman = roman;
  if (typeof module !== "undefined") module.exports = { roman };
})(typeof window !== "undefined" ? window : globalThis);

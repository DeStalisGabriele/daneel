// Emoji Apple su Windows e Android: dove il sistema non le ha, sostituisce ogni emoji con l'immagine Apple.
// Su iPhone, iPad e Mac non fa niente (ci sono già).
(function () {
  if (/iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent)) return;
  const BASE = "https://cdn.jsdelivr.net/npm/emoji-datasource-apple@15.1.2/img/apple/64/";
  const RE = /(?:[\u{1F1E6}-\u{1F1FF}]{2})|(?:[#*0-9]️?⃣)|(?:(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}️)[\u{1F3FB}-\u{1F3FF}]?(?:‍\p{Extended_Pictographic}(?:️|[\u{1F3FB}-\u{1F3FF}])?)*)/gu;
  const SALTA = new Set(["SCRIPT", "STYLE", "TEXTAREA", "INPUT", "NOSCRIPT", "TITLE"]);
  const cod = s => Array.from(s).map(c => c.codePointAt(0).toString(16)).join("-");
  function img(e) {
    const i = document.createElement("img");
    i.alt = e; i.className = "emA"; i.draggable = false;
    const sol = cod(e), senza = sol.replace(/-?fe0f/g, "");
    const prove = [sol, senza, senza.split("-")[0] + "-fe0f"].filter((v, k, a) => v && a.indexOf(v) === k);
    let n = 0;
    i.onerror = () => { if (++n < prove.length) i.src = BASE + prove[n] + ".png"; else i.replaceWith(document.createTextNode(e)); };
    i.src = BASE + prove[0] + ".png";
    return i;
  }
  function nodo(t) {
    if (!RE.test(t.nodeValue)) { RE.lastIndex = 0; return; }
    RE.lastIndex = 0;
    const f = document.createDocumentFragment(), s = t.nodeValue; let u = 0, m;
    while ((m = RE.exec(s))) {
      if (m[0].length === 1 && /^[0-9#*]$/.test(m[0])) continue;
      if (m.index > u) f.append(s.slice(u, m.index));
      f.append(img(m[0])); u = m.index + m[0].length;
    }
    if (u < s.length) f.append(s.slice(u));
    t.replaceWith(f);
  }
  function giu(r) {
    if (r.nodeType === 3) { if (!r.parentNode || !SALTA.has(r.parentNode.nodeName)) nodo(r); return; }
    if (r.nodeType !== 1 || SALTA.has(r.nodeName) || r.classList.contains("emA")) return;
    const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT), l = [];
    while (w.nextNode()) { const p = w.currentNode.parentNode; if (p && !SALTA.has(p.nodeName) && !p.isContentEditable) l.push(w.currentNode); }
    l.forEach(nodo);
  }
  const st = document.createElement("style");
  st.textContent = "img.emA{height:1.15em;width:1.15em;vertical-align:-.2em;display:inline-block;margin:0 .05em;-webkit-user-drag:none}";
  document.head.append(st);
  let coda = new Set(), t = 0;
  new MutationObserver(ms => {
    for (const m of ms) { m.addedNodes.forEach(n => coda.add(n)); if (m.type === "characterData") coda.add(m.target); }
    if (!t) t = setTimeout(() => { t = 0; const c = coda; coda = new Set(); c.forEach(n => { if (n.isConnected) giu(n); }); }, 30);
  }).observe(document.documentElement, {childList: true, subtree: true, characterData: true});
  giu(document.body);
})();

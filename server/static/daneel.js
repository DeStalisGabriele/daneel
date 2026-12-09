// Daneel, la mascotte: una testa di robot (visiera scura, occhi luminosi, antenna) disegnata in SVG e animata in JS.
// Respira, sbatte le palpebre, segue il dito con gli occhi e cambia espressione con l'umore:
// calmo, ascolta, pensa, parla, felice, dorme, confuso. Toccandolo fa un saltello.
// Uso: const d = creaDaneel(contenitore, {dimensione: 120, segui: true}); d.umore("pensa"); d.tocca();
// Con "riduci movimento" attivo sull'iPhone resta fermo (cambia solo espressione).

(function () {
  const NS = "http://www.w3.org/2000/svg";
  const fermo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const tutti = [];
  let dito = null; // ultima posizione del dito o del mouse, in coordinate della pagina

  addEventListener("pointermove", e => { dito = {x: e.clientX, y: e.clientY, t: performance.now()}; }, {passive: true});
  addEventListener("pointerdown", e => { dito = {x: e.clientX, y: e.clientY, t: performance.now()}; }, {passive: true});

  function el(nome, attr, padre) {
    const n = document.createElementNS(NS, nome);
    for (const k in attr) n.setAttribute(k, attr[k]);
    if (padre) padre.appendChild(n);
    return n;
  }

  const SVG_STATICO = `<svg xmlns="${NS}" viewBox="0 0 200 200">
    <line x1="100" y1="42" x2="100" y2="24" stroke="#9aa3b5" stroke-width="5" stroke-linecap="round"/>
    <circle cx="100" cy="19" r="8" fill="#6d9cff"/>
    <rect x="22" y="88" width="16" height="30" rx="7" fill="#e2d5bf"/><rect x="162" y="88" width="16" height="30" rx="7" fill="#e2d5bf"/>
    <rect x="32" y="40" width="136" height="122" rx="46" fill="#f3ebdb"/>
    <rect x="48" y="70" width="104" height="54" rx="27" fill="#141a2a"/>
    <ellipse cx="80" cy="97" rx="9" ry="11" fill="#7fb0ff"/><ellipse cx="120" cy="97" rx="9" ry="11" fill="#7fb0ff"/>
    <path d="M88 140 Q100 147 112 140" stroke="#6b7385" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`;

  // La famiglia: stessa testa, un accessorio e un colore degli occhi per ciascuno. `disegna` restituisce la "luce",
  // la parte che pulsa quando pensa (per Daneel l'antenna, che cambia anche colore con l'umore).
  const FIGURE = {
    daneel: {occhi: "#7fb0ff", luceColorata: true, disegna({dietro, el, id}) {
      el("line", {x1: 100, y1: 42, x2: 100, y2: 24, stroke: "#9aa3b5", "stroke-width": 5, "stroke-linecap": "round"}, dietro);
      return el("circle", {cx: 100, cy: 19, r: 8, fill: "#6d9cff", filter: `url(#${id}g)`}, dietro);
    }},
    calendario: {occhi: "#ff9b9b", disegna({sopra, el, clipTesta}) {   // pagina di calendario: fascia rossa e anelli
      const fascia = el("rect", {x: 32, y: 40, width: 136, height: 24, fill: "#e5484d", "clip-path": clipTesta}, sopra);
      for (const x of [70, 118]) el("rect", {x, y: 26, width: 12, height: 28, rx: 6, fill: "#9aa3b5"}, sopra);
      return fascia;
    }},
    postino: {occhi: "#ffd76a", disegna({sopra, el}) {                 // berretto da postino con la busta
      el("path", {d: "M38 66 Q38 20 100 20 Q162 20 162 66 Z", fill: "#2f5fd0"}, sopra);
      const banda = el("rect", {x: 38, y: 54, width: 124, height: 12, fill: "#ffd23f"}, sopra);
      el("ellipse", {cx: 100, cy: 67, rx: 66, ry: 6, fill: "#234aa8"}, sopra);
      el("rect", {x: 87, y: 28, width: 26, height: 18, rx: 3, fill: "#ffffff"}, sopra);
      el("path", {d: "M88 30 L100 40 L112 30", stroke: "#2f5fd0", "stroke-width": 3, fill: "none", "stroke-linejoin": "round"}, sopra);
      return banda;
    }},
    nutrizionista: {occhi: "#86e3a8", disegna({dietro, el}) {          // germoglio al posto dell'antenna
      el("path", {d: "M100 44 Q99 32 102 20", stroke: "#3fa45b", "stroke-width": 5, fill: "none", "stroke-linecap": "round"}, dietro);
      const foglie = el("g", {}, dietro);
      el("path", {d: "M101 30 Q80 14 70 30 Q86 40 101 30 Z", fill: "#4cc26b"}, foglie);
      el("path", {d: "M102 22 Q118 2 134 14 Q120 30 102 22 Z", fill: "#3fa45b"}, foglie);
      return foglie;
    }},
    coach: {occhi: "#ffb066", disegna({dietro, sopra, el, clipTesta}) {   // fascia sportiva arancione e un manubrio al posto dell'antenna
      const manubrio = el("g", {}, dietro);
      el("line", {x1: 100, y1: 42, x2: 100, y2: 30, stroke: "#9aa3b5", "stroke-width": 5, "stroke-linecap": "round"}, manubrio);
      el("rect", {x: 78, y: 26, width: 44, height: 6, rx: 3, fill: "#7a8196"}, manubrio);
      for (const x of [74, 120]) el("rect", {x, y: 16, width: 8, height: 26, rx: 3, fill: "#ff8a3d"}, manubrio);
      for (const x of [66, 126]) el("rect", {x, y: 21, width: 8, height: 16, rx: 3, fill: "#e5701f"}, manubrio);
      const fascia = el("rect", {x: 32, y: 44, width: 136, height: 16, fill: "#ff8a3d", "clip-path": clipTesta}, sopra);
      el("rect", {x: 32, y: 49, width: 136, height: 3, fill: "#ffffff", opacity: ".85", "clip-path": clipTesta}, sopra);
      return fascia;
    }},
    medico: {occhi: "#7fd6ff", disegna({dietro, sopra, el, clipTesta}) {   // fascia bianca con croce rossa e specchio frontale
      const specchio = el("g", {}, dietro);
      el("line", {x1: 100, y1: 42, x2: 100, y2: 30, stroke: "#b9c2d3", "stroke-width": 4, "stroke-linecap": "round"}, specchio);
      el("circle", {cx: 100, cy: 20, r: 13, fill: "#e9eef7", stroke: "#8f9bb3", "stroke-width": 3}, specchio);
      el("circle", {cx: 100, cy: 20, r: 5, fill: "#9fdcff"}, specchio);
      const fascia = el("rect", {x: 32, y: 44, width: 136, height: 16, fill: "#f4f7fb", "clip-path": clipTesta}, sopra);
      el("rect", {x: 93, y: 50, width: 14, height: 4, fill: "#ff453a", "clip-path": clipTesta}, sopra);
      el("rect", {x: 98, y: 45, width: 4, height: 14, fill: "#ff453a", "clip-path": clipTesta}, sopra);
      return fascia;
    }},
    viaggiatore: {occhi: "#5eead4", disegna({dietro, el, clipTesta, sopra}) {   // bussola al posto dell'antenna e fascia turchese con la rotta tratteggiata
      const bussola = el("g", {}, dietro);
      el("line", {x1: 100, y1: 42, x2: 100, y2: 32, stroke: "#b9c2d3", "stroke-width": 4, "stroke-linecap": "round"}, bussola);
      el("circle", {cx: 100, cy: 20, r: 14, fill: "#f4f7fb", stroke: "#2bb6a8", "stroke-width": 3.5}, bussola);
      el("path", {d: "M100 8 L105 20 L100 32 L95 20 Z", fill: "#e5e9f2"}, bussola);
      el("path", {d: "M100 8 L105 20 L95 20 Z", fill: "#ff453a"}, bussola);
      el("circle", {cx: 100, cy: 20, r: 2, fill: "#2b3350"}, bussola);
      const fascia = el("rect", {x: 32, y: 44, width: 136, height: 16, fill: "#2bb6a8", "clip-path": clipTesta}, sopra);
      el("line", {x1: 40, y1: 52, x2: 160, y2: 52, stroke: "#ffffff", "stroke-width": 2.5, "stroke-dasharray": "7 5", opacity: ".9", "clip-path": clipTesta}, sopra);
      return fascia;
    }},
    amanuense: {occhi: "#f4c86a", disegna({dietro, el}) {              // piuma d'oca infilata in testa
      const piuma = el("g", {}, dietro);
      el("path", {d: "M116 48 Q100 18 70 0 Q108 6 124 44 Z", fill: "#f1d38a"}, piuma);
      el("path", {d: "M120 48 Q102 20 72 2", stroke: "#b08d3a", "stroke-width": 3, fill: "none", "stroke-linecap": "round"}, piuma);
      el("path", {d: "M84 12 l-8 6 M94 18 l-8 7 M103 26 l-7 7", stroke: "#e0bb62", "stroke-width": 3, "stroke-linecap": "round"}, piuma);
      return piuma;
    }},
  };

  let PELO_URL = null;
  function texturePelo() {
    if (PELO_URL) return PELO_URL;
    const N = 192, c = document.createElement("canvas"); c.width = c.height = N;
    const g = c.getContext("2d"); let seme = 11;
    const r = () => (seme = (seme * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 3400; i++) {                               // tanti peletti corti: alcuni chiari (luce), altri scuri (ombra tra un ciuffo e l'altro)
      const x = r() * N, y = r() * N, a = Math.PI / 2 + (r() - .5) * 1.5, l = 5 + r() * 8, chiaro = r() < .5;
      g.strokeStyle = chiaro ? `rgba(255,255,255,${.2 + r() * .28})` : `rgba(116,88,52,${.1 + r() * .14})`; g.lineWidth = .8 + r() * .8; g.lineCap = "round";
      for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) {
        const X = x + dx, Y = y + dy; if (X < -14 || X > N + 14 || Y < -14 || Y > N + 14) continue;
        g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X + Math.cos(a) * l / 2 + (r() - .5) * 3, Y + Math.sin(a) * l / 2, X + Math.cos(a) * l, Y + Math.sin(a) * l); g.stroke();
      }
    }
    return (PELO_URL = c.toDataURL("image/png"));
  }

  function creaDaneel(contenitore, opz = {}) {
    const dim = opz.dimensione || 40;
    const intero = !!opz.corpo, busto = !!opz.busto;                  // con il corpo: peluche intero (testa, pancia, braccia, piedi)
    const PERNO = intero ? 252 : 162;            // il punto da cui il corpo respira e salta: i piedi, o il mento
    const svg = el("svg", {viewBox: busto ? "-6 12 212 206" : intero ? "0 0 200 272" : "0 0 200 200", width: dim, height: busto ? dim : intero ? Math.round(dim * 1.36) : dim, role: "img", "aria-label": "Daneel"});
    svg.style.overflow = "visible";
    svg.style.touchAction = "manipulation";
    const defs = el("defs", {}, svg);
    const id = "d" + Math.random().toString(36).slice(2, 8);
    const glow = el("filter", {id: id + "g", x: "-50%", y: "-50%", width: "200%", height: "200%"}, defs);
    el("feGaussianBlur", {stdDeviation: "3", result: "b"}, glow);
    const fm = el("feMerge", {}, glow); el("feMergeNode", {in: "b"}, fm); el("feMergeNode", {in: "SourceGraphic"}, fm);
    const mix = (v, p, c) => `color-mix(in srgb, var(${v}, ${v === "--dn-pancia" ? "#faf5ea" : "#f3ebdb"}) ${p}%, ${c})`;
    const gradiente = (nome, v, chiaro) => {            // volume morbido da peluche: più chiaro in alto a sinistra, un filo più scuro in basso
      const g = el("radialGradient", {id: id + nome, cx: "38%", cy: "28%", r: "85%"}, defs);
      el("stop", {offset: "0", style: `stop-color:${mix(v, chiaro, "#fff")}`}, g); el("stop", {offset: "1", style: `stop-color:${mix(v, 90, "#6b5a40")}`}, g); return `url(#${id}${nome})`;
    };
    const gTesta = gradiente("gt", "--dn-testa", 72), gPancia = gradiente("gp", "--dn-pancia", 85);
    const pelo = el("filter", {id: id + "p", x: "-4%", y: "-4%", width: "108%", height: "108%"}, defs);   // bordi leggermente sfumati, come pelo corto
    el("feTurbulence", {type: "fractalNoise", baseFrequency: ".85", numOctaves: "2", seed: "4", result: "n"}, pelo);
    el("feDisplacementMap", {in: "SourceGraphic", in2: "n", scale: "3.2"}, pelo);
    const conPelo = dim >= 90 ? `url(#${id}p)` : null;
    // dettagli da peluche vero: pelo, ombre morbide, guance sfumate (solo dalle dimensioni in su: da piccolo non si vedrebbero)
    const ricco = dim >= 60;
    let pelliccia = "none";
    if (ricco) {
      const pat = el("pattern", {id: id + "f", patternUnits: "userSpaceOnUse", width: 96, height: 96}, defs);
      el("image", {href: texturePelo(), width: 96, height: 96}, pat); pelliccia = `url(#${id}f)`;
    }
    const sfumato = (nome, stops, attr) => { const g = el("radialGradient", Object.assign({id: id + nome}, attr || {cx: "50%", cy: "50%", r: "50%"}), defs); stops.forEach(([o, c, a]) => el("stop", {offset: o, "stop-color": c, "stop-opacity": a}, g)); return `url(#${id}${nome})`; };
    const gGuancia = sfumato("gg", [["0", "#ff7f96", .85], ["1", "#ff7f96", 0]]);
    const gOmbraMento = sfumato("go", [["0", "#7a5a38", .3], ["1", "#7a5a38", 0]]);
    const gInterno = sfumato("gi", [["0.55", "#8a6340", 0], ["1", "#8a6340", .32]]);
    const gBordo = sfumato("gb", [["0.6", "#fff", 0], ["1", "#fff", .5]], {cx: "42%", cy: "36%", r: "62%"});
    const clip = el("clipPath", {id: id + "c"}, defs);
    el("rect", {x: 48, y: 70, width: 104, height: 54, rx: 27}, clip);

    const fig = FIGURE[opz.figura] || FIGURE.daneel;
    const testaClip = el("clipPath", {id: id + "t"}, defs);
    el("rect", {x: 32, y: 40, width: 136, height: 122, rx: 46}, testaClip);

    const ombra = el("ellipse", {cx: 100, cy: intero ? 262 : 178, rx: 46, ry: 7, fill: "#1c2a55", opacity: busto ? 0 : .16}, svg);   // ombra sotto: si stringe quando sale
    const corpo = el("g", {}, svg);              // tutto ciò che salta e respira
    let bracciaSx = null, bracciaDx = null, ledPetto = null;
    if (intero) {                                // il corpo: pancia morbida, braccia che si muovono, piedini, una lucina sul petto (il tratto di Daneel)
      const fisico = el("g", {}, corpo);
      for (const cx of [80, 120]) {                // piedini: suola più scura e due dita accennate
        el("ellipse", {cx, cy: 252, rx: 22, ry: 11, style: "fill:var(--dn-orecchie,#e2d5bf)"}, fisico);
        el("ellipse", {cx, cy: 257, rx: 17, ry: 5, fill: "#8a6a44", opacity: .16}, fisico);
        for (const d of [-6, 6]) el("path", {d: `M${cx + d} 246 q0 4 0 7`, stroke: "#8a6a44", "stroke-width": 1.6, opacity: .22, fill: "none", "stroke-linecap": "round"}, fisico);
        if (ricco) el("ellipse", {cx, cy: 252, rx: 22, ry: 11, fill: pelliccia, opacity: .68}, fisico);
      }
      bracciaSx = el("g", {}, fisico); bracciaDx = el("g", {}, fisico);
      for (const [g, x] of [[bracciaSx, 36], [bracciaDx, 140]]) {   // braccio a manina: più largo verso la fine, col pollice accennato
        el("rect", {x, y: 168, width: 24, height: 62, rx: 12, style: "fill:var(--dn-arti,#ecdfc8)"}, g);
        el("ellipse", {cx: x + 12, cy: 226, rx: 14, ry: 15, style: "fill:var(--dn-arti,#ecdfc8)"}, g);
        el("ellipse", {cx: x + (x < 100 ? 22 : 2), cy: 222, rx: 5.5, ry: 8, style: "fill:var(--dn-arti,#ecdfc8)"}, g);
        el("ellipse", {cx: x + 12, cy: 190, rx: 11, ry: 9, fill: "#8a6a44", opacity: .12}, g);      // ombra dove il braccio esce dal corpo
        el("circle", {cx: x + 12, cy: 176, r: 10, fill: "#8f9db4"}, g); el("circle", {cx: x + 12, cy: 176, r: 4, fill: "#6d7b93"}, g);   // giunto della spalla
        if (ricco) { el("rect", {x, y: 168, width: 24, height: 62, rx: 12, fill: pelliccia, opacity: .62}, g); el("ellipse", {cx: x + 12, cy: 226, rx: 14, ry: 15, fill: pelliccia, opacity: .62}, g); }
      }
      el("ellipse", {cx: 100, cy: 205, rx: 56, ry: 52, fill: gTesta, ...(conPelo ? {filter: conPelo} : {})}, fisico);
      el("ellipse", {cx: 100, cy: 214, rx: 36, ry: 34, fill: gPancia, opacity: .9}, fisico);
      if (ricco) el("ellipse", {cx: 100, cy: 205, rx: 56, ry: 52, fill: pelliccia, opacity: .68}, fisico);
      el("ellipse", {cx: 100, cy: 170, rx: 40, ry: 14, fill: gOmbraMento}, fisico);
      el("rect", {x: 78, y: 158, width: 44, height: 16, rx: 6, fill: "#8f9db4"}, fisico);                  // collo a anelli
      for (const y of [162, 167]) el("path", {d: `M80 ${y} h40`, stroke: "#5f6d85", "stroke-width": 1.4, opacity: .55}, fisico);
      el("rect", {x: 76, y: 184, width: 48, height: 40, rx: 12, fill: "#8f9db4", opacity: .42}, fisico);    // pannello sul petto
      el("rect", {x: 76, y: 184, width: 48, height: 40, rx: 12, fill: "none", stroke: "#ffffff", "stroke-opacity": .5, "stroke-width": 1.4}, fisico);
      for (const y of [208, 213, 218]) el("path", {d: `M88 ${y} h24`, stroke: "#5f6d85", "stroke-width": 1.6, "stroke-linecap": "round", opacity: .5}, fisico);
      for (const [x, y] of [[82, 190], [118, 190], [82, 218], [118, 218]]) el("circle", {cx: x, cy: y, r: 1.7, fill: "#5f6d85", opacity: .7}, fisico);                  // l'ombra della testa sul petto
      for (const [x, y, r] of [[70, 196, -20], [128, 200, 18], [84, 234, 8], [118, 232, -10]])
        el("path", {d: `M${x} ${y} q4 -6 8 0`, stroke: "#d9cbb2", "stroke-width": 2.2, fill: "none", "stroke-linecap": "round", transform: `rotate(${r} ${x} ${y})`}, fisico);
      ledPetto = el("circle", {cx: 100, cy: 196, r: 5, fill: fig.occhi, filter: `url(#${id}g)`}, fisico);
    }
    const dietro = el("g", {}, corpo);           // accessori dietro la testa (antenna, foglie, piuma)
    const orecchie = el("g", {fill: "#e2d5bf"}, corpo);
    for (const cx of [24, 176]) {                 // cuffie metalliche: il tratto da robot
      el("rect", {x: cx - 11, y: 84, width: 22, height: 38, rx: 10, fill: "#8f9db4"}, orecchie);
      el("rect", {x: cx - 11, y: 84, width: 22, height: 38, rx: 10, fill: "none", stroke: "#ffffff", "stroke-opacity": .45, "stroke-width": 1.6}, orecchie);
      el("circle", {cx, cy: 103, r: 5, fill: "#6d7b93"}, orecchie); el("circle", {cx: cx - 1, cy: 102, r: 1.6, fill: "#d6deea"}, orecchie);
    }
    el("rect", {x: 32, y: 40, width: 136, height: 122, rx: 52, fill: gTesta, ...(conPelo ? {filter: conPelo} : {})}, corpo);
    if (ricco) el("rect", {x: 32, y: 40, width: 136, height: 122, rx: 52, fill: pelliccia, opacity: .68}, corpo);
    el("rect", {x: 32, y: 40, width: 136, height: 122, rx: 52, fill: gBordo, opacity: .55}, corpo);   // luce di taglio sul bordo
    el("ellipse", {cx: 72, cy: 56, rx: 30, ry: 9, fill: "#ffffff", opacity: .3}, corpo); // riflesso
    el("rect", {x: 36, y: 128, width: 128, height: 36, rx: 30, fill: "#7a5a38", opacity: .08}, corpo);   // sotto il mento un filo più scuro
    const sopra = el("g", {}, corpo);            // accessori sulla testa (cappello, fascia del calendario)
    const luce = fig.disegna({dietro, sopra, el, id, clipTesta: `url(#${id}t)`});
    el("rect", {x: 41, y: 61, width: 118, height: 74, rx: 37, fill: "#8f9db4"}, corpo);                 // cornice metallica attorno al viso
    el("rect", {x: 41, y: 61, width: 118, height: 74, rx: 37, fill: "none", stroke: "#ffffff", "stroke-opacity": .55, "stroke-width": 1.8}, corpo);
    for (const x of [52, 148]) el("circle", {cx: x, cy: 53, r: 2.6, fill: "#8f9db4"}, corpo);                   // viti sulla fronte
        el("rect", {x: 48, y: 68, width: 104, height: 60, rx: 30, style: "fill:var(--dn-viso,#fbefe2)"}, corpo);
    el("rect", {x: 48, y: 68, width: 104, height: 60, rx: 30, fill: gInterno}, corpo);                         // ombra morbida dentro il cappuccio
    const visiera = el("g", {"clip-path": `url(#${id}c)`}, corpo);
    const scansione = el("rect", {x: 0, y: 70, width: 14, height: 54, fill: fig.occhi, opacity: 0}, visiera);
    const occhi = el("g", {fill: "#1d1c22", stroke: "#1d1c22"}, visiera);
    const occhio = [80, 120].map(cx => ({
      cx,
      tondo: el("ellipse", {cx, cy: 97, rx: 9, ry: 11, stroke: "none"}, occhi),
      arco: el("path", {d: `M${cx - 9} 101 Q${cx} 88 ${cx + 9} 101`, fill: "none", "stroke-width": 5, "stroke-linecap": "round"}, occhi),
    }));
    const lucciole = [80, 120].map(cx => el("circle", {cx: cx + 2.4, cy: 93, r: 2.3, fill: "#ffffff", stroke: "none"}, visiera));
    const lucciole2 = [80, 120].map(cx => el("circle", {cx: cx - 2.4, cy: 101, r: 1.1, fill: "#ffffff", stroke: "none", opacity: .55}, visiera));   // il puntino di luce negli occhi
    const guance = el("g", {fill: gGuancia, opacity: 0}, corpo);
    el("ellipse", {cx: 64, cy: 116, rx: 15, ry: 10}, guance);
    el("ellipse", {cx: 136, cy: 116, rx: 15, ry: 10}, guance);
    const bocca = el("path", {stroke: "#3a3340", "stroke-width": 3.6, fill: "none", "stroke-linecap": "round"}, corpo);
    const zeta = el("text", {x: 150, y: 40, fill: "#8d93a3", "font-size": 26, "font-weight": 700,
      "font-family": "-apple-system, system-ui, sans-serif", opacity: 0}, svg);
    zeta.textContent = "z";
    contenitore.appendChild(svg);

    const s = {
      umore: "calmo", mostrato: "calmo", inizio: performance.now(), salto: 0, tremito: 0,
      saluto: 0, palpebre: 1, prossimoBlink: 1500 + Math.random() * 3000, sguardo: {x: 0, y: 0}, guanceV: 0, apertura: 0,
    };

    function tocca() {
      s.salto = 1; s.saluto = 1;
      if (s.umore === "calmo" || s.umore === "dorme") {
        const prima = s.umore;
        imposta("felice");
        clearTimeout(s.tTocco);
        s.tTocco = setTimeout(() => { if (s.umore === "felice") imposta(prima === "dorme" ? "calmo" : prima); }, 1400);
      }
    }
    svg.addEventListener("click", tocca);

    function imposta(u) {
      if (u === s.umore) return;
      s.umore = u;
      if (u === "confuso") s.tremito = 1;
      if (u === "felice") s.salto = Math.max(s.salto, .8);
      s.palpebre = 0; // chiude gli occhi un attimo e cambia espressione "dietro le palpebre"
      s.cambio = performance.now();
    }

    function frame(ora) {
      const t = (ora - s.inizio) / 1000;
      const u = s.umore;
      if (s.cambio && ora - s.cambio > 90) { s.mostrato = u; s.cambio = 0; }
      const m = s.mostrato;

      // palpebre: si riaprono dopo un cambio, e ogni 3-6 s un battito
      if (!fermo && m !== "dorme" && m !== "felice") {
        s.prossimoBlink -= 16;
        if (s.prossimoBlink < 0) { s.palpebre = 0; s.prossimoBlink = 2800 + Math.random() * 3500; }
      }
      s.palpebre = Math.min(1, s.palpebre + (fermo ? 1 : 0.1));

      // sguardo: verso il dito (se recente), in alto a destra quando pensa, altrimenti vaga piano
      let gx = 0, gy = 0;
      if (m === "pensa") { gx = 5 + Math.sin(t * 3) * 2; gy = -5; }
      else if (opz.segui && dito && ora - dito.t < 4000 && m !== "dorme") {
        const r = svg.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * (intero ? 100 / 272 : .5);
        const dx = dito.x - cx, dy = dito.y - cy, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 160);
        gx = dx / d * 7 * k; gy = dy / d * 5 * k;
      } else if (!fermo) { gx = Math.sin(t * .5) * 2.5; gy = Math.sin(t * .37) * 1; }
      s.sguardo.x += (gx - s.sguardo.x) * .09; s.sguardo.y += (gy - s.sguardo.y) * .09;

      // occhi
      const ry = m === "ascolta" ? 13 : m === "confuso" ? 7 : m === "dorme" ? 1.6 : 11;
      const rx = m === "ascolta" ? 10.5 : m === "confuso" ? 7 : m === "dorme" ? 10 : 9;
      occhio.forEach((o, i) => {
        const arco = m === "felice";
        o.tondo.style.display = arco ? "none" : "";
        o.arco.style.display = arco ? "" : "none";
        const x = o.cx + s.sguardo.x, y = 97 + s.sguardo.y;
        o.tondo.setAttribute("cx", x); o.tondo.setAttribute("cy", m === "dorme" ? 100 : y);
        o.tondo.setAttribute("rx", rx * .72);
        o.tondo.setAttribute("ry", Math.max(1.4, ry * .78 * (m === "dorme" ? 1 : s.palpebre)));
        lucciole2[i].setAttribute("cx", x - 2.6); lucciole2[i].setAttribute("cy", y + 3.4); lucciole2[i].setAttribute("opacity", (arco || m === "dorme" || s.palpebre < .6) ? 0 : .55);
        lucciole[i].setAttribute("cx", x + 2.4); lucciole[i].setAttribute("cy", y - 3.6); lucciole[i].setAttribute("opacity", (arco || m === "dorme" || s.palpebre < .6) ? 0 : .95);
        if (m === "confuso" && i === 1) o.tondo.setAttribute("ry", Math.max(1.4, ry * 1.1 * s.palpebre));
        o.arco.setAttribute("d", `M${x - 9} ${y + 4} Q${x} ${y - 9} ${x + 9} ${y + 4}`);
      });

      // bocca: sorriso che cambia con l'umore; quando parla si apre e chiude
      if (m === "parla" && !fermo) s.apertura = (Math.sin(t * 16) * .5 + .5) * (Math.sin(t * 3.1) * .3 + .7);
      else s.apertura *= .7;
      const curva = {calmo: 7, ascolta: 4, pensa: 1, parla: 6, felice: 13, dorme: 3, confuso: -4}[m] ?? 6;
      const larg = m === "felice" ? 15 : m === "pensa" ? 8 : 12, bx = m === "pensa" ? 106 : 100;
      const ap = s.apertura * 9;
      bocca.setAttribute("d", ap > .5
        ? `M${bx - larg} 117 Q${bx} ${117 + curva + ap} ${bx + larg} 117 Q${bx} ${117 + ap * .25} ${bx - larg} 117`
        : `M${bx - larg} 117 Q${bx} ${117 + curva} ${bx + larg} 117`);
      bocca.setAttribute("fill", ap > .5 ? "#3a3340" : "none");

      // guance rosa quando è felice
      s.guanceV += ((m === "felice" ? .85 : .4) - s.guanceV) * .12;   // le guance rosa ci sono sempre, un po' più forti quando è felice
      guance.setAttribute("opacity", s.guanceV.toFixed(2));

      // antenna: pulsa quando pensa, si spegne quando dorme, rossa quando è confuso
      const pulsa = m === "pensa" ? .55 + .45 * Math.sin(t * 7) : m === "parla" ? .8 : m === "dorme" ? .25 : 1;
      luce.setAttribute("opacity", fermo ? 1 : (fig.luceColorata ? pulsa : .6 + .4 * pulsa).toFixed(2));
      if (fig.luceColorata) luce.setAttribute("fill", m === "confuso" ? "#ff6b5b" : m === "felice" ? "#7ee0a1" : "#6d9cff");

      // scansione sulla visiera quando pensa
      if (m === "pensa" && !fermo) {
        scansione.setAttribute("x", 48 + ((t * 70) % 120) - 14);
        scansione.setAttribute("opacity", .18);
      } else scansione.setAttribute("opacity", 0);

      // zeta che sale quando dorme
      if (m === "dorme" && !fermo) {
        const f = (t * .4) % 1;
        zeta.setAttribute("opacity", (Math.sin(f * Math.PI) * .9).toFixed(2));
        zeta.setAttribute("x", 146 + f * 14); zeta.setAttribute("y", 44 - f * 24);
        zeta.setAttribute("font-size", 18 + f * 12);
      } else zeta.setAttribute("opacity", 0);

      // corpo: respiro, saltello, dondolio, tremito
      let sy = 1, sx = 1, dy = 0, rot = 0;
      if (!fermo) {
        const lento = m === "dorme" ? .55 : 1;
        const respiro = Math.sin(t * 1.6 * lento) * .022;
        sx = 1 + respiro; sy = 1 - respiro;
        dy = Math.sin(t * 0.8 * lento) * 4.5;                       // galleggia piano, come in un respiro lungo
        rot = m === "pensa" ? Math.sin(t * 2.4) * 4 : Math.sin(t * .7) * 1.5;
        if (m === "felice") dy -= Math.abs(Math.sin(t * 7)) * 6;
        if (s.salto > 0) { dy -= Math.sin(s.salto * Math.PI) * 16; sy += Math.sin(s.salto * Math.PI * 2) * .06; s.salto = Math.max(0, s.salto - .045); }
        if (s.tremito > 0) { rot += Math.sin(t * 40) * 6 * s.tremito; s.tremito = Math.max(0, s.tremito - .03); }
        if (opz.segui && dito && ora - dito.t < 4000 && m !== "dorme") rot += s.sguardo.x * .5;
      }
      ombra.setAttribute("rx", (46 - dy * 0.9).toFixed(1)); ombra.setAttribute("opacity", (0.16 - dy * 0.006).toFixed(3));
      if (intero) {
        // braccia: dondolano col respiro; parlando gesticolano, pensando una si alza al mento, da felice si alzano, al tocco saluta
        const fase = fermo ? 0 : Math.sin(t * 2.2);
        let a1 = 4 + fase * 2.5, a2 = -4 - fase * 2.5;
        if (!fermo) {
          if (m === "parla") { a1 = 10 + Math.sin(t * 3.2) * 9; a2 = -10 - Math.sin(t * 2.7 + 1) * 9; }
          else if (m === "pensa") { a2 = -128 + Math.sin(t * 3) * 3; }
          else if (m === "felice") { a1 = 150 + Math.sin(t * 5) * 8; a2 = -150 - Math.sin(t * 5) * 8; }
          else if (m === "ascolta") { a1 = 12; a2 = -12; }
          else if (m === "dorme") { a1 = 2; a2 = -2; }
          if (s.saluto > 0) { a1 = 155 + Math.sin(t * 9) * 16; s.saluto = Math.max(0, s.saluto - .008); }
        }
        s.a1 = (s.a1 ?? a1) + (a1 - (s.a1 ?? a1)) * .09; s.a2 = (s.a2 ?? a2) + (a2 - (s.a2 ?? a2)) * .09;   // le braccia ci arrivano piano, senza scatti
        bracciaSx.setAttribute("transform", `rotate(${s.a1.toFixed(1)} 48 172)`);
        bracciaDx.setAttribute("transform", `rotate(${s.a2.toFixed(1)} 152 172)`);
        ledPetto.setAttribute("opacity", (m === "dorme" ? .25 : m === "pensa" ? .55 + .45 * Math.sin(t * 7) : .95).toFixed(2));
      }
      corpo.setAttribute("transform", `translate(100 ${PERNO + dy}) rotate(${rot.toFixed(2)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(-100 -${PERNO})`);
    }

    const io = {svg, umore: imposta, tocca, frame, get stato() { return s.umore; }};
    tutti.push(io);
    frame(performance.now());
    return io;
  }

  (function giro(ora) {
    for (const d of tutti) if (d.svg.isConnected) d.frame(ora);
    for (let i = tutti.length - 1; i >= 0; i--) if (!tutti[i].svg.isConnected && tutti[i].staccato) tutti.splice(i, 1);
    tutti.forEach(d => { if (!d.svg.isConnected) d.staccato = true; });
    requestAnimationFrame(giro);
  })(performance.now());

  window.creaDaneel = creaDaneel;
  window.DANEEL_SVG = SVG_STATICO;
})();

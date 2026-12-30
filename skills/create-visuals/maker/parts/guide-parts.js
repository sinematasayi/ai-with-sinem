// WHAT YOU CHANGE BY HAND ON A GUIDE PAGE: words, bold, sizes, colors, places, extra texts, removed parts.
// The guide file itself stays as it is. These changes are kept next to it and put on top of the page.
// Every part gets a name made from its own words. If those words change in the file, the change by hand no longer fits and is left out.
(function () {
  const S = window.SLIDES, B = window.BRAND, P = B.palette;
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  // the headline font sets "ff" and "tt" too tight: open those pairs a little
  // and a word like "30-second" never splits over two lines
  const pairs = html => html.replace(/([\p{L}\d])-(?=\p{L})(?![^<]*>)/gu, "$1\u2011").replace(/([ft])\1(?![^<]*>)/g, '<span style="letter-spacing:.002em">$1</span>$1');
  const hash = t => { let h = 5381; for (const c of t.replace(/\u2011/g, "-").replace(/\s+/g, " ").trim()) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
  const isInk = c => typeof c === "string" && (Object.hasOwn(P, c) || S.HEX.test(c)), all = (s, n) => [...n.querySelectorAll(s)];

  // ---------- the kinds of parts ----------
  const KINDS = {label: "Small line on the cover", sign: "Big number", head: "Title", sub: "Line under the title", name: "Your name", noun: "Small line above a step", num: "Step number", h3: "Step title", h2: "Section title", h4: "Small title",
    big: "Opening sentence", p: "Text", li: "Point", th: "Table title", td: "Table text", pre: "Prompt", lab: "Small line", toc: "Line in the overview", btn: "Button", folder: "Folder under every prompt", model: "Model under every prompt", extra: "Extra text", pic: "Sticker or icon"};
  const HEADS = ["head", "h3", "h2", "big", "h2end"], ONE_LINE = ["label", "name", "noun", "lab", "toc", "btn", "folder", "model", "th"], SHARED = ["name", "noun", "folder", "model"], FIELD = {label: "label", folder: "folder", model: "model"}, MAX = {label: 40, folder: 24, model: 24, name: 40, noun: 24, btn: 40};
  const PIC = ["sign", "num", "pic"], isPicId = id => /^pic[a-z0-9]{4,14}$/.test(id), isExtra = id => /^x[a-z0-9]{4,12}$/.test(id);

  // ---------- give every part its name ----------
  function tag(root) {
    const seen = {}, id = (kind, text) => { const k = `${kind}-${hash(text)}`; seen[k] = (seen[k] || 0) + 1; return seen[k] > 1 ? `${k}-${seen[k]}` : k; };
    const set = (e, kind, fixed) => { if (!e || e.dataset.p || e.classList.contains("sr")) return; e.dataset.k = kind; e.dataset.p = fixed || id(kind, e.textContent); };
    const box = (e, x) => { if (e) e.dataset.x = x; }, one = s => root.querySelector(s);
    set(one(".cover .lab"), "label", "label"); set(one(".cover svg.num"), "sign", "sign"); set(one(".cover h1"), "head", "head"); set(one(".cover .sub"), "sub", "sub"); box(one(".cover"), "cover");
    all("[data-name]", root).forEach(e => set(e, "name", "name")); all(".ctx [data-t]", root).forEach(e => set(e, e.dataset.t, e.dataset.t));
    all(".hook .big", root).forEach(e => set(e, "big")); all(".step .top .lab", root).forEach(e => set(e, "noun", "noun")); all(".step .top svg.num", root).forEach(e => set(e, "num"));
    all(".step h3", root).forEach(e => set(e, "h3")); all("h2", root).forEach(e => set(e, "h2")); all(".toc li span", root).forEach(e => set(e, "toc")); all("h4", root).forEach(e => set(e, "h4"));
    all(".prompt", root).forEach(e => { const p = e.querySelector("pre"); set(p, "pre"); box(e.classList.contains("field") ? e.querySelector(".chat") : e, p.dataset.p); }); all("pre.tree", root).forEach(e => set(e, "pre"));
    all(".lab", root).forEach(e => { if (!e.querySelector(".p")) set(e, "lab"); }); all(".end .get", root).forEach(e => set(e, "btn"));
    all("li", root).forEach(e => {
      if (e.closest(".toc")) return; const sub = [...e.children].find(c => /^(UL|OL)$/.test(c.tagName)); let to = e;
      if (sub) { to = document.createElement("span"); while (e.firstChild !== sub) to.append(e.firstChild); e.prepend(to); } // a point with smaller points under it: only its own words
      set(to, "li");
    });
    all("th", root).forEach(e => set(e, "th")); all("td", root).forEach(e => { if (e.textContent.trim()) set(e, "td"); }); all("p", root).forEach(e => set(e, "p"));
    // blocks: what can change places in the text
    all(".text>*", root).forEach(e => { if (e.matches("h2,.wrap")) return; const p = e.querySelector("pre"); e.dataset.b = e.dataset.p || id("block", e.matches(".prompt") ? p.textContent : e.tagName + e.textContent); });
    box(one(".toc"), "toc"); box(one(".end"), "end"); all(".panel", root).forEach(e => box(e, id("panel", e.querySelector("h2")?.textContent || ""))); all(".blocks .step .top", root.parentNode || root).forEach(e => box(e, "top-" + e.querySelector("h3").dataset.p));
  }
  const find = (root, id) => all("[data-p],[data-b],[data-s]", root).filter(e => [e.dataset.p, e.dataset.b, e.dataset.s].includes(id));

  // ---------- words as a list of letters, each with its own style ----------
  // b bold, i italic (false = not italic), c color, z size, a link, k code, m a [gap to fill in] inside a prompt
  function letters(el) {
    const out = [], walk = (n, st) => {
      if (n.nodeType === 3) { for (const t of n.data.replace(/\u2011/g, "-").split("")) out.push({t, ...st}); return; } if (n.nodeType !== 1 || n.classList.contains("sr") || n.hasAttribute("data-x0")) return;
      if (n.tagName === "BR") { out.push({t: "\n"}); return; } const s = {...st}, g = n.tagName;
      if (g === "STRONG") s.b = true; if (g === "I" || g === "EM") s.i = true; if (g === "CODE") s.k = true; if (g === "MARK") s.m = true; if (g === "A") s.a = n.getAttribute("href"); if (g === "B" && n.closest(".hook")) s.c = "dark1";
      n.childNodes.forEach(c => walk(c, s));
    };
    el.childNodes.forEach(n => walk(n, {})); return out;
  }
  const KEYS = ["b", "i", "c", "z", "a", "k", "m"], like = (a, b) => KEYS.every(k => a[k] === b[k]), plain = ls => ls.map(x => x.t).join("");
  const same = (a, b) => a.length === b.length && a.every((x, i) => x.t === b[i].t && like(x, b[i]));
  const pack = ls => { const out = []; for (const x of ls) { const q = out[out.length - 1]; if (q && like(q, x)) q.t += x.t; else out.push({...x}); } return out; }; // for saving: letters with the same style together
  const unpack = rs => rs.flatMap(({t, ...st}) => t.split("").map(c => c === "\n" ? {t: c} : {t: c, ...st}));
  const link = u => /^(https?:\/\/|mailto:|#)/i.test(u || "");
  function html(ls, kind) {
    const h = pack(ls).map(x => {
      if (kind !== "pre" && x.t.includes("\n")) return x.t.split("\n").map(t => t ? run({...x, t}) : "").join("<br>"); return run(x);
    }).join(""); return HEADS.includes(kind) ? pairs(h) : h;
  }
  function run(x) {
    let h = esc(x.t); if (x.k) h = `<code>${h}</code>`; if (x.m) h = `<mark>${h}</mark>`;
    const st = [x.b === false ? "font-weight:400" : "", x.i === false ? "font-style:normal" : "", x.z ? `font-size:${x.z}em` : "", x.c ? `color:${S.hex(x.c)}` : ""].filter(Boolean).join(";"); if (st) h = `<span class="own" style="${st}">${h}</span>`;
    if (x.i) h = `<i>${h}</i>`; if (x.b) h = `<strong>${h}</strong>`; if (link(x.a)) h = `<a href="${esc(x.a)}">${h}</a>`; return h;
  }
  // typing: the letters from a to b become new words, in the style of the letter in front
  function replace(ls, a, b, put = "") {
    const f = ls[a - 1], n = ls[b > a ? a : b], at = f && f.t !== "\n" ? f : n && n.t !== "\n" ? n : ls.slice(0, a).reverse().find(x => x.t !== "\n") || {}, {t: _, ...st} = at; if (st.a && !(n && n.a === st.a)) delete st.a;
    return [...ls.slice(0, a), ...put.split("").map(t => t === "\n" ? {t} : {t, ...st}), ...ls.slice(b)];
  }
  const format = (ls, a, b, st) => ls.map((x, i) => { if (i < a || i >= b || x.t === "\n") return x; const y = {...x, ...st}; for (const k in y) if (y[k] === undefined) delete y[k]; return y; });
  // the letters from a to b get back the style they had in the guide. New words in between get none.
  function restyle(L, M, a = 0, b = 1e9) {
    let p = 0, q = 0; while (p < L.length && p < M.length && L[p].t === M[p].t) p++; while (q < L.length - p && q < M.length - p && L[L.length - 1 - q].t === M[M.length - 1 - q].t) q++;
    return L.map((x, i) => i < a || i >= b ? x : i < p ? M[i] : i >= L.length - q ? M[i - L.length + M.length] : {t: x.t});
  }

  // ---------- only keep what is allowed ----------
  const num = (v, a, b) => typeof v === "number" && isFinite(v) ? Math.min(b, Math.max(a, v)) : undefined, name = v => typeof v === "string" && /^[a-z0-9-]{1,60}$/i.test(v);
  function clean(s) {
    const o = {parts: {}, boxes: {}, extra: [], pics: [], moves: [], gone: []}, put = (t, k, v) => { if (v !== undefined) t[k] = v; };
    for (const [id, p] of Object.entries(s.parts && typeof s.parts === "object" ? s.parts : {})) {
      if (!name(id) || !p) continue; const q = {};
      if (Array.isArray(p.runs)) q.runs = pack(p.runs.filter(x => x && typeof x.t === "string" && x.t).slice(0, 4000).map(x => { const y = {t: x.t}; if (typeof x.b === "boolean") y.b = x.b; if (typeof x.i === "boolean") y.i = x.i; if (isInk(x.c)) y.c = x.c; const z = num(x.z, .4, 4); if (z && z !== 1) y.z = z; if (link(x.a)) y.a = x.a; if (x.k) y.k = true; if (x.m) y.m = true; return y; }));
      if (isInk(p.color)) q.color = p.color; if (typeof p.bold === "boolean") q.bold = p.bold; if (typeof p.italic === "boolean") q.italic = p.italic; const k = num(p.k, .4, 4), w = num(p.w, 10, 100); if (k && k !== 1) q.k = k; if (w && w < 100) q.w = w; if (["left", "center", "right"].includes(p.align)) q.align = p.align;
      if (p.off) { const f = {}; for (const v of ["phone", "laptop"]) { const x = num(p.off[v]?.x, -1300, 1300) || 0, y = num(p.off[v]?.y, -3000, 3000) || 0; if (x || y) f[v] = {x, y}; } if (Object.keys(f).length) q.off = f; }
      if (Object.keys(q).length) o.parts[id] = q;
    }
    for (const [id, c] of Object.entries(s.boxes && typeof s.boxes === "object" ? s.boxes : {})) if (name(id) && isInk(c)) o.boxes[id] = c;
    if (Array.isArray(s.extra)) o.extra = [...new Set(s.extra.filter(x => typeof x === "string" && isExtra(x)))].slice(0, 60);
    if (Array.isArray(s.pics)) { const K = window.STICKERS, ids = new Set(); o.pics = s.pics.slice(0, 40).map(x => { if (!x || !isPicId(x.id) || ids.has(x.id)) return; ids.add(x.id);
      if (Object.hasOwn(K.STICKERS, x.sticker)) return {id: x.id, sticker: x.sticker, text: typeof x.text === "string" ? [...x.text].slice(0, 40).join("") : K.STICKERS[x.sticker].text}; if (Object.hasOwn(K.ICONS, x.icon)) return {id: x.id, icon: x.icon};
      if (/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(x.src || "")) return {id: x.id, src: x.src, w: num(x.w, 10, 600) || 110, h: num(x.h, 10, 600) || 110, name: typeof x.name === "string" ? x.name.slice(0, 40) : ""}; }).filter(Boolean); }
    if (Array.isArray(s.moves)) o.moves = s.moves.filter(m => m && name(m.id) && name(m.to) && m.id !== m.to).slice(-400).map(m => ({id: m.id, to: m.to, before: !!m.before}));
    if (Array.isArray(s.gone)) o.gone = [...new Set(s.gone.filter(name))];
    return o;
  }
  const any = s => !!(Object.keys(s.parts).length || Object.keys(s.boxes).length || s.extra.length || s.pics.length || s.moves.length || s.gone.length);

  // ---------- colors of a field or a colored area. The letters in it follow by themselves, so they stay readable ----------
  function paint(e, c) {
    const h = S.hex(c), dark = S.contrast(h, P.white) >= 3.2, tx = dark ? P.white : P.ink, ac = dark ? S.contrast(h, P.light1) >= 3 ? P.light1 : P.white : S.contrast(h, P.dark1) >= 3 ? P.dark1 : P.ink, set = o => { for (const k in o) e.style.setProperty(k, o[k]); };
    e.classList.add("painted");
    if (e.matches(".chat,.prompt")) set({color: tx, "--box": h, "--boxtx": tx, "--boxlb": ac, "--btn": ac, "--btntx": S.contrast(ac, P.white) >= 3.2 ? P.white : P.ink, "--ph": ac});
    else if (e.matches(".toc,.panel")) set({"--tbg": h, "--ttx": tx, "--tnum": ac, "--trule": dark ? "rgba(255,255,255,.6)" : "rgba(17,17,17,.25)"});
    else if (e.matches(".end")) set({"--ebg": h, "--etx": tx, "--elab": ac, "--ebtn": ac, "--ebtntx": S.contrast(ac, P.white) >= 3.2 ? P.white : P.ink, "--endme": dark ? P.rule : P.muted});
    else if (e.matches(".cover")) set({"--cbg": h, "--ctx": tx, "--clab": ac, "--csign": ac, "--me": dark ? P.rule : P.muted});
    else if (e.matches(".top")) { set({background: h, color: tx, "--num": ac}); const l = e.querySelector(".lab"); if (l) l.style.color = ac; }
    else set({background: h, color: tx});
  }

  // ---------- put everything on the page. fit = how big a title may be ----------
  function content(e, kind, ls, k) { // the words of one part, new
    const kids = [...e.childNodes], sr = kids.filter(n => n.nodeType === 1 && n.classList.contains("sr")), first = kids.findIndex(n => !sr.includes(n)), pre = sr.filter(n => kids.indexOf(n) < first || first < 0), post = sr.filter(n => !pre.includes(n));
    const end = !ls.length || ls[ls.length - 1].t === "\n" ? '<br data-x0="1">' : "", h = html(ls, kind) + end; e.innerHTML = k ? `<span class="kk" style="font-size:${k}em">${h}</span>` : h; e.prepend(...pre); e.append(...post);
  }
  // a sticker, icon or logo. It hangs on the text it was put next to, so it stays there on a phone, a laptop and in the PDF
  function stick(doc, x, color, ground) {
    const K = window.STICKERS, e = doc.createElement("span"), pin = doc.createElement("span"); pin.className = "pin"; e.className = "stick"; Object.assign(e.dataset, {p: x.id, k: "pic"}); pin.append(e); let w, h;
    if (x.sticker) { const T = K.STICKERS[x.sticker], z = .5, fill = color || (S.contrast(P.light1, ground) >= 1.6 ? "light1" : S.contrast(P.dark2, ground) >= 4 && ground !== P.white ? "dark2" : "dark1"), ink = ["dark2", "dark1", "white", "ink"].find(c => S.contrast(c, fill) >= 4.5) || "ink", [ls, fs] = S.wrapSticker(x.text || " ", T.room); w = T.w * z; h = T.h * z; e.style.color = S.hex(ink); e.style.rotate = T.tilt + "deg"; e.innerHTML = `<svg aria-hidden="true" viewBox="0 0 ${T.w} ${T.h}"><path fill="${S.hex(fill)}" d="${T.path}"/></svg><b style="font-size:${Math.round(fs * z * 10) / 10}px${T.up ? `;margin-bottom:${T.up * z}px` : ""}">${ls.map(esc).join("<br>")}</b>`; }
    else if (x.icon) { w = h = 60; e.innerHTML = `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="${S.hex(color || (S.contrast(P.dark2, ground) >= 4.5 ? "dark2" : "light1"))}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${K.ICONS[x.icon][1]}"/></svg>`; }
    else { ({w, h} = x); e.innerHTML = `<img alt="${esc(x.name || "")}" src="${esc(x.src)}">`; }
    e.style.width = Math.round(w) + "px"; e.style.height = Math.round(h) + "px"; return pin;
  }
  function apply(root, s, fit) {
    const doc = root.ownerDocument, bg = to => { const e = to && find(root, to)[0]; return e?.closest(".cover") ? P[s.cover] : P[B.looks.find(k => k.name === s.set)?.main || "white"]; };
    for (const x of s.pics) { const t = all(".text", root).filter(q => !q.matches(".panel")).pop() || root; t.append(stick(doc, x, s.parts[x.id]?.color, bg(s.moves.filter(m => m.id === x.id).pop()?.to))); }
    for (const id of s.extra) { const e = doc.createElement("p"), t = all(".text", root).filter(x => !x.matches(".panel")).pop() || root; e.className = "extra"; Object.assign(e.dataset, {p: id, b: id, k: "extra", x: id}); t.append(e); }
    for (const m of s.moves) { let a = find(root, m.id)[0], b = find(root, m.to)[0]; const unit = e => e && (e.dataset.k === "li" && e.tagName === "SPAN" || e.dataset.k === "pic") ? e.parentNode : e; a = unit(a); b = unit(b); if (a && b && !a.contains(b)) m.before ? b.before(a) : b.after(a); }
    // a title you typed changes in the overview too
    all(".steps .step", root).forEach(st => { const h = st.querySelector("h3"), t = root.querySelector(`.toc a[href="#${st.id}"] span`), r = h && s.parts[h.dataset.p]?.runs; if (r && t && !s.parts[t.dataset.p]?.runs) content(t, "toc", unpack(r).map(x => ({t: x.t === "\n" ? " " : x.t}))); });
    for (const x of all("[data-x]", root)) if (s.boxes[x.dataset.x]) paint(x, s.boxes[x.dataset.x]);
    for (const [id, p] of Object.entries(s.parts)) for (const e of find(root, id)) {
      const kind = e.dataset.k, text = kind && !PIC.includes(kind) && e.dataset.p === id;
      if (text && (p.runs || p.k)) { const ls = p.runs ? unpack(p.runs) : letters(e); content(e, kind, ls, p.k); if (fit && p.runs && fit[kind]) fit[kind](e, plain(ls)); }
      if (PIC.includes(kind)) { if (p.color && kind !== "pic") e.style.fill = S.hex(p.color); if (p.k) { e.style.scale = p.k; e.style.transformOrigin = kind === "pic" ? "100% 100%" : s.design === "light" || e.closest(".website .step") ? "0 0" : "100% 0"; } }
      else { if (p.color) { e.style.color = S.hex(p.color); e.classList.add("own"); } if (p.bold !== undefined) e.style.fontWeight = p.bold ? HEADS.includes(kind) ? 800 : 700 : 400; if (p.italic !== undefined) e.style.fontStyle = p.italic ? "italic" : "normal"; if (p.align) e.style.textAlign = p.align; if (p.w) { e.style.width = p.w + "%"; e.style.maxWidth = "none"; } }
      if (p.off) { const {phone: a = {x: 0, y: 0}, laptop: b = {x: 0, y: 0}} = p.off; e.classList.add("mv"); e.style.setProperty("--mx", Math.round(a.x / 3.9 * 100) / 100); e.style.setProperty("--my", a.y); e.style.setProperty("--lx", b.x); e.style.setProperty("--ly", b.y); }
    }
    for (const id of s.extra) for (const e of find(root, id)) if (!e.childNodes.length) e.innerHTML = '<br data-x0="1">';
    for (const id of s.gone) for (const e of all("[data-p],[data-b],[data-s]", root).filter(e => [e.dataset.p, e.dataset.b, e.dataset.s].includes(id))) {
      const list = e.closest("ul,ol"), step = e.dataset.s === id && e.closest(".step"); if (step) root.querySelector(`.toc a[href="#${step.id}"]`)?.closest("li").remove();
      if (e.dataset.k === "pre" && e.closest(".prompt")) e.closest(".prompt").remove(); else if (e.dataset.k === "li" && e.tagName === "SPAN") e.parentNode.remove(); else e.remove(); if (list && !list.children.length) list.remove();
    }
  }
  // sections that can go as a whole: a step, or a part with its own title
  function sections(root) { all(".step,.part,.panel,.hook,.deal,.toc", root).forEach(e => { const h = e.querySelector("[data-p]"); if (h) e.dataset.s = "all-" + (e.matches(".toc") ? "toc" : e.querySelector("h3,h2,.big")?.dataset.p || h.dataset.p); }); }

  const CSS = `
.end .me{color:var(--endme,var(--rule))}
.own a,.own mark,.own strong,a .own{color:inherit}
.kk{display:block}
.pin{display:block;position:relative;height:0;width:100%;margin:0!important;z-index:2}.text .prompt+.pin+*{margin-top:28px}
.stick{position:absolute;right:0;bottom:4px;display:flex;align-items:center;justify-content:center;max-width:none!important}
.stick svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}.stick img{width:100%;height:100%;object-fit:contain}
.stick b{position:relative;font:800 16px/1 var(--fh);letter-spacing:-.015em;text-align:center;white-space:nowrap}
@media screen and (min-width:1060px){main .stick{right:-160px}}
@media screen and (max-width:1059px){main .pin,.end .pin{height:auto;padding:14px 0 6px}main .stick,.end .stick{position:relative;bottom:auto;margin-left:auto}}
.mv{translate:calc(var(--mx)*1vw) calc(var(--my)*1px)}
p.extra.painted{padding:18px 20px;border-radius:2px}
.plain .toc.painted,.plain .panel.painted{padding:44px 0 48px}
.end.painted .next{border-color:currentColor}
@media screen{.end.painted{color:var(--etx)}}
@media screen and (min-width:720px){.mv{translate:calc(var(--lx)*1px) calc(var(--ly)*1px)}}
@media screen and (max-width:719px){main .mv:not(svg){max-width:calc(100% + 20px - max(0px,var(--mx)*1vw))!important}}
@media screen and (min-width:720px) and (max-width:1100px){main .mv:not(svg){translate:clamp(-30px,calc(var(--lx)*1px),380px) calc(var(--ly)*1px);max-width:calc(100% + 28px - clamp(0px,var(--lx)*1px,380px))!important}main svg.num.mv{translate:min(var(--lx)*1px,28px) calc(var(--ly)*1px)}}
main>p.extra,body>p.extra{max-width:680px;margin:28px auto;width:calc(100% - 2*var(--side))}
@media print{.stick{zoom:.62;right:-32mm}.cover .stick{zoom:1;right:0}.stick.mv{translate:clamp(-240mm,calc(var(--lx)*1.48px),6mm) calc(var(--ly)*1.48px)!important}.cover .stick.mv{translate:calc(var(--lx)*.92px) calc(var(--ly)*.92px)!important}.mv{translate:clamp(-20mm,calc(var(--lx)*.92px),110mm) calc(var(--ly)*.92px);max-width:calc(100% - clamp(0mm,var(--lx)*.92px,110mm))!important}
main svg.num.mv{max-width:none!important;translate:clamp(-150mm,calc(var(--lx)*.92px),0mm) calc(var(--ly)*.92px)}.cover svg.num.mv{max-width:none!important;translate:calc(var(--lx)*.92px) calc(var(--ly)*.92px)}.plain .toc.painted,.plain .panel.painted{padding:7mm 9mm 5mm}p.extra.painted{padding:4mm 5mm}}`;

  window.GUIDEPARTS = {esc, pairs, tag, sections, find, letters, plain, same, pack, unpack, html, replace, format, restyle, clean, any, apply, content, CSS, KINDS, HEADS, ONE_LINE, SHARED, FIELD, MAX, PIC, isExtra, isPicId, stick, isInk};
})();

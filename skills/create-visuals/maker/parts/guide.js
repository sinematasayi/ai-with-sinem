// THE GUIDE PAGE. Turns a finished guide (a text file) into one web page that also prints as a PDF.
// Used by both the guide maker (parts/guide-maker.js) and Claude (make-guide.mjs), so both always get the same result.
// The words come from the guide. What you change by hand is put on top by parts/guide-parts.js.
(function () {
  const B = window.BRAND, P = B.palette, S = window.SLIDES, E = window.GUIDEPARTS, T9 = window.GUIDELIGHT, {esc, pairs} = E;

  // ---------- the three old looks, from before the color sets. Guides that still have one keep it until you pick something else ----------
  const LOOKS = {
    carousel: {name: "Like the carousel", note: "Big numbers, colored prompt boxes", cover: "dark1", show: ["dark1", "dark2", "light1"]},
    website: {name: "Clean", note: "White, small numbers", cover: "white", show: ["white", "dark1", "light2"]},
    blocks: {name: "A color for every step", note: "Each step gets its own PDF page", cover: "dark2", show: ["dark2", "dark1", "light1"]}
  };

  // ---------- small helpers ----------
  const curl = s => s.replace(/(\p{L}|\d)'(?=\p{L})/gu, "$1’").replace(/(^|[\s(\u0001-\u0003])"(?=\S)/g, "$1“").replace(/"/g, "”").replace(/(^|[\s(“])'(?=\S)/g, "$1‘").replace(/'/g, "’");
  const slugOf = s => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80) || "guide";

  // ---------- read the guide ----------
  // a link to another guide file only works with a full address (guides in brand.js). Without one, the words stay and the link goes.
  function address(u, path) {
    if (/^(https?:|mailto:)/i.test(u) || u.startsWith("#")) return u;
    if (/^[a-z][\w+.-]*:/i.test(u)) return "#";
    const parts = path.split("/").slice(0, -1); for (const x of u.split("/")) { if (x === "..") parts.pop(); else if (x !== ".") parts.push(x); }
    return B.guides ? `${B.guides.replace(/\/$/, "")}/${parts.join("/")}` : "";
  }

  const ICON = (d, w) => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
  const ICONS = {plus: ICON("M12 4v16M4 12h16", 1.8), send: ICON("M12 20V4M5 11l7-7 7 7", 2.4), folder: ICON("M3 7a2 2 0 0 1 2-2h4l2.5 3H19a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z", 1.8)}, CTX = "<!--ctx-->"; // CTX = the line with folder and model, filled in by page()

  function reader(path) {
    // bold, italic, links, code and mail addresses inside a line
    const plain = s => {
      const keep = [], put = h => { keep.push(h); return `\u0001${keep.length - 1}\u0002`; };
      const style = t => esc(curl(t)).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/(^|[^*\w])\*([^*\s][^*]*)\*(?!\w)/g, "$1<i>$2</i>");
      s = s.replace(/`([^`]+)`/g, (m, c) => put(`<code>${esc(c)}</code>`));
      s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, u) => { const a = address(u, path); return put(a ? `<a href="${esc(a)}">${style(t)}</a>` : style(t)); });
      s = s.replace(/[\w.+-]+@[\w-]+\.[\w.]*\w/g, m => put(`<a href="mailto:${m}">${m}</a>`));
      s = style(s);
      while (/\u0001\d+\u0002/.test(s)) s = s.replace(/\u0001(\d+)\u0002/g, (m, i) => keep[i]);
      return s;
    };
    const inline = plain;
    // something to copy: a prompt, or a command for the Terminal. A folder list is only shown.
    const box = (t, lang, label) => {
      if (/[├└│]/.test(t)) return `<pre class="tree">${esc(t)}</pre>`;
      const cmd = /^(bash|sh|zsh|shell)$/.test(lang), name = label || (cmd ? "Command" : "Prompt");
      const body = cmd ? esc(t) : esc(t).replace(/\[[^\]\n]+\]/g, "<mark>$&</mark>");
      const long = t.length > 2600 ? " long" : "";
      if (cmd) return `<div class="prompt cmd${long}"><div class="bar"><span class="lab"><span class="s">${esc(name)}</span><span class="p">Copy this command</span></span><button type="button"><span class="t">Copy</span></button></div><pre>${body}</pre></div>`;
      // a prompt looks like the field you paste it into. The arrow is part of the copy button.
      return `<div class="prompt field${long}"><span class="lab${label ? "" : " sr"}">${esc(name)}</span><div class="chat"><pre>${body}</pre><div class="bar">${ICONS.plus}<button type="button"><span class="t">Copy</span><i>${ICONS.send}</i></button></div></div>${CTX}</div>`;
    };
    const TALK = /^\*\*(You|AI)(?: \(([^()]+)\))?:\*\* */;
    const LI = /^(\s*)(\d+[.)]|[-*]) +(.*)$/;
    function list(L, i) {
      const depth = L[i].match(LI)[1].length, ord = /^\s*\d/.test(L[i]), items = []; let todo = false;
      while (i < L.length) {
        const m = (L[i] || "").match(LI);
        if (m && m[1].length === depth && /^\d/.test(m[2]) === ord) { let t = m[3]; const c = t.match(/^\[[ xX]\] +(.*)$/); if (c) { todo = true; t = c[1]; } items.push(inline(t)); i++; }
        else if (m && m[1].length > depth) { const [h, n] = list(L, i); items[items.length - 1] += h; i = n; }
        else if (!m && /^\s+\S/.test(L[i] || "")) { items[items.length - 1] += " " + inline(L[i].trim()); i++; }
        else break;
      }
      const start = ord ? parseInt(L.find((x, k) => k < i && LI.test(x) && x.match(LI)[1].length === depth && /^\s*\d/.test(x)), 10) : 1;
      return [`<${ord ? `ol${start > 1 ? ` start="${start}"` : ""}` : `ul${todo ? ' class="todo"' : ""}`}>${items.map(x => `<li>${x}</li>`).join("")}</${ord ? "ol" : "ul"}>`, i];
    }
    function blocks(t) {
      const L = t.split("\n"), out = []; let i = 0, label = "";
      while (i < L.length) {
        const l = L[i];
        if (!l.trim() || /^\s*(---+|\*\*\*+)\s*$/.test(l)) { i++; continue; }
        const f = l.match(/^\s*```\s*(\w*)/);
        if (f) { const b = []; i++; while (i < L.length && !/^\s*```/.test(L[i])) b.push(L[i++]); i++; out.push(box(b.join("\n"), f[1], label)); label = ""; continue; }
        if (/^\|/.test(l)) {
          const r = []; while (/^\|/.test(L[i] || "")) r.push(L[i++].trim().replace(/^\||\|$/g, "").split("|").map(x => x.trim()));
          const [h, , ...rows] = r, inline = t => plain(t).replace(/<code>([^<]{1,24})<\/code>/g, '<code class="nb">$1</code>'); // a short command never splits
          // a table with "Time" as its second column: every row is a card with a big title
          if (/^time$/i.test(h[1] || "")) { out.push(`<table class="cards"><thead><tr>${h.map(x => `<th scope="col">${inline(x)}</th>`).join("")}</tr></thead><tbody>${rows.map(c => `<tr><th scope="row">${inline(c[0])}</th>${c.slice(1).map((x, k) => `<td class="${["tm", h.length > 3 ? "wh" : "ds"][k] || "ds"}">${inline(x)}</td>`).join("")}</tr>`).join("")}</tbody></table>`); continue; }
          out.push(`<table><thead><tr>${h.map(x => x ? `<th scope="col">${inline(x)}</th>` : "<td></td>").join("")}</tr></thead><tbody>${rows.map(c => `<tr><th scope="row">${inline(c[0])}</th>${c.slice(1).map((x, k) => `<td data-l="${esc(h[k + 1] || "")}">${inline(x)}</td>`).join("")}</tr>`).join("")}</tbody></table>`); continue;
        }
        if (LI.test(l)) { const [h, n] = list(L, i); out.push(h); i = n; continue; }
        const hd = l.match(/^#{3,6} +(.*)$/) || l.match(/^\*\*([^*]+)\*\*$/);
        if (hd) { // "Mini prompt:" right above a prompt becomes the name of the box
          let n = i + 1; while (n < L.length && !L[n].trim()) n++;
          if (/^[\w ]*prompt:?$/i.test(hd[1]) && /^\s*```/.test(L[n] || "")) label = hd[1].replace(/:$/, ""); else out.push(`<h4>${inline(hd[1])}</h4>`);
          i++; continue;
        }
        const quote = /^> ?/.test(l), p = [];
        while (i < L.length && L[i].trim() && !(p.length && (LI.test(L[i]) || /^(\||\s*```|#|---)/.test(L[i]))) && /^> ?/.test(L[i]) === quote) p.push(L[i++].replace(/^> ?/, "").trim());
        if (quote && p.filter(x => TALK.test(x)).length > 1) { // a conversation: every line starts with **You:** or **AI:**, or **You (what this shows):**
          const named = new Set(); out.push(`<div class="talk">${p.filter(Boolean).map(x => { const m = x.match(TALK), who = m && (m[2] || m[1]), again = named.has(who); if (m) named.add(who); return m ? `<p class="${m[1] === "AI" ? "ai" : "you"}${again ? " again" : ""}">${m[2] ? `<span class="sr">${m[1]}: </span>` : ""}<strong>${inline(m[2] || m[1])}</strong> <br>${inline(x.slice(m[0].length))}</p>` : `<p>${inline(x)}</p>`; }).join("")}</div>`); continue;
        }
        out.push(quote ? `<blockquote><p>${inline(p.join(" "))}</p></blockquote>` : `<p${/:\**$/.test(p[p.length - 1]) ? ' class="lead"' : ""}>${inline(p.join(" "))}</p>`); // "Paste this:" stays with what follows
      }
      return out.join("\n");
    }
    return {inline, blocks};
  }

  // cut a text at its headings, but never inside a prompt
  function cut(t, level) {
    const out = [{name: "", text: []}]; let code = false; const re = new RegExp(`^#{${level}} +(.*)$`);
    for (const l of t.split("\n")) { if (/^\s*```/.test(l)) code = !code; const m = !code && l.match(re); if (m) out.push({name: m[1].trim(), text: []}); else out[out.length - 1].text.push(l); }
    return out.map(x => ({name: x.name, text: x.text.join("\n").trim()}));
  }

  // raw = the whole file. path = its file name, for example my-guide.md
  function parse(raw, path = "") {
    raw = String(raw).replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
    const fm = raw.match(/^---\n([\s\S]*?)\n---\n?/), meta = {}; if (fm) for (const l of fm[1].split("\n")) { const m = l.match(/^(\w+):\s*(.*)$/); if (m) meta[m[1]] = m[2].trim().replace(/^"(.*)"$/, "$1"); }
    const md = raw.slice(fm ? fm[0].length : 0), h1 = md.match(/^# +(.+)$/m); if (!h1) throw new Error("This isn't a guide: the title line, starting with #, is missing.");
    const title = (meta.title || h1[1]).trim();
    path = path || slugOf(title) + ".md";
    const level = meta.level || "";
    const read = reader(path), [intro, ...rest] = cut(md.slice(md.indexOf(h1[0]) + h1[0].length), 2);

    // opening: "I give / You get", a line in italics, and the hook
    const lines = intro.text.split("\n").map(x => x.trim()).filter(x => x && !/^---+$/.test(x));
    const take = re => { const i = lines.findIndex(x => re.test(x)); return i < 0 ? "" : lines.splice(i, 1)[0].match(re)[1]; };
    const give = take(/^\*\*I give:\*\* *(.*)$/i), get = take(/^\*\*You get:\*\* *(.*)$/i), deck = take(/^\*([^*].*[^*])\*$/);
    const hook = lines.join(" "), end = hook.search(/[.!?](?= )/) + 1 || hook.length;

    // the steps: either ### 01 · Name inside "The 7 steps", or ## 1. Name
    const NUM = /^(\d+)\s*[·.:)]\s*(.+)$/, before = [], after = []; let steps = [], listName = "", next = "";
    for (const s of rest) {
      const inner = cut(s.text, 3), hits = inner.filter(x => NUM.test(x.name));
      if (NUM.test(s.name)) { const m = s.name.match(NUM); steps.push({n: String(+m[1]), name: m[2], text: s.text}); }
      else if (hits.length > 1 && !steps.length) { listName = s.name; if (inner[0].text) before.push({name: "", text: inner[0].text}); steps = inner.slice(1).map(x => { const m = x.name.match(NUM); return m ? {n: String(+m[1]), name: m[2], text: x.text} : {n: "", name: x.name, text: x.text}; }); }
      else if (/^next$/i.test(s.name)) next = s.text; else (steps.length ? after : before).push(s);
    }
    const count = steps.filter(s => s.n).length;
    const noun = ((listName || title).match(/\d+ (?:[A-Z]\w* )*([a-z]+)s\b/) || give.match(/^\d+ (tip|step|question|habit)s\b/) || [])[1] || "step";

    // the cover: "7 steps to ..." shows a big 7. "Website, part 1 · Build ...: 8 prompts ..." gets a small line above and below.
    let label = "", head = title, sub = deck, sign = String(count || ""), leads = false, m;
    if (m = head.match(/^(.{3,28}?) · (.+)$/)) { label = m[1]; head = m[2]; }
    if (!deck && (m = head.match(/^(.{12,}?): (.{8,})$/))) { head = m[1]; sub = m[2]; } // with a line in italics below the title, the whole title stays big
    if (m = head.match(/^(\d{1,3}) (.+)$/)) { sign = m[1]; head = m[2]; leads = true; }
    head = head.replace(/([:.!?] I) /g, "$1\u00a0"); // no lonely "I" at the end of a line
    return {raw, md, meta, path, title, slug: slugOf(path.split("/").pop().replace(/\.md$/i, "")), level, give, get, hook, big: hook.slice(0, end), more: hook.slice(end).trim(),
      before, steps, after, next, listName: listName || (count ? `The ${count} ${noun}s` : ""), noun: noun[0].toUpperCase() + noun.slice(1), read,
      cover: {label: label || ["Guide", level].filter(Boolean).join(" · "), head, sub, sign, leads}, status: meta.status || ""};
  }

  // what can be chosen for a guide. Everything has a default.
  // In the lighter design the number only stands on the cover when the title starts with it: "7 steps to ...".
  const signOf = (g, design) => design === "light" && !g.cover.leads ? "" : g.cover.sign;
  const SIZES3 = {title: "Step titles", text: "Text", prompt: "Prompts"}; // one size for all of these, 1 = normal
  function settings(g, s = {}) {
    // design: light or bold. New guides start light. Settings from before that choice have no design: they stay bold, in the old colors.
    const before = !s.design && ["v", "look", "cover", "sign", "label", "mark", "model", "folder", "parts"].some(k => s[k] !== undefined), design = s.design === "light" || s.design === "bold" ? s.design : before ? "bold" : "light";
    const set = T9.setOf(s.set)?.name || (design === "light" ? B.looks[0].name : ""), look = !set && Object.hasOwn(LOOKS, s.look) ? s.look : "carousel", str = (v, or, max) => typeof v === "string" ? [...v].slice(0, max).join("") : or;
    const model = !s.v && /^(Claude|Claude Code|Any AI chat)$/.test(s.model || "") ? undefined : s.model; // the old standard words, saved by an earlier version
    const size = {}; for (const k in SIZES3) { const z = s.size?.[k]; if (typeof z === "number" && z >= .5 && z <= 2 && Math.abs(z - 1) > .004) size[k] = Math.round(z * 1000) / 1000; }
    return {v: 3, design, set, look, size, cover: Object.hasOwn(B.backgrounds, s.cover) ? s.cover : set ? T9.setOf(set).cover : LOOKS[look].cover, sign: str(s.sign, signOf(g, design), 3).trim(), label: str(s.label, g.cover.label, 40), mark: str(s.mark, "", 80).trim(),
      folder: str(s.folder, B.chat.folder, 24), model: str(model, B.chat.model, 24), ...E.clean(s)};
  }

  // ---------- fitting letters ----------
  const pen = document.createElement("canvas").getContext("2d");
  const ready = Promise.all([`800 20px "${B.fonts.head}"`, `400 20px "${B.fonts.body}"`, `600 20px "${B.fonts.body}"`, `500 20px "${B.fonts.label}"`].map(f => document.fonts.load(f, "Aa→“"))).then(() => document.fonts.ready);
  function ink(t) { // the real edges of the big number
    pen.letterSpacing = "0px"; pen.font = `800 1000px "${B.fonts.head}"`; const m = pen.measureText(t);
    const b = [-m.actualBoundingBoxLeft, -m.actualBoundingBoxAscent, m.actualBoundingBoxLeft + m.actualBoundingBoxRight, m.actualBoundingBoxAscent + m.actualBoundingBoxDescent].map(Math.round); return {box: b, r: b[2] / b[3]};
  }
  const number = (t, h) => { const k = ink(t); return `<svg class="num" aria-hidden="true" style="--r:${k.r.toFixed(3)}${h || ""}" viewBox="${k.box.join(" ")}"><text font-size="1000">${esc(t)}</text></svg>`; };
  const known = new Map();
  function size(...a) { const k = a.join("|"); if (!known.has(k)) { if (known.size > 4000) known.clear(); known.set(k, measure(...a)); } return known.get(k); }
  function measure(text, width, max, min, maxLines) { // the biggest size that fits. Fewer lines win if the letters stay nearly as big.
    let best = 0, pick = min, lines = maxLines + 1;
    for (let f = max; f >= min && f >= best * .86; f--) {
      pen.font = `800 ${f}px "${B.fonts.head}"`; pen.letterSpacing = `${-.025 * f}px`;
      let n = 1, x = 0, wide = false; const sp = pen.measureText(" ").width;
      for (const w of text.split(/[ \n]+/)) { const ww = pen.measureText(w).width; if (ww > width) { wide = true; break; } if (x && x + sp + ww > width) { n++; x = ww; } else x += (x ? sp : 0) + ww; }
      if (!wide && n < lines) { best = best || f; pick = f; lines = n; }
    }
    return pick;
  }

  // ---------- the page ----------
  const fontCSS = () => (window.BRAND_FONTS || []).map(f => `@font-face{font-family:'${f.name}';src:url(data:font/woff2;base64,${f.data}) format('woff2');font-weight:${f.weight};${f.stretch ? `font-stretch:${f.stretch};` : ""}font-display:swap}`).join("\n");

  function colors(s) {
    if (s.set) return Object.entries(T9.colors(s, S.contrast)).map(([k, x]) => `--${k}:${x}`).join(";");
    const c = B.backgrounds[s.cover].bold, v = {cbg: P[s.cover], ctx: P[c.text], csign: P[c.sign], clab: P[c.label], me: P[S.contrast("rule", s.cover) >= 4.5 ? "rule" : "muted"]};
    const dark = {box: P.dark1, boxtx: P.white, boxlb: P.light1, btn: P.light1, btntx: P.ink, ph: P.light1};
    const light = c => ({box: P[c], boxtx: P.ink, boxlb: P.dark1, btn: P.dark1, btntx: P.white, ph: P.dark1});
    const end = {ebg: P.dark1, elab: P.light1, ebtn: P.light1, ebtntx: P.ink};
    const plain = n => ({tbg: P.white, ttx: P.ink, tnum: P[n], trule: P.rule});
    Object.assign(v, s.look === "carousel" ? {num: P.dark2, ...dark, tbg: P.dark2, ttx: P.white, tnum: P.light1, trule: "rgba(255,255,255,.6)", ...end}
      : s.look === "website" ? {num: P.dark1, ...light("light2"), ...plain("dark1"), ebg: P.dark1, elab: P.white, ebtn: P.white, ebtntx: P.dark1}
      : {num: P.light1, ...light("light1"), ...plain("dark2"), ...end});
    for (const k of ["dark1", "dark2", "light1", "white", "ink", "muted", "rule"]) v[k] = P[k];
    return Object.entries(v).map(([k, x]) => `--${k}:${x}`).join(";");
  }

  const CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-text-size-adjust:100%;scroll-behavior:smooth}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
body{background:var(--white);color:var(--ink);font:400 17px/1.55 var(--fb);letter-spacing:-.005em;-webkit-font-smoothing:antialiased;font-variant-ligatures:none}
.wrap{max-width:calc(680px + 2*var(--side));margin:0 auto;padding:0 var(--side)}
h1,h2,h3{font-family:var(--fh);font-weight:800;letter-spacing:-.025em;line-height:.98;text-wrap:balance;overflow-wrap:break-word}
h2{font-size:36px;margin-bottom:20px}
p,li{text-wrap:pretty;overflow-wrap:break-word}
p+p{margin-top:16px}
i{font-style:italic}
main{font-size:calc(1em*var(--zx,1))}
a{color:var(--dark1);text-underline-offset:3px;text-decoration-thickness:1px;overflow-wrap:break-word}
a:focus-visible,button:focus-visible{outline:3px solid var(--ink);outline-offset:3px}
code{font:500 .88em/1.4 var(--fl);overflow-wrap:anywhere;background:#f1f1ef;padding:.1em .3em;border-radius:2px}
.lab{font:500 13px/1.2 var(--fl);letter-spacing:.06em;text-transform:uppercase}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
svg.num{display:block;width:auto;fill:var(--num);font-family:var(--fh);font-weight:800;overflow:visible}
.cover{position:relative;overflow:hidden;background:var(--cbg);color:var(--ctx);min-height:min(88svh,740px);display:flex}
.cover .wrap{width:100%;display:flex;flex-direction:column;padding-top:28px;padding-bottom:28px;position:relative}
.cover .lab{color:var(--clab);position:relative}
.cover svg.num{position:absolute;fill:var(--csign);height:min(300px,76.9vw,calc(300px/var(--r)),calc(76.9vw/var(--r)));right:-34px;top:-14px}
.cover.under svg.num{top:66px}
.cover h1{position:relative;margin-top:auto;padding-top:calc(var(--sb)*1px);font-size:min(calc(var(--f)*1px),calc(var(--f)*.2564vw));line-height:.96;text-wrap:wrap}
.cover .sub{position:relative;font-size:19px;line-height:1.35;margin-top:18px;max-width:600px}
.cover .foot{display:flex;justify-content:space-between;align-items:center;margin-top:36px;font:500 13px/1.2 var(--fl)}
.me{font:400 14px/1.2 var(--fb);letter-spacing:-.01em;color:var(--me)}.me strong{font-weight:700}
.cover .foot a{color:inherit;text-decoration:none;border-bottom:1px solid currentColor;padding:12px 0 3px}
.line{border-bottom:1px solid var(--rule)}
.deal{display:grid;gap:20px;padding-top:40px}
.deal .lab{color:var(--dark1);margin-bottom:6px}
.hook{padding-top:52px}
.hook .big{font:800 42px/.98 var(--fh);letter-spacing:-.025em;text-wrap:balance;margin-bottom:20px}
.hook .big.much{font-size:32px;line-height:1.04}
.hook b{color:var(--dark1);font-weight:inherit}
.part{padding-top:60px}
.toc,.panel{background:var(--tbg);color:var(--ttx);margin-top:60px;padding:44px 0 48px}
.plain .toc{padding:0}.plain .panel{padding:0}
.toc h2,.panel h2{margin-bottom:24px}
.toc ol{list-style:none}
.toc a{display:flex;gap:16px;align-items:baseline;padding:14px 0;border-top:1px solid var(--trule);color:inherit;text-decoration:none;font-size:18px;line-height:1.3}
.toc a:hover span{text-decoration:underline;text-underline-offset:3px}
.toc b{flex:none;min-width:24px;font:800 24px/1 var(--fh);color:var(--tnum)}
.toc.ten b{min-width:32px}
.step{padding-top:64px}
.step .top{display:grid;grid-template-columns:1fr auto;gap:0 20px;margin-bottom:22px}
.step .top .lab{color:var(--dark1)}
.step .top svg.num{grid-column:2;grid-row:1/3;height:min(128px,calc(118px/var(--r)))}
.step h3{font-size:min(calc(var(--f)*1px),calc(var(--f)*.2564vw));align-self:end;margin-top:44px}
.step.bare h3{margin-top:0;grid-column:1/3}
.website .step{padding-top:52px}
.website .step .inner{border-top:1px solid var(--rule);padding-top:36px}
.website .step .top{grid-template-columns:auto 1fr;gap:0 18px;align-items:start}
.website .step .top .lab{display:none}
.website .step .top svg.num{grid-column:1;grid-row:1;height:46px;margin-top:2px}
.website .step h3{grid-column:2;margin:0;line-height:1.02;align-self:start}
.website .step.bare h3{grid-column:1/3}
.blocks .step{padding-top:60px}
.blocks .step .top{display:block;background:var(--dark1);color:var(--white);margin-bottom:26px}
.blocks .step:nth-of-type(even) .top{background:var(--dark2)}
.blocks .step .top .wrap{display:grid;grid-template-columns:1fr auto;gap:0 20px;padding-top:26px;padding-bottom:28px}
.blocks .step .top .lab{color:var(--light1)}
.text>*+*{margin-top:16px}
.text ul,.text ol{padding-left:24px}
.text li+li{margin-top:8px}
.text li>ul,.text li>ol{margin-top:8px}
.text ::marker{color:var(--dark1);font-weight:600}
.text h4{font:600 18px/1.3 var(--fb);margin-top:26px}
.text h4:first-child,h2+h4{margin-top:0!important}
.text h4+*{margin-top:10px}
.text ul.todo{list-style:none;padding:0}
.todo li{position:relative;padding:12px 0 12px 34px;border-top:1px solid var(--trule);margin:0!important}
.todo li::before{content:"";position:absolute;left:0;top:15px;width:17px;height:17px;border:2px solid var(--tnum);border-radius:2px}
.panel a{color:inherit}.panel code{background:none;padding:0;color:var(--tnum)}
blockquote{border-left:3px solid var(--dark1);padding-left:18px}
.talk{break-inside:avoid;display:flex;flex-direction:column;align-items:flex-start;gap:10px}
.talk p{margin:0;max-width:86%;padding:12px 18px;border-radius:20px 20px 20px 4px;background:${P.tint};color:${P.ink}}
.talk .you{align-self:flex-end;border-radius:20px 20px 4px 20px;background:${P.dark1};color:${P.white}}
.talk strong{font-size:.8em}
.tree{font:400 14px/1.5 var(--fl);overflow-x:auto;border-left:3px solid var(--rule);padding:4px 0 4px 18px}
.prompt{background:var(--box);color:var(--boxtx);border-radius:2px;padding:18px 20px 22px}
.text .prompt{margin-top:22px}.text .prompt+*{margin-top:22px}.text .prompt+.prompt{margin-top:14px}.text h4+.prompt{margin-top:12px}
.prompt .bar{display:flex;justify-content:space-between;align-items:center;gap:12px;min-height:44px;margin-bottom:12px}
.prompt .lab{color:var(--boxlb)}
.prompt .p{display:none}
.prompt button{font:500 15px/1 var(--fb);background:var(--btn);color:var(--btntx);border:0;border-radius:2px;min-height:44px;min-width:88px;padding:0 20px;cursor:pointer}
.prompt button:focus-visible{outline-color:currentColor}
.prompt pre{font:400 calc(17px*var(--zp,1))/1.45 var(--fb);white-space:pre-wrap;overflow-wrap:break-word}
.prompt.cmd pre{font:400 14px/1.55 var(--fl);overflow-wrap:anywhere}
.prompt.field{background:none;padding:0}
.field>.lab{display:block;color:var(--dark1);margin-bottom:10px}
.field .chat{background:var(--box);border-radius:20px;padding:20px 14px 12px 20px}
.field .bar{margin:12px 0 0 -2px}
.field .bar>svg{width:22px;height:22px;flex:none;opacity:.85}
.field button{display:flex;align-items:center;gap:10px;background:none;color:inherit;padding:0;min-width:0}
.field button i{display:flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:12px;background:var(--btn);color:var(--btntx)}
.field button svg{width:20px;height:20px}
.field button:focus-visible{outline-offset:2px;border-radius:12px}
.ctx{display:flex;justify-content:space-between;gap:16px;padding:10px 20px 0;font:500 14px/1.3 var(--fb);color:var(--muted)}
.ctx span{display:flex;align-items:center;gap:7px;white-space:nowrap}
.ctx svg{width:16px;height:16px;flex:none}
.prompt mark{background:none;color:var(--ph);font-weight:600}
table{width:100%;border-collapse:collapse;font-size:16px;line-height:1.45}
.text table{margin-top:24px}
th{text-align:left}th,td{vertical-align:baseline}
code.nb{white-space:nowrap}
.end{background:var(--ebg);color:var(--white);margin-top:72px;padding:52px 0 32px}
.end .lab{color:var(--elab)}
.end h2{font-size:44px;margin:18px 0 26px}
.end .get{display:inline-flex;align-items:center;min-height:56px;padding:0 26px;background:var(--ebtn);color:var(--ebtntx);border-radius:2px;font:600 18px/1 var(--fb);text-decoration:none}
.end a:focus-visible,.cover a:focus-visible{outline-color:currentColor}
.end .next{border-top:1px solid rgba(255,255,255,.5);margin-top:44px;padding-top:24px}
.end .next ul{list-style:none;padding:0;margin-top:14px}
.end .next li+li{margin-top:10px}
.end .next a{color:inherit}
.end .foot{margin-top:44px;line-height:1.2}
@media screen and (max-width:719px){
 table{display:block}thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
 tbody,tr,td,th{display:block}
 tr{border-top:2px solid var(--ink);padding:14px 0 18px}
 tbody th{font:800 22px/1.15 var(--fh);letter-spacing:-.02em;margin-bottom:8px}
 tbody th code{font:inherit;background:none;padding:0}
 td+td{margin-top:12px}
 td::before{content:attr(data-l);display:block;font:500 12px/1.4 var(--fl);letter-spacing:.06em;text-transform:uppercase;color:var(--dark1)}
}
@media screen and (min-width:720px){
 :root{--side:32px}body{font-size:18px}h2{font-size:48px}
 tbody th,tbody td,thead th,thead td{padding:12px 16px 12px 0}
 tbody th,tbody td{border-top:1px solid var(--rule)}
 thead th{font:500 12px/1.4 var(--fl);letter-spacing:.06em;text-transform:uppercase;color:var(--dark1)}
 tbody th{font-weight:600}
 .cover{min-height:600px}.cover .wrap{max-width:1080px;padding-top:40px;padding-bottom:40px}
 .cover h1{font-size:calc(var(--fl2)*1px);max-width:624px;padding-top:36px}.cover .sub{font-size:22px}
 .cover svg.num,.cover.under svg.num{height:min(520px,calc(368px/var(--r)));right:0;top:-22px}
 .deal{grid-template-columns:1fr 1fr;gap:40px;padding-top:56px}
 .hook .big{font-size:64px}.hook .big.much{font-size:46px}
 .step h3{font-size:calc(var(--fl2)*1px)}.step .top svg.num{height:min(190px,calc(200px/var(--r)))}
 .website .step .top svg.num{height:66px}.end h2{font-size:64px}
}
@media screen and (min-width:720px) and (max-width:1023px){.cover h1{max-width:none;font-size:calc(var(--fl2)*.8px);padding-top:300px}.cover svg.num,.cover.under svg.num{height:min(340px,calc(380px/var(--r)))}}
/* the PDF: real text, A4, prompts never cut in half */
@page{size:A4;margin:20mm 22mm 24mm;
 @bottom-left{content:"NAME";font:500 6.5pt "LABELFONT";color:#5C5C5C;padding-bottom:4mm}
 @bottom-right{content:counter(page) "/" counter(pages);font:500 6.5pt "LABELFONT";color:#5C5C5C;padding-bottom:4mm}}
@page cover{margin:0;@bottom-left{content:none}@bottom-right{content:none}}
@media print{
 *{-webkit-print-color-adjust:exact;print-color-adjust:exact}
 :root{--side:0px}
 body{font-size:10.5pt;line-height:1.5}
 .wrap{max-width:none;padding:0}
 .screen,.cmd button,.field .t{display:none!important}
 .cover{page:cover;height:297mm;min-height:0;break-after:page;border:0!important}
 .cover .wrap{padding:20mm 22mm}
 .cover .lab{font-size:10pt}.me{font-size:9.5pt}
 .cover h1{font-size:calc(var(--fp)*1pt);padding-top:0}
 .cover .sub{font-size:15pt;margin-top:6mm;max-width:140mm}
 .cover .foot{margin-top:12mm}
 .cover svg.num,.cover.under svg.num{height:min(165mm,calc(128mm/var(--r)));right:-12mm;top:-6mm}
 .cover.low svg.num{top:34mm;height:min(118mm,calc(140mm/var(--r)))}
 h2{font-size:25pt;margin-bottom:5mm;break-after:avoid}
 .deal{grid-template-columns:1fr 1fr;gap:10mm;padding-top:0}
 .lab{font-size:8.5pt}
 .hook{padding-top:11mm}.hook .big{font-size:38pt;max-width:150mm;margin-bottom:5mm}.hook .big.much{font-size:27pt;max-width:none}
 .first-part{padding-top:0!important;margin-top:0!important}
 .part{padding-top:0;margin-top:11mm}
 .toc,.panel{margin-top:9mm;break-inside:avoid;padding:7mm 9mm 5mm}.toc h2,.panel h2{margin-bottom:4mm}
 .plain .toc,.plain .panel{padding:0}
 .toc a{font-size:11pt;padding:1.7mm 0}.toc b{font-size:14pt;min-width:7mm}.toc.ten b{min-width:9mm}
 .step{padding-top:0;margin-top:14mm}
 .step .top{break-inside:avoid;break-after:avoid;margin-bottom:5mm}
 .step h3{font-size:calc(var(--fp)*1pt);margin-top:10mm}.step.bare h3{margin-top:0}
 .step .top svg.num{height:min(36mm,calc(38mm/var(--r)))}
 .website .step{margin-top:9mm;padding-top:0}.website .step .inner{padding-top:8mm}.website .step h3{margin:0}.website .step .top svg.num{height:12mm;margin-top:.5mm}
 .blocks .step{break-before:page;margin-top:0;padding-top:0}.blocks .step .top .wrap{padding:9mm 10mm}.blocks .step .top svg.num{height:min(46mm,calc(48mm/var(--r)))}
 .blocks .after{break-before:page;margin-top:0}
 .text>*+*{margin-top:3.2mm}.text h4{font-size:11.5pt;margin-top:6mm;break-after:avoid}
 p,li,blockquote{break-inside:avoid}
 .prompt{break-inside:avoid;padding:5mm 6mm 6mm}.prompt.long{break-inside:auto}
 .prompt .bar{min-height:0;margin-bottom:2.5mm;break-after:avoid}.prompt pre{font-size:calc(10.5pt*var(--zp,1))}.prompt.cmd pre{font-size:9pt}
 .prompt .s{display:none}.prompt .p{display:inline}
 .prompt.field{padding:0}.field>.lab{margin-bottom:2mm}.field .chat{border-radius:4.5mm;padding:4.5mm 3mm 2.6mm 5mm;-webkit-box-decoration-break:clone;box-decoration-break:clone}
 .field .bar{margin:2mm 0 0 -.5mm}.field .bar>svg{width:4.6mm;height:4.6mm}.field button{min-height:0}.field button i{width:7.4mm;height:7.4mm;border-radius:2.2mm}.field button svg{width:4mm;height:4mm}
 .ctx{font-size:8pt;padding:1.8mm 5mm 0}.ctx svg{width:3.4mm;height:3.4mm}
 .tree{font-size:9pt;break-inside:avoid}
 .todo li{padding:2mm 0 2mm 8mm;break-inside:avoid}.todo li::before{top:2.9mm;width:4mm;height:4mm}
 table{font-size:9.5pt}table,tr{break-inside:avoid}p:has(+table),.lead{break-after:avoid}
 tbody th,tbody td{padding:2.6mm 4mm 2.6mm 0;border-top:1px solid #cfcfcf}
 thead th{font:500 8pt/1.4 var(--fl);letter-spacing:.06em;text-transform:uppercase;color:var(--dark1);padding:0 4mm 2.6mm 0}
 tbody th{font-weight:600}
 .end{background:none;color:var(--ink);margin-top:12mm;padding:0;break-inside:avoid}
 .end .next{border:0;margin:0;padding:0}.end .next .lab{font:800 25pt/1 var(--fh);letter-spacing:-.025em;text-transform:none;color:var(--ink)}
 .end .next a{color:var(--dark1)}
 .end .foot{display:none}
}`;

  // cards for courses, tools or books: the title is big, time and place are small. Same colors as the prompt boxes.
  const CARDS = `
.cards{display:block}.cards thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.cards tbody{display:grid;grid-template-columns:1fr;gap:12px}
.cards tbody tr{display:flex;flex-wrap:wrap;align-content:flex-start;gap:0 .22em;background:var(--box);color:var(--boxtx);border:0;border-radius:20px;padding:22px 22px 24px;box-shadow:inset 0 0 0 1.5px var(--boxln,transparent);break-inside:avoid;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.cards tbody th,.cards tbody td{display:block;border:0!important;padding:0!important;margin:0!important;color:inherit}.cards td::before{content:none!important}
.cards tbody th{flex:0 0 100%;font:800 24px/1.12 var(--fh);letter-spacing:-.02em;text-wrap:balance}.cards tbody th a{color:inherit;text-decoration-thickness:2px;text-underline-offset:4px}
.cards .tm,.cards .wh{font-size:.875em;margin-top:10px!important}.cards td.wh::before{content:"· "!important;display:inline;font:inherit;letter-spacing:inherit;text-transform:none;color:inherit}
.cards .ds{flex:0 0 100%;margin-top:12px!important}
@media screen and (min-width:720px){.cards tbody{grid-template-columns:1fr 1fr;gap:14px}}
@media print{.cards tbody{grid-template-columns:1fr 1fr;gap:4mm}.cards tbody tr{border-radius:4.5mm;padding:5.5mm 5.5mm 6mm}.cards tbody th{font-size:15pt}.cards .tm,.cards .wh{margin-top:2.4mm!important}.cards .ds{margin-top:2.8mm!important}}
`;
  const SCRIPT = `document.querySelectorAll(".prompt button").forEach(function(b){b.onclick=async function(){var t=b.closest(".prompt").querySelector("pre").textContent;try{await navigator.clipboard.writeText(t)}catch(e){var a=document.createElement("textarea");a.value=t;document.body.append(a);a.select();document.execCommand("copy");a.remove()}var s=b.querySelector(".t");s.textContent="Copied";setTimeout(function(){s.textContent="Copy"},1600)}})`;

  const NAME = `<span class="me" data-name>${(B.handle || esc(B.name)).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")}</span>`;
  // g = parse(...), s = settings(...). edit = keep the names of the parts, so the maker can find them
  function body(g, s, edit) {
    const ctx = s.folder.trim() || s.model.trim() ? `<div class="ctx" aria-hidden="true"><span>${s.folder.trim() ? `${ICONS.folder}<span data-t="folder">${esc(s.folder)}</span>` : ""}</span><span>${s.model.trim() ? `<span data-t="model">${esc(s.model)}</span>` : ""}</span></div>` : "";
    const {inline} = g.read, blocks = t => g.read.blocks(t).replaceAll(CTX, ctx), c = g.cover, lite = s.design === "light", web = s.look === "website", block = s.look === "blocks", file = `${g.slug}.pdf`;
    const mm = 3.7795, pt = 4 / 3, k = s.sign ? ink(s.sign) : {r: 0};
    // cover: does the small line fit next to the big number? If not, the number moves down.
    pen.font = `500 13px "${B.fonts.label}"`; pen.letterSpacing = ".78px"; const lw = pen.measureText(s.label.toUpperCase()).width;
    const mini = s.sign && lite ? Math.min(96, 170 / k.r) : 0, sh = s.sign ? Math.min(300, 300 / k.r) : 0, under = lite ? s.sign && lw + 20 > 272 - mini * k.r : s.sign && 24 + lw + 10 > 320 + 34 - sh * k.r * .82, low = lite ? under : s.sign && 22 * mm + lw * 1.03 + 20 > (222 * mm) - Math.min(165, 128 / k.r) * mm * k.r;
    const gap = lite ? (s.sign ? (under ? 66 : 28) + mini - 28 - 16 + 48 : 40) : s.sign ? (under ? 66 : -14) + sh - 28 - 16 + 26 : 0; // the title starts below the number
    const headFit = t => lite ? `--f:${size(t, 330, 48, 28, 5)};--fl2:${size(t, 748, 80, 44, 4)};--fp:${Math.round(size(t, 160 * mm, 72, 40, 4) / pt)}` : `--f:${size(t, 330, 60, 30, 4)};--fl2:${size(t, 612, 104, 48, 4)};--fp:${Math.round(size(t, 164 * mm, 101, 48, 4) / pt)}`;
    // step titles
    const zt = s.size.title || 1, fits = t => [size(t, 338, 31, 22, 4), size(t, 672, 44, 30, 3), size(t, 166 * mm - 8, 34, 24, 3)]; // lighter: every step title has the same size
    const same = lite || s.size.title, top3 = lite ? [28, 37, 29] : [36, 52, 46], lead3 = same ? g.steps.map(x => fits(x.name)).reduce((a, b) => a.map((v, i) => Math.min(v, b[i])), top3) : 0;
    const stepFit = (x, text) => {
      if (same) { const own = fits(text), v = lead3.map((a, i) => Math.min(a, own[i]) * zt); return `--f:${v[0]};--fl2:${v[1]};--fp:${Math.round(v[2] / pt * 10) / 10}`; }
      const q = x.n ? ink(x.n).r : 0, w = (h, max) => x.n ? Math.min(h, max / q) * q : 0;
      const wide = web ? [342 - 18 - 46 * q, 680 - 18 - 66 * q, (166 - 5 - 12 * q) * mm] : [342 - 20 - w(128, 118), 680 - 20 - w(190, 200), (166 - 6 - (block ? 20 : 0)) * mm - w(block ? 46 : 36, block ? 48 : 38) * mm];
      const max = web ? [30, 42, 28] : [36, 52, block ? 40 : 36], lines = web ? 4 : 5;
      return `--f:${size(text, wide[0] - 4, max[0], 22, lines) * zt};--fl2:${size(text, wide[1] - 8, max[1], 30, 3) * zt};--fp:${Math.round(size(text, wide[2] - 8, max[2], 20, 3) * zt / pt * 10) / 10}`;
    };
    const top = (x, i) => `${x.n ? `<span class="lab">${esc(g.noun)}</span>${number(x.n)}` : ""}<h3 style="${stepFit(x, x.name)}">${x.n ? `<span class="sr">${x.n}. </span>` : ""}${pairs(inline(x.name))}</h3>`;
    const step = (x, i) => { const cls = `step${x.n ? "" : " bare"}`, body = `<div class="text">${blocks(x.text)}</div>`; return block ? `<section class="${cls}" id="part-${i + 1}"><div class="top"><div class="wrap">${top(x, i)}</div></div><div class="wrap">${body}</div></section>` : `<section class="${cls}" id="part-${i + 1}"><div class="wrap"><div class="inner"><div class="top">${top(x, i)}</div>${body}</div></div></section>`; };
    const part = (x, cls = "") => { const panel = /checklist/i.test(x.name), body = `${x.name ? `<h2>${pairs(inline(x.name))}</h2>` : ""}${blocks(x.text)}`; return panel ? `<section class="panel text${cls}"><div class="wrap text">${body}</div></section>` : `<div class="wrap"><section class="part text${cls}">${body}</section></div>`; };
    let big = inline(g.big); if (s.mark) { const w = esc(curl(s.mark)), i = big.indexOf(w); if (i >= 0) big = `${big.slice(0, i)}<b>${w}</b>${big.slice(i + w.length)}`; }
    // everything in the title that isn't in the big headline is still there for Google and screen readers
    const at = g.title.indexOf(c.head.replace(/\u00a0/g, " ")), pre = at > 0 ? g.title.slice(0, at) : "", post = at < 0 ? "" : g.title.slice(at + c.head.length), hid = t => t && t.trim() ? `<span class="sr">${esc(curl(t))}</span>` : "";
    const opening = [g.give || g.get ? `<div class="wrap"><section class="deal">${g.give ? `<div><p class="lab">I give</p><p>${inline(g.give)}</p></div>` : ""}${g.get ? `<div><p class="lab">You get</p><p>${inline(g.get)}</p></div>` : ""}</section></div>` : "",
      g.hook ? `<div class="wrap"><section class="hook${g.give || g.get ? "" : " first-part"}"><p class="big${g.big.length > 62 ? " much" : ""}">${pairs(big)}</p>${g.more ? `<p>${inline(g.more)}</p>` : ""}</section></div>` : ""].join("\n");
    const cls = `${s.look}${s.look === "carousel" && !lite ? "" : " plain"}${s.set ? " set" : ""}${lite ? " light" : ""}`, raw = `<header class="cover${under ? " under" : ""}${low ? " low" : ""}${s.cover === "white" ? " line" : ""}"><div class="wrap"><span class="lab">${esc(s.label)}</span>${s.sign ? number(s.sign) : ""}<h1 style="${headFit(c.head)};--sb:${Math.round(gap)}${lite ? `;--sbl:${s.sign ? Math.round(Math.min(150, 300 / k.r)) + 82 : 60}` : ""}">${hid(pre)}${pairs(esc(curl(c.head)))}${hid(post)}</h1>${c.sub ? `<p class="sub">${inline(c.sub)}</p>` : ""}<div class="foot">${NAME}<a class="screen" href="${file}" download>Save as PDF</a></div></div></header>
<main>
${opening}
${g.before.map((x, i) => part(x, !opening.trim() && !i ? " first-part" : "")).join("\n")}
${g.steps.length ? `<nav class="toc${g.steps.length > 9 ? " ten" : ""}" aria-label="${esc(g.listName)}"><div class="wrap"><h2>${esc(g.listName)}</h2><ol>${g.steps.map((x, i) => `<li><a href="#part-${i + 1}"><b>${x.n}</b><span>${inline(x.name)}</span></a></li>`).join("")}</ol></div></nav>
<div class="steps">${g.steps.map(step).join("\n")}</div>` : ""}
${g.after.map((x, i) => part(x, i ? "" : " after")).join("\n")}
</main>
<footer class="end"><div class="wrap"><div class="screen"><span class="lab">Keep it</span><h2>Save this guide for later.</h2><a class="get" href="${file}" download>Download as PDF</a></div>${g.next ? `<div class="next"><p class="lab">Next</p>${blocks(g.next)}</div>` : ""}<p class="foot">${NAME}</p></div></footer>`;
    if (!edit && !E.any(s)) return {cls, html: raw.replace(/ data-(name|t="\w+")/g, "")};
    const T = document.implementation.createHTMLDocument(""); T.body.className = cls; T.body.innerHTML = raw; const root = T.body;
    const set = (e, css) => { for (const x of css.split(";")) { const i = x.indexOf(":"); e.style.setProperty(x.slice(0, i), x.slice(i + 1)); } };
    E.tag(root); E.sections(root); E.apply(root, s, {head: (e, t) => set(e, headFit(t || "x")), h3: (e, t) => { const x = g.steps[+e.closest(".step").id.slice(5) - 1]; if (x) set(e, stepFit(x, t || "x")); }});
    if (!edit) root.querySelectorAll("*").forEach(e => { for (const k of ["p", "k", "b", "x", "s", "t", "x0", "name"]) delete e.dataset[k]; });
    return {cls, html: root.innerHTML};
  }
  const rootStyle = s => `${colors(s)}${s.size.text ? `;--zx:${s.size.text}` : ""}${s.size.prompt ? `;--zp:${s.size.prompt}` : ""};--side:24px;--fh:"${B.fonts.head}",system-ui,sans-serif;--fb:"${B.fonts.body}",system-ui,sans-serif;--fl:"${B.fonts.label}",ui-monospace,monospace`;

  const cssOf = (s, g) => CSS + (g && /class="cards"/.test(g) ? CARDS : "") + (s.set ? T9.CSS.replaceAll("PAGECOLOR", P[T9.setOf(s.set).main]).replaceAll("COVERCOLOR", P[s.cover]).replaceAll("FOOTCOLOR", T9.colors(s).muted) : "") + (s.design === "light" ? T9.LIGHT : "") + E.CSS;
  // fit = what fit() found out for the PDF: {air, ps, two, split}. split = subheadings that start a new page, as [step, which one]
  function page(g, s, preview, fit) {
    const c = g.cover, p = body(g, s, preview); if (fit) p.cls += fit.two ? " two" : "";
    const about = (g.get || c.sub || g.big || g.title).replace(/[*`]/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(g.title)}</title>
<meta name="description" content="${esc(curl(about[0].toUpperCase() + about.slice(1)))}">
<style>
${fontCSS()}
:root{${rootStyle(s)}}${fit ? `:root{--air:${fit.air};--ps:${fit.ps}}${(fit.split || []).map(([i, k]) => `@media print{.light #part-${i} .text h4:nth-of-type(${k}){break-before:page}}`).join("")}` : ""}${cssOf(s, p.html).replaceAll("NAME", (B.handle || B.name).replace(/["\\*]/g, "")).replaceAll("LABELFONT", B.fonts.label)}
</style>
</head>
<body class="${p.cls}">
${p.html}
${preview ? "" : `<script>${SCRIPT}</script>\n`}</body>
</html>`;
  }

  // ---------- the PDF without holes ----------
  // The pages of the PDF, next to each other on the screen. A4 has 166 x 253 mm for the words. Chrome cuts columns by the same rules as pages.
  const SHEET = {w: 166, h: 253, gap: 52};
  function sheets(g, s, fit) {
    return page(g, s, false, fit).replaceAll("@media print", "@media all").replaceAll("@media screen", "@media speech").replaceAll("break-before:page", "break-before:column").replace(/<script>[\s\S]*?<\/script>/, "")
      .replace("</style>", `html,body{background:none!important}body{width:${SHEET.w}mm;height:${SHEET.h}mm;margin:0;columns:1;column-width:${SHEET.w}mm;column-gap:${SHEET.gap}mm;column-fill:auto}.cover{display:none!important}</style>`);
  }
  const fits3 = new Map();
  const shapeOf = b => { // which page is each part on, and how far down does each page go?
    const doc = b.ownerDocument, r0 = b.getBoundingClientRect(), mm = r0.width / SHEET.w, step = (SHEET.w + SHEET.gap) * mm, at = x => Math.floor((x - r0.left + 2) / step), low = [];
    for (const e of doc.querySelectorAll("main p,main li,main h2,main h3,main h4,main pre,main .chat,main .ctx,main table,main svg.num,.end p,.end li")) for (const r of e.getClientRects()) if (r.width > 1 && r.height > 1) { const i = at(r.left); low[i] = Math.max(low[i] || 0, r.bottom - r0.top); }
    const H = SHEET.h * mm, holes = Array.from(low, x => 1 - (x || 0) / H), cuts = [...doc.querySelectorAll(".step")].filter(e => { return [...e.getClientRects()].filter(r => r.height > 2).length > 1; }).length; return {holes, cuts};
  };
  // A step that is longer than one page: which subheadings start a new page, so their part stays whole too?
  function splitUp(d, force) {
    const out = [], nr = h => [+h.closest(".step").id.slice(5), [...h.parentNode.children].filter(x => x.tagName === "H4").indexOf(h) + 1], heads = [...d.querySelectorAll(".step .text h4")]; for (const h of heads) h.style.breakBefore = "";
    for (const h of heads) {
      if (h === force) { h.style.breakBefore = "column"; out.push(nr(h)); continue; }
      const st = h.closest(".step"); if ([...st.getClientRects()].filter(r => r.height > 2).length < 2) continue; let end = h; while (end.nextElementSibling && end.nextElementSibling.tagName !== "H4") end = end.nextElementSibling;
      const a = h.getClientRects()[0], z = [...end.getClientRects()].pop(); if (!a || !z || Math.abs(a.left - z.left) < 200) continue; h.style.breakBefore = "column"; out.push(nr(h));
    }
    return out;
  }
  // Steps always stay whole. Tries a few sizes of letters and white space, and takes the one with the fewest pages and holes.
  async function fit(g, s) {
    if (s.design !== "light") return null; const key = JSON.stringify([g.raw, s]); if (fits3.has(key)) return fits3.get(key);
    const f = document.createElement("iframe"); f.style.cssText = "position:fixed;left:-9999px;top:0;width:900px;height:1200px;visibility:hidden;border:0"; f.srcdoc = sheets(g, s, {air: 1, ps: 10}); document.body.append(f);
    try {
      await new Promise(ok => f.onload = ok); const d = f.contentDocument, root = d.documentElement; await d.fonts.ready; let best = null;
      const ends = [null, ...d.querySelectorAll(".step:last-child .text h4")].slice(0, 5); // the last step may also start a new page at a subheading, so "Next" isn't alone on the last page
      for (const force of ends) for (const two of g.steps.length > 5 ? [false, true] : [false]) for (const ps of [10, 9.5]) for (const air of [1, .9, 1.12, .8, 1.25, 1.4]) {
        root.style.setProperty("--air", air); root.style.setProperty("--ps", ps); d.body.classList.toggle("two", two); const split = splitUp(d, force), {holes, cuts} = shapeOf(d.body), last = holes.pop() || 0;
        const bad = holes.reduce((n, h) => n + (Math.max(0, h - .1) * 10) ** 2, 0) + (cuts - (force ? 1 : 0)) * 25 + (force ? 5 : 0) + (last > .8 ? 25 : 0) + (Math.max(0, last - .5) * 10) ** 2 * .3 + holes.length * .8 + Math.abs(Math.log(air)) * 4 + Math.abs(ps - 10) * 1.5 + (two ? 1 : 0);
        if (!best || bad < best.bad) best = {bad, air, ps, two, split, holes: [...holes, last].map(h => Math.round(h * 100)), cuts};
      }
      if (fits3.size > 40) fits3.clear(); fits3.set(key, best); return best;
    } finally { f.remove(); }
  }

  // the cover as a picture, made by the same engine as the carousels
  const headNow = (g, s) => s.parts.head?.runs ? E.plain(E.unpack(s.parts.head.runs)).replace(/\s+/g, " ") : g.cover.head, subNow = (g, s) => s.gone.includes("sub") ? "" : s.parts.sub?.runs ? E.plain(E.unpack(s.parts.sub.runs)) : g.cover.sub.replace(/[*`]/g, "");
  const coverSlide = (g, s) => { const k = T9.setOf(s.set); return {layout: "sign", color: s.cover, label: s.label, sign: s.sign, head: headNow(g, s), text: s.set ? subNow(g, s) : "", ...(s.design === "light" ? {light: 2, scale: B.textScale} : {}), ...(k?.duo ? {duo: k.duo} : {})}; };

  // ---------- the check: is every word there, and does everything fit? doc = the page, loaded in a frame ----------
  const wordsOf = t => (t.toLowerCase().replace(/[’‘]/g, "'").match(/[\p{L}\p{N}]+/gu) || []);
  function lost(g, s) {
    const doc = document.implementation.createHTMLDocument(""); doc.body.innerHTML = body(g, {...s, ...E.clean({})}).html;
    const src = g.md.replace(/\]\([^)\s]+\)/g, "]").replace(/^#+ +\d+\s*[·.:)] */gm, "").replace(/^\s*\d+[.)] /gm, "").replace(/^```\w*$/gm, "").replace(/^(\s*- )\[[ xX]\]/gm, "$1");
    const copy = doc.body.cloneNode(true); copy.querySelectorAll("script,svg,.toc ol,.screen,.ctx,.prompt button").forEach(x => x.remove());
    const walk = n => n.nodeType === 3 ? n.data : [...n.childNodes].map(walk).join("") + (/^(P|H\d|LI|T[DHR]|PRE|DIV|SECTION|SPAN|TITLE)$/.test(n.nodeName) && !(n.getAttribute("style") || "").includes("letter-spacing") ? " " : "");
    const have = new Map(); for (const w of wordsOf(walk(copy))) have.set(w, (have.get(w) || 0) + 1);
    const out = []; for (const w of wordsOf(src)) { const n = have.get(w) || 0; if (n) have.set(w, n - 1); else out.push(w); } return out;
  }
  // -> [{m, el}]: what to look at, and the part of the page it's about (none = the whole guide)
  const NUMS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  function inspect(g, s, doc) {
    const out = [], say = (m, el = null) => out.push({m, el}), miss = lost(g, s), win = doc.defaultView, all = q => [...doc.querySelectorAll(q)], short = (t, n = 30) => { t = t.replace(/\s+/g, " ").trim(); return t.length > n ? t.slice(0, n).trim() + "…" : t; };
    if (miss.length) say(`${miss.length === 1 ? "One word is" : miss.length + " words are"} missing on the page: ${miss.slice(0, 8).join(" ")}${miss.length > 8 ? " ..." : ""}`);
    if (!g.steps.length) say("No numbered steps found in this guide, so there are no big numbers.");
    if (g.status && !["approved", "live"].includes(g.status)) say(`This guide is still marked "${g.status}".`);
    const old = stale(g, s); if (old) say(`${old === 1 ? "One change" : old + " changes"} by hand no longer fit, because the guide itself changed there.`);
    const open = g.md.replace(/```[\s\S]*?```/g, "").match(/\[(?![ xX]?\])[^\]\n]+\](?!\()/); if (open) say(`There is still an open placeholder in the text: ${open[0]}`, all("main p,main li,.end p,.end li").filter(e => e.textContent.replace(/’/g, "'").includes(open[0].replace(/’/g, "'"))).pop());
    if (s.mark && !curl(g.big).includes(curl(s.mark))) say(`"${s.mark}" isn't in the first sentence, so nothing is highlighted.`, doc.querySelector(".hook"));
    if (doc.documentElement.scrollWidth > win.innerWidth + 1) say("Something is wider than the screen.", all("main *,.cover h1,.cover .sub,.end *").filter(e => !e.closest(".sr,pre.tree") && e.getBoundingClientRect().right > win.innerWidth + 1).pop());
    for (const e of all(".own")) { // colors picked by hand: can you read them?
      if (!e.textContent.trim() || e.matches("a") || e.querySelector(".own")) continue; let b = e, bg = "rgba(0, 0, 0, 0)"; while (b && /, 0\)$/.test(bg)) { bg = win.getComputedStyle(b).backgroundColor; b = b.parentElement; }
      const hexOf = v => "#" + (v.match(/\d+/g) || [255, 255, 255]).slice(0, 3).map(n => (+n).toString(16).padStart(2, "0")).join(""); if (S.contrast(hexOf(win.getComputedStyle(e).color), hexOf(bg)) < 2.5) { say(`"${e.textContent.trim().slice(0, 30)}" is hard to read in this color.`, e); break; }
    }
    for (const id of s.extra) if (!s.gone.includes(id) && (!s.parts[id]?.runs || /^Your text$/.test(E.plain(E.unpack(s.parts[id].runs))))) { say("Still to write: extra text.", E.find(doc, id)[0]); break; }
    const box = e => e.getBoundingClientRect(), hit = (a, b, d = 2) => a.left < b.right - d && b.left < a.right - d && a.top < b.bottom - d && b.top < a.bottom - d;
    const linesOf = e => [...e.childNodes].filter(n => n.className !== "sr").flatMap(n => { const r = doc.createRange(); r.selectNode(n); return [...r.getClientRects()]; }).filter(q => q.width > 2);
    const sign = doc.querySelector(".cover svg.num"); if (sign) for (const [sel, name] of [[".cover .lab", "small line"], [".cover h1", "title"]]) { const e = doc.querySelector(sel); if (e && linesOf(e).some(q => hit(q, box(sign)))) say(`On the cover, the big number and the ${name} overlap.`, e); }
    for (const e of all(".stick")) { const under = all("main p,main li,main h2,main h3,main h4,main pre,.cover h1,.cover .sub,.toc span").find(p => !p.closest(".stick") && linesOf(p).some(q => hit(q, box(e), 8))); if (under) say(`A sticker or icon covers "${short(under.textContent)}".`, e); }
    if (s.set || s.design === "light") { // the counts and sizes. Older guides keep what they had
      const n = g.steps.filter(x => x.n).length, head = headNow(g, s).replace(/\u00a0/g, " "), sub = subNow(g, s), noun = g.noun.toLowerCase();
      if (/^\d+$/.test(s.sign) && /^\p{Lu}/u.test(head) && !/^(AI|I)\b/.test(head)) say(`The number and the title read as one: "${s.sign} ${short(head)}". Take the number away, or start the title with what you count.`, doc.querySelector(".cover h1"));
      const count = new RegExp(`\\b(\\d{1,2}|${NUMS.slice(2).join("|")})\\s+(?:[\\p{L}-]+\\s+){0,2}?${noun}s\\b`, "iu");
      if (n) for (const [t, q] of [[`${s.sign} ${head}`, ".cover h1"], [sub, ".cover .sub"], [g.give, ".deal"]]) { const m = t.match(count), k = m && (+m[1] || NUMS.indexOf(m[1].toLowerCase())); if (m && k !== n) say(`It says "${m[0]}", but there are ${n} with a number.`, doc.querySelector(q)); }
      if (s.design === "light") for (const e of all(".step")) { const t = e.querySelector(".text"); if (t && t.textContent.trim().split(/\s+/).length > 25 && ![...t.querySelectorAll("p *,li *,td *,th")].some(x => !x.closest(".prompt,.talk") && x.textContent.trim() && +win.getComputedStyle(x).fontWeight >= 600) && ![...t.querySelectorAll("p,li")].some(x => !x.closest(".prompt,.talk") && +win.getComputedStyle(x).fontWeight >= 600)) say(`Nothing is in bold yet in "${short([...e.querySelector("h3").childNodes].filter(n => n.className !== "sr").map(n => n.textContent).join(""))}". Mark the key insight.`, e.querySelector("h3")); }
      const px = e => Math.round(parseFloat(win.getComputedStyle(e.querySelector(".kk") || e).fontSize)), hs = all(".step h3"), most = S.common(hs.map(px)); if (s.design === "light") for (const e of hs) if (Math.abs(px(e) - most) > 2) say(`This title is ${px(e)} pixels, the others are ${most}.`, e);
    }
    return out;
  }
  const check = (g, s, doc) => inspect(g, s, doc).map(x => x.m);

  // ---------- the guide's own words, part by part, and what is different now ----------
  const bases = new Map();
  function base(g, s) {
    const plainS = {...s, ...E.clean({})}, key = JSON.stringify([g.slug, g.raw.length, g.raw, plainS]); if (bases.has(key)) return bases.get(key);
    const T = document.implementation.createHTMLDocument(""); T.body.innerHTML = body(g, plainS, true).html; const out = {};
    for (const e of T.body.querySelectorAll("[data-p],[data-b],[data-s]")) { const k = e.dataset.k; for (const id of [e.dataset.p, e.dataset.b, e.dataset.s]) if (id && !out[id]) out[id] = {kind: id === e.dataset.p ? k : "", letters: id === e.dataset.p && !E.PIC.includes(k) ? E.letters(e) : []}; }
    if (bases.size > 60) bases.clear(); bases.set(key, out); return out;
  }
  const known2 = (b, s, id) => !!b[id] || s.extra.includes(id) || s.pics.some(x => x.id === id);
  function stale(g, s) { const b = base(g, s); return new Set([...Object.keys(s.parts), ...s.gone, ...s.moves.map(m => m.id)].filter(id => !known2(b, s, id))).size; }
  function changes(g, s) { // for the guide file: every text that reads differently now
    const b = base(g, s), words = [], text = id => s.parts[id]?.runs ? E.plain(E.unpack(s.parts[id].runs)) : b[id] ? E.plain(b[id].letters) : "";
    for (const id in s.parts) if (b[id] && s.parts[id].runs && !E.FIELD[id] && id !== "name" && text(id) !== E.plain(b[id].letters)) words.push({what: E.KINDS[b[id].kind] || "Text", old: E.plain(b[id].letters), now: text(id)});
    const own = {label: g.cover.label, sign: signOf(g, s.design), folder: B.chat.folder, model: B.chat.model}; for (const id in own) if (s[id].trim() !== own[id].trim()) words.push({what: E.KINDS[id], old: own[id], now: s[id]});
    if (b.name && s.parts.name?.runs && text("name") !== E.plain(b.name.letters)) words.push({what: "Your name", old: E.plain(b.name.letters), now: text("name")});
    for (const id of s.gone) if (b[id]) words.push({what: E.KINDS[b[id].kind] || "A whole block", old: E.plain(b[id].letters) || id, now: ""});
    for (const id of s.extra) if (!s.gone.includes(id) && text(id).trim()) words.push({what: "Extra text", old: "", now: text(id), next: s.moves.filter(m => m.id === id).map(m => `${m.before ? "before" : "after"} "${text(m.to).slice(0, 60)}"`).pop() || ""});
    return {words, moved: s.moves.filter(m => !s.extra.includes(m.id) && !E.isPicId(m.id)).length, pics: s.pics.length};
  }

  window.GUIDE = {inspect, shapeOf, fit, sheets, SHEET, signOf, SIZES3, setOf: T9.setOf, body, rootStyle, base, changes, stale, LOOKS, parse, settings, page, check, coverSlide, curl, slugOf, ready};
})();

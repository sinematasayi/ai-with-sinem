// THE GUIDE MAKER'S SCREEN. Three tabs: Home (pick a guide), Draft (layout, text, preview) and Archive (what you worked on and saved).
// The page itself comes from parts/guide.js, the lighter design and the colors from parts/guide-light.js, clicking and typing from parts/guide-edit.js,
// the shapes of the pictures from parts/files.js. The list of guides comes from posts/guides.js (make-guide.mjs writes it).
(function () {
  const $ = id => document.getElementById(id), B = window.BRAND, P = B.palette, G = window.GUIDE, S = window.SLIDES, E = window.GUIDEPARTS, F = window.FILES, C = window.GUIDECOMPARE;
  const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter(x => x !== null && x !== undefined)); return e; };
  const btn = (textContent, onclick, props = {}) => el("button", {type: "button", textContent, onclick, ...props});
  const frame = () => el("iframe", {title: "Your guide page"});
  const HOME = 1, LAYOUT = 2, TEXT = 3, PREVIEW = 4, ARCHIVE = 5, works = n => n === LAYOUT || n === TEXT || n === PREVIEW;
  let step = HOME, last = LAYOUT, g = null, s = null, view = "laptop", timer = 0, notes = [];
  const editor = window.GUIDEEDIT({g: () => g, s: () => s, view: () => view, toast: t => toast(t), panel: () => drawSet(), words: () => { if (step !== TEXT) go(TEXT); },
    put(x) { s = x; mem.looks[g.slug] = {...s, time: Date.now()}; keep(); }, changed() { clearTimeout(timer); timer = setTimeout(drawCheck, 350); }});

  // ---------- what this browser remembers: your choices per guide, saved versions, and guide files you opened yourself ----------
  const read = () => { try { return JSON.parse(localStorage.getItem("guide-maker")) || {}; } catch { return {}; } };
  const mem = Object.assign({looks: {}, files: [], saved: []}, read());
  const keep = () => { try { localStorage.setItem("guide-maker", JSON.stringify(mem)); return true; } catch { toast("This browser has no room left, so this isn't remembered. Delete a saved version in Archive."); return false; } };

  let from = {time: 0, list: []};
  function guides() { // the newest version of each guide wins: from the folder, or a file you opened
    const all = new Map();
    for (const x of from.list) try { all.set(G.parse(x.raw, x.path).slug, {raw: x.raw, path: x.path, time: from.time, set: x.settings || {}}); } catch {}
    for (const x of mem.files) try { const k = G.parse(x.raw, x.path).slug, o = all.get(k); if (!o || x.time > o.time) all.set(k, {raw: x.raw, path: o ? o.path : x.path, time: x.time, set: o ? o.set : {}, mine: true}); } catch {}
    return [...all.values()].map(x => ({...x, g: G.parse(x.raw, x.path)}));
  }
  // Your own changes win when they are newer. Changes from before the lighter design keep their words and places, and take the design from the list.
  function chosen(x) {
    const m = mem.looks[x.g.slug]; if (!m) return G.settings(x.g, x.set); if (m.design) return G.settings(x.g, m.time > (x.set.time || 0) ? m : x.set); if (!x.set.design) return G.settings(x.g, m);
    const o = {...x.set, ...E.clean(m), v: 3}; for (const k of ["label", "folder", "model", "mark"]) if (typeof m[k] === "string") o[k] = m[k]; if (typeof m.sign === "string" && m.sign !== x.g.cover.sign) o.sign = m.sign; if (!x.set.set) { o.look = m.look; o.cover = m.cover; } return G.settings(x.g, o);
  }

  // ---------- small pictures ----------
  function mini(slide, w, size = "feed") { const Z = S.SIZES[size], e = S.build(slide, size), box = el("div", {className: "mini"}); box.style.cssText = `width:${w}px;height:${Math.round(w * Z.h / Z.w)}px`; e.style.transform = `scale(${w / Z.w})`; box.append(e); return box; }
  const day = t => new Date(t).toLocaleDateString("en-GB", {day: "numeric", month: "long"}), hour = t => new Date(t).toLocaleTimeString("en-GB", {hour: "2-digit", minute: "2-digit"});

  // ---------- Home: one card per guide. A draft and its online version share a card ----------
  const online = x => ["approved", "live", ""].includes(x.g.status) && !x.g.slug.endsWith("-draft");
  function card(x, set, lines, onclick) { const b = el("button", {type: "button"}, mini(G.coverSlide(x.g, set), 92), el("span", {}, el("em", {textContent: x.g.level || "Guide"}), el("b", {textContent: G.curl(x.g.title)}), ...lines.filter(Boolean).map(t => el("span", {className: "small", textContent: t})))); b.onclick = onclick; return b; }
  function drawGuides() {
    const all = guides(), byName = new Map(all.map(x => [x.g.slug, x])), taken = new Set();
    $("from").textContent = from.time ? `Your guides as they were on ${day(from.time)}. Changed one since? Open its file, or drop it here.` : "Open a guide file, or drop it here.";
    const cards = all.map(x => { const k = x.g.slug, d = k.endsWith("-draft"), twin = byName.get(d ? k.replace(/-draft$/, "") : k + "-draft") || all.find(y => y.g.title === x.g.title && y.g.slug.endsWith("-draft") !== d); // same title: the online guide got a new file name
      if (taken.has(k)) return null; const top = !d && twin ? twin : x, under = top === x ? twin : x; taken.add(top.g.slug); if (under) taken.add(under.g.slug);
      const box = el("div", {className: "guide"}, card(top, chosen(top), [top.mine ? "From the file you opened" : online(top) ? "Finished" : "Draft"], () => pick(top))); if (under) box.append(btn("Open the finished version", () => pick(under), {className: "link"})); return [box, online(top)]; }).filter(Boolean);
    $("guides").replaceChildren(...cards.sort((a, b) => a[1] - b[1]).map(x => x[0]));
    $("none").hidden = all.length > 0; $("none").textContent = "No guides here yet. Open a guide file (.md), or ask Claude to make the guide page.";
  }
  function pick(x, set) { const other = !g || g.slug !== x.g.slug || g.raw !== x.g.raw; fresh ||= other; if (slot.hold) { slot.hold.remove(); slot.hold = null; } g = x.g; s = set || chosen(x); mem.now = g.slug; twin = undefined; go(LAYOUT); }
  let fresh = true; // another guide: Undo starts again
  async function openFile(f) {
    if (!f) return;
    try { const raw = await f.text(), x = {raw, path: f.name, time: Date.now()}, got = G.parse(raw, f.name); if (!got.steps.length) throw new Error("This file has no numbered steps, so it doesn't look like a guide.");
      mem.files = [x, ...mem.files.filter(o => { try { return G.parse(o.raw, o.path).slug !== got.slug; } catch { return false; } })].slice(0, 12); keep();
      pick(guides().find(o => o.g.slug === got.slug));
    } catch (e) { toast(e.message); }
  }

  // ---------- Archive: what you're working on, and the versions you saved ----------
  const bare = x => { const {time, ...r} = x; return JSON.stringify(r); };
  function save(quiet) {
    if (mem.saved.some(v => v.slug === g.slug && v.raw === g.raw && bare(v.set) === bare(s))) { if (!quiet) toast("This version is already saved. You find it under Archive."); return true; }
    const v = {id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), slug: g.slug, path: g.path, raw: g.raw, set: JSON.parse(JSON.stringify(s)), time: Date.now()}; mem.saved.unshift(v);
    if (!keep()) { mem.saved.shift(); return false; } if (!quiet) toast("Saved. You find this version under Archive."); return true;
  }
  function drawArchive() {
    const all = guides(), list = [];
    for (const x of all) { const m = mem.looks[x.g.slug]; if (m) list.push({time: m.time || 0, box: el("div", {className: "guide"}, card(x, chosen(x), [`Changed on ${day(m.time)}, ${hour(m.time)}`, g?.slug === x.g.slug ? "Open in Draft" : "Your latest"], () => g?.slug === x.g.slug ? go(last) : pick(x)))}); }
    for (const v of mem.saved) try { const x = {g: G.parse(v.raw, v.path)}, set = G.settings(x.g, v.set), bin = btn("✕", () => { if (!bin.classList.contains("sure")) { bin.classList.add("sure"); bin.textContent = "Delete?"; setTimeout(() => { bin.classList.remove("sure"); bin.textContent = "✕"; }, 4000); return; } mem.saved = mem.saved.filter(o => o.id !== v.id); keep(); drawArchive(); }, {className: "bin", title: "Delete this saved version"}); bin.setAttribute("aria-label", "Delete this saved version");
      list.push({time: v.time, box: el("div", {className: "guide"}, card(x, set, [`Saved on ${day(v.time)}, ${hour(v.time)}`], () => openSaved(v)), bin)}); } catch {}
    $("saved").replaceChildren(...(list.length ? list.sort((a, b) => b.time - a.time).map(x => x.box) : [el("p", {className: "sub", textContent: "Nothing here yet. Every guide you change shows up here, on this computer only. Click Save while you work to keep a version you can go back to."})]));
  }
  function openSaved(v) { // your latest changes are saved first, so nothing gets lost
    const x = guides().find(x => x.g.slug === v.slug) || {g: G.parse(v.raw, v.path), set: {}}, was = mem.looks[v.slug]; if (was) { const [g0, s0] = [g, s]; g = x.g; s = chosen(x); const ok = save(true); g = g0; s = s0; if (!ok) return; }
    s = null; const set = G.settings(x.g, v.set); mem.looks[v.slug] = {...set, time: Date.now()}; keep(); fresh = true; pick(x, set); toast(`The version of ${day(v.time)}, ${hour(v.time)} is open. What you had before is saved under Archive.`);
  }

  // ---------- the page on the screen ----------
  const slot = {hold: null, see: null};
  function show(id, done) { // draws the page in a frame and keeps your place while you try colors
    const old = slot[id], y = old && old.dataset.slug === g.slug && old.contentWindow ? old.contentWindow.scrollY : 0, f = frame(); f.dataset.slug = g.slug;
    f.srcdoc = G.page(g, s, true); $(id).prepend(f); place(f, id);
    f.onload = async () => { const d = f.contentDocument; await d.fonts.ready; if (slot[id] !== f) return; d.documentElement.style.scrollBehavior = "auto"; f.contentWindow.scrollTo(0, y); d.documentElement.style.scrollBehavior = ""; if (old) old.remove(); if (id === "see") alive(d); if (done) done(d, f); };
    slot[id] = f; return f;
  }
  function place(f, id) {
    const W = $(id).clientWidth, H = $(id).clientHeight, w = id === "see" || view === "phone" ? 390 : 1280, z = Math.min(1, (W - 32) / w);
    f.style.cssText = `width:${w}px;height:${Math.ceil((H - (id === "see" ? 32 : 0)) / z)}px;left:${Math.round(id === "hold" && view === "phone" && W < w + 700 ? 16 : id === "hold" && view === "phone" ? (W - w - 330) / 2 : (W - w * z) / 2)}px;top:${id === "see" ? 16 : 0}px;transform:scale(${z})`;
  }
  new ResizeObserver(() => { if ((step === LAYOUT || step === TEXT) && slot.hold) { place(slot.hold, "hold"); editor.redraw(); } }).observe($("hold")); // the line with messages under the page can grow
  function alive(d) { // the buttons and links inside the preview
    d.addEventListener("click", async e => {
      const b = e.target.closest(".prompt button"), a = e.target.closest("a");
      if (b) { await copy(b.closest(".prompt").querySelector("pre").textContent); const t = b.querySelector(".t"); t.textContent = "Copied"; setTimeout(() => t.textContent = "Copy", 1600); }
      if (!a) return; e.preventDefault(); const to = a.getAttribute("href");
      if (to.startsWith("#")) { const t = d.getElementById(to.slice(1)); if (t) t.scrollIntoView(); }
      else if (a.hasAttribute("download")) toast("On the finished page, this button downloads the PDF.");
      else window.open(to, "_blank", "noopener,noreferrer");
    });
  }
  async function copy(t) { try { await navigator.clipboard.writeText(t); } catch { const a = el("textarea", {value: t}); document.body.append(a); a.select(); document.execCommand("copy"); a.remove(); } }

  // ---------- Layout and Text ----------
  const change = o => editor.change(x => Object.assign(x, o));
  function draw() { show("hold", (d, f) => { editor.attach(d, f, fresh); fresh = false; drawCheck(); drawSet(); }); }
  function drawViews() { $("views").replaceChildren(...[["phone", "Phone"], ["laptop", "Laptop"]].map(([k, t]) => { const b = btn(t, () => { view = k; drawViews(); if (slot.hold) place(slot.hold, "hold"); requestAnimationFrame(() => { editor.render(); drawSet(); }); }); b.setAttribute("aria-pressed", view === k); return b; })); }

  // the parts of the guide, on the left. "⚠ Check" stands next to the part it's about
  function parts(d) {
    const out = [], add = (name, e, nr = "") => { if (e.length) out.push({name, els: e, nr}); }, all = q => [...d.querySelectorAll(q)], own = e => { const h = e.querySelector("h2,h3"); return h ? [...h.childNodes].filter(n => n.className !== "sr").map(n => n.textContent).join("").trim() : ""; };
    add("Cover", all(".cover")); add("Opening", all(".deal,.hook")); for (const e of all(".part,.panel,.toc,.step")) add(own(e) || "Text", [e], e.matches(".step") ? e.querySelector("h3 .sr")?.textContent.replace(/\D/g, "") || "" : ""); add("End", all(".end")); return out;
  }
  function drawCheck() {
    const d = slot.hold?.contentDocument; if (!(step === LAYOUT || step === TEXT) || !d?.querySelector(".cover")) return;
    notes = G.inspect(g, s, d); const list = parts(d), of = n => !n.el ? -1 : list.findIndex(p => p.els.some(e => e === n.el || e.contains(n.el))), loose = notes.filter(n => !(of(n) >= 0));
    $("outline").replaceChildren(...list.map((p, i) => {
      const mine = notes.filter(n => of(n) === i), b = el("button", {type: "button", className: "it"}, el("i", {textContent: p.nr}), el("span", {textContent: p.name}), mine.length ? el("em", {textContent: "⚠ Check"}) : null); b.onclick = () => { p.els[0].scrollIntoView({block: "start"}); editor.redraw(); };
      return el("div", {}, b, ...mine.map(n => btn(n.m, () => { n.el.scrollIntoView({block: "center"}); editor.look(n.el); }, {className: "why"})));
    }));
    const w = G.changes(g, s).words.length; $("check").replaceChildren(...(loose.length ? loose.map(n => el("span", {className: "warn", textContent: n.m})) : [el("span", {textContent: notes.length ? "Look at the parts marked with ⚠ on the left." : w ? `Everything fits. ${w} text${w === 1 ? " differs" : "s differ"} from your guide file.` : "Every word of your guide is on the page, and everything fits. Click any part to change it."})]));
  }

  const emptied = () => ["label", "sign", "folder", "model"].filter(k => !s[k].trim() && (k === "sign" ? G.signOf(g, s.design) : g.cover[k] || B.chat[k]));
  const removed = () => s.gone.filter(i => !E.isExtra(i) || (s.parts[i]?.runs || []).some(r => r.t.trim())).length + emptied().length + Object.values(s.parts).filter(p => p.runs && !p.runs.length).length;
  // a design or a color set for the whole guide. The big number comes and goes with the design, unless you chose it yourself
  const dress = (x, design, set) => { if (x.sign === G.signOf(g, x.design)) x.sign = G.signOf(g, design); x.design = design; if (set) { x.set = set.name; x.cover = set.cover; delete x.boxes.cover; } return x; };
  const wearing = (design, set) => G.settings(g, dress(JSON.parse(JSON.stringify(s)), design, set));
  const tipSlide = x => { const k = G.setOf(x.set) || B.looks[0], i = g.steps.find(q => q.n) || g.steps[0]; return {layout: "tip", color: k.main, label: g.noun, sign: i?.n || "1", head: i ? i.name.replace(/[*`]/g, "") : "", text: "", prompt: "", ...(x.design === "light" ? {light: 2, scale: B.textScale} : {}), signColor: S.contrast(k.end, k.main) >= 4.5 ? k.end : "light1", ...(k.duo ? {duo: k.duo} : {}), handle: false, page: false, arrow: false}; };
  const outfit = (x, w) => el("span", {className: "set"}, mini(G.coverSlide(g, x), w), mini(tipSlide(x), w));
  function drawSet() {
    if (!g || !(step === LAYOUT || step === TEXT)) return; const a = document.activeElement; if (a?.dataset?.set && $("set").contains(a)) { for (const i of $("set").querySelectorAll("[data-set]")) if (i.value !== s[i.dataset.set]) i.value = s[i.dataset.set]; return; } const top = $("set").scrollTop;
    $("set").replaceChildren(...(step === LAYOUT ? layoutPanel() : textPanel())); $("set").scrollTop = top; $("next").textContent = step === LAYOUT ? "Next: the text →" : "Next: preview →";
  }
  function layoutPanel() {
    const designs = [["light", "Lighter", "More white space, smaller letters"], ["bold", "Bold", "Big letters and numbers"]].map(([k, name, note]) => { const b = el("button", {type: "button"}, outfit(wearing(k), 58), name, el("span", {className: "small", textContent: note})); b.dataset.design = k; b.setAttribute("aria-pressed", s.design === k); b.onclick = () => { if (s.design !== k) editor.change(x => { dress(x, k, k === "light" && !x.set ? B.looks[0] : null); }); }; return b; });
    const sets = B.looks.map(k => { const b = el("button", {type: "button"}, outfit(wearing(s.design, k), 58), k.name); b.dataset.look = k.name; b.setAttribute("aria-pressed", s.set === k.name); b.onclick = () => editor.change(x => { dress(x, x.design, k); }); return b; });
    const sw = Object.entries(B.backgrounds).map(([k, c]) => { const b = el("button", {type: "button", title: c.name}); b.setAttribute("aria-label", c.name); b.setAttribute("aria-pressed", s.cover === k); b.style.background = P[k]; b.onclick = () => editor.change(x => { x.cover = k; delete x.boxes.cover; }); return b; });
    return [el("h2", {textContent: "Pick your design"}), el("div", {id: "design"}, ...designs), el("div", {className: "block"}, el("h3", {textContent: "Colors"}), s.set ? null : el("p", {className: "small", textContent: "This guide still has its old colors. Pick a set to change them."}), el("div", {id: "looks"}, ...sets)),
      sizeBlock(), el("div", {className: "block"}, el("h3", {textContent: "Only the cover"}), el("div", {className: "sw"}, ...sw))];
  }
  // one letter size for all step titles, all text, all prompts. In pixels, as you see it in this view
  const KIND = {title: ".step h3", text: "main .text [data-k=p],main .text [data-k=li]", prompt: ".field pre"};
  function sizeBlock() {
    const d = slot.hold?.contentDocument, grid = el("div", {id: "sizes"}); if (!d?.querySelector(".cover")) return null; const px = e => parseFloat(d.defaultView.getComputedStyle(e.querySelector(":scope>.kk") || e).fontSize);
    for (const k in KIND) {
      const all = [...d.querySelectorAll(KIND[k])].filter(e => !e.closest(".panel,.talk")); if (!all.length) continue; const zs = all.map(e => Math.round(px(e))), lo = Math.min(...zs), hi = Math.max(...zs), same = hi - lo <= 1;
      const i = el("input", {type: "number", min: 8, max: 160, value: S.common(zs)}); i.dataset.size = k; i.setAttribute("aria-label", G.SIZES3[k]);
      const go = () => { const want = +i.value; if (!(want >= 8)) return; const at = e => e.closest("[data-p]").dataset.p, normal = Math.min(...all.map(e => px(e) / ((s.parts[at(e)]?.k || 1) * (s.size[k] || 1)))), ids = new Set(all.map(at)); editor.change(x => { x.size = {...x.size, [k]: want / normal}; for (const id of ids) if (x.parts[id]) delete x.parts[id].k; }); };
      i.onkeydown = e => { if (e.key === "Enter") go(); }; const b = btn("Same on all", go, {className: "link"}); b.dataset.same = k; grid.append(el("span", {}, G.SIZES3[k] + " ", el("small", {className: same ? "" : "off", textContent: same ? "all the same" : `now ${lo} to ${hi}`})), i, b);
    }
    return el("div", {className: "block"}, el("h3", {textContent: "Exact letter size"}), el("p", {className: "small", style: "margin:3px 0 0", textContent: `In pixels, on a ${view}. Type a number and click “Same on all”. For one part: click it on the page.`}), grid);
  }
  function textPanel() {
    const field = (k, name, note, max) => { const i = el("input", {type: "text", value: s[k], maxLength: max}); i.dataset.set = k; i.oninput = () => editor.setField(k, i.value); return el("label", {className: "f"}, name, note ? el("small", {textContent: note}) : null, i); };
    return [el("h2", {textContent: "Change the words"}), el("p", {className: "sub", textContent: "Click a text on the page, then click it again to type."}), field("label", "Small line on the cover", "", 40), field("sign", "Big number on the cover", "Empty means no number", 3),
      ...(/^\s*```(?!\s*(bash|sh|zsh|shell)\b)/m.test(g.md) ? [el("div", {className: "block"}, el("h3", {textContent: "Under every prompt"}), field("folder", "Folder", "Empty means not shown", 24), field("model", "Model", "Empty means not shown", 24))] : []),
      twinBlock(), el("div", {className: "block"}, el("h3", {textContent: "Your changes on the page"}), el("p", {className: "small", style: "margin:6px 0 10px", textContent: "They are kept in this browser. Your guide file stays as it is, until you give Claude your changes in Preview."}),
        removed() ? el("div", {}, btn(`Bring back everything removed (${removed()})`, () => editor.change(x => {
          x.gone = x.gone.filter(i => E.isExtra(i) && !(x.parts[i]?.runs || []).some(r => r.t.trim())); for (const k of emptied()) x[k] = k === "sign" ? G.signOf(g, x.design) : k === "label" ? g.cover[k] : B.chat[k]; for (const i in x.parts) if (x.parts[i].runs && !x.parts[i].runs.length) delete x.parts[i].runs;
        }), {className: "link", id: "back"})) : null,
        E.any(s) ? btn("Undo all changes on the page", () => editor.change(x => Object.assign(x, E.clean({}))), {className: "link", id: "clear"}) : null)];
  }

  // ---------- the carousel of this guide: do both say the same? ----------
  let twin; // undefined = not looked yet, null = no carousel
  // the carousels you changed by hand live in this browser, in the carousel maker. Only looks, never changes anything there.
  const fromMaker = () => new Promise(ok => { try { const r = indexedDB.open("carousel-maker"); r.onupgradeneeded = () => { r.transaction.abort(); }; r.onerror = () => ok([]); r.onsuccess = () => { const db = r.result; if (!db.objectStoreNames.contains("s")) { db.close(); return ok([]); } const q = db.transaction("s").objectStore("s").getAll(); q.onerror = () => { db.close(); ok([]); }; q.onsuccess = () => { db.close(); ok(q.result.filter(v => v?.post?.slides?.length > 1).map(v => ({name: v.post.name || S.plain(v.post.slides[0].head || ""), time: v.time, slides: v.post.slides}))); }; }; } catch { ok([]); } });
  async function findTwin() { const me = g, all = [...(from.carousels || []), ...await fromMaker()], c = C.pick(me, all); if (g !== me) return; twin = c && {name: c.name, time: c.time, list: C.compare(me, c)}; if (step === TEXT) drawSet(); if (step === PREVIEW) drawSum(); }
  function twinBlock() {
    if (twin === undefined) { twin = null; findTwin(); return null; } if (!twin) return null; const n = twin.list.length, one = x => el("li", {}, x.step ? btn(x.m, () => { const d = slot.hold?.contentDocument; d?.getElementById("part-" + x.step)?.scrollIntoView({block: "start"}); editor.redraw(); }, {className: "link"}) : x.m);
    const more = n > 6 ? el("details", {}, el("summary", {textContent: `And ${n - 6} more`}), el("ul", {}, ...twin.list.slice(6).map(one))) : null;
    return el("div", {className: "block", id: "twin"}, el("h3", {textContent: "This guide and its carousel"}), el("p", {className: "small", style: "margin:6px 0 0", textContent: n ? `“${twin.name}” differs in ${n} place${n === 1 ? "" : "s"}. Shorter text on a slide isn't counted.` : `✓ “${twin.name}” says the same.`}), n ? el("ul", {}, ...twin.list.slice(0, 6).map(one)) : null, more);
  }

  // ---------- stickers, icons, logos ----------
  function openStickers() {
    const K = window.STICKERS, show = x => { const p = E.stick(document, {id: "picx1234", ...x}, null, P.white), e = p.firstChild; e.style.position = "relative"; e.style.setProperty("--fh", `"${B.fonts.head}"`); e.style.bottom = "auto"; return el("div", {className: "hold"}, e); };
    const add = x => { $("stickers").close(); editor.addPic(x); };
    $("stlist").replaceChildren(...Object.entries(K.STICKERS).map(([k, T]) => { const b = el("button", {type: "button"}, show({sticker: k, text: T.text}), T.name); b.dataset.sticker = k; b.onclick = () => add({sticker: k, text: T.text}); return b; }));
    $("iclist").replaceChildren(...Object.entries(K.ICONS).map(([k, [name, path]]) => { const b = el("button", {type: "button"}); b.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`; b.append(name); b.dataset.icon = k; b.onclick = () => add({icon: k}); return b; }));
    $("stickers").showModal();
  }
  async function readLogo(file) { // small, because it travels inside the page. Keeps its empty background
    const url = URL.createObjectURL(file), i = new Image(); try { i.src = url; await i.decode(); const w0 = i.naturalWidth || 400, h0 = i.naturalHeight || 400, k = (/svg/.test(file.type) ? 360 : Math.min(360, Math.max(w0, h0))) / Math.max(w0, h0), c = el("canvas", {width: Math.max(1, Math.round(w0 * k)), height: Math.max(1, Math.round(h0 * k))}); c.getContext("2d").drawImage(i, 0, 0, c.width, c.height); const z = 110 / Math.max(c.width, c.height); return {src: c.toDataURL("image/webp", .9), w: Math.max(10, Math.round(c.width * z)), h: Math.max(10, Math.round(c.height * z)), name: file.name.replace(/\.[^.]+$/, "")}; } finally { URL.revokeObjectURL(url); }
  }

  // ---------- Preview ----------
  function mine() {
    const c = G.changes(g, s), q = t => `"${t.replace(/\n/g, " / ")}"`;
    return [`My changes to the guide page "${g.title}" (${g.path})`, "", c.words.length ? "WORDS" : "No words changed, only the look.", ...c.words.map(w => !w.now ? `- ${w.what} removed: ${q(w.old)}` : !w.old ? `- New text ${w.next}: ${q(w.now)}` : `- ${w.what}\n  old: ${q(w.old)}\n  new: ${q(w.now)}`), c.moved ? `\n${c.moved} text${c.moved === 1 ? "" : "s"} moved to another place.` : "", c.pics ? `${c.pics} sticker${c.pics === 1 ? "" : "s"}, icon${c.pics === 1 ? "" : "s"} or logo${c.pics === 1 ? "" : "s"} on the page.` : "", "", "SETTINGS (for make-guide.mjs --changes)", JSON.stringify({slug: g.slug, ...s})].join("\n");
  }
  function give(blob, name) { const a = el("a", {href: URL.createObjectURL(blob), download: name}); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }
  const loaded = f => new Promise(ok => f.onload = ok).then(() => f.contentDocument.fonts.ready);
  let printer = null;
  async function savePDF(b) { // Chrome's own print window makes the PDF, so the words stay real words
    b.disabled = true; try { printer?.remove(); const f = printer = el("iframe", {title: "The PDF"}); f.style.cssText = "position:fixed;left:-9999px;top:0;width:794px;height:1123px;border:0"; f.srcdoc = G.page(g, s, true, await G.fit(g, s)); document.body.append(f); await loaded(f);
      const d = f.contentDocument, was = [document.title, d.title]; document.title = d.title = g.slug; f.contentWindow.focus(); f.contentWindow.print(); setTimeout(() => { document.title = was[0]; d.title = was[1]; }, 500); } finally { b.disabled = false; }
  }
  // the places a cover can go, with the shapes from parts/files.js
  const PICS = [["instagram", "Instagram post", "insta"], ["story", "Instagram story or Reel cover", "story"], ["linkedin", "LinkedIn post", "feed"], ["article", "LinkedIn article cover", "wide"], ["substack", "Substack cover", "substack"]];
  const chosenPlaces = () => mem.places || ["page", "article", "substack"], cover = () => F.asCover(G.coverSlide(g, s));
  const thumb = (html, w, h, k, ready) => { const f = frame(), box = el("div", {className: "mini"}, f); box.style.cssText = `width:${Math.round(w * k)}px;height:${Math.round(h * k)}px`; f.style.cssText = `position:absolute;left:0;top:0;width:${w}px;height:${h}px;transform:scale(${k});box-shadow:none`; f.srcdoc = html; f.tabIndex = -1; if (ready) loaded(f).then(() => ready(f, box)); return box; };
  const MM = 96 / 25.4; let pages = 0;
  function pdfStrip(k, fit, tell) { // the PDF pages next to each other
    const H = 297, css = `html{background:${P[G.setOf(s.set)?.main || "white"]}!important;overflow:hidden}body{margin:20mm 22mm 24mm!important;column-rule:0}.gap{position:absolute;top:0;width:8mm;height:297mm;background:#dfdfdc}</style>`;
    const first = G.sheets(g, s, fit).replace(".cover{display:none!important}</style>", "main,.end{display:none!important}body{width:210mm;height:297mm;margin:0!important;columns:auto}html{overflow:hidden}</style>"), rest = G.sheets(g, s, fit).replace("</style>", css);
    const strip = el("div", {className: "strip"}, thumb(first, 210 * MM, H * MM, k)), box = thumb(rest, 210 * MM, H * MM, k, (f, b) => { const n = G.shapeOf(f.contentDocument.body).holes.length, w = (n * 218 - 8) * MM; f.style.width = Math.ceil(w) + "px"; b.style.width = Math.round(w * k) + "px"; for (let i = 1; i < n; i++) { const q = f.contentDocument.createElement("div"); q.className = "gap"; q.style.left = `${i * 218 - 8}mm`; f.contentDocument.documentElement.append(q); } if (tell) tell(n + 1); }); strip.append(box); return strip;
  }
  async function drawGet() {
    const me = [g, s], fit = await G.fit(g, s); if (step !== PREVIEW || me[0] !== g || me[1] !== s) return; const html = G.page(g, s, true, fit), on = chosenPlaces();
    const row = (id, name, shape, note, pics, act) => { const c = act ? null : el("input", {type: "checkbox", id: "place-" + id, checked: on.includes(id)}); if (c) { c.dataset.place = id; c.onchange = () => { mem.places = ["page", ...PICS.map(p => p[0])].filter(x => $("place-" + x)?.checked); keep(); drawButton(); }; }
      return el("div", {className: "place"}, el(act ? "div" : "label", {className: "what"}, c || el("span"), el("div", {}, el("h3", {textContent: name}), el("div", {className: "shape", textContent: shape}), el("div", {className: "sub", textContent: note}), act || null)), el("div", {className: "set"}, ...pics)); };
    const open = (pic, fn) => { const b = el("button", {type: "button", title: "See it bigger"}, pic); b.onclick = fn; return b; };
    const pdf = row("pdf", "The PDF", "A4", "Real text, with links that work. Chrome opens its print window: next to Destination, pick Save as PDF.", [open(pdfStrip(.145, fit, n => { pages = n; const e = $("get").querySelector(".pdf .shape"); if (e) e.textContent = `A4 · ${n} pages`; }), () => big("The PDF", "Every page, as it prints. Scroll sideways to see them all.", pdfStrip(.55, fit)))], btn("Open the PDF", e => savePDF(e.target), {id: "pdf"})); pdf.classList.add("pdf");
    $("places").replaceChildren(row("page", "The web page", "Phone and laptop", "One file with everything inside. The PDF button on it looks for the PDF in the same folder.", [open(thumb(html, 390, 780, .2), () => big("The web page", "On a phone", thumb(html, 390, 780, Math.min(1, (innerHeight - 200) / 780), alive2))), open(thumb(html, 1280, 780, .2), () => big("The web page", "On a laptop", thumb(html, 1280, 780, Math.min(1, (innerWidth * .86 - 60) / 1280, (innerHeight - 200) / 780), alive2)))]), pdf,
      ...PICS.map(([id, name, size]) => { const Z = S.SIZES[size]; return row(id, name, F.shape(size), "Your cover.", [open(mini(cover(), Math.round(128 * Z.w / Z.h), size), () => big(name, F.shape(size), mini(cover(), Math.round(Z.w * Math.min((innerHeight * .92 - 190) / Z.h, (innerWidth * .8 - 60) / Z.w)), size)))]); }));
    drawSum();
  }
  const alive2 = f => alive(f.contentDocument);
  function big(name, sub, pic) { $("bighead").textContent = name; $("bigsub").textContent = sub; $("bigpic").replaceChildren(pic); if (!$("big").open) $("big").showModal(); }
  // slot.see is the page on a phone, out of sight: the last check runs on it
  function drawSum() {
    const d = slot.see?.contentDocument; if (step !== PREVIEW || !d?.querySelector(".cover")) return; const bad = G.inspect(g, s, d); for (const [id, name, size] of PICS) if (chosenPlaces().includes(id)) for (const m of S.check(cover(), size)) if (!/^(Still to write|The headline is empty)/.test(m)) bad.push({m: `${name}: ${m}`, el: d.querySelector(".cover")});
    const text = n => n.el ? btn(n.m, () => { const q = parts(d).findIndex(p => p.els.some(e => e.contains(n.el))); go(TEXT); setTimeout(() => $("outline").children[q]?.firstChild.click(), 500); }, {className: "link"}) : n.m, n = twin?.list.length;
    $("sum").replaceChildren(el("div", {className: "kick", textContent: "Your guide"}), el("h2", {textContent: bad.length ? "Almost ready" : "Ready"}), el("p", {className: "sub", textContent: G.curl(g.title)}),
      el("div", {id: "todo"}, ...(bad.length ? [el("b", {textContent: "Look at this first"}), ...bad.slice(0, 8).map(x => el("div", {}, text(x)))] : ["✓ Every word is on the page", "✓ Everything is easy to read", "✓ Nothing is cut off"].map(t => el("div", {textContent: t}))), n ? el("div", {}, btn(`The carousel differs in ${n} place${n === 1 ? "" : "s"}`, () => { go(TEXT); setTimeout(() => $("twin")?.scrollIntoView(), 100); }, {className: "link"})) : null),
      el("div", {className: "block"}, el("h3", {textContent: "Changed something by hand?"}), el("p", {className: "small", style: "margin:6px 0 10px", textContent: "Words you changed here aren't in your guide file yet. Copy your changes and paste them into the chat with Claude."}), btn("Copy my changes for Claude", async () => { await copy(mine()); toast("Copied. Paste it into the chat with Claude."); }, {id: "copychanges"})));
    if (twin === undefined) { twin = null; findTwin(); } drawButton();
  }
  function drawButton() { const n = chosenPlaces().length; $("download").disabled = !n; $("download").textContent = n ? `Download ${n} file${n === 1 ? "" : "s"}` : "Tick at least one"; }
  async function download() {
    const b = $("download"); b.disabled = true; try { const files = []; for (const id of chosenPlaces()) { const p = PICS.find(x => x[0] === id); b.textContent = p ? `Making ${p[1]}` : "Making the page"; files.push(p ? [`${g.slug}/${g.slug}-${id}.png`, await F.png(await S.canvas(cover(), p[2]))] : [`${g.slug}/${g.slug}.html`, new TextEncoder().encode(G.page(g, s, false, await G.fit(g, s)))]); }
      if (files.length === 1) { give(new Blob([files[0][1]]), files[0][0].split("/").pop()); toast("Done. The file is in your Downloads folder."); } else { give(F.zip(files), g.slug + ".zip"); toast("Done. Double-click the file in your Downloads folder. You get one folder with everything."); } } catch { toast("The files couldn't be made. Try again, or ask Claude."); } finally { drawButton(); }
  }

  // ---------- moving between tabs and steps ----------
  const STEPS = [[LAYOUT, "Layout"], [TEXT, "Text"], [PREVIEW, "Preview"]];
  function drawSteps() {
    $("steps").hidden = !works(step); const kids = []; STEPS.forEach(([n, t], i) => { const b = el("button", {type: "button", className: n === step ? "on" : n < step ? "done" : "", onclick: () => go(n)}, el("i", {textContent: n < step ? "✓" : i + 1}), t); if (n === step) b.setAttribute("aria-current", "step"); if (i) kids.push(el("u")); kids.push(b); }); $("steps").replaceChildren(...kids);
    for (const [id, on] of [["home", step === HOME], ["draft", works(step)], ["archive", step === ARCHIVE]]) on ? $(id).setAttribute("aria-current", "page") : $(id).removeAttribute("aria-current");
  }
  function go(n) {
    if (works(n) && !g) n = HOME; const page = x => x === LAYOUT || x === TEXT, stay = page(step) && page(n) && slot.hold; if (page(step) && !page(n)) { editor.leave(); slot.hold?.remove(); slot.hold = null; } step = n; if (works(n)) last = n;
    $("undo").hidden = $("redo").hidden = !page(n); $("save").hidden = !works(n); $("s1").hidden = n !== HOME; $("s2").hidden = !page(n); $("s4").hidden = n !== PREVIEW; $("s5").hidden = n !== ARCHIVE; drawSteps();
    if (n === HOME) drawGuides(); if (n === ARCHIVE) drawArchive(); if (page(n)) { $("set").scrollTop = 0; drawSet(); if (!stay) { drawViews(); $("check").replaceChildren(); $("outline").replaceChildren(); draw(); } } if (n === PREVIEW) { $("places").replaceChildren(); $("sum").replaceChildren(); show("see", drawSum); drawGet(); }
  }
  let hush; function toast(t) { $("toast").textContent = t; $("toast").style.display = "block"; clearTimeout(hush); hush = setTimeout(() => $("toast").style.display = "none", 6000); }

  $("home").onclick = () => go(HOME); $("archive").onclick = () => go(ARCHIVE);
  $("draft").onclick = () => { if (g) return go(last); const all = guides(), x = all.find(x => x.g.slug === mem.now) || all.filter(x => mem.looks[x.g.slug]).sort((a, b) => mem.looks[b.g.slug].time - mem.looks[a.g.slug].time)[0]; if (x) pick(x); else { go(HOME); toast("There is no draft yet. Pick a guide here."); } };
  $("save").onclick = () => save(); $("download").onclick = download; $("next").onclick = () => go(step + 1);
  $("stickbtn").onclick = openStickers; $("stickbtn").addEventListener("mousedown", e => e.preventDefault()); $("logobtn").onclick = () => $("logo").click();
  $("logo").onchange = async e => { const f = e.target.files[0]; e.target.value = ""; if (!f) return; try { const x = await readLogo(f); $("stickers").close(); editor.addPic(x); } catch { toast("Chrome can't open this picture. Save it as PNG and try again."); } };
  document.querySelectorAll("dialog").forEach(d => { d.querySelector("[data-close]").onclick = () => d.close(); d.addEventListener("click", e => { if (e.target === d) d.close(); }); });
  addEventListener("keydown", e => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") { e.preventDefault(); if (works(step)) save(); } });
  $("open").onclick = () => $("file").click();
  $("file").onchange = () => { openFile($("file").files[0]); $("file").value = ""; };
  addEventListener("dragover", e => { e.preventDefault(); document.body.classList.add("over"); });
  addEventListener("dragleave", e => { if (!e.relatedTarget) document.body.classList.remove("over"); });
  addEventListener("drop", e => { e.preventDefault(); document.body.classList.remove("over"); openFile(e.dataTransfer.files[0]); });
  addEventListener("resize", () => { if (slot.hold && (step === LAYOUT || step === TEXT)) { place(slot.hold, "hold"); editor.redraw(); } });

  // ---------- start ----------
  const quiet = location.search === "?quiet";
  const list = () => new Promise(ok => { const t = el("script", {src: "posts/guides.js"}); t.onload = t.onerror = () => { if (window.GUIDES && Array.isArray(window.GUIDES.list)) from = window.GUIDES; ok(); }; document.head.append(t); });
  const started = Promise.all([S.ready, G.ready, quiet ? 0 : list()]).then(() => {
    if (quiet) return; go(HOME); const want = Math.abs(Date.now() - from.time) < 120000 && from.open; if (want) { const x = guides().find(x => x.g.slug === want); if (x) pick(x); }
  });

  // for Claude (make-guide.mjs)
  window.GUIDEMAKER = {started, editor, get s() { return s; }, get g() { return g; }, get doc() { return slot.hold?.contentDocument; }, mine, save, pick, get notes() { return notes; }, get twin() { return twin; }, get pages() { return pages; }, mem, open(raw, path, set) { pick({g: G.parse(raw, path), set: set || {}}); }, get step() { return step; },
    async make(raw, path, set) { const g = G.parse(raw, path), s = G.settings(g, set), fit = await G.fit(g, s); return {slug: g.slug, title: g.title, steps: g.steps.length, html: G.page(g, s, false, fit), settings: s, fit}; },
    async check(raw, path, set) { const g = G.parse(raw, path), s = G.settings(g, set), out = new Set(); for (const w of [320, 390, 768, 1280]) { const f = frame(); f.style.width = w + "px"; f.style.height = "800px"; f.srcdoc = G.page(g, s, true); document.body.append(f); await new Promise(ok => f.onload = ok); await f.contentDocument.fonts.ready; for (const m of G.check(g, s, f.contentDocument)) out.add(/missing|marked|numbered|sentence|placeholder|in bold yet/.test(m) ? m : `${m} (${w} wide)`); f.remove(); } return [...out]; },
    compare(raw, path, all) { const g = G.parse(raw, path), c = C.pick(g, all); return c && {name: c.name, list: C.compare(g, c)}; },
    async cover(raw, path, set) { const g = G.parse(raw, path); return (await S.canvas(G.coverSlide(g, G.settings(g, set)), "wide")).toDataURL("image/png").split(",")[1]; }};
})();

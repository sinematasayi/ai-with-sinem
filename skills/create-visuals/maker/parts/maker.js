// THE SCREEN. Three tabs: Home (start something new), Draft (layout, text, preview) and Archive (everything you made).
// What a slide looks like is decided in parts/slides.js, the brand in brand/brand.js, pasted text in parts/text.js, the files in parts/files.js.
(function () {
  const B = window.BRAND, S = window.SLIDES, W = window.WORDS, F = window.FILES, $ = id => document.getElementById(id);
  let post = null, cur = 0, step = 1, sel = null, kind = 0, past = [], future = [], lastTag = "", lastTime = 0, live = null, scale = 1, warnings = [], moreOpen = false, specialOpen = false, target = "all", lastStep = 3; // step: 1 home, 3 layout, 2 text, 4 preview, 5 archive

  const el = (tag, props = {}, ...kids) => { const e = document.createElement(tag); for (const k in props) k in e ? e[k] = props[k] : e.setAttribute(k, props[k]); e.append(...kids.filter(k => k != null)); return e; };
  const btn = (text, onclick, props = {}) => el("button", {type: "button", textContent: text, onclick, ...props});
  const slide = () => post.slides[cur], layout = () => S.LAYOUTS[slide().layout], role = i => S.role(post.slides, i), pageOf = i => F.page(post, i);
  const deep = o => o && Object.fromEntries(Object.entries(o).map(([k, v]) => [k, {...v}]));
  const copySlide = s => ({...s, photo: s.photo && {...s.photo}, move: deep(s.move), style: deep(s.style), base: s.base && {...s.base}, extra: s.extra?.map(x => ({...x}))});
  const copyPost = p => p && ({...p, slides: p.slides.map(copySlide), covers: p.covers?.map(copySlide)});
  const slug = s => s.toLowerCase().replace(/['’]/g, "").normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60).replace(/-$/, "") || "my-post";
  let toastTimer; const toast = (m, ms = 6000) => { $("toast").textContent = m; $("toast").style.display = "block"; clearTimeout(toastTimer); toastTimer = setTimeout(() => $("toast").style.display = "none", ms); };
  // a post without a name is called after its cover
  function nameOf(p) { const d = p.slides[0], L = S.LAYOUTS[d.layout], h = S.val(d, "head"); if (p.name) return p.name; return h && h !== L.sample.head ? `${L.fields.includes("sign") && /\d/.test(S.val(d, "sign")) ? S.val(d, "sign") + " " : ""}${S.plain(h)}`.replace(/\s+/g, " ").slice(0, 70) : "My post"; }

  // photos are kept as text in the post file; on screen we use a lighter link to the same picture
  const links = new Map();
  function link(src) { if (!links.has(src)) { const [h, b] = src.split(","), bin = atob(b), a = new Uint8Array(bin.length); for (let i = 0; i < a.length; i++) a[i] = bin.charCodeAt(i); links.set(src, URL.createObjectURL(new Blob([a], {type: h.slice(5, h.indexOf(";"))}))); } return links.get(src); }

  // ---------- every change goes through here, so Undo always works ----------
  function change(fn, tag = "") {
    const now = Date.now();
    if (!tag || tag !== lastTag || now - lastTime > 1500) { past.push({post: copyPost(post), cur}); if (past.length > 600) past.shift(); }
    lastTag = tag; lastTime = now; future = []; fn(); keep(); undoButtons();
  }
  function undoButtons() { $("undo").disabled = !past.length; $("redo").disabled = !future.length; }
  function travel(from, to) { // Undo and Redo: the same trip in two directions. You stay where you were, also in the middle of typing.
    const b = from.pop(); if (!b) return; to.push({post: copyPost(post), cur}); const was = ed && {...ed}, chosen = sel, at0 = cur; ed = null;
    post = b.post; cur = b.cur; lastTag = ""; keep(); go(Math.min(step, 4));
    if (step !== 2 && step !== 3 || cur !== at0) return; if (was && exists(was.part)) { const a = Math.min(was.b, S.plain(S.val(slide(), was.part)).length); if (was.where === "slide") return startEdit(was.part, {a, b: a}); const h = field(was.part); if (h) { h.focus(); putSel(h, a, a); } }
    else if (chosen && exists(chosen)) select(chosen);
  }
  const undo = () => travel(past, future), redo = () => travel(future, past);

  // ---------- remember every post on this computer ----------
  let db, keepTimer, waiting = null;
  const openDb = () => new Promise(ok => { try { const r = indexedDB.open("carousel-maker", 1); r.onupgradeneeded = () => r.result.createObjectStore("s"); r.onsuccess = () => ok(db = r.result); r.onerror = () => ok(null); } catch { ok(null); } });
  const store = mode => db.transaction("s", mode).objectStore("s"), done = r => new Promise(ok => { r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); });
  const newId = () => "post:" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  function flush() { clearTimeout(keepTimer); const p = waiting; waiting = null; return p && db ? done(store("readwrite").put({post: S.clean(p), time: Date.now()}, p.id)) : null; }
  function keep() { if (!post) return; waiting = post; clearTimeout(keepTimer); keepTimer = setTimeout(flush, 400); }
  async function saved() {
    if (!db) return []; await flush(); const s = store("readonly"), [keys, vals] = await Promise.all([done(s.getAllKeys()), done(s.getAll())]), out = [];
    (keys || []).forEach((id, i) => { try { if (String(id).startsWith("post:")) out.push({id, time: vals[i].time, claude: vals[i].claude, post: S.clean(vals[i].post)}); } catch {} });
    return out.sort((a, b) => b.time - a.time);
  }
  async function moveOld() { // the first version of the maker kept only one post
    if (!db) return; const old = await done(store("readonly").get("last")); if (!old) return;
    try { const p = S.clean(old); if (p.slides.some(s => s.head || s.text || s.photo)) { if (p.name === "AI tips" || B.starters.some(s => s.name === p.name)) p.name = ""; await done(store("readwrite").put({post: p, time: Date.now()}, newId())); } } catch {}
    store("readwrite").delete("last");
  }
  addEventListener("pagehide", flush);

  // ---------- small pictures of slides ----------
  function mini(d, w, page, size = "feed") {
    const Z = S.SIZES[size], k = w / Z.w, m = el("div", {className: "mini"}), s = S.build(d, size, link, page);
    m.style.width = w + "px"; m.style.height = Math.round(Z.h * k) + "px"; s.style.transform = `scale(${k})`; m.append(s); return m;
  }
  const set = (slides, w, n = 3) => el("div", {className: "set"}, ...slides.slice(0, n).map((s, i) => mini(s, w, {n: i + 1, of: slides.length})));

  // ---------- the tabs and the three steps ----------
  const STEPS = [[3, "Layout"], [2, "Text"], [4, "Preview"]], place3 = n => STEPS.findIndex(s => s[0] === n), unfinished = m => /^(Still to write|The photo is missing|The headline is empty)/.test(m);
  function go(n) {
    if (n > 1 && n < 5 && !post) return; endEdit(true); if (n !== step) $("toast").style.display = "none"; step = n; if (n > 1 && n < 5) lastStep = n; sel = null; document.body.className = n === 3 ? "look" : "";
    $("s1").hidden = n !== 1; $("edit").hidden = n !== 2 && n !== 3; $("s4").hidden = n !== 4; $("s5").hidden = n !== 5; $("words").hidden = n !== 2; $("look").hidden = n !== 3;
    const working = n > 1 && n < 5; undoButtons(); $("undo").hidden = $("redo").hidden = $("save").hidden = !working;
    for (const [id, on] of [["home", n === 1], ["draft", working], ["archive", n === 5]]) on ? $(id).setAttribute("aria-current", "page") : $(id).removeAttribute("aria-current");
    if (n === 1) drawStart(); else if (n === 5) drawPosts(); else if (n === 4) drawDownload(); else draw(); drawSteps();
  }
  // Draft is the post you work on. After a restart that's the one you changed last.
  $("home").onclick = () => go(1); $("archive").onclick = () => go(5);
  $("draft").onclick = async () => { if (post) return go(lastStep); const all = await saved(); if (all.length) load(all[0].post, false, all[0].id); else { go(1); toast("There is no draft yet. Start one here."); } };
  function drawSteps() {
    $("steps").hidden = step === 1 || step === 5;
    const open = post && warnings.length && step === 4 && warnings.some(w => w.some(unfinished));
    $("steps").replaceChildren(...STEPS.flatMap(([n, t], i) => {
      const ok = i < place3(step) && !(n === 2 && open), b = el("button", {type: "button", className: n === step ? "on" : ok ? "done" : "", disabled: !post}, el("i", {}, ok ? "✓" : String(i + 1)), t);
      if (n === step) b.setAttribute("aria-current", "step"); b.onclick = () => go(n); return i ? [el("u"), b] : [b];
    }));
  }

  // ---------- 1 Start ----------
  function drawStart() {
    const w = Math.max(40, Math.min(86, Math.floor((($("s1").clientWidth - 96 - 42) / 4 - 42) / 3)));
    $("kinds").replaceChildren(...B.starters.map((st, i) => { const b = el("button", {type: "button"}, set((st.show || [0]).map(n => ({...st.slides[n], light: B.light})), w), el("h3", {}, st.name), el("span", {className: "small"}, st.note)); b.setAttribute("aria-pressed", i === kind); b.onclick = () => { kind = i; ending = ""; drawStart(); $("kinds").children[i].focus(); }; return b; }));
    drawEnds(); drawBegin(); drawNew();
  }
  const single = () => B.starters[kind].slides.length === 1;
  let ending = ""; // the kind of post, plus the ending that was picked
  const starter = () => { const st = B.starters[kind]; return single() ? st : {...st, slides: [...st.slides, {layout: ending || st.end, color: st.slides[0].color}]}; };
  function drawEnds() {
    $("endbox").hidden = single(); const now = ending || B.starters[kind].end;
    $("ends").replaceChildren(...["list", "comment", "save", "ask"].map(k => { const L = S.LAYOUTS[k], b = el("button", {type: "button"}, mini({layout: k, color: "dark1", light: B.light}, 50, null), el("div", {}, el("b", {}, L.name), el("span", {className: "small"}, L.use))); b.setAttribute("aria-pressed", k === now); b.onclick = () => { ending = k; drawEnds(); }; return b; }));
  }
  // a pasted text is either slide text already (kept word for word) or something Claude shortens first
  let how = "", early = 0;
  const keepWords = () => how ? how === "keep" : W.ready($("paste").value, single());
  function drawBegin() {
    const has = $("paste").value.trim(), as = has && keepWords(); if (!has) how = "";
    $("how").hidden = !has; for (const b of $("how").children) b.setAttribute("aria-pressed", (b.dataset.how === "keep") === as);
    $("begin").textContent = has ? as ? `Put my text on the ${single() ? "picture" : "slides"} →` : "Next: shorten it with Claude →" : single() ? "Next: the layout →" : "Next: the layout →";
  }
  for (const b of $("how").children) b.onclick = () => { how = b.dataset.how; drawBegin(); };
  $("paste").oninput = drawBegin;
  function place(text) {
    load(S.clean({name: $("newname").value.trim(), light: B.light, slides: W.spread(text, starter(), S.LAYOUTS)}), true); $("paste").value = ""; how = ""; const n = post.slides.length;
    toast(n > 20 ? `Your text is on ${n} slides. Instagram takes 20 at most, so shorten it or split it into two posts.` : `Your text is on ${n === 1 ? "one picture" : n + " slides"}. Go through ${n === 1 ? "it" : "them"} and change what you like.`, 9000);
  }
  $("begin").onclick = () => {
    const text = $("paste").value; if (!text.trim()) return load(S.clean({name: $("newname").value.trim(), light: B.light, slides: starter().slides}), !!$("newname").value.trim());
    keepWords() ? place(text) : openIdeas("draft");
  };
  // carousels made by Claude wait in posts/from-claude.js. Each version comes in once, and never over something you changed.
  async function fromClaude() {
    if (!db || location.search === "?quiet") return false; const mine = ++early; delete window.FROM_CLAUDE;
    await new Promise(ok => { const s = el("script", {src: "posts/from-claude.js?" + Date.now(), onload: ok, onerror: ok}); document.head.append(s); s.remove(); });
    let fresh = false; if (mine !== early) return false;
    for (const x of Array.isArray(window.FROM_CLAUDE) ? window.FROM_CLAUDE : []) try {
      const key = "claude:" + x.id, seen = await done(store("readonly").get(key)); if (seen?.time === x.time) continue;
      const clean = S.clean(x.post), had = seen && await done(store("readonly").get(seen.post)), id = had && had.time === seen.saved ? seen.post : newId(), now = Date.now();
      if (post?.id === id) { if (waiting) continue; post = null; past = []; future = []; }
      await done(store("readwrite").put({post: clean, time: now, claude: true}, id)); await done(store("readwrite").put({time: x.time, post: id, saved: now}, key)); fresh = true;
    } catch {}
    return fresh;
  }
  // one new slide from Claude for a file you changed by hand: posts/slide-from-claude.js. Only that slide changes, once. The old one is on the clipboard, so Paste brings it back.
  async function slideFromClaude() {
    if (!db || location.search === "?quiet") return false; delete window.SLIDE_FROM_CLAUDE; await new Promise(ok => { const s = el("script", {src: "posts/slide-from-claude.js?" + Date.now(), onload: ok, onerror: ok}); document.head.append(s); s.remove(); });
    const x = window.SLIDE_FROM_CLAUDE; if (!x) return false; const has = (s, words) => S.plain(S.val(s, "head")).replace(/\s+/g, " ").toLowerCase().includes(words);
    try {
      if ((await done(store("readonly").get("slide")))?.time === x.time) return false;
      const at = p => p.slides.findIndex(s => s.layout !== x.slide.layout && has(s, x.find)), hit = (await saved()).find(q => has(q.post.slides[0], x.cover) && at(q.post) > 0); if (!hit) return false;
      const p = hit.post, i = at(p), old = p.slides[i], c = {...x.slide, ...sameName(old)}; for (const k of ["label", "color", "light", "scale", "duo", "headColor", "textColor", "handle", "arrow", "page"]) old[k] === undefined ? delete c[k] : c[k] = old[k]; if (S.plain(S.val(old, "after")).trim()) c.after = S.plain(S.val(old, "after"));
      const fresh = S.clean({...p, slides: p.slides.map((s, n) => n === i ? c : s)});
      await done(store("readwrite").put({post: p, time: hit.time}, "before:" + hit.id)); await done(store("readwrite").put({slide: old}, "clip")); await done(store("readwrite").put({post: fresh, time: Date.now()}, hit.id)); await done(store("readwrite").put({time: x.time}, "slide"));
      load(fresh, false, hit.id); show(i); drawListPlace(); toast(`Slide ${i + 1} is new, everything else is as you left it. Want the old slide back? Click Paste.`, 15000); return true;
    } catch { return false; }
  }
  // when Claude has just opened the maker for a new carousel, go straight to it. Only once, and only within two minutes
  async function openWanted() {
    const x = db && Array.isArray(window.FROM_CLAUDE) && window.FROM_CLAUDE.find(x => x.open && Math.abs(Date.now() - x.time) < 120000); if (!x) return false;
    try { const key = "claude:" + x.id, seen = await done(store("readonly").get(key)), had = seen && !seen.opened && await done(store("readonly").get(seen.post)); if (!had) return false;
      await done(store("readwrite").put({...seen, opened: true}, key)); load(S.clean(had.post), false, seen.post); return true; } catch { return false; }
  }
  addEventListener("focus", async () => { if ((step === 1 || step === 5) && await fromClaude() && (step === 1 || step === 5)) go(step); });
  // a number on the Archive tab when Claude made something you haven't changed yet
  async function drawNew() { const n = (await saved()).filter(x => x.claude).length; $("archive").textContent = n ? `Archive (${n} new)` : "Archive"; }
  async function drawPosts() {
    const all = await saved(); drawNew(); if (!all.length) { $("posts").replaceChildren(el("p", {className: "sub"}, "Everything you make is kept here, on this computer only. Carousels that Claude makes for you show up here too.")); return; }
    $("posts").replaceChildren(...all.map(x => {
      const b = el("button", {type: "button"}, mini(x.post.slides[0], 52, null, x.post.size === "feed" ? "feed" : x.post.size), el("div", {}, el("b", {}, nameOf(x.post)), el("span", {className: "small"}, x.post.slides.length === 1 ? "1 picture" : x.post.slides.length + " slides"), x.id === post?.id ? el("em", {}, "Open in Draft") : x.claude ? el("em", {}, "New from Claude") : null));
      b.onclick = () => { x.id === post?.id ? go(lastStep) : load(x.post, false, x.id); };
      const bin = el("button", {type: "button", className: "bin", title: "Delete this post"}, "✕"); bin.setAttribute("aria-label", "Delete this post");
      bin.onclick = async () => { if (!bin.classList.contains("sure")) { bin.classList.add("sure"); bin.textContent = "Delete?"; setTimeout(() => { bin.classList.remove("sure"); bin.textContent = "✕"; }, 4000); return; }
        if (post?.id === x.id) { waiting = null; post = null; past = []; } await done(store("readwrite").delete(x.id)); go(5); };
      return el("div", {className: "post"}, b, bin);
    }));
  }
  // opens a post in the step Layout. Posts that hold words are kept right away, an empty one only after the first change.
  function load(p, keepNow, id) { endEdit(true); flush(); past = []; future = []; lastTag = ""; post = p; post.id = id || newId(); cur = 0; if (!id) links.clear(); $("newname").value = ""; if (keepNow) keep(); go(3); }

  // ---------- Layout and Text: the list of slides ----------
  const thumb = () => Math.min(80, Math.round(100 * S.SIZES[post.size].w / S.SIZES[post.size].h));
  function item(i) {
    const b = el("button", {type: "button", className: "it"}, mini(post.slides[i], thumb(), pageOf(i), post.size), el("span", {}, String(i + 1))); b.setAttribute("aria-label", `Slide ${i + 1}`); b.setAttribute("aria-current", i === cur);
    const real = (warnings[i] || []).filter(m => !unfinished(m)); if (real.length) { b.title = real.join("\n"); b.lastChild.append(el("em", {}, "⚠ Check")); } else if (!warnings[i]?.some(unfinished)) b.lastChild.append(" ✓"); if (post.slides[i].next !== undefined && i < post.slides.length - 1) b.classList.add("linked"); b._i = i; return b;
  }
  const checkOne = i => [...S.check(post.slides[i], post.size, pageOf(i)), ...S.checkPost(post.slides).filter(x => x.i === i).map(x => x.m)], checkAll = () => warnings = post.slides.map((_, i) => checkOne(i));
  // when slides come, go or move, the numbers follow. Only if they were in order before.
  const counting = fn => { const ok = S.inOrder(post.slides), first = S.firstNr(post.slides); fn(); if (ok) S.renumber(post.slides, first); };
  // the name of the carousel. Empty = named after the cover
  function nameField(id) { const i = el("input", {type: "text", id, value: post.name || "", placeholder: nameOf({...post, name: ""}), maxLength: 80}); i.oninput = () => change(() => post.name = i.value.trim(), "name"); return el("label", {className: "f name"}, "Name of this " + (post.slides.length > 1 ? "carousel" : "picture"), i); }
  const GROUPS = {cover: ["Cover", "Makes people stop"], main: ["Main part", "One idea per slide"], end: ["End", "Says what to do next"], single: ["Your picture", "Everything on one page"]};
  function drawList() {
    checkAll(); const n = post.slides.length, roles = post.slides.map((_, i) => role(i)), groups = roles[0] === "single" ? ["single"] : ["cover", "main", "end"];
    const plus = (t, fn) => { const b = el("button", {type: "button", className: "plus"}, el("b", {}, "+"), t); b.style.cssText = `width:${thumb()}px;height:${Math.max(62, Math.round(thumb() * S.SIZES[post.size].h / S.SIZES[post.size].w))}px`; b.onclick = fn; return b; };
    const tool = (id, name, fn, title, off) => { const b = el("button", {type: "button", id, title, disabled: !!off}, name); b.onclick = fn; return b; };
    $("list").replaceChildren(nameField("title"), el("div", {className: "slidetools"}, tool("copyslide", "Copy", copyOut, "Copy this slide, also for another file (Cmd+C)"), tool("pasteslide", "Paste", pasteIn, "Paste the copied slide after this one (Cmd+V)"), tool("delslide", "Delete", remove, "Delete this slide", role(cur) === "cover" || role(cur) === "single")), ...groups.map(g => {
      const row = el("div", {className: "row"}, ...post.slides.map((_, i) => i).filter(i => roles[i] === g).map(item)); row.dataset.group = g;
      if (g === "main") row.append(plus("Add a slide", () => choose("main", true)));
      if (g === "end" && !roles.includes("end")) row.append(plus("Add an ending", () => choose("end", true)));
      return el("div", {className: "group"}, el("h3", {}, GROUPS[g][0]), el("p", {className: "small"}, GROUPS[g][1]), row);
    }));
    $("list").querySelector("[aria-current=true]")?.scrollIntoView({block: "nearest"}); return n;
  }
  const items = () => [...$("list").querySelectorAll(".it")];
  function drawThumb() { items()[cur]?.replaceWith(item(cur)); }
  // click to open, drag to change the order of the main part
  $("list").addEventListener("pointerdown", e => {
    const b = e.target.closest(".it"); if (!b || e.button) return; const from = b._i, row = b.parentNode, x0 = e.clientX, y0 = e.clientY; let moved = false, to = from; if (row.dataset.group !== "main") { addEventListener("pointerup", () => show(from), {once: true}); return; }
    const others = () => [...row.querySelectorAll(".it")].filter(k => k !== b);
    const mv = ev => {
      if (!moved && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 8) return; if (!moved) { moved = true; b.classList.add("drag"); }
      const o = others(); let n = o.findIndex(k => { const r = k.getBoundingClientRect(); return ev.clientY < r.top || (ev.clientY < r.bottom && ev.clientX < r.left + r.width / 2); }); if (n < 0) n = o.length;
      to = 1 + n; row.insertBefore(b, o[n] || row.querySelector(".plus"));
    };
    addEventListener("pointermove", mv); addEventListener("pointerup", () => { removeEventListener("pointermove", mv); if (!moved) show(from); else reorder(from, to); }, {once: true});
  });
  $("list").addEventListener("keydown", e => { const b = e.target.closest(".it"); if (b && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); show(b._i); items()[cur].focus(); } });
  const chain = i => { let n = 1; while (post.slides[i + n - 1].next !== undefined && post.slides[i + n] && role(i + n) === "main") n++; return n; }; // how many slides belong together from here on
  function reorder(from, to) { endEdit(true); const now = slide(); 
    const n = chain(from); // slides that belong together move together
    if (to < from || to >= from + n) change(() => counting(() => { const block = post.slides.splice(from, n); post.slides.splice(to > from ? to - n + 1 : to, 0, ...block); })); cur = post.slides.indexOf(now); draw(); }
  function show(i) { endEdit(true); cur = i; sel = null; $("delslide").disabled = role(cur) === "cover" || role(cur) === "single"; items().forEach((k, n) => k.setAttribute("aria-current", n === i)); drawStage(); drawCheck(); drawPanel(); }
  const remove = () => { ed = null; change(() => counting(() => post.slides.splice(cur, 1))); cur = Math.min(cur, post.slides.length - 1); sel = null; draw(); toast("Slide deleted. Click Undo to bring it back."); };
  const duplicate = () => { endEdit(true); const at = role(cur) === "end" ? cur : cur + 1; change(() => counting(() => { const c = copySlide(slide()); delete c.own; delete c.next; delete c.alt; post.slides.splice(at, 0, c); })); cur = at; sel = null; draw(); };
  // Copy a slide here, paste it in any carousel. It is kept with your posts, so it also works in another tab or after a restart.
  async function copyOut() {
    endEdit(true); if (!db) return toast("Copying between files doesn't work in this window. Open the maker in Chrome."); const n = cur + 1, c = copySlide(slide());
    await done(store("readwrite").put({slide: c, end: role(cur) === "end"}, "clip")); toast(`Slide ${n} copied. Click where you want it, here or in another file, then click Paste.`, 9000);
  }
  async function pasteIn() {
    const into = post, x = db && await done(store("readonly").get("clip")); if (post !== into || step !== 2 && step !== 3) return; if (!x) return toast("There is no copied slide yet. Click a slide, then Copy.");
    endEdit(true); if (role(0) === "single") return toast("This post is one picture. Paste the slide into a carousel."); let c;
    try { c = S.clean({slides: [x.slide], size: "feed"}).slides[0]; } catch { return toast("This slide can't be pasted. Copy it again."); }
    if (!S.LAYOUTS[c.layout].sizes.includes(post.size)) return toast("This type of slide doesn't exist in the size of this carousel.");
    for (const k of ["own", "next", "name", "handle"]) delete c[k]; for (const k of ["style", "move"]) if (c[k]) delete c[k].handle; // your name, the design and the letter size follow the carousel it lands in
    const first = post.slides[0], mine = sameName(first), near = post.slides[Math.max(cur, Math.min(1, post.slides.length - 1))]; if (mine.name !== undefined) c.name = mine.name; for (const k of ["style", "move"]) if (mine[k]) c[k] = {...c[k], ...mine[k]}; if (first.handle !== undefined) c.handle = first.handle;
    for (const k of ["light", "scale"]) near[k] === undefined ? delete c[k] : c[k] = near[k];
    const last = post.slides.length - 1, hasEnd = role(last) === "end", at = x.end && !hasEnd ? last + 1 : role(cur) === "end" ? cur : cur + 1;
    change(() => counting(() => post.slides.splice(at, 0, c))); cur = at; sel = null; draw(); toast(`Pasted as slide ${at + 1}. Undo takes it out again.`);
  }

  // ---------- the menu with slide types ----------
  function choose(group, add) {
    endEdit(true);
    $("typeshead").textContent = add ? (group === "end" ? "How should it end?" : "What should this slide show?") : "Change the type of this slide";
    $("typessub").textContent = add ? "Pick one. It comes " + (group === "end" ? "at the end." : "at the end of the main part. Drag it to move it.") : "Your words stay where the new type has a place for them.";
    const soft = S.LAYOUTS[post.slides[0].layout].style === "soft", near = post.slides.find((_, i) => role(i) === group), color = near ? near.color : group === "end" ? post.slides[0].color : null;
    const ids = S.ROLES[group].filter(id => S.LAYOUTS[id].sizes.includes(post.size)); if (group === "main") ids.sort((a, b) => (S.LAYOUTS[b].style === "soft") === soft ? 1 : (S.LAYOUTS[a].style === "soft") === soft ? -1 : 0);
    $("choices").replaceChildren(...ids.map(id => {
      const L = S.LAYOUTS[id], d = {layout: id, color: add ? color || L.color : slide().color, scale: slide().scale, ...(slide().light ? {light: slide().light} : {}), ...(near?.duo || slide().duo ? {duo: near?.duo || slide().duo} : {}), headColor: slide().headColor, textColor: slide().textColor, ...sameName(post.slides[0])}, b = el("button", {type: "button"}, mini(d, 150, null, post.size), el("h3", {}, L.name), el("span", {className: "small"}, L.use)); b.dataset.layout = id; if (!add) b.setAttribute("aria-pressed", id === slide().layout);
      b.onclick = () => {
        $("types").close();
        const twin = post.slides.find(x => x.layout === d.layout && x !== d); if (twin && S.LAYOUTS[d.layout].fields.includes("prompt")) for (const f of ["folder", "model"]) if (twin[f] !== undefined) d[f] = twin[f];
        if (add) { const at = group === "end" ? post.slides.length : post.slides.length - (role(post.slides.length - 1) === "end" ? 1 : 0); change(() => counting(() => post.slides.splice(at, 0, d))); cur = at; }
        else change(() => counting(() => { const s = slide(); s.layout = id; if (s.move) s.move = Object.fromEntries(Object.entries(s.move).filter(([k]) => S.BOX.test(k) || S.PIC.test(k) || k === "handle")); }));
        sel = null; if (step === 4) go(3); else draw(); if (step === 2) focusWords();
      }; return b;
    }));
    $("types").showModal(); $("choices").firstChild.focus({focusVisible: false});
  }

  // ---------- the big slide ----------
  let signTime = 0, gridOn = false, snapOn = true, busy = false;
  function drawStage(quick) {
    const Z = S.SIZES[post.size], box = $("stage").getBoundingClientRect(), host = $("slide"), top = 58;
    scale = Math.max(.1, Math.min((box.width - 48) / Z.w, (box.height - top - 62) / Z.h));
    live = S.build(slide(), post.size, link, pageOf(cur), ed?.where === "slide" ? ed.part : null); live.style.transform = `scale(${scale})`;
    host.style.cssText = `width:${Z.w * scale}px;height:${Z.h * scale}px;left:${(box.width - Z.w * scale) / 2}px;top:${Math.max(top, top + (box.height - top - 62 - Z.h * scale) / 2)}px`;
    busy = true; host.replaceChildren(live, guides); busy = false; if (!quick) drawGrid();
    if (ed?.where === "slide") { ed.host = live.querySelector(`[data-host="${ed.part}"]`); if (ed.host) { listen(ed.host); if (!inBar(document.activeElement)) { busy = true; ed.host.focus({preventScroll: true}); putSel(ed.host, ed.a, ed.b); busy = false; } } else ed = null; }
    drawSelection();
  }
  // the grid: columns and rows, plus a dashed line around the place every part has by itself
  const NS = "http://www.w3.org/2000/svg", svg = (tag, a) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const guides = svg("svg", {id: "guides"}), back = svg("g", {}), front = svg("g", {}); guides.append(back, front);
  function drawGrid() {
    const Z = S.SIZES[post.size]; guides.setAttribute("viewBox", `0 0 ${Z.w} ${Z.h}`); back.replaceChildren(); front.replaceChildren(); if (!gridOn) return;
    const G = S.grid(post.size), thin = 1 / scale;
    back.append(...G.cols.flatMap(c => [c.a, c.b].map(x => svg("line", {x1: x, x2: x, y1: 0, y2: Z.h, stroke: "#E6007A", "stroke-opacity": .45, "stroke-width": thin}))), ...G.rows.map(y => svg("line", {x1: 0, x2: Z.w, y1: y, y2: y, stroke: "#E6007A", "stroke-opacity": .45, "stroke-width": thin})), svg("line", {x1: G.cx, x2: G.cx, y1: 0, y2: Z.h, stroke: "#E6007A", "stroke-opacity": .7, "stroke-width": thin}));
    const b = S.defaults(slide(), post.size, pageOf(cur));
    for (const p in b) if (!["photo", "sign", "arrow", "page"].includes(p)) { const q = b[p]; back.append(svg("rect", {x: q.x - 8, y: q.y - 8, width: q.w + 16, height: q.h + 16, fill: "none", stroke: "#fff", "stroke-width": 3 * thin}), svg("rect", {x: q.x - 8, y: q.y - 8, width: q.w + 16, height: q.h + 16, fill: "none", stroke: "#E6007A", "stroke-width": 1.5 * thin, "stroke-dasharray": `${6 * thin} ${4 * thin}`})); }
  }
  const showLines = (x, y) => { const Z = S.SIZES[post.size], a = {stroke: "#E6007A", "stroke-width": 2 / scale}; front.replaceChildren(...(x == null ? [] : [svg("line", {...a, x1: x, x2: x, y1: 0, y2: Z.h})]), ...(y == null ? [] : [svg("line", {...a, x1: 0, x2: Z.w, y1: y, y2: y})])); };

  const widthable = p => S.editable(p) && p !== "handle";
  let selBox = null;
  function drawSelection() {
    const b = sel && S.boxes(live, slide())[sel], s = $("sel"), g = $("grip"), w = $("side"), m = $("mover"), host = $("slide"), show = (e, on) => e.style.display = on ? "block" : "none";
    show(s, b); show(g, b && sel !== "photo"); show(w, b && widthable(sel)); show(m, b && ed?.where === "slide"); selBox = null; if (!b) { drawBar(); return; }
    const pad = ["photo", "prompt", "word"].includes(sel) ? 0 : 7, L = host.offsetLeft, T = host.offsetTop, W = host.offsetWidth, H = host.offsetHeight, own = widthable(sel) && live.querySelector(`[data-part="${sel}"]`), wide = S.move(slide(), sel).w || S.BOX.test(sel);
    let bx = b.x, bw = b.w; if (own && wide) { const r = own.getBoundingClientRect(), R = live.getBoundingClientRect(); bx = (r.left - R.left) / scale; bw = r.width / scale; } // a text with its own width: show that width
    const x0 = Math.max(0, bx * scale - pad), y0 = Math.max(0, b.y * scale - pad), x1 = Math.min(W, (bx + bw) * scale + pad), y1 = Math.min(H, (b.y + b.h) * scale + pad), sign = sel === "sign", low = S.BOX.test(sel) || S.PIC.test(sel) || S.move(slide(), sel).top !== undefined, thin = y1 - y0 < 56;
    Object.assign(s.style, {left: L + x0 + "px", top: T + y0 + "px", width: Math.max(0, x1 - x0) + "px", height: Math.max(0, y1 - y0) + "px"});
    Object.assign(g.style, {left: L + (sign ? x0 : x1) - 10 + "px", top: T + (sign || low ? y1 : y0) - 10 + "px", cursor: low ? "nwse-resize" : "nesw-resize"});
    Object.assign(w.style, {left: L + x1 + (thin ? 14 : -6) + "px", top: T + (y0 + y1) / 2 - 13 + "px"}); Object.assign(m.style, {left: L + x0 - 3 + "px", top: T + y1 + 3 + "px"});
    selBox = {x: L + x0, y: T + y0, r: L + x1, b: T + y1}; drawBar();
  }

  // ---------- typing in a text, on the slide or in the panel on the right ----------
  // The letters on screen are only a picture of the text. Every key changes the text itself, then the picture is drawn again.
  let ed = null, comp = null; // ed = {part, where: "slide" or "panel", host, a, b}: what you type in, and what is selected
  const exists = p => S.PIC.test(p) ? !!S.picOf(slide(), p) : S.BOX.test(p) ? !!S.boxOf(slide(), p) : p === "handle" ? slide().handle !== false : !!live?.querySelector(`[data-part="${p}"]`);
  const field = p => step === 2 ? $("words").querySelector(`.rich[data-field="${p}"]`) : null;
  const inBar = e => !!e?.closest?.("#bar");
  const blocksOf = h => h.matches("[data-ln]") ? [h] : [...h.querySelectorAll("[data-ln]")];
  const leaves = b => { const w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {acceptNode: n => n.nodeType === 3 || n.tagName === "BR" ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP}), out = []; while (w.nextNode()) out.push(w.currentNode); return out.filter(n => n.nodeType === 3 || !n.hasAttribute("data-x")); };
  function offsetOf(h, node, off) {
    const pt = document.createRange(); pt.setStart(node, off); let res = 0;
    for (const b of blocksOf(h)) {
      let n = +b.dataset.at; if (pt.comparePoint(b, 0) > 0) return Math.max(res, 0) || n; res = n; // this line starts after the point
      for (const l of leaves(b)) {
        if (l.nodeType === 3) { if (l === node) return n + off; if (pt.comparePoint(l, l.length) > 0) return n; n += l.length; }
        else { const i = [...l.parentNode.childNodes].indexOf(l); if (pt.comparePoint(l.parentNode, i + 1) > 0) return n; n++; }
        res = n;
      }
    }
    return res;
  }
  function posOf(h, at) {
    const bs = blocksOf(h); if (!bs.length) return [h, 0]; const b = bs.filter(x => +x.dataset.at <= at).pop() || bs[0]; let k = at - b.dataset.at, last = [b, 0];
    for (const l of leaves(b)) {
      if (l.nodeType === 3) { if (k <= l.length) return [l, k]; k -= l.length; last = [l, l.length]; }
      else { const i = [...l.parentNode.childNodes].indexOf(l); if (k === 0) return [l.parentNode, i]; k--; last = [l.parentNode, i + 1]; }
    }
    return last;
  }
  function putSel(h, a, b) { const s = getSelection(), [n, i] = posOf(h, a), [m, j] = posOf(h, b); s.setBaseAndExtent(n, i, m, j); }
  function readSel() {
    const s = getSelection(); if (!ed?.host || !s.rangeCount || !ed.host.contains(s.anchorNode) || !ed.host.contains(s.focusNode)) return ed;
    const x = offsetOf(ed.host, s.anchorNode, s.anchorOffset), y = offsetOf(ed.host, s.focusNode, s.focusOffset); ed.a = Math.min(x, y); ed.b = Math.max(x, y); return ed;
  }
  document.addEventListener("selectionchange", () => { if (ed && !busy && !comp && !inBar(document.activeElement)) { const {a, b} = ed; readSel(); if (a !== ed.a || b !== ed.b) drawBar(); } });
  const drawField = h => { const v = S.val(slide(), h.dataset.field), p = S.plain(v); h.innerHTML = S.words(v) + (!p || p.endsWith("\n") ? "<br data-x>" : ""); h.classList.toggle("empty", !p); };

  // your name is the same on every slide, so a change goes to all of them
  const sameName = s => { const o = {}; if (s.name !== undefined) o.name = s.name; if (s.style?.handle) o.style = {handle: {...s.style.handle}}; if (s.move?.handle) o.move = {handle: {...s.move.handle}}; return o; };
  function spreadName(d) {
    for (const s of [...post.slides, ...(post.covers || [])]) if (s !== d) {
      if (d.name === undefined) delete s.name; else s.name = d.name;
      for (const k of ["style", "move"]) { const v = d[k]?.handle; if (v) (s[k] ??= {}).handle = {...v}; else if (s[k]) delete s[k].handle; }
    }
  }
  const sign = d => JSON.stringify(d, (k, v) => k === "src" ? v.length : v); // to see if anything changed. Photos are too long to compare
  const alter = (part, fn, tag) => {
    const d = slide(), was = sign(d), n = past.length, next = future; change(() => { fn(d); if (part === "handle") spreadName(d); }, tag);
    if (past.length > n && sign(d) === was) { past.pop(); future = next; lastTag = ""; undoButtons(); } // nothing changed, so there is nothing to undo
  };
  const remember = (d, part) => { if (part !== "handle" && S.editable(part)) { d.base ??= {}; d.base[part] ??= S.val(d, part); } }; // for Reset: how the words looked before you styled them
  function refresh(part) { // after a change to one part: slide, panel and bar
    redraw(); if (part === "handle") items().forEach((k, i) => k.replaceWith(item(i)));
    const h = field(part); if (h) { busy = true; drawField(h); if (ed?.where === "panel" && ed.host === h && !inBar(document.activeElement)) { if (document.activeElement !== h) h.focus(); putSel(h, ed.a, ed.b); } busy = false; }
    drawBar();
  }
  function setText(v, at, tag) { const p = ed.part; ed.a = ed.b = at; alter(p, d => S.setVal(d, p, v), tag); refresh(p); }
  const PAUSE = "type-";
  function put(text) { // the selected letters become this
    const {part, a, b} = readSel(), one = S.ONE_LINE.includes(part), v = S.val(slide(), part); text = text.replace(/\r\n?/g, "\n").replace(/\u2011/g, "-").replace(/\u00a0/g, " "); if (one) text = text.replace(/\s*\n\s*/g, " ");
    const max = {word: 18, handle: 40}[part]; if (max) text = text.slice(0, Math.max(0, max - S.plain(v).length + b - a));
    setText(S.replace(v, a, b, text), a + text.length, text.length === 1 && a === b ? PAUSE + part + cur : "");
  }
  function del(how, back) {
    let {part, a, b} = readSel(); const v = S.val(slide(), part), p = S.plain(v), only = a === b;
    if (only) {
      const pre = p.slice(0, a), post = p.slice(a), sign = back ? [...new Intl.Segmenter().segment(pre)].pop()?.segment.length || 0 : [...new Intl.Segmenter().segment(post)][0]?.segment.length || 0;
      const word = back ? (pre.match(/(?:\n|[^\S\n]*[^\s]+[^\S\n]*|[^\S\n]+)$/) || [""])[0].length : (post.match(/^(?:\n|[^\S\n]*[^\s]+|[^\S\n]+)/) || [""])[0].length;
      const line = back ? pre.length - (pre.lastIndexOf("\n") + 1) || sign : (post.indexOf("\n") < 0 ? post.length : post.indexOf("\n")) || sign;
      const n = how === "word" ? word : how === "line" ? line : sign; back ? a -= n : b += n;
    }
    if (a === b) return; setText(S.replace(v, a, b, ""), a, only && !how ? "del-" + part + cur : "");
  }
  const domText = h => blocksOf(h).map(b => leaves(b).map(l => l.nodeType === 3 ? l.data : "\n").join("")).join("\n").replace(/\u2011/g, "-").replace(/\u00a0/g, " ");
  function listen(h) {
    if (h._on) return; h._on = true;
    h.addEventListener("beforeinput", e => {
      const k = e.inputType; if (e.isComposing || k === "insertCompositionText") return; e.preventDefault(); if (!ed || ed.host !== h) return;
      if (k === "insertParagraph" || k === "insertLineBreak") return S.ONE_LINE.includes(ed.part) ? (ed.where === "slide" ? endEdit() : h.blur()) : put("\n");
      if (/^insert/.test(k)) { const x = e.data ?? e.dataTransfer?.getData("text/plain"); if (x && k !== "insertFromDrop") put(x); return; }
      if (/^delete/.test(k)) return k === "deleteByDrag" ? undefined : del(/Word/.test(k) ? "word" : /Line/.test(k) ? "line" : "", !/Forward/.test(k));
      if (k === "formatBold") return bold(); if (k === "formatItalic") return italic(); if (k === "historyUndo") return undo(); if (k === "historyRedo") return redo();
    });
    h.addEventListener("compositionstart", () => { const {part, a, b} = readSel(); if (a !== b) { const v = S.replace(S.val(slide(), part), a, b, ""); ed.a = ed.b = a; alter(part, d => S.setVal(d, part, v)); } comp = S.plain(S.val(slide(), part)); });
    h.addEventListener("compositionend", () => { // letters built from several keys, like é: read what the browser made of it
      const old = comp, now = domText(h); comp = null; if (!ed || old == null) return; let i = 0, j = 0; while (i < old.length && i < now.length && old[i] === now[i]) i++; while (j < old.length - i && j < now.length - i && old[old.length - 1 - j] === now[now.length - 1 - j]) j++;
      const add = now.slice(i, now.length - j); setText(S.replace(S.val(slide(), ed.part), i, old.length - j, add), i + add.length, PAUSE + ed.part + cur);
    });
    for (const k of ["copy", "cut"]) h.addEventListener(k, e => { const {part, a, b} = readSel(); if (a === b) return; e.preventDefault(); e.clipboardData.setData("text/plain", S.plain(S.val(slide(), part)).slice(a, b)); if (k === "cut") del("", true); });
    h.addEventListener("dragstart", e => e.preventDefault());
    h.addEventListener("keydown", e => {
      const k = e.key.toLowerCase(), mod = e.metaKey || e.ctrlKey; if (k === "escape") { e.preventDefault(); e.stopPropagation(); ed?.where === "slide" ? endEdit() : h.blur(); return; }
      if (mod && k === "z") { e.preventDefault(); e.stopPropagation(); e.shiftKey ? redo() : undo(); } else if (mod && k === "b") { e.preventDefault(); e.stopPropagation(); readSel(); bold(); } else if (mod && k === "i") { e.preventDefault(); e.stopPropagation(); readSel(); italic(); } else if (mod && k === "u") e.preventDefault();
    });
  }
  function select(part) { sel = part; drawSelection(); if (step === 3) drawPanel(); }
  function startEdit(part, where = {}) { // where = {a, b} letters, or {x, y} the point you clicked, or {all: true}
    if (!S.editable(part) || !exists(part)) return; endEdit(true); const d = slide(), p = S.plain(S.val(d, part)), L = layout();
    const fresh = p === S.NEW_BOX || (!S.BOX.test(part) && part !== "handle" && L.sample[part] && S.val(d, part) === L.sample[part] && !(L.fine || []).includes(part)), all = where.all || fresh;
    sel = part; ed = {part, where: "slide", host: null, a: all ? 0 : where.a ?? p.length, b: all ? p.length : where.b ?? p.length}; drawStage();
    if (ed && where.x !== undefined && !all) { const q = document.caretPositionFromPoint?.(where.x, where.y), n = q?.offsetNode; if (n && ed.host.contains(n)) { ed.a = ed.b = offsetOf(ed.host, n, q.offset); putSel(ed.host, ed.a, ed.b); } }
    drawBar(); if (step === 3) drawPanel();
  }
  function settle(part) { // done typing: tidy up what was left behind
    const d = slide(); if (part === "list" && /\n\s*(\n|$)|^\s*\n/.test(S.val(d, part))) { S.setVal(d, part, S.paras(S.val(d, part)).join("\n")); keep(); const h = field(part); if (h) drawField(h); }
    if (part === "next" && d.next !== undefined && !S.plain(d.next).trim()) { delete d.next; sel = null; keep(); drawList(); }
    if (part === "handle" && !S.plain(S.val(d, part)).trim()) { nameOnAll(false); sel = null; keep(); drawList(); toast("Your name is off on all slides. To get it back: “Show my name” under Layout, or Undo."); }
  }
  function nameOnAll(on) { for (const s of [...post.slides, ...(post.covers || [])]) { if (on) delete s.handle; else s.handle = false; if (!S.plain(S.val(s, "handle")).trim()) delete s.name; } }
  function endEdit(quiet) { // quiet = something else is drawn right after this
    if (!ed) return; const was = ed; ed = null; comp = null; if (was.where === "panel") { if (document.activeElement === was.host) { busy = true; was.host.blur(); busy = false; } return; }
    busy = true; getSelection().removeAllRanges(); was.host?.blur(); busy = false; settle(was.part);
    if (S.BOX.test(was.part) && !S.plain(S.val(slide(), was.part)).trim()) { const h = field(was.part); change(() => dropBox(slide(), was.part)); sel = null; h?.closest(".f").remove(); }
    if (!quiet) redraw(); // the panel stays as it is: a click may be on its way to it
  }
  $("slide").addEventListener("focusout", e => { if (busy || comp != null || !document.hasFocus() || ed?.where !== "slide" || inBar(e.relatedTarget)) return; endEdit(); });

  // ---------- extra text boxes ----------
  function dropBox(d, id) { d.extra = (d.extra || []).filter(x => x.id !== id); if (!d.extra.length) delete d.extra; for (const k of ["move", "style"]) if (d[k]) delete d[k][id]; if (d.base) { delete d.base[id]; if (!Object.keys(d.base).length) delete d.base; } }
  const newBox = () => "box" + Date.now().toString(36).slice(-5) + Math.random().toString(36).slice(2, 5);
  function addBox() {
    endEdit(true); const Z = S.SIZES[post.size], n = (slide().extra || []).length, id = newBox(); if (n >= 20) return toast("20 extra texts are the most one slide can hold.");
    const all = S.boxes(live, slide()), taken = (slide().extra || []).map(x => all[x.id]).filter(Boolean); let y = Math.round(Z.h * .22); // under the extra texts that are already there
    for (let i = 0; i < taken.length; i++) for (const q of taken) if (y < q.y + q.h + 16 && y + 60 > q.y - 16) y = Math.round(q.y + q.h + 28); if (y > Z.h - 200) y = Math.round(Z.h * .1) + n % 8 * 40;
    change(() => (slide().extra ??= []).push({id, text: S.NEW_BOX, x: 88, y, w: Math.min(620, Z.w - 176)})); redraw(); if (step === 2) drawPanel(); startEdit(id, {all: true});
  }
  $("addbox").onclick = addBox;
  // ---------- stickers, icons, logos ----------
  const newPic = () => newBox().replace("box", "pic");
  function dropPic(d, id) { d.pics = (d.pics || []).filter(x => x.id !== id); if (!d.pics.length) delete d.pics; for (const k of ["move", "style"]) if (d[k]) delete d[k][id]; }
  function addPic(what) {
    endEdit(true); const Z = S.SIZES[post.size], n = (slide().pics || []).length, id = newPic(); $("stickers").close(); if (n >= 20) return toast("20 stickers are the most one slide can hold.");
    change(() => (slide().pics ??= []).push({id, x: Math.round(Z.w - 88 - what.w - n % 4 * 40), y: Math.round(Z.h - 190 - what.h - n % 4 * 40), ...what})); redraw(); select(id);
  }
  $("stickbtn").onclick = () => {
    const K = STICKERS, d = slide(), one = pic => { const e = S.build({layout: "point", color: "white", light: 2, head: "", text: "", label: "", handle: false, page: false, arrow: false, pics: [pic]}, "feed").querySelector(".stick"); const h = el("div", {className: "cm", style: `width:${pic.w * .42}px;height:${pic.h * .42}px;overflow:visible;background:none`}); Object.assign(e.style, {left: 0, top: 0, scale: .42, transformOrigin: "0 0"}); e.style.setProperty("--fh", `'${BRAND.fonts.head}'`); h.append(e); return h; };
    $("stlist").replaceChildren(...Object.entries(K.STICKERS).map(([k, T]) => { const p = {id: "picx", sticker: k, text: T.text, x: 0, y: 0, w: T.w, h: T.h}, b = el("button", {type: "button"}, el("div", {className: "hold"}, one(p)), T.name); b.dataset.sticker = k; b.onclick = () => addPic({sticker: k, text: T.text, w: T.w, h: T.h}); return b; }));
    $("iclist").replaceChildren(...Object.entries(K.ICONS).map(([k, [name, path]]) => { const b = el("button", {type: "button"}); b.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`; b.append(name); b.dataset.icon = k; b.onclick = () => addPic({icon: k, w: 130, h: 130}); return b; }));
    $("stickers").showModal();
  };
  // a logo keeps its empty background, so it becomes a PNG
  async function readLogo(file) {
    const url = URL.createObjectURL(file), i = new Image(); try { i.src = url; await i.decode(); const w0 = i.naturalWidth || 600, h0 = i.naturalHeight || 600, svg = /svg/.test(file.type), k = svg ? 700 / Math.max(w0, h0) : Math.min(1, 900 / Math.max(w0, h0)), c = el("canvas", {width: Math.max(1, Math.round(w0 * k)), height: Math.max(1, Math.round(h0 * k))}); c.getContext("2d").drawImage(i, 0, 0, c.width, c.height); const f = 220 / Math.max(c.width, c.height); return {src: c.toDataURL("image/png"), w: Math.round(c.width * f), h: Math.round(c.height * f)}; } finally { URL.revokeObjectURL(url); }
  }
  $("logobtn").onclick = () => $("logo").click();
  $("logo").onchange = async e => { const f = e.target.files[0]; e.target.value = ""; if (!f) return; try { addPic({...await readLogo(f), name: f.name.replace(/\.[^.]+$/, "")}); } catch { toast("Chrome can't open this picture. Save it as PNG and try again.", 9000); } };
  $("gridbtn").onclick = () => { gridOn = !gridOn; $("gridbtn").setAttribute("aria-pressed", gridOn); drawGrid(); };
  $("snapbtn").onclick = () => { snapOn = !snapOn; $("snapbtn").setAttribute("aria-pressed", snapOn); toast(snapOn ? "On: what you drag clicks into place near a line, so things line up." : "Off: things stay exactly where you drop them.", 3000); };
  for (const b of $("tools").querySelectorAll("button")) b.onmousedown = e => e.preventDefault();

  // ---------- the bar that opens at the part you clicked ----------
  const COLORS = [["white", "White"], ["light1", "Accent"], ["light2", "Soft"], ["tint", "Light accent"], ["rule", "Light gray"], ["muted", "Gray"], ["ink", "Black"], ["dark1", "Main dark"], ["dark2", "Second dark"]];
  let barKey = "", paintBox = false;
  const range = () => ed && ed.a !== ed.b ? [ed.a, ed.b] : null; // some words are selected. Otherwise the whole part changes.
  const styleOf = (d, part) => (d.style ??= {})[part] ??= {}, tidy = (d, part) => { if (d.style?.[part] && !Object.keys(d.style[part]).length) delete d.style[part]; };
  const lettersNow = () => { const ls = S.letters(S.val(slide(), sel)), r = range(); return (r ? ls.slice(...r) : ls).filter(x => x.t.trim()); };
  const strip = (d, part, st) => { const v = S.val(d, part), w = S.format(v, 0, 1e6, st); if (w !== v) S.setVal(d, part, w); };
  const isBold = () => { const base = S.baseBold(slide(), sel), ls = lettersNow(); return S.editable(sel) && ls.length ? ls.every(x => x.b ?? base) : base; };
  function bold() {
    const part = sel, r = range(), on = !isBold(), v = S.val(slide(), part);
    alter(part, d => { remember(d, part); if (r) S.setVal(d, part, S.format(v, ...r, {b: on === S.baseBold(d, part) ? undefined : on})); else { strip(d, part, {b: undefined}); if (part === "word") S.setVal(d, part, S.format(S.val(d, part), 0, 1e6, {b: on ? undefined : false})); else { delete styleOf(d, part).bold; if (S.baseBold(d, part) !== on) styleOf(d, part).bold = on; tidy(d, part); } } }); refresh(part);
  }
  const baseItalic = d => !!S.look(d, sel).italic, isItalic = () => { const base = baseItalic(slide()), ls = lettersNow(); return S.editable(sel) && ls.length ? ls.every(x => x.i ?? base) : base; };
  function italic() {
    const part = sel, r = range(), on = !isItalic();
    alter(part, d => { remember(d, part); if (r) return S.setVal(d, part, S.format(S.val(d, part), ...r, {i: on === baseItalic(d) ? undefined : on})); strip(d, part, {i: undefined}); if (part === "word") { if (on) S.setVal(d, part, S.format(S.val(d, part), 0, 1e6, {i: true})); return; } if (on) styleOf(d, part).italic = true; else if (d.style?.[part]) { delete d.style[part].italic; tidy(d, part); } }); refresh(part);
  }
  function resize(dir) {
    const part = sel, r = range(), near = z => Math.abs(z - 1) < .06 ? 1 : Math.round(z * 100) / 100;
    alter(part, d => {
      if (r) { remember(d, part); let v = S.val(d, part); const ls = S.letters(v); for (let i = r[0]; i < r[1]; i++) if (ls[i] && ls[i].t !== "\n") { const z = near(within((ls[i].z || 1) + dir * .1, .4, 3)); z === 1 ? delete ls[i].z : ls[i].z = z; } S.setVal(d, part, S.write(ls)); }
      else setMove(part, {k: near(within(S.move(d, part).k + dir * .1, .4, 4))});
    }, "size" + part + cur + (r || "")); refresh(part);
  }
  function paint(c, tag) {
    const part = sel, r = range();
    alter(part, d => {
      if (paintBox && ["prompt", "word"].includes(part)) { const h = Object.hasOwn(B.backgrounds, c) ? c : S.hex(c); d.boxColor = h; return; }
      remember(d, part);
      if (r) S.setVal(d, part, S.format(S.val(d, part), ...r, {c})); else { if (S.editable(part)) strip(d, part, {c: undefined}); styleOf(d, part).color = c; }
    }, tag); refresh(part);
  }
  // the exact size of the letters. fitPx looks for the size step that gives this many pixels on this slide.
  const ratio = () => { const r = range(), l = r && lettersNow()[0]; return l?.z || 1; }, pxNow = () => (S.sizeOf(slide(), sel, post.size) || 0) * ratio();
  function fitPx(d, part, px) { for (let i = 0; i < 5; i++) { const now = S.sizeOf(d, part, post.size); if (!now || Math.abs(now - px) < .2) return; const k = Math.round(within(S.move(d, part).k * px / now, .3, 4) * 1e4) / 1e4, m = {x: 0, y: 0, ...d.move?.[part], k}; (d.move ??= {})[part] = m; if (!m.x && !m.y && !m.w && m.top === undefined && Math.abs(k - 1) < .002) delete d.move[part]; } }
  function exact(px) {
    const part = sel, r = range();
    alter(part, d => { if (!r) return fitPx(d, part, px); remember(d, part); const z = Math.round(within(px / S.sizeOf(d, part, post.size), .4, 3) * 1e3) / 1e3, ls = S.letters(S.val(d, part)); for (let i = r[0]; i < r[1]; i++) if (ls[i] && ls[i].t !== "\n") z === 1 ? delete ls[i].z : ls[i].z = z; S.setVal(d, part, S.write(ls)); }); refresh(part); drawList(); drawCheck();
  }
  const line = a => alter(sel, d => { if ((S.look(d, sel).align || "left") !== a) styleOf(d, sel).align = a; });
  function resetPart() {
    const part = sel, r = range();
    alter(part, d => { const was = d.base?.[part]; if (r) { if (part === "handle") S.setVal(d, part, S.format(S.val(d, part), ...r, {b: undefined, i: undefined, c: undefined, z: undefined})); else if (was !== undefined) S.setVal(d, part, S.restyle(S.val(d, part), was, ...r)); return; } if (part === "handle") delete d.name; else if (was !== undefined) { S.setVal(d, part, S.restyle(S.val(d, part), was)); delete d.base[part]; if (!Object.keys(d.base).length) delete d.base; } if (d.style) delete d.style[part]; if (d.move) delete d.move[part]; if (["prompt", "word"].includes(part)) delete d.boxColor; if (part === "sign") delete d.signColor; });
    if (ed) ed.b = Math.min(ed.b, S.plain(S.val(slide(), part)).length); if (ed) ed.a = Math.min(ed.a, ed.b); refresh(part); if (step === 3) drawPanel();
  }
  const emptyBox = () => S.BOX.test(sel) && !S.plain(S.val(slide(), sel)).trim() && (toast("Write something in this text box first.", 4000), true);
  function onAll() { // the look of this part goes to the same part on every slide. An extra text box is copied to every slide.
    if (emptyBox()) return; const part = sel, d = slide(), from = S.boxOf(d, part) || S.picOf(d, part), list = S.PIC.test(part) ? "pics" : "extra", px = from || ["photo", "arrow", "sign"].includes(part) ? null : S.sizeOf(d, part, post.size), mine = role(cur), place = from || ["label", "page", "arrow"].includes(part); let n = 0;
    change(() => { for (const s of [...post.slides, ...(post.covers || [])]) if (s !== d) {
      if (from) { s[list] = [...(s[list] || []).filter(x => x.id !== part), {...from}]; } else if (!["page", "arrow"].includes(part) && !(part === "next" ? s.next !== undefined : S.LAYOUTS[s.layout].fields.includes(part))) continue;
      const st = d.style?.[part], m = d.move?.[part]; if (st) (s.style ??= {})[part] = {...st}; else if (s.style) delete s.style[part];
      if (m || s.move?.[part]) { const to = {x: 0, y: 0, k: 1, ...s.move?.[part]}; to.k = m?.k || 1; if (place) Object.assign(to, {x: m?.x || 0, y: m?.y || 0}); if (m?.w) to.w = m.w; else delete to.w; (s.move ??= {})[part] = to; }
      if (["prompt", "word"].includes(part)) { if (d.boxColor) s.boxColor = d.boxColor; else delete s.boxColor; } if (px && !["label", "page", "handle"].includes(part) && post.slides.includes(s) && role(post.slides.indexOf(s)) === mine) fitPx(s, part, px); if (post.slides.includes(s)) n++; } });
    drawList(); refresh(part); toast(n ? from ? `This is now on all ${post.slides.length} slides.` : `Same look on ${n} other slide${n === 1 ? "" : "s"}.` : "No other slide has this part.", 4000);
  }
  function copyPic() { const d = slide(), x = S.picOf(d, sel), old = sel, id = newPic(); if (!x || d.pics.length >= 20) return; change(() => { d.pics.push({...x, id, x: x.x - 40, y: x.y + 60}); if (d.style?.[old]) d.style[id] = {...d.style[old]}; if (d.move?.[old]) d.move[id] = {...d.move[old]}; }); redraw(); select(id); }
  function copyBox() { if (emptyBox()) return; const d = slide(), x = S.boxOf(d, sel), id = newBox(), old = sel; if (!x) return; if (d.extra.length >= 20) return toast("20 extra texts are the most one slide can hold."); endEdit(true); change(() => { d.extra.push({...x, id, x: x.x + 40, y: x.y + 60}); if (d.style?.[old]) d.style[id] = {...d.style[old]}; if (d.move?.[old]) d.move[id] = {...d.move[old]}; }); redraw(); if (step === 2) drawPanel(); select(id); }
  function removePart() {
    const part = sel, r = range(); if (!part) return; if (r) return setText(S.replace(S.val(slide(), part), ...r, ""), r[0]); ed = null; // some words selected: only those go
    if (part === "photo") { if (slide().photo) change(() => delete slide().photo); }
    else if (part === "handle") { change(() => nameOnAll(false)); drawList(); }
    else change(() => { const d = slide(); if (S.BOX.test(part)) dropBox(d, part); else if (S.PIC.test(part)) dropPic(d, part); else if (["page", "arrow"].includes(part)) d[part] = false; else if (part === "next") delete d.next; else d[part] = ""; });
    sel = null; redraw(); drawPanel(); toast(part === "handle" ? "Your name is off on all slides. Undo brings it back, or tick “Show my name” under Layout." : `${S.partName(part)} removed. Undo brings it back.`, 5000);
  }
  const elsewhere = part => S.PIC.test(part) ? post.slides.some(s => s !== slide() && S.picOf(s, part)) : S.BOX.test(part) ? post.slides.some(s => s !== slide() && S.boxOf(s, part)) : ["page", "arrow"].includes(part) && post.slides.length > 1;
  function removeAll() { const part = sel; ed = null; change(() => { for (const s of [...post.slides, ...(post.covers || [])]) S.PIC.test(part) ? dropPic(s, part) : S.BOX.test(part) ? dropBox(s, part) : s[part] = false; }); sel = null; drawList(); redraw(); drawPanel(); toast(`${S.partName(part)} removed from all slides. Undo brings it back.`, 5000); }
  const ALIGN = {left: "M3 5h18M3 10h11M3 15h18M3 20h11", center: "M3 5h18M7 10h10M3 15h18M7 20h10", right: "M3 5h18M10 10h11M3 15h18M10 20h11"};
  function drawBar() {
    const bar = $("bar"), part = sel; if (!part || !selBox || $("slide").classList.contains("moving")) { bar.style.display = "none"; barKey = ""; return; }
    const text = S.editable(part), boxy = ["prompt", "word"].includes(part), key = [part, cur, boxy && paintBox, part === "prompt" && S.isPlain(slide()), !!slide().photo, elsewhere(part)].join(); if (!boxy) paintBox = false;
    if (key !== barKey) {
      barKey = key; const b = (t, fn, id, title) => { const x = btn(t, fn, {id: "bar-" + id, title: title || ""}); x.onmousedown = e => e.preventDefault(); return x; };
      const one = el("div", {className: "one"}), two = el("div", {className: "two"});
      if (part === "photo") two.append(b(slide().photo ? "Pick another photo" : "Pick a photo", () => $("pic").click(), "pic"), ...(slide().photo ? [b("Remove", removePart, "remove")] : []));
      else {
        if (part === "sign") one.append(el("span", {className: "small"}, "Type to change it")); if (text || part === "page") one.append(b("Bold", bold, "bold")); if (text) one.append(b("Italic", italic, "italic")); one.append(b("A−", () => resize(-1), "smaller", "Smaller"), b("A+", () => resize(1), "bigger", "Bigger"));
        if (!["arrow", "photo"].includes(part) && !S.PIC.test(part) && !(part === "sign" && !S.sizeOf(slide(), part, post.size))) { const z = el("input", {type: "number", id: "bar-px", className: "px", min: 10, max: 600, step: 1, title: "Exact letter size in pixels. Type a number and press Enter."}); z.setAttribute("aria-label", "Letter size"); const go = () => { const n = +z.value; if (n >= 10 && n !== Math.round(pxNow())) exact(n); }; z.onchange = go; z.onkeydown = e => { e.stopPropagation(); if (e.key === "Enter") { e.preventDefault(); go(); z.blur(); } }; one.append(el("label", {className: "pxl"}, z, "px")); }
        if (S.picOf(slide(), part)?.sticker) { const t = el("input", {type: "text", id: "bar-say", className: "say", maxLength: 40, value: S.picOf(slide(), part).text, title: "The words on the sticker"}); t.setAttribute("aria-label", "Words on the sticker"); t.onkeydown = e => { e.stopPropagation(); if (e.key === "Enter") t.blur(); }; t.oninput = () => { alter(part, d => S.picOf(d, part).text = t.value, "say" + part + cur); redraw(); }; one.prepend(t); }
        if (boxy && !(part === "prompt" && S.isPlain(slide()))) one.append(el("u"), b("Text", () => { paintBox = false; drawBar(); }, "paint-text", "The colors change the text"), b("Box", () => { paintBox = true; drawBar(); }, "paint-box", "The colors change the box")); one.append(el("u"));
        for (const [c, name] of S.picOf(slide(), part)?.src ? [] : COLORS) { const x = b("", () => paint(c), "c-" + c, name); x.className = "dot"; x.dataset.c = c; x.style.background = B.palette[c]; x.setAttribute("aria-label", name); one.append(x); }
        const w = el("input", {type: "color", id: "bar-any", value: "#1f4a3a", title: "Any other color"}); w.setAttribute("aria-label", "Any other color"); w.oninput = () => paint(w.value, "wheel" + part + cur); w.onchange = () => { lastTag = ""; if (ed) { w.blur(); refresh(part); } }; if (!S.picOf(slide(), part)?.src) one.append(el("label", {className: "dot any", title: "Any other color"}, "+", w));
        if (text && widthable(part)) { one.append(el("u")); for (const a in ALIGN) { const x = b("", () => { line(a); refresh(part); }, a, {left: "Left", center: "Middle", right: "Right"}[a]); x.className = "pic"; x.setAttribute("aria-label", x.title); x.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="${ALIGN[a]}"/></svg>`; one.append(x); } }
        if (part === "prompt") two.append(b(S.isPlain(slide()) ? "Put it in a box" : "Take the box away", () => { const on = S.isPlain(slide()); barKey = ""; alter(part, d => d.boxed = on); refresh(part); }, "boxed")); if (post.slides.length > 1 && part !== "handle") two.append(b(S.BOX.test(part) || S.PIC.test(part) ? "Put on all slides" : "Use on all slides", onAll, "all"));
        if (part === "handle") two.append(el("span", {className: "small"}, "Changes on all slides")); if (S.BOX.test(part)) two.append(b("Make a copy", copyBox, "copy")); if (S.PIC.test(part)) two.append(b("Make a copy", copyPic, "copy")); two.append(b("Reset", resetPart, "reset", "Back to how it was before you changed it"), b("Remove", removePart, "remove"), ...(elsewhere(part) ? [b("Remove on all slides", removeAll, "remove-all")] : []));
      }
      bar.replaceChildren(...[one, two].filter(x => x.childNodes.length));
    }
    if (part !== "photo") {
      if ($("bar-px") && document.activeElement !== $("bar-px")) $("bar-px").value = Math.round(pxNow()) || ""; $("bar-bold")?.setAttribute("aria-pressed", isBold()); $("bar-italic")?.setAttribute("aria-pressed", isItalic()); $("bar-paint-text")?.setAttribute("aria-pressed", !paintBox); $("bar-paint-box")?.setAttribute("aria-pressed", paintBox);
      const d = slide(), base = S.look(d, part).color, ls = text ? lettersNow() : [], same = ls.length ? ls.every(x => x.c === ls[0].c) ? ls[0].c || base : null : base, now = paintBox ? d.boxColor || B.chat.box : same;
      bar.querySelectorAll("[data-c]").forEach(x => x.setAttribute("aria-pressed", !!now && (now === x.dataset.c || S.hex(now) === S.hex(x.dataset.c)))); bar.querySelector(".any")?.classList.toggle("on", S.HEX.test(now || "") && !COLORS.some(([c]) => S.hex(c).toLowerCase() === now.toLowerCase()));
      for (const a in ALIGN) $("bar-" + a)?.setAttribute("aria-pressed", (S.look(d, part).align || "left") === a);
    }
    bar.style.display = "block"; const W = $("stage").clientWidth, H = $("stage").clientHeight, w = bar.offsetWidth, h = bar.offsetHeight, above = selBox.y - h - 14, below = selBox.b + (ed?.where === "slide" ? 38 : 14);
    const left = Math.max(8, Math.min(W - w - 8, selBox.x)), S0 = $("slide"), all = S.boxes(live, slide()); // above or below: where it hides less of the slide
    const hides = y => Object.entries(all).reduce((n, [p, q]) => { if (p === part || p === "photo") return n; const a = S0.offsetLeft + q.x * scale, b = S0.offsetTop + q.y * scale; return n + Math.max(0, Math.min(left + w, a + q.w * scale) - Math.max(left, a)) * Math.max(0, Math.min(y + h, b + q.h * scale) - Math.max(y, b)); }, 0);
    const upOk = above >= 4, downOk = below + h <= H - 4; bar.style.left = left + "px"; bar.style.top = (upOk && (!downOk || hides(above) <= hides(below) * 1.2 + 200) ? above : downOk ? below : upOk ? above : Math.max(4, H - h - 50)) + "px";
  }
  function drawCheck() {
    const w = warnings[cur] = checkOne(cur), real = w.filter(m => !unfinished(m)), m = real[0] || w[0];
    $("check").replaceChildren(el("span", {className: real.length ? "warn" : ""}, m ? m + (w.length > 1 && real.length > 1 ? " " + real[1] : "") : "Looks good. Click a part to change or move it."));
  }
  function redraw() { drawStage(); drawCheck(); drawThumb(); }           // one slide changed
  function draw() { cur = Math.min(cur, post.slides.length - 1); drawList(); drawStage(); drawCheck(); drawPanel(); }
  function drawPanel() { step === 2 ? drawWords() : drawLook(); const last = cur === post.slides.length - 1; $("next").textContent = step === 3 ? "Next: the text →" : last ? "Next: preview →" : `Next: slide ${cur + 2}${role(cur + 1) === "end" ? ", the ending" : ""} →`; }
  $("next").onclick = () => { if (step === 3) { cur = 0; go(2); return focusWords(); } if (cur === post.slides.length - 1) return go(4); show(cur + 1); drawListPlace(); focusWords(); };
  const drawListPlace = () => items()[cur]?.scrollIntoView({block: "nearest"});

  // ---------- Text ----------
  const FIELDS = {head: ["Headline", ""], sign: ["Big sign", "a number or an arrow"], word: ["Word to comment", "short, in capitals"], text: ["Text", ""], prompt: ["Prompt", "people can copy it"], box: ["Title of the box", "if it isn't a prompt"], list: ["List", "one point per line"], after: ["Last line", "optional"], label: ["Small line at the top", "series or topic"]};
  const TITLES = {cover: "Make people stop", main: "Give one idea", end: "Say what to do next", single: "Put it all on one picture"};
  function focusWords() { const i = $("words").querySelector("[data-field]"); if (i) { i.focus(); if (i.classList.contains("rich") && ed?.host === i) { const n = S.plain(S.val(slide(), ed.part)).length; putSel(i, n, n); } } }
  function head(title, sub, r = role(cur)) { return [el("div", {className: "kick"}, r === "single" ? "One picture" : `Slide ${cur + 1} of ${post.slides.length} · ${GROUPS[r][0]}`), el("h2", {}, title), el("p", {className: "sub"}, sub)]; }
  function photoBlock(d) { return btn(d.photo ? "Pick another photo, or drop it here" : "Drop a photo here, or click to pick one", () => $("pic").click(), {className: "drop"}); }
  function drawWords() {
    const d = slide(), L = layout(), r = role(cur), out = head(TITLES[r], L.help);
    if (cur === 0 && post.covers?.length) out.push(el("div", {id: "covers"}, el("b", {}, "Other covers "), el("span", {className: "small"}, "click one to swap it"), el("div", {className: "set"}, ...post.covers.map((c, n) => { const b = btn("", () => { change(() => { const old = post.slides[0]; post.slides[0] = post.covers[n]; post.covers = post.covers.map((x, k) => k === n ? old : x); }); draw(); }); b.setAttribute("aria-label", "Use this cover: " + S.val(c, "head")); b.append(mini(c, 68, {n: 1, of: post.slides.length})); return b; }))));
    if (L.photo) out.push(photoBlock(d));
    const richField = (f, name, hint, first) => {
      const h = el("div", {className: "rich", contentEditable: "true", spellcheck: false}); h.dataset.field = f; h.dataset.ln = ""; h.dataset.at = 0; h.setAttribute("role", "textbox"); h.setAttribute("aria-label", name); h.setAttribute("aria-multiline", !S.ONE_LINE.includes(f)); drawField(h); listen(h);
      h.onfocus = () => { if (busy || ed?.host === h) return; endEdit(true); const p = S.plain(S.val(slide(), f)), fresh = p === S.NEW_BOX || (S.val(slide(), f) === L.sample[f] && !(L.fine || []).includes(f)); ed = {part: f, where: "panel", host: h, a: 0, b: 0}; sel = f; drawStage(); setTimeout(() => { if (ed?.host !== h) return; if (fresh) putSel(h, 0, p.length); readSel(); drawBar(); }); };
      h.onblur = e => { if (busy || comp != null || !document.hasFocus() || ed?.host !== h || inBar(e.relatedTarget)) return; ed = null; settle(f); redraw(); };
      return el("div", {className: "f" + (first ? " first" : "")}, el("b", {}, name), hint ? el("small", {}, hint) : null, h);
    };
    Object.keys(FIELDS).filter(f => L.fields.includes(f)).forEach((f, n) => {
      const [name, hint] = FIELDS[f], note = L.sample[f] === "" ? (f === "box" ? hint : "optional") : hint;
      if (f === "sign") {
        const i = el("input", {type: "text", value: S.val(d, f)}); i.dataset.field = f; i.maxLength = 4;
        i.oninput = () => { change(() => typeNr(i.value), "type-" + f + cur); redraw(); }; i.onchange = () => { drawList(); }; i.onfocus = () => { endEdit(true); sel = f; drawSelection(); };
        out.push(el("label", {className: "f" + (n ? "" : " first")}, name, note ? el("small", {}, note) : null, i));
      } else out.push(richField(f, name, note, !n));
      if (f === "sign") out.push(el("div", {className: "under"}, btn("Use an arrow →", () => { change(() => d.sign = "→"); redraw(); drawPanel(); }, {className: "link"})));
      if (f === "label") out.push(el("div", {className: "under"}, ...B.labels.map(x => btn(x, () => { change(() => d.label = x); refresh("label"); }, {className: "link"}))));
      if (f === "head") out.push(el("div", {className: "under"}, btn("Need an idea? Ask Claude", () => openIdeas("slide"), {className: "link idea"})));
    });
    if (d.next !== undefined) out.push(richField("next", "Line to the next slide", "comes with an arrow"));
    (d.extra || []).forEach((x, i) => out.push(richField(x.id, d.extra.length > 1 ? `Extra text ${i + 1}` : "Extra text", "")));
    out.push(el("div", {className: "under", style: "margin-top:14px"}, btn("+ Add a text box", addBox, {className: "link", id: "addbox2"})));
    if (r !== "single") out.push(el("div", {className: "under", style: "margin-top:18px"}, L.kind !== "onepager" && r !== "cover" ? btn("Duplicate this slide", duplicate, {className: "link", id: "copy"}) : null, r !== "cover" ? btn("Delete this slide", remove, {className: "link", id: "del"}) : null));
    const same = $("words").dataset.of === post.id + cur, top = $("words").scrollTop; $("words").dataset.of = post.id + cur; $("words").replaceChildren(...out); $("words").scrollTop = same ? top : 0;
  }
  // a number typed by hand: the ones after it count on from there
  function typeNr(v) { const d = slide(), was = S.numbered(d), ok = S.inOrder(post.slides); d.sign = v; if (was && S.numbered(d)) { d.own = true; if (ok) S.renumber(post.slides, S.firstNr(post.slides)); } else delete d.own; }
  // ---------- Layout ----------
  function drawLook() {
    const d = slide(), L = layout(), n = post.slides.length, names = Object.keys(B.backgrounds), out = [];
    const swatches = (field, little, list, auto, now) => { // now = the color it has when nothing was picked
      const w = el("div", {className: "sw" + (little ? " little" : "")}); w.dataset.swatch = field;
      if (auto) { const a = btn("Auto", () => { change(() => delete d[field]); redraw(); drawPanel(); }, {className: "auto"}); a.setAttribute("aria-pressed", !d[field]); w.append(a); }
      list.forEach(c => { const b = el("button", {type: "button", title: B.backgrounds[c].name}); b.setAttribute("aria-label", B.backgrounds[c].name); b.style.background = B.palette[c]; b.setAttribute("aria-pressed", (d[field] || now) === c); b.onclick = () => { change(() => d[field] = c); redraw(); drawPanel(); }; w.append(b); });
      return w;
    };
    if (sel && sel !== "photo") { // the thing you clicked comes first
      const r = el("input", {type: "range", min: .4, max: 4, step: .02, value: S.move(d, sel).k || 1, id: "partsize"}); r.setAttribute("aria-label", "Size"); r.oninput = () => { alter(sel, () => setMove(sel, {k: +r.value}), "size-" + sel + cur); refresh(sel); };
      out.push(el("div", {className: "picked"}, el("h3", {}, S.partName(sel)), el("div", {className: "small"}, "Drag it on the slide. Make it bigger or smaller here:"), r, el("div", {className: "under"}, btn("Put it back", () => { alter(sel, () => { if (d.move) delete d.move[sel]; }); refresh(sel); drawPanel(); }, {className: "link", id: "putback"}))));
    }
    out.push(el("div", {className: "kick"}, n > 1 ? `Slide ${cur + 1} of ${n} · ${GROUPS[role(cur)][0]}` : "One picture"), el("h2", {}, "Pick the slide type"), el("div", {className: "type"}, el("span", {}, "Now: ", el("b", {}, L.name)), btn("Change", () => choose(role(cur), false), {className: "link", id: "changetype"})), ...designBlock(), el("div", {className: "block"}), el("h2", {}, "Pick your colors"), el("p", {className: "sub"}, n > 1 ? "For the whole carousel. You can still change a single slide below." : "Choose the main color of your picture."));
    if (n > 1) {
      const at = i => role(i) === "single" ? "cover" : role(i), pick = [0, post.slides.findIndex((_, i) => at(i) === "main"), post.slides.findIndex((_, i) => at(i) === "end")].filter(i => i >= 0);
      out.push(el("div", {id: "looks"}, ...B.looks.map(k => {
        const b = el("button", {type: "button"}, el("div", {className: "set"}, ...pick.map(i => mini({...post.slides[i], color: k[at(i)], duo: k.duo, photo: post.slides[i].photo}, 42, pageOf(i), post.size))), k.name);
        b.setAttribute("aria-pressed", post.slides.every((s, i) => s.color === k[at(i)] && s.duo === k.duo)); b.onclick = () => { change(() => { post.slides.forEach((s, i) => { s.color = k[at(i)]; }); for (const s of [...post.slides, ...(post.covers || [])]) if (k.duo) s.duo = k.duo; else delete s.duo; }); draw(); }; return b;
      })));
    }
    out.push(sizeBlock(n), ...(n > 2 ? [exactBlock()] : []), special(n), el("div", {className: "block"}, n > 1 ? el("h3", {}, `Only slide ${cur + 1}`) : null, swatches("color", false, names)));
    if (L.photo) {
      const kids = [el("h3", {}, "Photo")];
      if (d.photo) { const z = el("input", {type: "range", min: 1, max: 4, step: .02, value: d.photo.zoom || 1, id: "zoom"}); z.setAttribute("aria-label", "Zoom"); z.oninput = () => { change(() => d.photo.zoom = +z.value, "zoom" + cur); redraw(); }; kids.push(el("div", {className: "small"}, "Drag the photo on the slide to choose what people see. Zoom in here:"), z, el("div", {className: "under"}, btn("Remove the photo", () => { change(() => delete d.photo); redraw(); drawPanel(); }, {className: "link"}))); }
      else kids.push(photoBlock(d)); out.push(el("div", {className: "block"}, ...kids));
    }
    const tick = (f, t, on) => { const c = el("input", {type: "checkbox", checked: on}); c.dataset.tick = f; c.onchange = () => { change(() => { if (f === "handle") nameOnAll(c.checked); else d[f] = c.checked; }); if (f === "handle") drawList(); redraw(); }; return el("label", {className: "tick"}, c, t); };
    const more = [tick("handle", "Show my name", d.handle !== false)]; if (n > 1 && post.size === "feed") more.push(tick("page", "Show the page number", d.page !== false), tick("arrow", "Show the arrow", S.hasArrow(d, post.size, pageOf(cur)))); if (S.isLight(d, post.size) && !L.photo) more.push(tick("low", "Words at the bottom of the slide", S.isLow(d)));
    if (L.fields.includes("sign") || L.kind === "onepager" || L.icon) more.push(el("div", {className: "small", style: "margin-top:14px"}, L.kind === "onepager" ? "Color of the sign and numbers" : "Color of the big sign"), swatches("signColor", true, names.filter(c => c !== d.color), true));
    if (L.fields.includes("prompt") || L.fields.includes("word")) more.push(el("div", {className: "small", style: "margin-top:14px"}, "Color of the box"), S.isField(d) ? swatches("boxColor", true, ["white", ...names.filter(c => c !== d.color && c !== "white")], false, B.chat.box) : swatches("boxColor", true, names.filter(c => c !== d.color && c !== "white"), true));
    if (S.isField(d)) for (const [f, name] of [["model", "Model under every prompt"], ["folder", "Folder under every prompt"]]) { // the same on all slides
      const i = el("input", {type: "text", value: d[f] ?? B.chat[f], maxLength: 24}); i.dataset.chat = f;
      i.oninput = () => { change(() => post.slides.forEach(s => { if (S.LAYOUTS[s.layout].fields.includes("prompt")) s[f] = i.value; }), "chat-" + f); redraw(); };
      more.push(el("label", {className: "f"}, name, el("small", {}, "empty means not shown"), i));
    }
    const mains = role(cur) === "main", tools = el("div", {className: "tools"});
    if (mains) tools.append(btn("Move earlier", () => reorder(cur, cur - 1), {disabled: cur === 1}), btn("Move later", () => reorder(cur, cur + chain(cur)), {disabled: !post.slides[cur + chain(cur)] || role(cur + chain(cur)) !== "main"}));
    tools.append(btn("Put everything back", () => { change(() => { delete d.move; delete d.signColor; delete d.boxColor; if (d.photo) Object.assign(d.photo, {x: .5, y: .5, zoom: 1}); }); sel = null; redraw(); drawPanel(); }, {id: "reset", title: "Moves every part of this slide back to its place. Words, photo and color stay."}), btn("Download this slide", one, {id: "one"})); more.push(tools);
    const det = el("details", {open: moreOpen}, el("summary", {}, "More options for this slide"), ...more); det.ontoggle = () => moreOpen = det.open;
    out.push(el("div", {className: "block"}, det)); const top = $("look").scrollTop; $("look").replaceChildren(...out); $("look").scrollTop = sel ? 0 : top;
  }

  // one size for the words on every slide
  function sizeBlock(n) {
    const say = () => Math.round((slide().scale || 1) * 100) + "%", now = el("span", {className: "small"}, say()), r = el("input", {type: "range", min: .7, max: 1.2, step: .05, value: slide().scale || 1, id: "allsize"}); r.setAttribute("aria-label", "Size of all words");
    r.oninput = () => { change(() => post.slides.forEach(s => s.scale = +r.value), "allsize"); now.textContent = say(); redraw(); }; r.onchange = () => { drawList(); drawCheck(); };
    return el("div", {className: "block"}, el("h3", {}, n > 1 ? "Size of the words, all slides" : "Size of the words"), r, now, el("div", {className: "small"}, "For one part or a few words: click them on the slide."));
  }
  // the same letter size on every slide of the main part, as a number
  function exactBlock() {
    const mains = post.slides.filter((s, i) => role(i) === "main"), grid = el("div", {id: "sizes"});
    for (const [p, name] of [["head", "Headlines"], ["text", "Text"], ["prompt", "Prompts"]]) {
      const has = mains.filter(s => S.LAYOUTS[s.layout].fields.includes(p) && S.sizeOf(s, p, post.size)), zs = has.map(s => Math.round(S.sizeOf(s, p, post.size))); if (!zs.length) continue; const lo = Math.min(...zs), hi = Math.max(...zs), same = hi - lo <= 2;
      const i = el("input", {type: "number", min: 10, max: 300, value: Math.round(S.common(zs))}); i.dataset.size = p; i.setAttribute("aria-label", name); const go = () => { const px = +i.value; if (!(px >= 10)) return; change(() => has.forEach(s => fitPx(s, p, px))); draw(); };
      i.onkeydown = e => { if (e.key === "Enter") go(); }; const b = btn("Same on all", go, {className: "link"}); b.dataset.same = p;
      grid.append(el("span", {}, name + " ", el("small", {className: same ? "" : "off"}, same ? "all the same" : `now ${lo} to ${hi}`)), i, b);
    }
    return el("div", {className: "block"}, el("h3", {}, "Exact letter size, main part"), el("div", {className: "small"}, "In pixels. Type a number and click “Same on all”."), grid);
  }
  // lighter or bold, for the whole carousel. New posts start lighter. Older ones can have light = true: everything but the big covers and one-pagers
  function setDesign(light) {
    change(() => { for (const s of [...post.slides, ...(post.covers || [])]) { if (light) s.light = 2; else { if (S.isPlain(s) && s.boxed === undefined) s.boxed = false; delete s.light; } } }); draw();
  }
  function designBlock() {
    const now = !!slide().light, at = Math.max(0, post.slides.findIndex(s => S.numbered(s))), show = [...new Set([0, at])];
    return [el("div", {className: "block"}), el("h2", {}, "Pick your design"), el("div", {id: "design"}, ...[[true, "Lighter", "More white space, smaller letters"], [false, "Bold", "Big letters and numbers"]].map(([on, name, note]) => {
      const b = el("button", {type: "button"}, el("div", {className: "set"}, ...show.map(i => { const d = {...post.slides[i]}; if (on) d.light ||= 2; else delete d.light; return mini(d, 62, pageOf(i), post.size); })), name, el("span", {className: "small"}, note));
      b.dataset.design = on ? "light" : "bold"; b.setAttribute("aria-pressed", on === now); b.onclick = () => { if (on !== !!slide().light) setDesign(on); }; return b;
    }))];
  }
  // a special edition: a free color for the background or the letters. The brand colors stay the normal way.
  const FREE = ["color", "headColor", "textColor"], isFree = s => S.HEX.test(s.color) || s.headColor || s.textColor;
  function special(n) {
    const goal = {all: n > 1 ? "All backgrounds" : "Background", ends: "Cover and ending", one: "Only this slide", head: "Headlines", text: "Other text"}; if (n === 1) { delete goal.ends; delete goal.one; } if (!goal[target]) target = "all";
    const at = i => role(i) === "cover" || role(i) === "end" || role(i) === "single", field = {head: "headColor", text: "textColor"}[target] || "color", hits = () => post.slides.filter((s, i) => target === "one" ? i === cur : target === "ends" ? at(i) : true);
    const now = S.hex(hits().map(s => s[field]).find(c => S.HEX.test(c)) || "") || "";
    const paint = (c, tag) => { change(() => hits().forEach(s => s[field] = c), tag); if ($("brandback")) $("brandback").disabled = false; };
    const pick = el("select", {id: "target"}, ...Object.entries(goal).map(([k, t]) => el("option", {value: k, selected: k === target}, t))); pick.onchange = () => { target = pick.value; drawPanel(); };
    const extras = el("div", {className: "sw", id: "extras"}, ...B.extras.map(x => { const b = el("button", {type: "button", title: `${x.name} ${x.hex}`}); b.setAttribute("aria-label", x.name); b.style.background = x.hex; b.setAttribute("aria-pressed", now.toLowerCase() === x.hex.toLowerCase()); b.onclick = () => { paint(x.hex); draw(); }; return b; }));
    const nr = el("input", {type: "text", id: "hex", value: now, placeholder: "#1F4A3A", maxLength: 7}), wheel = el("input", {type: "color", id: "wheel", value: now || "#1f4a3a"}); wheel.setAttribute("aria-label", "Pick a color"); nr.setAttribute("aria-label", "Color number");
    nr.oninput = () => { const c = "#" + nr.value.trim().replace(/^#/, ""); if (S.HEX.test(c)) { paint(c, "hex"); wheel.value = c.toLowerCase(); redraw(); drawList(); } };
    nr.onblur = () => { const v = nr.value.trim(); if (v && !S.HEX.test("#" + v.replace(/^#/, ""))) toast("A color number has 6 signs after the #, like #1F4A3A."); };
    wheel.oninput = () => { paint(wheel.value, "wheel"); nr.value = wheel.value; redraw(); }; wheel.onchange = () => drawList();
    const back = btn("Back to brand colors", () => { change(() => { const k = B.looks[0]; post.slides.forEach((s, i) => { delete s.headColor; delete s.textColor; if (S.HEX.test(s.color)) s.color = k[at(i) ? (role(i) === "end" ? "end" : "cover") : "main"]; for (const f of ["signColor", "boxColor"]) if (S.HEX.test(s[f])) delete s[f]; }); }); draw(); toast("Your brand colors are back."); }, {className: "link", id: "brandback", disabled: !post.slides.some(isFree)});
    const det = el("details", {open: specialOpen || post.slides.some(isFree), id: "special"}, el("summary", {}, "Special edition: other colors"), el("label", {className: "small"}, "What gets the color?", pick), el("div", {className: "small", style: "margin-top:12px"}, "These go well with your brand colors:"), extras, el("div", {className: "small", style: "margin-top:12px"}, "Or your own color number:"), el("div", {className: "own"}, nr, wheel), el("div", {className: "under"}, back));
    det.ontoggle = () => specialOpen = det.open; return el("div", {className: "block"}, det);
  }

  // ---------- moving things on the slide (step 3), clicking into the words (step 2) ----------
  function setMove(part, m) { const d = slide(); d.move ??= {}; const old = S.move(d, part), v = d.move[part] = {...old, ...m}; if (v.top !== undefined) v.top += v.y - old.y; if (!v.w) delete v.w; if (!v.x && !v.y) delete v.top; if (!v.x && !v.y && v.k === 1 && !v.w) delete d.move[part]; }
  const at = e => { const r = $("slide").getBoundingClientRect(); return {x: (e.clientX - r.left) / scale, y: (e.clientY - r.top) / scale}; };
  function partAt(p, chosen) {
    const b = S.boxes(live, slide()), inside = (q, s = 0) => p.x >= q.x - s && p.x <= q.x + q.w + s && p.y >= q.y - s && p.y <= q.y + q.h + s;
    if (chosen && !["photo", "sign"].includes(chosen) && b[chosen] && inside(b[chosen])) return chosen;
    for (const x of [...(slide().pics || [])].reverse()) if (b[x.id] && inside(b[x.id])) return x.id;
    for (const x of [...(slide().extra || [])].reverse()) if (b[x.id] && inside(b[x.id], 8)) return x.id;
    for (const n of ["label", "handle", "page", "arrow", "next", "after", "text", "box", "prompt", "word", "list", "head", "sign", "photo"]) if (b[n] && inside(b[n], ["photo", "sign"].includes(n) ? 0 : 12)) return n;
    return null;
  }
  const within = (v, a, b) => Math.min(b, Math.max(a, v));
  // the letters themselves, without the empty room next to them: this is what has to stay on the slide
  function ink(part) { const e = live.querySelector(`[data-part="${part}"]`), b = S.boxes(live, slide())[part]; if (!e || !b || !S.editable(part)) return b; const r = document.createRange(), R = live.getBoundingClientRect(), q = leaves(e).filter(n => n.nodeType === 3 && n.data.trim()).flatMap(n => { r.selectNodeContents(n); return [...r.getClientRects()]; }); if (!q.length) return b;
    const x = Math.min(...q.map(a => a.left)), y = Math.min(...q.map(a => a.top)); return {x: (x - R.left) / scale, y: (y - R.top) / scale, w: (Math.max(...q.map(a => a.right)) - x) / scale, h: (Math.max(...q.map(a => a.bottom)) - y) / scale}; }
  const stay = (part, dx, dy) => { const q = ink(part), Z = S.SIZES[post.size]; return q ? {x: within(dx, Math.min(0, 60 - q.x - q.w), Math.max(0, Z.w - 60 - q.x)), y: within(dy, Math.min(0, 60 - q.y - q.h), Math.max(0, Z.h - 60 - q.y))} : {x: dx, y: dy}; };
  const EDGES = {x: q => [q.x, q.x + q.w / 2, q.x + q.w], y: q => [q.y, q.y + q.h / 2, q.y + q.h]};
  // which lines can a part click into? Its own place, the margins, the middle, the edges of other parts and, with the grid on, all columns and rows
  function linesFor(d, part, b0, m0) {
    const G = S.grid(post.size), all = S.boxes(live, d), n = G.rows.length - 1, x = [[G.cols[0].a, 0], [G.cx, 1], [G.cols[5].b, 2]], y = [[G.rows[0], 0], [G.cy, 1], [G.rows[n], 2]];
    if (gridOn) { G.cols.forEach(c => x.push([c.a, 0], [c.b, 2])); G.rows.forEach(r => y.push([r, 0], [r, 2])); }
    for (const p in all) if (p !== part && p !== "photo") for (const i of [0, 1, 2]) { x.push([EDGES.x(all[p])[i], i]); y.push([EDGES.y(all[p])[i], i]); }
    return {x, y, home: {x: b0.x - m0.x, y: b0.y - m0.y}};
  }
  function drag(part, e, onClick) {
    const d = slide(), p0 = at(e), m0 = {...S.move(d, part)}, ph0 = part === "photo" && d.photo ? {...d.photo} : null; if (part === "photo" && !ph0) { addEventListener("pointerup", () => onClick?.(), {once: true}); return; }
    const b0 = S.boxes(live, d)[part], q0 = ink(part), Z = S.SIZES[post.size], L = linesFor(d, part, b0, m0), catcher = e.currentTarget; let moved = false; try { catcher.setPointerCapture(e.pointerId); } catch {}
    const mv = ev => {
      const p = at(ev), dx = p.x - p0.x, dy = p.y - p0.y; if (!moved && Math.hypot(dx, dy) * scale < 4) return;
      if (!moved) { moved = true; change(() => {}); $("slide").classList.add("moving"); }
      if (ph0) {
        const fw = S.picWidth(d, post.size), fh = S.picHeight(d, post.size), q = S.photoBox(ph0, fw, fh);
        d.photo.x = fw - q.w > -1 ? .5 : within(ph0.x + dx / (fw - q.w), 0, 1); d.photo.y = fh - q.h > -1 ? .5 : within(ph0.y + dy / (fh - q.h), 0, 1);
        const n = S.photoBox(d.photo, fw, fh), i = live.querySelector(".pic img"); i.style.left = n.left + "px"; i.style.top = n.top + "px";
      } else {
        const now = {x: b0.x + within(dx, Math.min(0, 60 - q0.x - q0.w), Math.max(0, Z.w - 60 - q0.x)), y: b0.y + within(dy, Math.min(0, 60 - q0.y - q0.h), Math.max(0, Z.h - 60 - q0.y))}, hit = {};
        if (snapOn && !ev.altKey && !ev.metaKey) for (const k of ["x", "y"]) {
          const size = k === "x" ? b0.w : b0.h, reach = 6 / scale; let best = reach;
          if (Math.abs(now[k] - L.home[k]) < reach * 1.3) { now[k] = L.home[k]; hit[k] = L.home[k]; continue; }
          const from = now[k]; for (const [v, i] of L[k]) { const off = v - (from + size * i / 2); if (Math.abs(off) < best) { best = Math.abs(off); now[k] = from + off; hit[k] = v; } }
        }
        setMove(part, {x: Math.round(m0.x + now.x - b0.x), y: Math.round(m0.y + now.y - b0.y)}); if (part === "handle") spreadName(d); S.nudge(live, part, S.move(d, part)); showLines(hit.x, hit.y);
      }
      drawSelection();
    };
    const end = () => { catcher.removeEventListener("pointermove", mv); catcher.removeEventListener("pointerup", end); catcher.removeEventListener("pointercancel", end); $("slide").classList.remove("moving"); front.replaceChildren(); if (moved) { keep(); refresh(part); if (step === 3) drawPanel(); } else onClick?.(); };
    catcher.addEventListener("pointermove", mv); catcher.addEventListener("pointerup", end); catcher.addEventListener("pointercancel", end);
  }
  // one click picks a part, a drag moves it, a click on a picked text (or a double click) lets you type in it
  $("slide").addEventListener("pointerdown", e => {
    if (e.button) return; if (ed?.where === "slide" && ed.host?.contains(e.target)) return;
    const top = partAt(at(e)), part = partAt(at(e), sel); e.preventDefault(); if (ed?.where === "slide" && part === ed.part) { drag(part, e); return; }
    const had = sel; endEdit(true); if (document.activeElement !== document.body) document.activeElement.blur(); sel = had; const again = part && part === sel; if (step === 2 && live.querySelector("[contenteditable]")) redraw();
    if (part !== sel) { sel = part; if (step === 3) drawPanel(); } drawStage(true); if (!part) return;
    drag(part, e, () => { if (top !== part) { sel = top; drawSelection(); if (step === 3) drawPanel(); return; } if (part === "photo") { if (!slide().photo) $("pic").click(); } else if (again && S.editable(part)) startEdit(part, {x: e.clientX, y: e.clientY}); });
  });
  $("mover").addEventListener("pointerdown", e => { e.preventDefault(); if (sel) drag(sel, e); });
  $("slide").addEventListener("pointermove", e => { if (!e.buttons) $("slide").classList.toggle("can", !!partAt(at(e))); });
  $("slide").addEventListener("dblclick", e => {
    const p = partAt(at(e)); if (p === "photo") return $("pic").click(); if (p === "sign") { if (step !== 2) go(2); $("words").querySelector('[data-field="sign"]')?.select(); return; } if (!S.editable(p)) return;
    if (ed?.where !== "slide" || ed.part !== p) startEdit(p, {x: e.clientX, y: e.clientY}); if (!ed || ed.a !== ed.b) return;
    const t = S.plain(S.val(slide(), p)); let a = ed.a, b = ed.a; while (a > 0 && /[\p{L}\p{N}'’-]/u.test(t[a - 1])) a--; while (b < t.length && /[\p{L}\p{N}'’-]/u.test(t[b])) b++; ed.a = a; ed.b = b; putSel(ed.host, a, b); drawBar();
  });
  // the square on the corner changes the size, the bar on the side changes how wide a text runs
  function pull(id, start) {
    $(id).addEventListener("pointerdown", e => {
      e.preventDefault(); const part = sel, step1 = start(part, at(e)); let moved = false; $(id).setPointerCapture(e.pointerId);
      const mv = ev => { if (!moved) { moved = true; change(() => {}); } step1(at(ev)); if (part === "handle") spreadName(slide()); drawStage(true); const r = $("partsize"); if (r) r.value = S.move(slide(), part).k; };
      const end = () => { $(id).removeEventListener("pointermove", mv); $(id).removeEventListener("pointerup", end); $(id).removeEventListener("pointercancel", end); if (moved) { keep(); refresh(part); } };
      $(id).addEventListener("pointermove", mv); $(id).addEventListener("pointerup", end); $(id).addEventListener("pointercancel", end);
    });
  }
  pull("grip", (part, p0) => { const d = slide(), k0 = S.move(d, part).k, b = S.boxes(live, d)[part], anchor = part === "sign" ? {x: b.x + b.w / 2, y: b.y + b.h / 2} : {x: b.x, y: S.BOX.test(part) || S.PIC.test(part) || S.move(d, part).top !== undefined ? b.y : b.y + b.h}, len = p => Math.hypot(p.x - anchor.x, p.y - anchor.y), l0 = Math.max(1, len(p0)); return p => setMove(part, {k: Math.round(within(k0 * len(p) / l0, .4, 4) * 100) / 100}); });
  pull("side", (part, p0) => { const w0 = live.querySelector(`[data-part="${part}"]`).offsetWidth, tight = S.boxes(live, slide())[part].w, own = S.move(slide(), part).w || S.BOX.test(part) ? w0 : Math.min(w0, tight + 4); return p => setMove(part, {w: Math.round(within(own + p.x - p0.x, 80, S.SIZES[post.size].w))}); });
  $("stage").addEventListener("pointerdown", e => { if (e.target === $("stage") && (sel || ed)) { endEdit(true); if (document.activeElement !== document.body) document.activeElement.blur(); sel = null; draw(); } });
  addEventListener("keydown", e => {
    const a = document.activeElement, typing = a?.isContentEditable || (/^(INPUT|TEXTAREA|SELECT)$/.test(a?.tagName) && !["range", "checkbox", "color"].includes(a.type)), key = e.key.toLowerCase();
    if ((e.metaKey || e.ctrlKey) && key === "z" && (!typing || a?.dataset.field) && (step === 2 || step === 3)) { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
    if ((e.metaKey || e.ctrlKey) && key === "s") { e.preventDefault(); if (post) save(); return; }
    if (!typing && (step === 2 || step === 3) && (e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && !document.querySelector("dialog[open]") && (key === "v" || key === "c" && !String(getSelection()))) { e.preventDefault(); key === "c" ? copyOut() : pasteIn(); return; }
    if (!typing && !sel && (step === 2 || step === 3) && (e.metaKey || e.ctrlKey) && key === "a") { e.preventDefault(); return; }
    if (!typing && sel && (step === 2 || step === 3) && !document.querySelector("dialog[open]")) {
      if ((key === "backspace" || key === "delete") && a?.type !== "range") { e.preventDefault(); removePart(); return; }
      if (sel === "sign" && e.key.length === 1 && e.key !== " " && !e.metaKey && !e.ctrlKey && !e.altKey) { // the big number: just type the new one
        e.preventDefault(); const more = Date.now() - signTime < 1500; signTime = Date.now(); alter("sign", d => typeNr([...(more ? S.val(d, "sign") : "") + e.key].slice(0, 4).join("")), "type-sign" + cur); refresh("sign"); const i = $("words").querySelector('[data-field="sign"]'); if (i) i.value = S.val(slide(), "sign"); return; }
      if (key === "escape") { sel = null; draw(); return; }
      if (key === "enter" && (a === document.body || !a) && S.editable(sel)) { e.preventDefault(); startEdit(sel); return; }
      if ((e.metaKey || e.ctrlKey) && key === "a" && S.editable(sel)) { e.preventDefault(); startEdit(sel, {all: true}); return; }
      if ((e.metaKey || e.ctrlKey) && key === "b" && S.editable(sel)) { e.preventDefault(); bold(); return; }
      if ((e.metaKey || e.ctrlKey) && key === "i" && S.editable(sel)) { e.preventDefault(); italic(); return; }
    }
    const dir = {arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1]}[key]; if (!dir || typing || a?.type === "range" || document.querySelector("dialog[open]") || (step !== 2 && step !== 3)) return;
    if (sel && sel !== "photo") { e.preventDefault(); const m = S.move(slide(), sel), n = e.shiftKey ? 20 : 4, go = stay(sel, dir[0] * n, dir[1] * n); alter(sel, () => setMove(sel, {x: Math.round(m.x + go.x), y: Math.round(m.y + go.y)}), "keys" + sel + cur); refresh(sel); }
    else if (!sel && dir[0] && post.slides[cur + dir[0]]) { e.preventDefault(); show(cur + dir[0]); drawListPlace(); }
  });

  // ---------- ideas from Claude: copy a question, paste the answer, pick one ----------
  let asking = "slide";
  function openIdeas(what) {
    asking = what; $("ideashead").textContent = what === "slide" ? `Ideas for slide ${cur + 1}` : "Shorten it with Claude"; $("wishhead").textContent = what === "slide" ? "What do you have in mind? You can leave this empty" : "Your guide, article, idea or link";
    $("wish").value = what === "draft" ? $("paste").value : ""; $("answer").value = ""; $("picks").replaceChildren(); $("copyask").textContent = "Copy the question"; $("ideas").showModal(); (what === "draft" ? $("copyask") : $("wish")).focus();
  }
  $("copyask").onclick = async () => {
    const q = asking === "slide" ? W.askSlide(post, cur, S.LAYOUTS, (d, f) => S.plain(S.val(d, f)), role(cur), $("wish").value) : W.askDraft(starter(), $("wish").value, single()); let ok = true;
    try { await navigator.clipboard.writeText(q); } catch { const t = el("textarea", {value: q}); $("ideas").append(t); t.select(); ok = document.execCommand("copy"); t.remove(); }
    $("copyask").textContent = ok ? "Copied ✓ Now paste it into Claude" : "That didn't work. Try again";
  };
  $("answer").oninput = () => {
    const t = $("answer").value; if (!t.trim()) { $("picks").replaceChildren(); return; }
    if (asking === "draft") { const n = single() ? 1 : W.pieces(t).length; $("picks").replaceChildren(btn(n === 1 ? "Put it on the picture →" : `Put it on ${n} slides →`, () => { $("ideas").close(); place(t); }, {className: "big"})); return; }
    const L = layout(), opts = W.options(t, L.fields); if (!opts.length) { $("picks").replaceChildren(el("p", {className: "small"}, "I can't find an option in this text. Copy Claude's whole answer and paste it again.")); return; }
    $("picks").replaceChildren(...opts.map(o => { const b = el("button", {type: "button"}, el("b", {}, o.head || o.word || o.sign || ""), [o.word && o.head ? "Comment: " + o.word : "", o.text, o.list, o.prompt && "Prompt: " + o.prompt, o.after].filter(Boolean).join("\n"), el("em", {}, "Use this one")); b.onclick = () => { change(() => Object.assign(slide(), o)); $("ideas").close(); redraw(); drawPanel(); toast("It's on your slide. Change the words until they sound like you."); }; return b; }));
  };
  document.querySelectorAll("dialog").forEach(d => { d.querySelector("[data-close]").onclick = () => d.close(); d.addEventListener("click", e => { if (e.target === d) d.close(); }); });

  // ---------- photos ----------
  // turns any picture into a JPEG of at most 2400 pixels, the right way up, without hidden data such as the location
  async function readPhoto(file) {
    const bmp = await createImageBitmap(file, {imageOrientation: "from-image"}), k = Math.min(1, 2400 / Math.max(bmp.width, bmp.height));
    const c = el("canvas", {width: Math.round(bmp.width * k), height: Math.round(bmp.height * k)}), x = c.getContext("2d");
    x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(bmp, 0, 0, c.width, c.height);
    return {src: c.toDataURL("image/jpeg", .92), w: c.width, h: c.height, x: .5, y: .5, zoom: 1};
  }
  async function photo(file) {
    if (step !== 2 && step !== 3) { toast("Start a post first, then drop the photo on a slide."); return; }
    if (!layout().photo) { toast("This slide has no place for a photo. In Layout, click Change next to the slide type and pick one with a photo.", 9000); return; }
    let ph; try { ph = await readPhoto(file); } catch {
      toast(/hei[cf]$/i.test(file.name) ? "This is an iPhone photo in a format Chrome can't open (HEIC). In Finder, right-click it, choose Quick Actions, then Convert Image, and pick JPEG." : "Chrome can't open this picture. Save it as JPEG or PNG and try again.", 14000); return; }
    change(() => slide().photo = ph); redraw(); drawPanel();
  }
  $("pic").onchange = e => { const f = e.target.files[0]; e.target.value = ""; if (f) photo(f); };
  addEventListener("dragover", e => { e.preventDefault(); document.body.classList.add("over"); });
  addEventListener("dragleave", e => { if (!e.relatedTarget) document.body.classList.remove("over"); });
  addEventListener("drop", e => { const f = e.dataTransfer.files[0]; if (!f) return; e.preventDefault(); document.body.classList.remove("over"); /\.json$/i.test(f.name) ? open(f) : photo(f); });

  // ---------- Preview ----------
  function drawDownload() {
    checkAll(); const ids = F.possible(post), n = post.slides.length, on = () => F.chosen(post);
    $("places").replaceChildren(...ids.map(id => {
      const P = F.PLACES[id], c = el("input", {type: "checkbox", id: "place-" + id, checked: on().includes(id), disabled: ids.length === 1}); c.dataset.place = id;
      c.onchange = () => { change(() => post.places = ids.filter(x => x === id ? c.checked : on().includes(x))); drawSum(); };
      const size = F.sizeOf(post, id), cover = P.what === "cover", h = 150, w = Math.round(h * S.SIZES[size].w / S.SIZES[size].h), name = id === "picture" && post.size !== "feed" ? S.SIZES[post.size].name : P.name;
      const pics = (cover ? [post.slides[0]] : post.slides.slice(0, 3)).map((s, i) => { const b = el("button", {type: "button", title: "See it bigger"}, mini(cover ? F.asCover(s) : s, w, cover ? null : pageOf(i), size)); b.onclick = () => bigger(name, size, cover, i); return b; });
      return el("div", {className: "place"}, el("label", {}, c, el("div", {}, el("h3", {}, name), el("div", {className: "shape"}, F.shape(size)), el("div", {className: "sub"}, P.note(n)))), el("div", {className: "set"}, ...pics, !cover && n > 3 ? btn(`+ ${n - 3}`, () => bigger(name, size, false, 3), {className: "link", title: "See all slides"}) : null));
    })); drawSum();
  }
  // one slide, big, in the shape of that place
  function bigger(name, size, cover, i) {
    const n = cover ? 1 : post.slides.length, Z = S.SIZES[size], k = Math.min((innerHeight * .92 - 190) / Z.h, (innerWidth * .8 - 60) / Z.w); i = (i + n) % n;
    $("bighead").textContent = name + (n > 1 ? `, slide ${i + 1} of ${n}` : ""); $("bigsub").textContent = F.shape(size); $("bigpic").replaceChildren(mini(cover ? F.asCover(post.slides[0]) : post.slides[i], Math.round(Z.w * k), cover ? null : pageOf(i), size));
    $("bigback").hidden = $("bignext").hidden = n < 2; $("bigback").onclick = () => bigger(name, size, cover, i - 1); $("bignext").onclick = () => bigger(name, size, cover, i + 1); if (!$("big").open) $("big").showModal();
  }
  function problems() {
    const out = warnings.flatMap((w, i) => w.map(m => ({i, m: `${post.slides.length > 1 ? `Slide ${i + 1}: ` : ""}${m}`})));
    for (const id of F.chosen(post)) if (F.PLACES[id].what === "cover") S.check(F.asCover(post.slides[0]), F.PLACES[id].size).filter(m => !unfinished(m)).forEach(m => out.push({i: 0, m: `${F.PLACES[id].name}: ${m}`}));
    if (post.slides.length > 20) out.push({i: post.slides.length - 1, m: "Instagram takes 20 slides at most."}); return out;
  }
  function drawSum() {
    const n = post.slides.length, bad = problems(), ids = F.chosen(post);
    const cap = el("textarea", {id: "caption", value: post.caption, rows: 2, placeholder: "Paste your caption here"}); cap.oninput = () => change(() => post.caption = cap.value, "caption");
    const minis = post.slides.map((s, i) => { const b = el("button", {type: "button", title: `Change slide ${i + 1}`}, mini(s, n === 1 ? 150 : Math.floor(($("ready").clientWidth - 52 - 44) / 5), pageOf(i), post.size), n > 1 ? String(i + 1) : ""); b.onclick = () => { cur = i; go(2); }; return b; });
    $("sum").replaceChildren(el("div", {className: "kick"}, n > 1 ? "Your carousel" : "Your picture"), el("h2", {}, bad.length ? "Almost ready" : n > 1 ? `${n} slides, ready to post` : "Ready to post"), el("div", {id: "all"}, ...minis),
      el("div", {id: "todo"}, ...(bad.length ? [el("b", {}, "Look at this first"), ...bad.slice(0, 7).map(x => el("div", {}, btn(x.m, () => { cur = x.i; go(/tick “|points to the next|photo/.test(x.m) ? 3 : 2); }, {className: "link"}))), ...(bad.length > 7 ? [el("div", {className: "small"}, `and ${bad.length - 7} more`)] : [])] : ["✓ Nothing left to write", "✓ Everything is easy to read", "✓ Nothing is cut off"].map(t => el("div", {}, t)))),
      nameField("name"), el("label", {className: "f"}, "Caption", el("small", {}, "optional, comes along as a text file"), cap), altBlock(),
      el("div", {className: "block"}, el("b", {}, "Changed something by hand?"), el("div", {className: "small"}, "Copy your changes and paste them into the chat with Claude. No screenshots needed."), btn("Copy my changes for Claude", copyChanges, {id: "copychanges", style: "margin-top:9px"})));
    $("download").textContent = ids.length === 0 ? "Tick at least one place" : ids[0] === "picture" ? "Download" : `Download for ${ids.length} place${ids.length === 1 ? "" : "s"}`; $("download").disabled = !ids.length; drawSteps();
  }
  // what each picture says, for people who can't see it
  let altOpen = false;
  function altBlock() {
    const all = post.slides.map((s, i) => { const t = el("textarea", {rows: 2, value: S.describe(s)}); t.dataset.alt = i; t.oninput = () => change(() => { if (t.value.trim()) s.alt = t.value; else delete s.alt; }, "alt" + i); return el("label", {className: "f"}, post.slides.length > 1 ? `Slide ${i + 1}` : "Your picture", t); });
    const det = el("details", {open: altOpen, id: "alts"}, el("summary", {}, "Picture descriptions"), el("div", {className: "small"}, "For people who can't see the slides. Paste each one where the app asks for alt text. Until you change one, it follows the words on the slide."), btn("Copy all", () => copyText(F.descriptions(post), "The descriptions are copied."), {id: "copyalts", style: "margin-top:9px"}), ...all);
    det.ontoggle = () => altOpen = det.open; return el("div", {className: "block"}, det);
  }
  async function copyText(t, done) { let ok = true; try { await navigator.clipboard.writeText(t); } catch { const a = el("textarea", {value: t}); document.body.append(a); a.select(); ok = document.execCommand("copy"); a.remove(); } toast(ok ? done : "That didn't work. Try again.", 7000); }
  // the whole post as text, without the photos. Claude puts the photos back from the file on this computer (make.mjs --changes).
  const photoMark = p => `${p.w}x${p.h}-${p.src.length}`;
  const changesText = () => `My changes to the carousel “${nameOf(post)}”\n` + JSON.stringify(file(), (k, v) => k === "photo" && v ? {keep: photoMark(v), x: v.x, y: v.y, zoom: v.zoom} : k === "src" ? "keep:" + v.length + ":" + v.slice(-24) : v);
  const copyChanges = () => copyText(changesText(), "Copied. Now paste it into the chat with Claude.");
  function give(blob, name) { const a = el("a", {href: URL.createObjectURL(blob), download: name}); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }
  $("download").onclick = async () => {
    const b = $("download"), name = slug(nameOf(post)); b.disabled = true;
    try {
      const files = await F.make(post, F.chosen(post), name, t => b.textContent = t);
      if (files.length === 1) { give(new Blob([files[0][1]]), files[0][0].split("/").pop()); toast("Done. The file is in your Downloads folder.", 9000); }
      else { give(F.zip(files), name + ".zip"); toast("Done. Double-click the file in your Downloads folder. You get one folder per place.", 10000); }
    } catch { toast("The pictures couldn't be made. Try again, or ask Claude."); }
    drawSum();
  };
  async function one() { $("one").disabled = true; try { give(new Blob([await F.png(await S.canvas(slide(), post.size, pageOf(cur)))], {type: "image/png"}), `${slug(nameOf(post))}-${String(cur + 1).padStart(2, "0")}.png`); } catch { toast("The picture couldn't be made. Try again, or ask Claude."); } $("one").disabled = false; }
  const file = () => ({...S.clean(post), name: nameOf(post)});
  function save() { give(new Blob([JSON.stringify(file())], {type: "application/json"}), slug(nameOf(post)) + ".json"); toast("Saved in your Downloads folder. You can open it again under Archive, or give it to Claude."); }
  async function open(f) { try { load(S.clean(JSON.parse(await f.text())), true); toast("Opened."); } catch (err) { toast(err instanceof SyntaxError ? "This file can't be read as a carousel." : err.message, 9000); } }
  $("undo").onclick = undo; $("redo").onclick = redo; for (const b of [$("undo"), $("redo")]) b.onmousedown = e => e.preventDefault(); $("save").onclick = save; $("open").onclick = () => $("file").click(); $("file").onchange = e => { const f = e.target.files[0]; e.target.value = ""; if (f) open(f); };
  addEventListener("resize", () => { if (step === 1) drawStart(); else if (step === 5) drawPosts(); else if (step === 4) drawDownload(); else if (post) drawStage(); });

  S.ready.then(async () => {
    await openDb(); await moveOld(); await fromClaude(); if (!await slideFromClaude() && !await openWanted()) go(1);
    // the door Claude uses (make.mjs)
    const un64 = b => { const bin = atob(b), a = new Uint8Array(bin.length); for (let i = 0; i < a.length; i++) a[i] = bin.charCodeAt(i); return a; }, to64 = a => { let s = ""; for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode(...a.subarray(i, i + 32768)); return btoa(s); };
    window.MAKER = {
      get post() { return post && file(); }, get cur() { return cur; }, get step() { return step; }, name: () => slug(nameOf(post)), load: p => load(S.clean(p), true), logo: (b64, type) => readLogo(new Blob([un64(b64)], {type})), photo: b64 => readPhoto(new Blob([un64(b64)])),
      changes: changesText, photoMark,
      check: () => { checkAll(); return problems().map(p => p.m); },
      picture: async i => to64(await F.png(await S.canvas(post.slides[i], post.size, pageOf(i)))),
      files: async ids => (await F.make(post, ids.filter(id => F.possible(post).includes(id)), slug(nameOf(post)))).map(([n, a]) => [n, to64(a)]),
      overview: async covers => {
        const all = covers ? [post.slides[0], ...post.covers] : post.slides, Z = S.SIZES[post.size], n = all.length, flat = Z.w > Z.h, cols = Math.min(n, flat ? 2 : 4), w = n === 1 ? Z.w : flat ? 800 : 480, h = Math.round(Z.h * w / Z.w), g = n === 1 ? 0 : 28;
        const c = el("canvas", {width: cols * w + (cols + 1) * g, height: Math.ceil(n / cols) * (h + g) + g}), x = c.getContext("2d"); x.fillStyle = "#e4e4e2"; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = "high";
        for (let i = 0; i < n; i++) x.drawImage(await S.canvas(all[i], post.size, pageOf(covers ? 0 : i)), g + (i % cols) * (w + g), g + Math.floor(i / cols) * (h + g), w, h);
        return to64(await F.png(c));
      }
    };
  });
})();

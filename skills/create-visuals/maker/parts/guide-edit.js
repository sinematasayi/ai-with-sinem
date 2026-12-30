// CHANGING A GUIDE PAGE BY HAND, right on the page: click, type, drag. Works like the carousel maker.
// Nothing here changes the page directly. Every change goes into the settings, then the page is drawn again from them. So Undo always works.
(function () {
  const $ = id => document.getElementById(id), B = window.BRAND, P = B.palette, S = window.SLIDES, G = window.GUIDE, E = window.GUIDEPARTS;
  const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter(x => x !== null && x !== undefined)); return e; };
  const within = (v, a, b) => Math.min(b, Math.max(a, v)), NEW = "Your text";

  window.GUIDEEDIT = function (h) { // h = what the maker's screen gives: g() s() put(s) view() panel() changed() toast()
    let doc = null, win = null, frame = null, sel = null, ed = null, comp = null, past = [], future = [], lastTag = "", lastTime = 0, grid = false, snap = true, paintBox = false, barKey = "", moving = false;
    const st = () => h.s(), now = () => JSON.stringify(st());

    // ---------- every change, Undo and Redo ----------
    function change(fn, tag = "") {
      const was = now(), s = JSON.parse(was); fn(s); const next = G.settings(h.g(), s), t = Date.now(); if (JSON.stringify(next) === was) { render(); return false; }
      if (!tag || tag !== lastTag || t - lastTime > 1500 || !past.length) { past.push(was); if (past.length > 600) past.shift(); } lastTag = tag; lastTime = t; future = []; h.put(next); render(); buttons(); return true;
    }
    function travel(from, to) { const b = from.pop(); if (!b) return; to.push(now()); lastTag = ""; h.put(JSON.parse(b)); if (ed) { const n = L(st(), ed.id).length; ed.a = ed.b = Math.min(ed.b, n); } render(); buttons(); }
    const undo = () => travel(past, future), redo = () => travel(future, past);
    function buttons() { $("undo").disabled = !past.length; $("redo").disabled = !future.length; h.panel(); }

    // ---------- the page ----------
    const node = x => x && E.find(doc, x.id).filter(e => e.dataset.p === x.id)[x.n || 0] || null;
    const kind = () => node(sel)?.dataset.k, isPic = () => E.PIC.includes(kind()), canType = k => k && !E.PIC.includes(k);
    function render() {
      if (!doc) return; const y = win.scrollY, r = G.body(h.g(), st(), true); doc.body.className = r.cls; doc.documentElement.style.cssText = G.rootStyle(st()).replace(/--side:[^;]*;/, "") + ";scroll-behavior:auto"; doc.body.innerHTML = r.html;
      if (ed && !node(ed)) ed = null; if (sel && !node(sel)) sel = null;
      if (ed) { const e = node(ed); e.querySelectorAll(".sr").forEach(x => x.contentEditable = "false"); e.contentEditable = "true"; e.spellcheck = false; if (!inBar()) { win.focus(); e.focus({preventScroll: true}); putSel(e, ed.a, ed.b); } }
      if (win.scrollY !== y) win.scrollTo(0, y); drawGrid(); drawSel(); h.changed();
    }
    const inBar = () => !!document.activeElement?.closest?.("#bar,#panel");

    // ---------- the words of a part ----------
    const base = (s, id) => G.base(h.g(), s)[id]?.letters;
    function L(s, id) { const r = s.parts[id]?.runs, f = E.FIELD[id]; if (r && (!f || r.map(x => x.t).join("") === s[f])) return E.unpack(r); return base(s, id) || []; }
    const part = (s, id) => s.parts[id] ??= {};
    function setL(s, id, ls) {
      const f = E.FIELD[id], styled = ls.some(x => ["b", "i", "c", "z"].some(k => x[k] !== undefined)); if (E.MAX[id]) ls = ls.slice(0, E.MAX[id]);
      if (f) s[f] = E.plain(ls); if (f ? !styled : !E.isExtra(id) && base(s, id) && E.same(ls, base(s, id))) { if (s.parts[id]) delete s.parts[id].runs; } else part(s, id).runs = E.pack(ls);
    }
    const range = () => ed && ed.a !== ed.b ? [ed.a, ed.b] : null;

    // ---------- where is the cursor? ----------
    const leaves = e => { const w = doc.createTreeWalker(e, 5, {acceptNode: n => n.nodeType === 1 && n.classList.contains("sr") ? 2 : n.nodeType === 3 || (n.tagName === "BR" && !n.hasAttribute("data-x0")) ? 1 : 3}), out = []; while (w.nextNode()) out.push(w.currentNode); return out; };
    function offsetOf(e, nd, off) {
      const pt = doc.createRange(); pt.setStart(nd, off); let n = 0;
      for (const l of leaves(e)) { if (l.nodeType === 3) { if (l === nd) return n + off; if (pt.comparePoint(l, l.length) > 0) return n; n += l.length; } else { const i = [...l.parentNode.childNodes].indexOf(l); if (pt.comparePoint(l.parentNode, i + 1) > 0) return n; n++; } } return n;
    }
    function posOf(e, at) {
      const ls = leaves(e); let k = at, last = null;
      for (const [j, l] of ls.entries()) {
        if (l.nodeType === 3) { if (k < l.length || (k === l.length && !(ls[j + 1]?.nodeType === 3 && k > 0 && l.data[k - 1] === "\n"))) return [l, k]; k -= l.length; last = [l, l.length]; }
        else { const i = [...l.parentNode.childNodes].indexOf(l); if (k === 0) return [l.parentNode, i]; k--; last = [l.parentNode, i + 1]; }
      }
      if (last) return last; const x = e.querySelector("[data-x0]"); return x ? [x.parentNode, [...x.parentNode.childNodes].indexOf(x)] : [e, e.childNodes.length];
    }
    function putSel(e, a, b) { const [n, i] = posOf(e, a), [m, j] = posOf(e, b); doc.getSelection().setBaseAndExtent(n, i, m, j); }
    function readSel() {
      const s = doc.getSelection(), e = node(ed); if (!e || !s.rangeCount || !e.contains(s.anchorNode) || !e.contains(s.focusNode)) return ed;
      const x = offsetOf(e, s.anchorNode, s.anchorOffset), y = offsetOf(e, s.focusNode, s.focusOffset); ed.a = Math.min(x, y); ed.b = Math.max(x, y); return ed;
    }

    // ---------- typing ----------
    const edKind = () => node(ed)?.dataset.k, oneLine = () => E.ONE_LINE.includes(edKind());
    function write(ls, at, tag) { const id = ed.id; ed.a = ed.b = Math.min(at, E.MAX[id] || 1e9); change(s => setL(s, id, ls), tag); }
    function put(t) { const {id, a, b} = readSel(); t = t.replace(/\r\n?/g, "\n").replace(/\u2011/g, "-").replace(/\u00a0/g, " "); if (oneLine()) t = t.replace(/\s*\n\s*/g, " "); write(E.replace(L(st(), id), a, b, t), a + t.length, t.length === 1 && a === b ? "type" + id : ""); }
    function del(how, back) {
      let {id, a, b} = readSel(); const ls = L(st(), id), p = E.plain(ls), only = a === b;
      if (only) {
        const pre = p.slice(0, a), post = p.slice(a), sign = back ? [...new Intl.Segmenter().segment(pre)].pop()?.segment.length || 0 : [...new Intl.Segmenter().segment(post)][0]?.segment.length || 0;
        const word = back ? (pre.match(/(?:\n|[^\S\n]*[^\s]+[^\S\n]*|[^\S\n]+)$/) || [""])[0].length : (post.match(/^(?:\n|[^\S\n]*[^\s]+|[^\S\n]+)/) || [""])[0].length;
        const line = back ? pre.length - (pre.lastIndexOf("\n") + 1) || sign : (post.indexOf("\n") < 0 ? post.length : post.indexOf("\n")) || sign, n = how === "word" ? word : how === "line" ? line : sign; back ? a -= n : b += n;
      }
      if (a !== b) write(E.replace(ls, a, b), a, only && !how ? "del" + id : "");
    }
    function startEdit(x, w = {}) { // w = {all} or {x, y} the point you clicked
      sel = {...x}; const e = node(sel); if (!e || !canType(e.dataset.k)) return; const n = L(st(), sel.id).length, all = w.all || E.plain(L(st(), sel.id)) === NEW; ed = {...sel, a: all ? 0 : n, b: n}; render();
      if (ed && w.x !== undefined && !all) { const q = doc.caretPositionFromPoint?.(w.x, w.y), e = node(ed); if (q?.offsetNode && e.contains(q.offsetNode)) { ed.a = ed.b = offsetOf(e, q.offsetNode, q.offset); putSel(e, ed.a, ed.b); } } drawBar();
    }
    function endEdit() {
      if (!ed) return; const {id} = ed; ed = null; comp = null; doc.getSelection().removeAllRanges(); lastTag = "";
      if (E.isExtra(id) && !E.plain(L(st(), id)).trim()) { sel = null; change(s => s.gone.push(id)); } else if (id === "name" && !E.plain(L(st(), id)).trim()) { sel = null; change(s => { delete s.parts.name; s.gone.push("name"); }); } else render();
    }

    let tap = {t: -1e9, x: 0, y: 0};
    function word() { // the word around the cursor
      if (!ed || ed.a !== ed.b) return; const t = E.plain(L(st(), ed.id)), w = /[\p{L}\p{N}'’-]/u; let a = ed.a, b = ed.a; while (a > 0 && w.test(t[a - 1])) a--; while (b < t.length && w.test(t[b])) b++; ed.a = a; ed.b = b; putSel(node(ed), a, b); drawBar();
    }
    function listen() {
      const d = doc, inEd = e => ed && node(ed)?.contains(e.target.nodeType === 3 ? e.target.parentNode : e.target);
      d.addEventListener("selectionchange", () => { if (d !== doc || !ed || comp !== null) return; const {a, b} = ed; readSel(); if (a !== ed.a || b !== ed.b) drawBar(); });
      d.addEventListener("beforeinput", e => {
        const k = e.inputType; if (e.isComposing || k === "insertCompositionText") return; e.preventDefault(); if (!ed) return;
        if (k === "insertParagraph" || k === "insertLineBreak") return oneLine() ? endEdit() : put("\n"); if (/^insert/.test(k)) { const x = e.data ?? e.dataTransfer?.getData("text/plain"); if (x && k !== "insertFromDrop") put(x); return; }
        if (/^delete/.test(k)) return k === "deleteByDrag" ? undefined : del(/Word/.test(k) ? "word" : /Line/.test(k) ? "line" : "", !/Forward/.test(k)); if (k === "formatBold") return bold(); if (k === "formatItalic") return italic(); if (k === "historyUndo") return undo(); if (k === "historyRedo") return redo();
      });
      d.addEventListener("compositionstart", () => { if (!ed) return; const {id, a, b} = readSel(), ls = L(st(), id); comp = {old: E.plain(ls), a, b}; });
      d.addEventListener("compositionend", () => { // letters built from several keys, like é: read what the browser made of it
        const c = comp; comp = null; if (!ed || !c) return; const old = c.old, txt = leaves(node(ed)).map(l => l.nodeType === 3 ? l.data : "\n").join("").replace(/\u2011/g, "-").replace(/\u00a0/g, " "); let i = 0, j = 0; while (i < old.length && i < txt.length && old[i] === txt[i]) i++; while (j < old.length - i && j < txt.length - i && old[old.length - 1 - j] === txt[txt.length - 1 - j]) j++;
        const add = txt.slice(i, txt.length - j); write(E.replace(L(st(), ed.id), i, old.length - j, add), i + add.length, "type" + ed.id);
      });
      for (const k of ["copy", "cut"]) d.addEventListener(k, e => { if (!ed) return; const {id, a, b} = readSel(); if (a === b) return; e.preventDefault(); e.clipboardData.setData("text/plain", E.plain(L(st(), id)).slice(a, b)); if (k === "cut") del("", true); });
      d.addEventListener("dragstart", e => e.preventDefault()); d.addEventListener("keydown", key); d.addEventListener("click", e => e.preventDefault()); d.addEventListener("auxclick", e => e.preventDefault());
      d.addEventListener("mousedown", e => { if (!inEd(e)) e.preventDefault(); });
      d.addEventListener("pointerdown", e => {
        if (e.button || inEd(e)) return; const x = at(e.target, e), had = sel; if (document.activeElement !== frame) document.activeElement?.blur?.(); if (ed) endEdit(); win.focus(); const again = x && had && x.id === had.id && x.n === had.n; sel = x; paintBox = paintBox && again; drawSel(); if (!x) return;
        const twice = again && e.timeStamp - tap.t < 450 && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 6; tap = {t: e.timeStamp, x: e.clientX, y: e.clientY};
        drag(e, () => { if (!again) return; if (kind() === "sign") { if (twice) { h.words(); document.querySelector('[data-set="sign"]')?.select(); } return; } if (canType(kind())) { startEdit(sel, {x: e.clientX, y: e.clientY}); if (twice) word(); } });
      });
      win.addEventListener("scroll", drawSel); win.addEventListener("resize", () => { drawGrid(); drawSel(); });
    }
    function at(t, e) { // which part is under the mouse?
      let x = t.closest?.("[data-p]"); if (x && e && x.dataset.k === "head") { // above the title lies the big number
        const g = doc.createRange(); g.selectNodeContents(x); const r = [...g.getClientRects()].filter(q => q.height > 2 && q.width > 2), top = Math.min(...r.map(q => q.top)); if (e.clientY < top - 4) x = null; }
      if (!x) { const p = t.closest?.(".prompt"), li = t.closest?.("li"); x = p?.querySelector("pre[data-p]") || li?.querySelector("[data-p]"); }
      if (!x && e) { // the big numbers catch the mouse only on the ink: also take the empty room in them
        x = [...doc.querySelectorAll("svg[data-p]")].find(q => { const r = q.getBoundingClientRect(); return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom; }); }
      return x ? {id: x.dataset.p, n: E.find(doc, x.dataset.p).filter(q => q.dataset.p === x.dataset.p).indexOf(x)} : null;
    }

    // ---------- moving ----------
    // A text in the running text changes its place between the others. With Snap off, or Option held, it goes anywhere. Parts of the cover and titles always move freely.
    const unit = e => { const li = e.closest("li"); if (li && !li.closest(".toc")) return li; return e.closest("[data-b]") || e; };
    const idOf = u => u.dataset.p || u.dataset.b || u.querySelector(":scope>[data-p]")?.dataset.p, inFlow = u => !!u.dataset.b || (u.tagName === "LI" && !u.closest(".toc"));
    const others = u => u.tagName === "LI" ? [...u.parentNode.children].filter(x => x !== u) : [...doc.querySelectorAll("[data-b]")].filter(x => x !== u && !u.contains(x));
    const holder = id => { const e = E.find(doc, id)[0]; return e; }, off = (id, v = h.view()) => st().parts[id]?.off?.[v] || {x: 0, y: 0};
    const setOff = (s, id, x, y) => { const p = part(s, id), v = h.view(); p.off = {...p.off, [v]: {x: Math.round(x), y: Math.round(y)}}; };
    function drag(e, onClick) {
      const me = node(sel); if (!me) return; const u = unit(me), id = idOf(u), T = holder(id) || u, o = off(id), x0 = e.clientX, y0 = e.clientY + win.scrollY, r0 = T.getBoundingClientRect(), W = win.innerWidth, H = doc.documentElement.scrollHeight, top0 = r0.top + win.scrollY; let on = false, last = e, spot = null, timer = 0;
      const lines = columns().flatMap(c => [c[0], c[1]]).concat(W / 2), was = T.style.cssText;
      try { doc.documentElement.setPointerCapture(e.pointerId); } catch {}
      const step = ev => {
        last = ev; let dx = ev.clientX - x0, dy = ev.clientY + win.scrollY - y0; if (!on) { if (Math.hypot(dx, dy) < 5) return; on = moving = true; $("bar").style.display = "none"; timer = setInterval(() => { const y = last.clientY; if (y < 50 || y > win.innerHeight - 50) { win.scrollBy(0, y < 50 ? -16 : 16); step(last); } }, 30); }
        const free = !inFlow(u) || !snap || ev.altKey || ev.metaKey; spot = null; marks([]);
        if (free) {
          dx = within(dx, 40 - r0.right, W - 40 - r0.left); dy = within(dy, 20 - top0 - r0.height, H - 20 - top0); const hit = [];
          if (snap && !ev.altKey && !ev.metaKey) { if (Math.abs(dx + o.x) < 9) { dx = -o.x; hit.push(["x", r0.left + dx]); } else for (const l of lines) for (const p of [r0.left, r0.right, (r0.left + r0.right) / 2]) if ((l !== W / 2 || p === (r0.left + r0.right) / 2) && Math.abs(p + dx - l) < 6) { dx = l - p; hit.push(["x", l]); break; } if (Math.abs(dy + o.y) < 9) { dy = -o.y; hit.push(["y", top0 + dy]); } }
          T.classList.add("mv"); T.style.translate = `${o.x + dx}px ${o.y + dy}px`; T.style.opacity = ""; spot = {free: true, x: o.x + dx, y: o.y + dy}; marks(hit);
        } else {
          T.style.translate = `${o.x}px ${o.y + dy}px`; T.style.opacity = .55; let best = 1e9; for (const c of others(u)) { const r = c.getBoundingClientRect(); for (const [y, before] of [[r.top, true], [r.bottom, false]]) if (Math.abs(ev.clientY - y) < best) { best = Math.abs(ev.clientY - y); spot = {to: c, before, y: y + win.scrollY, r}; } }
          const far = u.tagName === "LI" ? u.parentNode.getBoundingClientRect() : null; if (far && (ev.clientY < far.top - 60 || ev.clientY > far.bottom + 60)) spot = null; if (!far && doc.querySelector(".cover").getBoundingClientRect().bottom > ev.clientY && !doc.querySelector(".cover [data-b]")) spot = null;
          if (spot) { const beside = spot.before ? spot.to.previousElementSibling === u : spot.to.nextElementSibling === u; if (beside) spot = null; else marks([["drop", spot.y, spot.r.left, spot.r.width]]); }
        }
        drawSel();
      };
      const end = ev => {
        clearInterval(timer); d0.removeEventListener("pointermove", step); d0.removeEventListener("pointerup", end); d0.removeEventListener("pointercancel", end); moving = false; marks([]); if (!on) return onClick?.(); T.style.cssText = was;
        if (ev.type === "pointercancel") return render(); if (!spot) { if (Math.hypot(last.clientX - x0, last.clientY + win.scrollY - y0) > 60) h.toast("Snap only drops this between texts of the same kind. Turn Snap off to place it anywhere."); return render(); } if (spot.free) return change(s => setOff(s, id, spot.x, spot.y)); const to = idOf(spot.to), before = spot.before; change(s => s.moves.push({id, to, before}));
      };
      const d0 = doc; d0.addEventListener("pointermove", step); d0.addEventListener("pointerup", end); d0.addEventListener("pointercancel", end);
    }
    function shift(dir) { // one place up or down
      const u = unit(node(sel)), id = idOf(u), all = u.tagName === "LI" ? [...u.parentNode.children] : [...doc.querySelectorAll("[data-b]")], c = all[all.indexOf(u) + dir]; if (!c) return h.toast(dir < 0 ? "This is already the first one." : "This is already the last one."); const same = c.parentNode === u.parentNode;
      change(s => s.moves.push({id, to: idOf(c), before: same ? dir < 0 : dir > 0})); node(sel)?.scrollIntoView({block: "nearest"}); drawSel();
    }

    // ---------- the grid ----------
    function columns() { const w = [...doc.querySelectorAll("main .wrap")].find(x => x.clientWidth) || doc.querySelector(".wrap"); if (!w) return []; const r = w.getBoundingClientRect(), pad = parseFloat(win.getComputedStyle(w).paddingLeft), gap = 16, a = r.left + pad, c = (r.width - 2 * pad - 5 * gap) / 6; return Array.from({length: 6}, (_, i) => [a + i * (c + gap), a + i * (c + gap) + c]); }
    function layer(id) { let e = doc.getElementById(id); if (!e) { e = doc.createElement("div"); e.id = id; e.style.cssText = "position:absolute;left:0;top:0;width:100%;height:0;pointer-events:none;z-index:9"; doc.body.append(e); } return e; }
    function drawGrid() {
      const G0 = layer("zz-grid"); G0.replaceChildren(); if (!grid) return; const H = doc.documentElement.scrollHeight, add = css => { const i = doc.createElement("i"); i.style.cssText = "position:absolute;" + css; G0.append(i); };
      for (const x of [...columns().flat(), win.innerWidth / 2]) add(`left:${x}px;top:0;height:${H}px;width:1px;background:rgba(230,0,122,.4)`);
      for (const e of doc.querySelectorAll("[data-b],h1,h2,h3,.cover .sub,.cover .lab,.hook .big,.toc li")) { const r = e.getBoundingClientRect(), t = e.classList.contains("mv") ? off(e.dataset.p || e.dataset.b) : {x: 0, y: 0}; if (r.width) add(`left:${r.left - t.x - 4}px;top:${r.top + win.scrollY - t.y - 3}px;width:${r.width + 8}px;height:${r.height + 6}px;border:1px dashed #E6007A;outline:1px solid rgba(255,255,255,.5);box-sizing:border-box`); }
    }
    function marks(list) { const m = layer("zz-marks"); m.replaceChildren(...list.map(([k, v, l, w]) => { const i = doc.createElement("i"); i.style.cssText = "position:absolute;background:#E6007A;" + (k === "x" ? `left:${v}px;top:${win.scrollY}px;width:2px;height:${win.innerHeight}px` : k === "y" ? `left:0;top:${v}px;height:2px;width:100%` : `left:${l}px;top:${v - 2}px;width:${w}px;height:4px`); return i; })); }

    // ---------- the frame around the chosen part ----------
    let box = null;
    const scale = () => frame.offsetWidth ? frame.getBoundingClientRect().width / frame.offsetWidth : 1;
    function drawSel() {
      const e = node(sel), show = (id, on) => $(id).style.display = on ? "block" : "none", T = e && (e.dataset.k === "pre" ? e.closest(".chat") || e.closest(".prompt") || e : e), z = frame && scale(); box = null;
      if (!e || !doc) { for (const i of ["sel", "grip", "side", "mover"]) show(i, false); drawBar(); return; }
      const r0 = T.getBoundingClientRect(), pt = e.dataset.k === "head" ? parseFloat(win.getComputedStyle(e).paddingTop) || 0 : 0, r = {left: r0.left, right: r0.right, top: r0.top + pt, bottom: r0.bottom}, fx = frame.offsetLeft, fy = frame.offsetTop, H = $("hold").clientHeight, pad = 5, a = {x: fx + r.left * z - pad, y: fy + r.top * z - pad, r: fx + r.right * z + pad, b: fy + r.bottom * z + pad}, thin = a.b - a.y < 56, seen = a.b > 0 && a.y < H;
      Object.assign($("sel").style, {left: a.x + "px", top: a.y + "px", width: a.r - a.x + "px", height: a.b - a.y + "px"}); Object.assign($("grip").style, {left: a.r - 10 + "px", top: a.b - 10 + "px"}); Object.assign($("side").style, {left: a.r + (thin ? 14 : -6) + "px", top: (a.y + a.b) / 2 - 13 + "px"}); Object.assign($("mover").style, {left: a.x + "px", top: a.b + 4 + "px"});
      show("sel", seen); show("grip", seen && !moving); show("side", seen && !moving && wide(e.dataset.k)); show("mover", seen && !!ed && !moving); box = seen ? a : null; drawBar();
    }
    const wide = k => canType(k) && !["label", "name", "noun", "lab", "folder", "model", "btn", "toc", "td", "th"].includes(k);
    const spotOf = e => { const f = frame.getBoundingClientRect(), z = scale(); return {x: (e.clientX - f.left) / z, y: (e.clientY - f.top) / z}; };
    function pull(id, begin) {
      $(id).addEventListener("pointerdown", e => {
        e.preventDefault(); if (!sel) return; const move = begin(spotOf(e)), t = "pull" + id + e.timeStamp; $(id).setPointerCapture(e.pointerId); const mv = ev => { lastTime = Date.now(); change(s => move(s, spotOf(ev)), t); }, end = () => { $(id).removeEventListener("pointermove", mv); $(id).removeEventListener("pointerup", end); $(id).removeEventListener("pointercancel", end); lastTag = ""; };
        $(id).addEventListener("pointermove", mv); $(id).addEventListener("pointerup", end); $(id).addEventListener("pointercancel", end);
      });
    }
    pull("grip", p0 => { const id = sel.id, r = node(sel).getBoundingClientRect(), k0 = st().parts[id]?.k || 1, right = isPic() && (kind() === "pic" || !node(sel).closest(".website .step,.light")), len = p => Math.hypot(right ? 40 + Math.max(0, p.y - r.top) : p.x - r.left, p.y - r.top), l0 = Math.max(20, len(p0)); return (s, p) => { const k = Math.round(within(k0 * len(p) / l0, .4, 4) * 50) / 50; part(s, id).k = Math.abs(k - 1) < .04 ? 1 : k; }; });
    pull("side", p0 => { const id = sel.id, e = node(sel), r = e.getBoundingClientRect(), pw = e.parentNode.getBoundingClientRect(), cs = win.getComputedStyle(e.parentNode), full = pw.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); return (s, p) => part(s, id).w = Math.round(within((r.width + p.x - p0.x) / full * 100, 15, 100)); });
    $("mover").addEventListener("pointerdown", e => { // while typing: the page itself is for the cursor, so this is the handle
      e.preventDefault(); const p = spotOf(e), f = (t, ev) => { const q = spotOf(ev); doc.dispatchEvent(new win.PointerEvent(t, {clientX: q.x, clientY: q.y, altKey: ev.altKey, metaKey: ev.metaKey, pointerId: 99})); }; ed = null; $("mover").setPointerCapture(e.pointerId);
      drag({clientX: p.x, clientY: p.y, pointerId: 99}); const mv = ev => f("pointermove", ev), end = ev => { $("mover").removeEventListener("pointermove", mv); $("mover").removeEventListener("pointerup", end); f("pointerup", ev); }; $("mover").addEventListener("pointermove", mv); $("mover").addEventListener("pointerup", end);
    });

    // ---------- what the bar does ----------
    const COLORS = [["white", "White"], ["light1", "Accent"], ["light2", "Soft"], ["rule", "Light gray"], ["muted", "Gray"], ["ink", "Black"], ["dark1", "Main dark"], ["dark2", "Second dark"]];
    const ground = () => node(sel)?.closest("[data-x]"), baseBold = () => { const e = node(sel), w = e && +win.getComputedStyle(e).fontWeight; return w >= 600; };
    const some = () => { const ls = L(st(), sel.id), r = range(); return (r ? ls.slice(...r) : ls).filter(x => x.t.trim()); };
    const isBold = () => { const b = baseBold(), ls = isPic() ? [] : some(); return ls.length ? ls.every(x => x.b ?? b) : b; };
    const strip = (s, id, st) => { const ls = L(s, id); if (ls.length) setL(s, id, E.format(ls, 0, 1e9, st)); };
    function bold() { if (isPic()) return; const id = sel.id, r = range(), on = !isBold(), b = baseBold(); change(s => { if (r) setL(s, id, E.format(L(s, id), ...r, {b: on === b ? undefined : on})); else { strip(s, id, {b: undefined}); part(s, id).bold = on; } }); }
    const baseItalic = () => { const e = node(sel); return !!e && win.getComputedStyle(e).fontStyle === "italic"; };
    const isItalic = () => { const b = baseItalic(), ls = isPic() ? [] : some(); return ls.length ? ls.every(x => x.i ?? b) : b; };
    function italic() { if (isPic()) return; const id = sel.id, r = range(), on = !isItalic(), b = baseItalic(); change(s => { if (r) setL(s, id, E.format(L(s, id), ...r, {i: on === b ? undefined : on})); else { strip(s, id, {i: undefined}); part(s, id).italic = on; } }); }
    function resize(d) {
      const id = sel.id, r = range(), near = z => Math.abs(z - 1) < .06 ? undefined : Math.round(z * 100) / 100;
      change(s => { if (r) setL(s, id, L(s, id).map((x, i) => { if (i < r[0] || i >= r[1] || x.t === "\n") return x; const y = {...x}, z = near(within((x.z || 1) + d * .1, .4, 3)); if (z) y.z = z; else delete y.z; return y; })); else part(s, id).k = near(within((s.parts[id]?.k || 1) + d * .1, .4, 4)) || 1; }, "size" + id + (r || ""));
    }
    // the size you see now, in pixels, in this view
    const picOf = id => st().pics.find(x => x.id === id);
    const pxNow = () => { const e = node(sel), base = parseFloat(win.getComputedStyle(e.querySelector(":scope>.kk") || e).fontSize), ls = range() ? some() : []; return base * (ls.length ? ls[0].z || 1 : 1); };
    function exact(px) {
      const id = sel.id, r = range(), e = node(sel), base = parseFloat(win.getComputedStyle(e.querySelector(":scope>.kk") || e).fontSize), fine = z => Math.round(z * 1000) / 1000;
      change(s => { if (r) setL(s, id, L(s, id).map((x, i) => { if (i < r[0] || i >= r[1] || x.t === "\n") return x; const y = {...x}, z = fine(within(px / base, .4, 4)); if (z !== 1) y.z = z; else delete y.z; return y; })); else { part(s, id).k = fine(within((s.parts[id]?.k || 1) * px / base, .4, 4)); } });
    }
    function paint(c, tag) {
      const id = sel.id, r = range(), x = ground()?.dataset.x, pic = isPic();
      change(s => { if (paintBox && x) { if (x === "cover" && Object.hasOwn(B.backgrounds, c)) { s.cover = c; delete s.boxes.cover; } else s.boxes[x] = c; return; } if (r) return setL(s, id, E.format(L(s, id), ...r, {c})); if (!pic) strip(s, id, {c: undefined}); part(s, id).color = c; }, tag);
    }
    const line = a => { const id = sel.id; change(s => part(s, id).align = a); };
    function reset() { // the look goes back to how the guide had it. The words you typed stay.
      const id = sel.id, r = range(), x = ground()?.dataset.x, u = idOf(unit(node(sel))), own = paintBox || kind() === "pre" || x === id;
      change(s => { const b = base(s, id) || []; if (r) return setL(s, id, E.restyle(L(s, id), b, ...r)); if (s.parts[id]?.runs) { setL(s, id, E.restyle(L(s, id), b)); } for (const i of new Set([id, u])) if (s.parts[i]) { const {runs} = s.parts[i]; s.parts[i] = runs ? {runs} : {}; } if (own && x) delete s.boxes[x]; if (!E.isExtra(u)) s.moves = s.moves.filter(m => m.id !== u); });
    }
    const otherWords = () => { if (E.isExtra(sel.id) || isPic()) return false; if (sel.id === "label") return st().label !== h.g().cover.label; if (E.FIELD[sel.id]) return st()[E.FIELD[sel.id]] !== B.chat[sel.id]; return E.plain(L(st(), sel.id)) !== E.plain(base(st(), sel.id) || []); };
    function original() { const id = sel.id; if (ed) ed.a = ed.b = 0; change(s => { if (id === "label") s.label = h.g().cover.label; else if (E.FIELD[id]) s[E.FIELD[id]] = B.chat[id]; if (s.parts[id]) delete s.parts[id].runs; }); }
    function onAll() {
      const id = sel.id, k = kind(), from = st().parts[id] || {}, x = k === "pre" && ground()?.dataset.x, col = x && st().boxes[x], ids = [...new Set([...doc.querySelectorAll(`[data-k="${k}"]`)].map(e => e.dataset.p))].filter(i => i !== id);
      change(s => { for (const i of ids) { const p = part(s, i); for (const q of ["color", "bold", "italic", "k", "align", "w"]) if (from[q] === undefined) delete p[q]; else p[q] = from[q]; if (x) { if (col) s.boxes[i] = col; else delete s.boxes[i]; } } }); h.toast(ids.length ? `Same look on ${ids.length} other${ids.length === 1 ? "" : "s"}.` : "There is no other part of this kind.");
    }
    function remove() {
      const id = sel.id, k = kind(), r = range(); if (r) { const ls = E.replace(L(st(), id), ...r); return write(ls, r[0]); }
      ed = null; sel = null; change(s => { if (E.FIELD[id]) { s[E.FIELD[id]] = ""; if (s.parts[id]) delete s.parts[id].runs; } else if (k === "sign") s.sign = ""; else if (k === "pic") { s.pics = s.pics.filter(x => x.id !== id); s.moves = s.moves.filter(m => m.id !== id); delete s.parts[id]; } else if (k === "td" || k === "th") part(s, id).runs = []; else s.gone.push(id); }); h.toast(`${E.KINDS[k] || "Text"} removed${E.SHARED.includes(id) ? " everywhere on the page" : ""}. Undo brings it back.`);
    }
    function whole() { // what bigger thing does this belong to?
      const e = node(sel); if (!e) return null; const k = e.dataset.k, li = e.closest("li"); if (k === "li" && li.closest("[data-b]")) return ["Remove the whole list", li.closest("[data-b]").dataset.b]; if (k === "td" || k === "th") return ["Remove the whole table", e.closest("[data-b]")?.dataset.b];
      if (["h2", "h3", "num", "noun", "big", "toc"].includes(k)) { const s = e.closest("[data-s]"); return s ? [s.matches(".step") ? "Remove the whole step" : "Remove the whole section", s.dataset.s] : null; } return null;
    }
    function removeWhole() { const w = whole(); if (!w?.[1]) return; ed = null; sel = null; change(s => s.gone.push(w[1])); h.toast("Removed. Undo brings it back."); }
    const newId = () => "x" + Date.now().toString(36).slice(-5) + Math.random().toString(36).slice(2, 5);
    function anchor() { // where does a new text go? Under the chosen part, or under what you see in the middle
      const e = node(sel), blocks = [...doc.querySelectorAll("[data-b]")], top = b => ({to: idOf(b), before: true}); if (e) { const u = e.closest("[data-b]"); if (u) return {to: idOf(u)}; const step = e.closest(".step"), first = step?.querySelector("[data-b]"); if (first) return top(first); const cv = e.closest(".cover"); if (cv) { if (e.dataset.k === "head") return {to: "head"}; const q = cv.querySelector(".sub") || cv.querySelector("h1") || e; return {to: q.dataset.p}; }
        const end = e.closest(".end"); if (end) { const q = [...end.querySelectorAll("[data-p]")].find(x => !x.closest("li")); if (q) return {to: q.dataset.p, before: true}; } const big = e.closest(".toc,.deal"); if (big?.dataset.s) return {to: big.dataset.s}; if (e.matches("p,h2") && !e.matches(".lab,.foot")) return {to: e.dataset.p}; }
      const mid = win.innerHeight / 2, near = blocks.map(b => { const r = b.getBoundingClientRect(); return [Math.abs((r.top + r.bottom) / 2 - mid), b]; }).sort((a, b) => a[0] - b[0])[0]; return near ? {to: idOf(near[1])} : {to: "head"};
    }
    function addPic(what) {
      if (ed) endEdit(); if (st().pics.length >= 40) return h.toast("40 stickers are the most one guide can hold."); const a = anchor(), id = "pic" + newId().slice(1);
      change(s => { s.pics.push({id, ...what}); s.moves.push({id, to: a.to, before: !!a.before}); }); sel = {id, n: 0}; node(sel)?.scrollIntoView({block: "center"}); drawSel();
    }
    function addBox() { if (ed) endEdit(); if (st().extra.length >= 60) return h.toast("60 extra texts are the most one guide can hold."); const a = anchor(), id = newId(); change(s => { s.extra.push(id); s.parts[id] = {runs: [{t: NEW}]}; s.moves.push({id, to: a.to, before: !!a.before}); }); startEdit({id, n: 0}, {all: true}); node(sel)?.scrollIntoView({block: "nearest"}); drawSel(); }
    function copyBox() { const from = sel.id, id = newId(); if (!E.plain(L(st(), from)).trim()) return h.toast("Write something in this text first."); if (ed) endEdit(); change(s => { s.extra.push(id); s.parts[id] = JSON.parse(JSON.stringify(s.parts[from])); if (s.boxes[from]) s.boxes[id] = s.boxes[from]; s.moves.push({id, to: from, before: false}); }); sel = {id, n: 0}; node(sel)?.scrollIntoView({block: "nearest"}); drawSel(); }

    // ---------- the bar ----------
    const ALIGN = {left: "M3 5h18M3 10h11M3 15h18M3 20h11", center: "M3 5h18M7 10h10M3 15h18M7 20h10", right: "M3 5h18M10 10h11M3 15h18M10 20h11"};
    function drawBar() {
      const bar = $("bar"), k = kind(); if (!sel || !box || moving) { bar.style.display = "none"; barKey = ""; return; }
      const text = canType(k), x = ground(), big = whole(), u = unit(node(sel)), key = [sel.id, sel.n, k, !!x, paintBox, big?.[0], text && otherWords(), inFlow(u)].join(); if (!x) paintBox = false;
      if (key !== barKey) {
        barKey = key; const b = (t, fn, id, title) => { const q = el("button", {type: "button", textContent: t, id: "bar-" + id, title: title || ""}); q.onclick = fn; q.onmousedown = e => e.preventDefault(); return q; }, one = el("div", {className: "one"}), two = el("div", {className: "two"});
        if (text) one.append(b("Bold", bold, "bold"), b("Italic", italic, "italic")); one.append(b("A−", () => resize(-1), "smaller", "Smaller"), b("A+", () => resize(1), "bigger", "Bigger"));
        if (text) { const q = el("input", {type: "number", id: "bar-px", className: "px", min: 6, max: 200, title: "The exact letter size, in pixels"}); q.setAttribute("aria-label", "Exact letter size in pixels"); const go = () => { if (+q.value >= 6 && Math.abs(+q.value - Math.round(pxNow())) > .4) exact(+q.value); }; q.onkeydown = e => { e.stopPropagation(); if (e.key === "Enter") { e.preventDefault(); go(); } }; q.onchange = go; one.append(el("label", {className: "pxl"}, q, "px")); }
        const pic = k === "pic" && picOf(sel.id); if (pic?.sticker) { const id = sel.id, q = el("input", {type: "text", id: "bar-say", className: "say", maxLength: 40, value: pic.text, title: "The words on the sticker"}); q.setAttribute("aria-label", "Words on the sticker"); q.onkeydown = e => { e.stopPropagation(); if (e.key === "Enter") q.blur(); }; q.oninput = () => change(s => { s.pics.find(p => p.id === id).text = q.value; }, "say" + id); one.prepend(q); }
        if (x) one.append(el("u"), b(text ? "Text" : k === "pic" ? "Sticker" : "Number", () => { paintBox = false; drawBar(); }, "paint-text", "The colors change the letters"), b(k === "pre" ? "Box" : "Background", () => { paintBox = true; drawBar(); }, "paint-box", "The colors change the area behind it")); one.append(el("u"));
        for (const [c, name] of COLORS) { const q = b("", () => paint(c), "c-" + c, name); q.className = "dot"; q.dataset.c = c; q.style.background = P[c]; q.setAttribute("aria-label", name); one.append(q); }
        const w = el("input", {type: "color", id: "bar-any", value: "#1f4a3a", title: "Any other color"}); w.setAttribute("aria-label", "Any other color"); w.oninput = () => paint(w.value, "wheel" + sel.id); w.onchange = () => { lastTag = ""; w.blur(); if (ed) render(); }; one.append(el("label", {className: "dot any", title: "Any other color"}, "+", w));
        if (wide(k)) { one.append(el("u")); for (const a in ALIGN) { const q = b("", () => line(a), a, {left: "Left", center: "Middle", right: "Right"}[a]); q.className = "pic"; q.setAttribute("aria-label", q.title); q.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="${ALIGN[a]}"/></svg>`; one.append(q); } }
        if (inFlow(u)) two.append(b("Move up", () => shift(-1), "up"), b("Move down", () => shift(1), "down"));
        if (E.SHARED.includes(sel.id)) two.append(el("span", {className: "small"}, "Changes everywhere on the page")); else if (!["label", "sign", "head", "sub", "big", "pic"].includes(k)) two.append(b(`Use on all: ${E.KINDS[k].toLowerCase()}`, onAll, "all", "The same look, not the same words"));
        if (E.isExtra(sel.id)) two.append(b("Make a copy", copyBox, "copy")); two.append(b("Reset look", reset, "reset", "Color, size and place as before. Your words stay")); if (text && otherWords()) two.append(b("Original words", original, "original", "The words from the guide")); two.append(b("Remove", remove, "remove")); if (big?.[1]) two.append(b(big[0], removeWhole, "whole"));
        bar.replaceChildren(one, two);
      }
      const p = st().parts[sel.id] || {}, ls = text ? some() : [], same = ls.length && ls.every(q => q.c === ls[0].c) ? ls[0].c || p.color : ls.length ? null : p.color, col = paintBox ? st().boxes[x.dataset.x] || (x.dataset.x === "cover" ? st().cover : null) : same;
      const nr = $("bar-px"); if (nr && document.activeElement !== nr) nr.value = Math.round(pxNow()); $("bar-bold")?.setAttribute("aria-pressed", isBold()); $("bar-italic")?.setAttribute("aria-pressed", isItalic()); $("bar-paint-text")?.setAttribute("aria-pressed", !paintBox); $("bar-paint-box")?.setAttribute("aria-pressed", paintBox); bar.querySelectorAll("[data-c]").forEach(q => q.setAttribute("aria-pressed", !!col && S.hex(col).toLowerCase() === P[q.dataset.c].toLowerCase())); for (const a in ALIGN) $("bar-" + a)?.setAttribute("aria-pressed", (p.align || "left") === a);
      bar.style.left = bar.style.top = "0"; bar.style.maxWidth = ""; bar.style.display = "block"; const W = $("hold").clientWidth, H = $("hold").clientHeight, w = bar.offsetWidth, hh = bar.offsetHeight, above = box.y - hh - 12, below = box.b + (ed ? 38 : 14); const side = frame.offsetLeft + frame.offsetWidth * scale() + 16; if (h.view() === "phone" && W - side > 290) { bar.style.maxWidth = W - side - 8 + "px"; bar.style.left = side + "px"; bar.style.top = within(box.y, 8, Math.max(8, H - bar.offsetHeight - 8)) + "px"; return; } // phone: next to the page, so it covers nothing
      const low = H - hh - 8, tight = box.b > low - 14 && box.b < H + 14; bar.style.left = within(box.x, 8, Math.max(8, W - w - 8)) + "px"; bar.style.top = (above >= 4 ? above : below + hh <= H - 4 ? below : tight ? 8 : low) + "px";
    }

    // ---------- keys ----------
    function key(e) {
      if (!doc || $("s2").hidden || e.isComposing) return; const k = e.key.toLowerCase(), mod = e.metaKey || e.ctrlKey, a = document.activeElement, field = a && a !== frame && /^(INPUT|TEXTAREA)$/.test(a.tagName) && a.type !== "color";
      if (mod && k === "z") { e.preventDefault(); e.shiftKey ? redo() : undo(); return; } if (field) return; if (mod && k === "b") { e.preventDefault(); if (sel) { if (ed) readSel(); bold(); } return; } if (mod && k === "i") { e.preventDefault(); if (sel) { if (ed) readSel(); italic(); } return; } if (mod && k === "u") { e.preventDefault(); return; }
      if (k === "escape") { e.preventDefault(); if (ed) endEdit(); else { sel = null; drawSel(); } return; } if (ed && mod && k === "a") { e.preventDefault(); ed.a = 0; ed.b = L(st(), ed.id).length; putSel(node(ed), ed.a, ed.b); drawBar(); return; } if (ed) return; if (mod && k === "a") { e.preventDefault(); if (sel && canType(kind())) startEdit(sel, {all: true}); return; } if (!sel || (a && a !== frame && a !== document.body)) return;
      if (k === "backspace" || k === "delete") { e.preventDefault(); return remove(); } if (k === "enter" && canType(kind())) { e.preventDefault(); return startEdit(sel); }
      const d = {arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1]}[k]; if (!d) return; e.preventDefault(); const id = idOf(unit(node(sel))), o = off(id), n = e.shiftKey ? 20 : 4, r = holder(id).getBoundingClientRect(), y = r.top + win.scrollY;
      change(s => setOff(s, id, o.x + within(d[0] * n, Math.min(0, 40 - r.right), Math.max(0, win.innerWidth - 40 - r.left)), o.y + within(d[1] * n, Math.min(0, 20 - y - r.height), Math.max(0, doc.documentElement.scrollHeight - 20 - y))), "keys" + id);
    }
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", e => { if ($("s2").hidden || e.target.closest("#bar,#grip,#side,#mover,#tools,#undo,#redo")) return; if (ed) endEdit(); if (e.target.closest("#stage") && sel) { sel = null; drawSel(); } });
    $("undo").onclick = undo; $("redo").onclick = redo; $("addbox").onclick = addBox; for (const b of document.querySelectorAll("#undo,#redo,#tools button")) b.addEventListener("mousedown", e => e.preventDefault());
    $("gridbtn").onclick = () => { grid = !grid; $("gridbtn").setAttribute("aria-pressed", grid); drawGrid(); }; $("snapbtn").onclick = () => { snap = !snap; $("snapbtn").setAttribute("aria-pressed", snap); h.toast(snap ? "Texts drop in between other texts, and parts click into place." : `Drag any part anywhere. This place counts for the ${h.view() === "phone" ? "phone" : "laptop and the PDF"}; the other view keeps its own.`); };
    $("hold").addEventListener("wheel", e => { if (doc && e.target !== frame) win.scrollBy(0, e.deltaY); }, {passive: true});

    return {
      attach(d, f, fresh) { doc = d; win = f.contentWindow; frame = f; if (fresh) { past = []; future = []; } sel = ed = comp = null; lastTag = ""; const c = d.createElement("style"); c.textContent = `body{user-select:none;-webkit-user-select:none;cursor:default}[data-p]{cursor:grab}[data-p]:not([contenteditable=true]):hover{outline:1px dashed #7a9bd6;outline-offset:3px}[contenteditable=true]{user-select:text;-webkit-user-select:text;cursor:text;outline:none;min-width:8px}.extra{min-height:1em}`; d.head.append(c); listen(); render(); buttons(); },
      leave() { if (ed) endEdit(); sel = null; doc = null; drawSel(); }, change, render, addPic, look(e) { const x = e?.closest?.("[data-p]") || e?.querySelector?.("[data-p]"); if (x) { if (ed) endEdit(); sel = {id: x.dataset.p, n: E.find(doc, x.dataset.p).filter(q => q.dataset.p === x.dataset.p).indexOf(x)}; } drawSel(); }, redraw: () => { if (doc?.body) { drawGrid(); drawSel(); } }, get sel() { return sel; }, get ed() { return ed; }, undo, redo,
      setField(f, v) { change(s => { s[f] = v; if (s.parts[f]) delete s.parts[f].runs; }, "field" + f); }
    };
  };
})();

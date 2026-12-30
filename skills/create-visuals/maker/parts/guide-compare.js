// DO THE GUIDE AND ITS CAROUSEL SAY THE SAME? Looks in both directions: is a tip or prompt from the guide missing on the slides,
// and does a slide say something that isn't in the guide? A carousel is shorter on purpose, so shorter text is fine.
// Used by the guide maker and by make-guide.mjs.
(function () {
  const plain = t => String(t || "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[*`]/g, "").replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\u00a0/g, " ").trim();
  const words = t => plain(t).toLowerCase().match(/[\p{L}\p{N}]+(?:['.,][\p{L}\p{N}]+)*/gu) || [];
  const flat = t => words(t).join(" ");
  // how much do two texts share? 1 = the same words
  function alike(a, b) { const x = words(a), y = words(b), n = new Map(); if (!x.length || !y.length) return 0; for (const w of y) n.set(w, (n.get(w) || 0) + 1); let k = 0; for (const w of x) if (n.get(w)) { k++; n.set(w, n.get(w) - 1); } return 2 * k / (x.length + y.length); }
  const TALK = /^\s*\**(You|AI)(?:\s*\(([^()\n]{1,60})\))?:\**\s*/i, isTalk = t => plain(t).split("\n").filter(x => TALK.test(x)).length > 1;
  const said = t => plain(t).split("\n").map(x => x.replace(TALK, "$2 ")).join("\n");
  const cut = (t, n = 60) => { t = plain(t).replace(/\s+/g, " "); return t.length > n ? t.slice(0, n).trim() + "…" : t; };
  const best = (t, list) => list.map(x => [alike(t, x.t), x]).sort((a, b) => b[0] - a[0])[0] || [0, null];

  // is this carousel about this guide? The share of the guide's steps that stand on a slide with the same title
  function share(g, slides) { const steps = g.steps.filter(s => s.n); return steps.length ? steps.filter(s => slides.some(d => alike(s.name, d.head) >= .8)).length / steps.length : 0; }
  // the newest carousel that fits. Several parts ("part 1", "part 2") count together. all = [{name, time, slides}]
  function pick(g, all) {
    const fit = all.filter(c => Array.isArray(c.slides) && c.slides.length > 1).map(c => ({...c, share: share(g, c.slides)})).filter(c => c.share >= .3).sort((a, b) => b.time - a.time); if (!fit.length) return null;
    const nr = c => c.name.match(/\bpart\s*(\d+)/i)?.[1], one = fit.find(c => c.share >= .6 && !nr(c)); if (one && !(nr(fit[0]))) return one;
    const parts = new Map(); for (const c of fit) if (nr(c) && !parts.has(nr(c))) parts.set(nr(c), c); if (!parts.size) return one || fit[0];
    const list = [...parts].sort((a, b) => a[0] - b[0]).map(x => x[1]); return {name: list.map(c => c.name).join(" + "), time: Math.max(...list.map(c => c.time)), slides: list.flatMap((c, k) => c.slides.map((s, i) => ({...s, at: list.length > 1 ? `Part ${nr(c)}, slide ${i + 1}` : ""}))), parts: list.length};
  }

  // -> [{side: "slides" or "guide", m, step}]. side = where it's missing
  function compare(g, carousel) {
    const out = [], slides = carousel.slides.map((s, i) => ({...s, at: s.at || `Slide ${i + 1}`})), say = (side, m, step) => out.push({side, m, step}), noun = g.noun || "Step";
    const code = [], talks = []; let step = 0; // the prompts and chats of the guide, each with its step
    const parts = [{t: g.before.map(x => x.text).join("\n\n"), n: 0}, ...g.steps.map((x, i) => ({t: x.text, n: i + 1})), {t: g.after.map(x => x.text).join("\n\n"), n: 0}];
    for (const p of parts) { for (const m of p.t.matchAll(/^\s*```\s*(\w*)\n([\s\S]*?)^\s*```/gm)) if (!/^(bash|sh|zsh|shell)$/.test(m[1]) && !/[├└│]/.test(m[2])) code.push({t: m[2].trim(), step: p.n}); const q = p.t.split("\n").filter(l => /^>/.test(l)).map(l => l.replace(/^> ?/, "")).filter(l => l.trim()).join("\n"); if (isTalk(q)) talks.push({t: said(q), step: p.n}); }
    const onSlides = slides.filter(s => plain(s.prompt) && !/_{3}/.test(s.prompt)).map(s => ({t: isTalk(s.prompt) ? said(s.prompt) : s.prompt, at: s.at, talk: isTalk(s.prompt)}));

    // title and line under it
    const c = slides[0]; if (!carousel.parts && c) { const a = `${g.cover.leads ? g.cover.sign + " " : ""}${g.cover.head}`, b = `${/^\d+$/.test(plain(c.sign)) ? plain(c.sign) + " " : ""}${plain(c.head)}`; if (flat(a) !== flat(b)) say("both", `Other title. Guide: "${cut(a)}". Slide 1: "${cut(b)}".`); if (g.cover.sub && plain(c.text) && flat(g.cover.sub) !== flat(c.text)) say("both", `Other line under the title. Guide: "${cut(g.cover.sub, 80)}". Slide 1: "${cut(c.text, 80)}".`); }
    // steps
    const tips = slides.filter(s => /^\d+$/.test(plain(s.sign)) && s.layout !== "sign" && s !== c);
    g.steps.forEach((x, i) => { if (!x.n) return; const same = slides.find(s => alike(x.name, s.head) >= .8), nr = tips.find(s => +plain(s.sign) === +x.n);
      if (!same && !nr) say("slides", `${noun} ${x.n}, "${cut(x.name)}", isn't on the slides.`, i + 1);
      else if (same && flat(same.head) !== flat(x.name)) say("both", `${noun} ${x.n} has two titles. Guide: "${cut(x.name)}". ${same.at}: "${cut(same.head)}".`, i + 1);
      else if (!same) say("both", `${noun} ${x.n} has two titles. Guide: "${cut(x.name)}". ${nr.at}: "${cut(nr.head)}".`, i + 1);
      else if (tips.includes(same) && +plain(same.sign) !== +x.n) say("both", `"${cut(x.name)}" is number ${x.n} in the guide and ${plain(same.sign)} on ${same.at.toLowerCase()}.`, i + 1); });
    // prompts and chats, both ways
    for (const x of [...code.map(x => ({...x, kind: "prompt"})), ...talks.map(x => ({...x, kind: "chat"}))]) { const [k, y] = best(x.t, onSlides), where = x.step ? ` in ${noun.toLowerCase()} ${g.steps[x.step - 1].n || x.step}` : "";
      if (k < .6) say("slides", `The ${x.kind}${where}, "${cut(x.t, 50)}", isn't on the slides.`, x.step); else if (flat(x.t) !== flat(y.t)) say("both", `The ${x.kind}${where} has other words on ${y.at.toLowerCase()}.`, x.step); }
    for (const y of onSlides) if (best(y.t, [...code, ...talks])[0] < .6) say("guide", `${y.at}: the ${y.talk ? "chat" : "prompt"} "${cut(y.t, 50)}" isn't in the guide.`);
    // sentences and numbers on a slide that the guide doesn't have
    const text = plain([g.title, g.cover.sub, g.give, g.get, g.hook, ...parts.map(p => p.t), ...g.steps.map(x => x.name), ...g.before.map(x => x.name), ...g.after.map(x => x.name)].join("\n")), have = new Set(words(text)), rows = text.split(/\n+/).map(t => new Set(words(t)));
    const small = /^(the|and|that|this|with|for|you|your|are|was|were|from|they|them|have|has|not|but|out|its|it's|into|then|than|what|when|how|who|why)$/;
    slides.forEach((s, i) => { if (i === 0 || ["comment", "save", "ask"].includes(s.layout)) return;
      for (const line of [s.text, s.list, s.after].filter(Boolean).flatMap(t => plain(t).split(/\n+|(?<=[.!?:)])\s+(?=[\p{Lu}\d"])/u))) {
        const w = words(line).filter(x => x.length > 2 && !small.test(x)); if (!w.length) continue; const nums = words(line).filter(x => /\d/.test(x) && !have.has(x)), k = Math.max(0, ...rows.map(r => w.filter(x => r.has(x)).length / w.length));
        if (nums.length) say("guide", `${s.at} says ${nums.join(", ")} ("${cut(line, 70)}"). That isn't in the guide.`); else if (w.length > 2 && k < .5) say("guide", `${s.at}: "${cut(line, 80)}" isn't in the guide.`); } });
    return out;
  }
  window.GUIDECOMPARE = {compare, pick, share, alike};
})();

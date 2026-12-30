// THE WORDS. Spreads a pasted text over the slides, and writes the question for Claude when you want ideas.
// Rule: a pasted text is never rewritten. Every word lands on a slide, nothing is added.
(function () {
  const tidy = s => String(s).replace(/\r/g, "").replace(/[\u00a0\u2028]/g, " ").replace(/\[([^\]]+)\]\([^)\s]+\)/g, "$1").replace(/__(?=\S)(.+?)(?<=\S)__/g, "$1").replace(/^([ \t]*(?:(?:slide|folie)[ \t]*\d+[ \t]*[:.–—-][ \t]*|#{1,6}[ \t]+|[-•*][ \t]+|\d{1,2}[.)][ \t]+)?)\*\*(?=\S)([^*\n]+)\*\*(?=[ \t]*$)/gmi, "$1$2").replace(/\*\*([^*\n]*:)\*\*/g, "$1").replace(/^\*\*([^*\n]+)\*\*(?=[ \t]*:)/gm, "$1").replace(/^[ \t]*>[ \t]?/gm, "").trim();
  const count = s => s.split(/\s+/).filter(Boolean).length;
  const BULLET = /^\s*(?:[-•*–✓✔]|\d{1,2}[.)])\s+/;
  const SLIDE = /^\W*(?:slide|folie)\s*\d+\b\s*(?:\([^)]*\)|\[[^\]]*\])?\s*[:.\-–—|]?\s*\W*$|^\W*(?:slide|folie)\s*\d+\b\s*(?:\([^)]*\)|\[[^\]]*\])?\s*[:.\-–—|]\s*/i;
  const ROLEWORD = /^(cover|title|hook|intro|main( part| point)?|content|end|ending|close|closing|last slide|cta|call to action)\W*$/i;
  const NUMBERED = /^(?:([A-Za-zÀ-ž]{2,14})\s+)?#?(\d{1,2})\s*(?:[.):]|\s[-–—])\s+(?=\S)/; // "1. ", "Habit 1: ", "Tip 2 - "
  const PROMPT = /^(?:(?:copy this |the )?prompt\s*(?:to copy\s*)?|where to find it\s*):\s*/i;

  // ---------- one text -> pieces, one per slide ----------
  function pieces(raw) {
    const lines = tidy(raw).split("\n");
    if (lines.filter(l => SLIDE.test(l)).length > 1) { // "Slide 1: ..."
      const out = []; for (const l of lines) if (SLIDE.test(l)) { const rest = l.replace(SLIDE, "").trim(); out.push(rest && !ROLEWORD.test(rest) ? [rest] : []); } else if (out.length) out[out.length - 1].push(l); else if (l.trim()) out.push([l]);
      return out.map(x => x.join("\n").trim()).filter(Boolean);
    }
    const t = lines.join("\n");
    if (/^\s*([-*_=])\1{2,}\s*$/m.test(t)) return t.split(/^\s*(?:-{3,}|\*{3,}|_{3,}|={3,})\s*$/m).map(x => x.trim()).filter(Boolean);
    let b = t.split(/\n\s*\n/).map(x => x.trim()).filter(Boolean);
    if (b.length === 1) b = b[0].split("\n").map(x => x.trim()).filter(Boolean);
    if (b.length === 1) b = b[0].match(/[^.!?…]+(?:[.!?…]+["”’)]*|$)\s*/g).map(x => x.trim()).filter(Boolean);
    const title = x => { const l = x.split("\n"); return l.length === 1 && !PROMPT.test(x) && !/^\s*[-•*–✓✔]\s/.test(x) && (/^#{1,6}\s/.test(x) || NUMBERED.test(x) && count(x) <= 14 || count(x) <= 10 && !/[.!?…:]["”’)]*$/.test(x)); };
    const list = x => x.split("\n").length > 1 && x.split("\n").every(l => BULLET.test(l));
    const out = [];
    b.forEach((x, i) => { // a title belongs to the text under it. The first piece is the cover and stays alone.
      const last = out.length - 1, before = b[i - 1], ending = i === b.length - 1 && (/\?["”’)]*$/.test(x.split("\n")[0]) || /\b(comment|save|share|follow)\b/i.test(x));
      if (i > 1 && !ending && ((title(before) && !title(x)) || PROMPT.test(x) || (list(x) && /:$/.test(before)))) out[last] += "\n" + x; else out.push(x);
    });
    return out;
  }

  // is it slide text already, or something to shorten first (a guide, an article, a link, a rough idea)?
  const LINK = /^<?https?:\/\/\S+>?$/i;
  function ready(raw, single) {
    const t = tidy(raw), n = t.split("\n").filter(l => l.trim()).length; if (LINK.test(raw.trim()) || n < 2) return false;
    if (single) return n <= 16 && t.split("\n").every(l => count(l) <= 16);
    const p = pieces(raw); return p.length > 1 && p.length <= 14 && p.every(x => count(x) <= 70) && count(t) <= 420;
  }

  // ---------- one piece -> the words of one slide ----------
  function read(piece) {
    const o = {}, rest = [], items = []; let inPrompt = false;
    for (let l of piece.replace(/^#{1,6}\s+/gm, "").replace(/^```.*$/gm, "").split("\n")) {
      l = l.trim(); if (!l) { continue; }
      if (PROMPT.test(l)) { inPrompt = true; if (/^where/i.test(l)) o.box = "Where to find it"; l = l.replace(PROMPT, ""); o.prompt = o.prompt || ""; if (!l) continue; }
      if (inPrompt) o.prompt += (o.prompt ? "\n" : "") + l; else rest.push(l);
    }
    let head = rest.shift() || ""; const n = head.match(NUMBERED);
    if (n) { o.sign = n[2]; if (n[1]) o.label = n[1]; head = head.slice(n[0].length); }
    else head = head.replace(/^[-•–]\s+/, "");
    const cut = count(head) > 14 && head.match(/^(.+?[.!?…]["”’)]*)\s+(.+)$/s); // a long paragraph: its first sentence is the headline
    if (cut) { head = cut[1]; rest.unshift(cut[2]); }
    o.head = head;
    const bullets = rest.filter(l => BULLET.test(l));
    if (bullets.length > 1) { for (const l of rest) (BULLET.test(l) ? items : (o.over ??= [])).push(l.replace(BULLET, "")); o.list = items.join("\n"); o.text = (o.over || []).join("\n"); delete o.over; }
    else o.text = rest.join("\n");
    return o;
  }

  // ---------- pasted text + kind of post -> slides ----------
  function spread(raw, starter, L) {
    const start = starter.slides, first = start[0], soft = L[first.layout].style === "soft" || start.slice(1, -1).every(s => L[s.layout].style === "soft") && start.length > 1, color = (start[1] || first).color, end = start[start.length - 1];
    if (L[first.layout].kind === "onepager") {
      const lines = tidy(raw).replace(/^#{1,6}\s+/gm, "").split("\n").map(x => x.trim()).filter(Boolean), head = lines.shift() || "", m = head.match(/^(\d{1,3})\s+(.+)$/s);
      return [{...first, sign: m ? m[1] : String(lines.length || ""), head: m ? m[2] : head, list: lines.map(x => x.replace(BULLET, "")).join("\n")}];
    }
    const parts = pieces(raw).map(read), cover = parts.shift(), out = []; if (!cover) return null;
    const m = !cover.sign && cover.head.match(/^(\d{1,3}(?:%|x)?)\s+(.+)$/s), extra = [cover.text, cover.list, cover.prompt].filter(Boolean).join("\n");
    if (L[first.layout].kind === "cover" && L[first.layout].fields.includes("sign")) out.push({...first, sign: m ? m[1] : cover.sign || "→", head: m ? m[2] : cover.head, text: extra});
    else out.push({...first, head: (cover.sign ? cover.sign + ". " : "") + cover.head, text: extra});
    // the last piece is the ending, unless it is one more tip
    const tail = parts.length > 1 ? parts[parts.length - 1] : null, isEnd = tail && !tail.sign && !tail.prompt && (!tail.list || end.layout === "list"); if (isEnd) parts.pop();
    for (const p of parts) {
      const base = {color, label: p.label || ""};
      if (p.prompt !== undefined || p.sign) out.push({...base, layout: "tip", sign: p.sign || "", head: p.head, text: [p.text, p.list].filter(Boolean).join("\n"), prompt: p.prompt || "", ...(p.box ? {box: p.box} : {})});
      else if (p.list) out.push({...base, layout: "list", head: p.head, list: p.list, after: p.text});
      else out.push({...base, layout: soft ? "softtext" : "point", head: p.head, text: p.text});
    }
    if (!isEnd) { out.push(end); return out; }
    if (tail.list) { out.push({...end, label: "", head: tail.head, list: tail.list, after: tail.text}); return out; }
    const whole = [tail.head, tail.text].filter(Boolean).join("\n"), word = whole.match(/^(.*?)\b[Cc]omment(?: below)?(?: with)?(?: the word)?:?\s+["“”'‘’„]?([A-ZÄÖÜ][A-ZÄÖÜ0-9]{1,14})\b["”“'’]?[ ,]*(.*)$/s);
    if (word) { const lead = word[1].trim(); out.push({layout: "comment", color: end.color, label: "", head: lead, word: word[2], text: word[3].trim()}); if (!lead) { const x = out[out.length - 1]; x.head = x.text; x.text = ""; } }
    else if (/\b(save|share|bookmark|send (this|it))\b/i.test(whole)) out.push({layout: "save", color: end.color, label: "", head: tail.head, text: tail.text});
    else out.push({layout: "ask", color: end.color, label: "", head: tail.head, text: tail.text});
    return out;
  }

  // ---------- the question for Claude ----------
  const NAMES = {sign: "Number", head: "Headline", text: "Text", prompt: "Prompt", word: "Word", list: "List", after: "Last line"};
  const HOW = {sign: "one number, or →", head: "at most 9 words", text: "at most 25 words", prompt: "one prompt people can copy, at most 40 words", word: "one word in capitals", list: "3 to 6 short points, one per line", after: "one short line"};
  const RULES = "Use my voice if you can see my brand file. Plain words, short sentences. Don't invent facts, numbers or experiences: write [your fact] where something is missing.";
  const show = (d, L, val) => L[d.layout].fields.filter(f => f !== "label" && f !== "box" && val(d, f) && val(d, f) !== L[d.layout].sample[f]).map(f => `${NAMES[f]}: ${val(d, f).replace(/\n/g, " / ")}`).join("\n   ") || "(empty)";

  function askSlide(post, i, L, val, role, wish) {
    const d = post.slides[i], l = L[d.layout], fields = l.fields.filter(f => !["label", "after", "box"].includes(f) && (f !== "sign" || role !== "main"));
    return `I'm making a carousel. Give me 3 different options for slide ${i + 1} of ${post.slides.length}.
${RULES}

What this slide has to do: ${{cover: "make people stop", main: "give one idea", end: "say what to do next", single: "put everything on one picture"}[role]}. ${l.help}
${wish.trim() ? `What I want: ${wish.trim()}\n` : ""}
My carousel so far:
${post.slides.map((s, n) => `${n + 1}. ${show(s, L, val)}`).join("\n")}

Answer only in this form, nothing before or after:
${[1, 2, 3].map(n => `Option ${n}\n${fields.map(f => `${NAMES[f]}: ${n === 1 ? HOW[f] : "..."}`).join("\n")}`).join("\n\n")}`;
  }

  // a guide, article, link or rough idea -> a question that makes Claude shorten it to slides
  const ENDING = {list: "is a checklist: a headline, then 3 to 5 short points, each on its own line with \"- \" in front", comment: "says what people get and asks for one word in capitals: \"Comment WORD and I'll send it to you.\"", save: "asks people to save this or send it to someone", ask: "is one open question people can answer"};
  function askDraft(starter, source, single) {
    const t = source.trim(), link = LINK.test(t);
    const from = link ? `Open this link and read all of it first: ${t}\nIf you can't open it, don't guess what it says. Ask me to paste the text instead.` : `My text:\n"""\n${t || "[paste your text or idea here]"}\n"""`;
    if (single) return `Turn ${link ? "the page behind the link" : "my text"} into one picture that people save: a headline and a list.
${RULES}
Stay close to my words and use only what's in there. Pick the 5 to 10 points that help most.

${from}

Answer only in this form, nothing before or after:
headline, at most 8 words
first point, at most 9 words
second point`;
    return `Turn ${link ? "the page behind the link" : "my text"} into a carousel. Kind of post: ${starter.name}. ${starter.brief}
${RULES}

How to shorten it:
- Stay close to my words and use only what's in there. Leave out what people can live without, instead of squeezing everything in.
- 5 to 12 slides, one idea per slide: a headline of at most 9 words, then at most 25 words.
- Slide 1 makes people stop.
- In the text, put **two stars** around the few words people must not miss. At most one spot per slide, never in a headline.
- Numbered steps or tips: write the number in the headline, like "Step 1: headline".
- A prompt people can copy: word for word, on its own line that starts with "Prompt:".
- Menu paths: one per line, under a line that says "Where to find it:".
- No links on the slides.
- The last slide ${ENDING[starter.slides[starter.slides.length - 1].layout]}.

${from}

Answer only in this form, nothing before or after:
Slide 1: headline

Slide 2: headline
text

Slide 3: Step 1: headline
text
Prompt: a prompt to copy, only if there is one

Slide 4: ...`;
  }

  // Claude's answer -> options to click. Also reads answers that don't follow the form exactly.
  function options(answer, fields) {
    const t = tidy(answer); if (!t) return [];
    const parts = /^\W*option\s*\d+/im.test(t) ? t.split(/^\W*option\s*\d+[^\n\w]*(?=\n|$)|^\W*option\s*\d+\s*[:.\-–—]?\s*/im).slice(1) : t.split(/\n\s*\n/);
    const back = Object.fromEntries(Object.entries(NAMES).map(([f, n]) => [n.toLowerCase(), f])), out = [];
    for (const p of parts) {
      const o = {}; let now = null;
      for (const line of p.split("\n")) {
        const m = line.match(/^\W*(number|headline|text|prompt|word|list|last line)\s*:\s*(.*)$/i);
        if (m) { now = back[m[1].toLowerCase()]; o[now] = m[2].trim(); }
        else if (line.trim()) { if (now) o[now] += (o[now] ? "\n" : "") + line.trim(); else { now = "head"; o.head = line.trim().replace(BULLET, ""); now = "text"; o.text = ""; } }
      }
      for (const f in o) { o[f] = o[f].replace(/^["“](.*)["”]$/s, "$1").trim(); if (f === "list") o[f] = o[f].split("\n").map(x => x.replace(BULLET, "")).join("\n"); if (!fields.includes(f) || !o[f]) delete o[f]; }
      if (Object.keys(o).length && !(Object.keys(o).length === 1 && /:$/.test(o.head || ""))) out.push(o); // skips "Here are three ideas:"
    }
    return out.slice(0, 6);
  }

  window.WORDS = {pieces, spread, ready, askSlide, askDraft, options};
})();

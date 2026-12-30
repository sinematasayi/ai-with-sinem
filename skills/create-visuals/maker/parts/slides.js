// THE SLIDES. Turns a slide's words + layout + color into a picture.
// Used by both the carousel maker (parts/maker.js) and Claude (make.mjs), so both always get the same result.
// No brand values in here: colors, fonts and the name come from brand/brand.js.
(function () {
  const B = window.BRAND, P = B.palette, HEX = /^#[0-9a-f]{6}$/i;

  // insta = the slide as it is (4:5), with a little more background above and below (3:4). So nothing that was placed by hand moves.
  const SIZES = {
    insta: {w: 1080, h: 1440, base: "feed", pad: 45, name: "Instagram post"},
    feed: {w: 1080, h: 1350, name: "LinkedIn post"},
    story: {w: 1080, h: 1920, name: "Story or Reel cover"},
    substack: {w: 1500, h: 1000, name: "Substack cover"},
    wide: {w: 1920, h: 1080, name: "LinkedIn article cover"}
  };

  // fields = which words this layout takes. sample = the words you see before you type your own.
  // use = one line for the menu. help = one line next to the slide. fine = sample words that may stay as they are.
  const all = ["feed", "story", "substack", "wide"], tall = ["feed", "story"];
  const LAYOUTS = {
    sign: {name: "Big sign", use: "A number or an arrow makes people stop", help: "One promise, as short as you can. A number works well.", style: "bold", kind: "cover", sizes: all, fields: ["label", "sign", "head", "text"], color: "dark1",
      sample: {label: "Series name", sign: "3", head: "words that make people stop", text: ""}},
    photocover: {name: "Photo + headline", use: "Your picture on top, big words below", help: "Pick a photo with you in it, then say what the post is about.", style: "bold", kind: "cover", sizes: all, photo: true, fields: ["label", "head"], color: "dark1",
      sample: {label: "Series name", head: "Your headline goes here"}},
    quote: {name: "Quiet sentence", use: "Quote marks and a softer headline", help: "One honest sentence, the way you would say it.", style: "soft", kind: "cover", sizes: all, mark: true, fields: ["label", "head", "text"], color: "dark2",
      sample: {label: "Series name", head: "One honest sentence goes here", text: ""}},
    point: {name: "Main point", use: "One idea and one line that explains it", help: "Say the idea in the headline. Explain it in one sentence.", style: "bold", kind: "statement", sizes: all, fields: ["label", "head", "text"], color: "white",
      sample: {label: "Why it matters", head: "Say your *main point* here.", text: "Add one sentence that explains it."}},
    tip: {name: "Tip", use: "A numbered tip, with or without a prompt", help: "One tip, why it helps, and a prompt people can copy. No prompt? Leave it empty and the words move to the bottom.", style: "bold", kind: "tip", sizes: tall, fields: ["label", "sign", "head", "text", "prompt", "box"], color: "white",
      sample: {label: "Tip", sign: "1", head: "One tip per slide.", text: "Explain in one or two sentences why it helps.", prompt: "Put a prompt here that people can copy.", box: ""}},
    list: {name: "Checklist", use: "Short points in a list", help: "Three to five short points. One per line.", style: "bold", kind: "list", sizes: tall, fields: ["label", "head", "list", "after"], color: "dark1",
      sample: {label: "Save this", head: "Your checklist", list: "First thing\nSecond thing\nThird thing", after: ""}},
    bars: {name: "Time bars", use: "How long each thing takes", help: "Three to five things. One per line: name | time | one line about it. The bars follow the numbers.", style: "bold", kind: "list", sizes: tall, fields: ["label", "head", "list", "after"], color: "tint",
      sample: {label: "Your plan", head: "Ready in 6 hours.", list: "First thing | 1 hour | One line about it.\nSecond thing | 2 hours | One line about it.\nThird thing | 3 hours | One line about it.", after: ""}},
    softtext: {name: "Story text", use: "Softer, a few sentences", help: "Two or three sentences, the way you would tell a friend.", style: "soft", kind: "statement", sizes: all, fields: ["label", "head", "text"], color: "dark2",
      sample: {label: "The story", head: "What it felt like.", text: "Two or three sentences, the way you would tell a friend."}},
    softphoto: {name: "Photo + words", use: "Your picture with a line below", help: "Add your photo and say what people don't see in it. A big number sits on top of the photo.", style: "soft", kind: "statement", sizes: all, photo: true, fields: ["label", "sign", "head", "text"], color: "dark2",
      sample: {label: "The moment", head: "A few words about this picture.", text: ""}},
    photo: {name: "Full photo", use: "Only your picture", help: "The picture says it all here. No words needed.", style: "soft", kind: "photo", sizes: all, photo: true, full: true, fields: [], color: "dark2", sample: {}},
    comment: {name: "Comment a word", use: "People comment, you send them something", help: "Use this when you have something finished to send. Say what they get and give them one word.", style: "bold", kind: "statement", sizes: tall, last: true, fields: ["label", "head", "word", "text"], fine: ["label", "text"], color: "dark1",
      sample: {label: "Your next step", head: "Say what they will get", word: "WORD", text: "and I’ll send it to you."}},
    save: {name: "Save or share", use: "People keep it or send it on", help: "Works for almost every post. You can leave the words as they are.", style: "bold", kind: "statement", icon: true, sizes: tall, last: true, fields: ["label", "head", "text"], fine: ["label", "head", "text"], color: "dark1",
      sample: {label: "Before you go", head: "Save this for later.", text: "Send it to someone who needs it."}},
    ask: {name: "Closing question", use: "Leaves people thinking", help: "One open question people can answer in the comments.", style: "soft", kind: "statement", sizes: all, last: true, fields: ["label", "head", "text"], color: "dark1",
      sample: {label: "Your turn", head: "What do you want people to think about?", text: ""}},
    onepager: {name: "One-pager", use: "Everything on one picture", help: "Six to ten short points people want to keep.", style: "bold", kind: "onepager", sizes: ["feed"], last: true, fields: ["sign", "head", "list"], color: "dark1",
      sample: {sign: "6", head: "things worth saving", list: "First thing\nSecond thing\nThird thing\nFourth thing\nFifth thing\nSixth thing"}},
    onepagerphoto: {name: "One-pager + photo", use: "Everything on one picture, with you in it", help: "Six to ten short points people want to keep.", style: "bold", kind: "onepager", sizes: ["feed"], last: true, photo: true, fields: ["head", "list"], color: "dark1",
      sample: {head: "6 things worth saving", list: "First thing\nSecond thing\nThird thing\nFourth thing\nFifth thing\nSixth thing"}}
  };

  // which layouts fit which place in the carousel
  const ROLES = {cover: ["sign", "photocover", "quote"], main: ["point", "tip", "quote", "list", "bars", "softtext", "softphoto", "photo"], end: ["comment", "save", "quote", "ask", "list"], single: ["onepager", "onepagerphoto"]};
  function role(slides, i) {
    const s = slides[i], L = LAYOUTS[s.layout];
    if (slides.length === 1 && L.kind === "onepager") return "single";
    return i === 0 ? "cover" : i === slides.length - 1 && ROLES.end.includes(s.layout) ? "end" : "main";
  }

  const PARTS = {label: "Small line at the top", sign: "Big sign", head: "Headline", text: "Text", prompt: "Prompt box", box: "Title of the box", word: "Word box", list: "List",
    after: "Last line", handle: "Your name", page: "Page number", arrow: "Arrow", next: "Line to the next slide", photo: "Photo"};
  const BOX = /^box[a-z0-9]+$/, NEW_BOX = "Your text"; // extra text boxes: box + a few letters
  const partName = p => PARTS[p] || (PIC.test(p) ? "Sticker or icon" : "Extra text");
  const PIC = /^pic[a-z0-9]+$/, picOf = (d, id) => (d.pics || []).find(x => x.id === id); // stickers, icons and logos: pic + a few letters
  const TEXTS = ["label", "head", "text", "prompt", "box", "word", "list", "after", "next", "handle"], editable = p => TEXTS.includes(p) || BOX.test(p); // you can type in these on the slide
  const ONE_LINE = ["label", "box", "word", "next", "handle"];

  const CSS = `
.cm{position:relative;overflow:hidden;background:var(--bg);color:var(--tx);font-family:var(--fb);font-size:42px;line-height:1.38;font-weight:400;text-align:left;font-variant-ligatures:none;-webkit-font-smoothing:antialiased}
.cm *{box-sizing:border-box;margin:0;padding:0}
.cm svg.sign{position:absolute;inset:0;width:100%;height:100%;overflow:hidden}
.cm svg.sign text{font-family:var(--fh);font-weight:800;fill:var(--sg)}
.cm .top{position:absolute;left:88px;top:var(--topy,88px);max-width:calc(100% - 176px);font:500 calc(30px*var(--k,1))/1.1 var(--fl);letter-spacing:.06em;text-transform:uppercase;color:var(--lb)}
.cm .main .top{position:static;margin-bottom:34px}
.cm .foot{position:absolute;left:88px;right:88px;bottom:var(--footy,80px);height:32px;display:flex;justify-content:space-between;align-items:center;color:var(--ft)}
.cm .foot>span{font:500 calc(28px*var(--k,1))/1 var(--fl)}
.cm .foot [data-part=handle]{font:400 calc(29px*var(--k,1))/1.1 var(--fb);letter-spacing:-.01em;white-space:pre;color:var(--nm)}
.cm .foot [data-part=page]{margin-left:auto}
.cm .foot [data-part=page]+svg{margin-left:22px}
.cm.photo .foot{bottom:48px}
.cm .foot svg{display:block;flex:none;margin-left:auto;width:calc(72px*var(--k,1));height:calc(32px*var(--k,1));stroke:var(--ar)}
.cm .main{position:absolute;left:88px;right:88px;bottom:var(--mainy,176px)}
.cm h2{font-family:var(--fh);font-weight:800;font-size:calc(var(--f,100px)*var(--k,1));letter-spacing:-.025em;line-height:.96;text-wrap:balance;overflow-wrap:break-word}
.cm h2{color:var(--hd)}
.cm .extra{position:absolute;overflow-wrap:break-word}
.cm .stick{position:absolute;display:flex;align-items:center;justify-content:center;rotate:var(--tilt,0deg)}
.cm .stick svg{position:absolute;inset:0;width:100%;height:100%;display:block;overflow:visible}
.cm .stick img{width:100%;height:100%;display:block;object-fit:contain}
.cm .stick b{position:relative;font:800 calc(var(--fs)*var(--k,1))/1 var(--fh);letter-spacing:-.015em;text-align:center;white-space:pre}
.cm .talk{display:flex;flex-direction:column;align-items:flex-start;gap:calc(20px*var(--t,1));margin-top:40px}
.cm .talk p,.cm .talk p+p{margin:0;max-width:86%;padding:calc(20px*var(--t,1)) 32px calc(22px*var(--t,1));border-radius:34px;line-height:1.32;font-size:calc(34px*var(--s,1)*var(--t,1)*var(--k,1))}
.cm .talk .me{align-self:flex-end;border-bottom-right-radius:8px;background:var(--mine);color:var(--minetx)}
.cm .talk p.new{position:relative;margin-top:calc(44px*var(--t,1))}
.cm .talk p.new::before{content:attr(data-who);position:absolute;bottom:calc(100% + 8px);left:4px;font:600 calc(28px*var(--t,1))/1 var(--fb,inherit);color:var(--hd);white-space:nowrap}
.cm .talk .me.new::before{left:auto;right:4px}
.cm .talk .ai{border-bottom-left-radius:8px;background:var(--box);color:var(--boxtx);box-shadow:inset 0 0 0 2px var(--talkln)}
.cm [data-host]{white-space:pre-wrap}
.cm [contenteditable]{outline:none;cursor:text;user-select:text;-webkit-user-select:text}
.cm p{font-size:calc(42px*var(--s,1)*var(--t,1)*var(--k,1));line-height:1.38;letter-spacing:-.01em;color:var(--pc);text-wrap:pretty;overflow-wrap:break-word}
.cm p+p{margin-top:18px}
.cm .txt{margin-top:36px}
.cm.cover .txt,.cm.statement .txt{margin-top:34px;max-width:820px}
.cm.cover .txt p,.cm.statement .txt p{font-size:calc(48px*var(--s,1)*var(--t,1)*var(--k,1));line-height:1.3}
.cm .after{margin-top:44px}
.cm.tip h2{max-width:660px}
.cm .prompt{background:var(--box);border-radius:2px;padding:38px 44px 42px;margin-top:44px}
.cm .prompt b{display:block;font:500 calc(28px*var(--k,1))/1 var(--fl);letter-spacing:.06em;text-transform:uppercase;color:var(--boxlb)}
.cm .prompt p{font-size:calc(40px*var(--s,1)*var(--t,1)*var(--k,1));line-height:1.36;margin-top:22px;color:var(--boxtx)}
.cm .prompt p+p{margin-top:22px}
.cm .prompt strong{display:block;font:800 calc(var(--w)*var(--k,1))/1 var(--fh);letter-spacing:-.01em;margin-top:20px;color:var(--boxtx)}
.cm .field{background:none;padding:0}
.cm .chat{background:var(--box);border:3px solid var(--boxln);border-radius:44px;padding:37px 27px 27px 41px}
.cm .chat p{margin-top:0}
.cm .chat p+p{margin-top:16px}
.cm .chat .bar{display:flex;justify-content:space-between;align-items:center;margin-top:26px;color:var(--boxtx)}
.cm .chat .bar>svg{width:calc(44px*var(--k,1));height:calc(44px*var(--k,1));margin-left:-4px;opacity:.85}
.cm .chat i{display:flex;align-items:center;justify-content:center;width:calc(80px*var(--k,1));height:calc(80px*var(--k,1));border-radius:26px;background:var(--boxlb);color:var(--boxar)}
.cm .chat i svg{width:55%;height:55%}
.cm .ctx{display:flex;justify-content:space-between;gap:30px;padding:20px 44px 0;font:500 calc(28px*var(--k,1))/1.2 var(--fb);color:var(--ft)}
.cm .ctx span{display:flex;align-items:center;gap:14px;white-space:nowrap}
.cm .ctx svg{width:1.2em;height:1.2em}
.cm ol{list-style:none;margin-top:56px}
.cm li{display:flex;gap:40px;padding:calc(34px*var(--t,1)) 0;border-top:3px solid currentColor;color:var(--li);font-size:calc(48px*var(--s,1)*var(--t,1)*var(--k,1));line-height:1.22;letter-spacing:-.01em;align-items:baseline}
.cm li b{flex:none;width:calc(48px*var(--k,1));font:800 calc(64px*var(--s,1)*var(--t,1)*var(--k,1))/1 var(--fh);color:var(--ac)}
.cm li span{text-wrap:balance;min-width:0;overflow-wrap:break-word}
.cm.soft h2{font-weight:500;letter-spacing:-.02em;line-height:1.08}
.cm.soft .txt{margin-top:44px;max-width:none}
.cm.soft .txt p{font-size:calc(44px*var(--s,1)*var(--t,1)*var(--k,1));line-height:1.42}
.cm.soft .mark{height:92px;width:132px;display:block;margin-bottom:52px;color:var(--sg)}
.cm .pic{position:absolute;top:0;overflow:hidden;background:var(--nophoto)}
.cm .pic img{position:absolute;display:block;max-width:none}
.cm .pic div{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:500 34px/1.4 var(--fl);color:#444;text-align:center}
.cm.onepager{background:var(--paper);color:var(--ink)}
.cm .band{position:absolute;left:0;right:0;top:0;height:392px;background:var(--bg);color:var(--tx);overflow:hidden}
.cm.onepager .band h2{position:absolute;bottom:42px;right:60px}
.cm .grid{position:absolute;left:88px;right:88px;top:414px;height:790px;display:grid;grid-template-columns:1fr 1fr;grid-auto-flow:column;column-gap:52px}
.cm .grid div{display:flex;gap:14px;padding-top:18px;border-top:3px solid var(--rule);font-size:calc(var(--g)*var(--k,1));line-height:1.1;font-weight:500;letter-spacing:-.015em;min-width:0}
.cm .grid div.first{border-top-color:transparent}
.cm .grid span{text-wrap:balance;min-width:0;overflow-wrap:break-word}
.cm .grid i{flex:none;width:calc(var(--g)*1.57*var(--k,1));font:800 calc(var(--g)*1.24*var(--k,1))/.86 var(--fh);font-style:normal;color:var(--items);letter-spacing:-.04em}
.cm.onepager .foot{--ft:var(--muted);--nm:var(--muted);bottom:74px}
.cm .gap{display:inline-block;height:1.02em;line-height:1;color:transparent!important;border-bottom:2px solid var(--gl,var(--pc));max-width:100%;overflow:hidden;vertical-align:baseline}
.cm li .gap{--gl:var(--li)}
.cm .prompt .gap{--gl:var(--boxtx)}
.cm .plain{background:none;padding:0;margin-top:56px}
.cm .plain b{font-size:calc(26px*var(--k,1));font-weight:600}
.cm .rows{display:grid;column-gap:36px}
.cm .rows p{grid-column:1/-1;display:grid;grid-template-columns:subgrid;align-items:end;margin:0;padding-top:34px;font-size:calc(36.7px*var(--s,1)*var(--t,1)*var(--k,1));line-height:1.25}
.cm .rows p.tab{padding-top:38px}
.cm .rows p.hd{padding-top:0;font:600 calc(26px*var(--k,1))/1.1 var(--fl);letter-spacing:.03em;text-transform:uppercase;color:var(--boxlb)}
.cm .prompt.tight .rows p{margin:0;padding-top:14px}
.cm .tight .rows{margin-top:8px}
.cm .rows .cell{min-width:0}
.cm .rows .wide{grid-column:1/-1}
.cm .rows .fill{display:flex;align-items:flex-end;gap:14px}
.cm .rows .fill .gap{flex:1 1 60px;min-width:40px;width:0}
.cm .next{display:flex;align-items:center;gap:26px;margin-top:56px;font:700 calc(40px*var(--s,1)*var(--k,1))/1.2 var(--fb);letter-spacing:-.01em;color:var(--nx)}
.cm .next svg{flex:none;width:calc(96px*var(--k,1));height:calc(38px*var(--k,1));stroke:currentColor}
.cm.light.light .next{font-size:calc(37.8px*var(--s,1)*var(--k,1));margin-top:52px}
.cm.pad{box-sizing:content-box;border:solid var(--edge,var(--bg));border-width:45px 0;overflow:visible}
.cm.pad svg.sign{overflow:visible}
.cm.pad.onepager{--edge:var(--paper)}
.cm.pad.onepager .band{top:-45px;padding-top:45px;box-sizing:content-box}
.cm.pad.onepager .band svg.sign{top:45px;height:calc(100% - 45px)}
.cm.light.onepager .band{height:300px}
.cm.light.onepager .band h2{bottom:46px}
.cm.light.onepager .grid{top:346px;height:850px}
.cm.light.onepager .grid div{border-top-width:2px;padding-top:22px}
.cm.light.onepager .grid i{font-weight:700}
.cm .sep{font-size:0;letter-spacing:0}
.cm .bars li,.cm.light.light .bars li{display:grid;grid-template-columns:1fr auto;gap:0 24px;padding:0 0 calc(30px*var(--t,1));border:0;line-height:1.3}
.cm .bars li span{text-wrap:pretty}
.cm .bars .nm{font-weight:700}
.cm .bars .ds{grid-column:1/3;grid-row:2;font-size:.92em;line-height:1.35;margin-top:calc(4px*var(--t,1))}
.cm .bars i{grid-column:1/3;grid-row:3;height:calc(46px*var(--t,1)*var(--k,1));margin-top:calc(14px*var(--t,1));border-radius:13px;background:var(--bar)}
.cm .bars li:first-child i{background:var(--li)}
.cm.light.light .top{font-size:calc(27px*var(--k,1))}
.cm.light.light .foot>span{font-size:calc(26px*var(--k,1))}
.cm.light.light .foot svg{width:calc(60px*var(--k,1))}
.cm.light.light h2{line-height:1;max-width:none}
.cm.light.light.soft h2{line-height:1.07}
.cm.light.light .txt{margin-top:32px;max-width:810px}
.cm.light.light.hasphoto .txt{margin-top:28px;max-width:870px}
.cm.light.light .txt p{font-size:calc(37.8px*var(--s,1)*var(--t,1)*var(--k,1));line-height:1.45}
.cm.light.light .txt p+p{margin-top:20px}
.cm.light.light ol{margin-top:44px}
.cm.light.light li{gap:32px;padding:calc(27px*var(--t,1)) 0;border-top:2px solid color-mix(in srgb,currentColor 35%,transparent);font-size:calc(35.6px*var(--s,1)*var(--t,1)*var(--k,1));line-height:1.5;letter-spacing:-.008em}
.cm.light.light li span{text-wrap:pretty}
.cm.light.light li b{width:calc(32px*var(--k,1));font-size:calc(42px*var(--s,1)*var(--t,1)*var(--k,1))}
.cm.light.light.soft .mark{height:73px;width:104px;margin-bottom:40px}
`;

  // ---------- small helpers ----------
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  // ---------- words with a style ----------
  // Stored as text: **bold**, ~~smaller~~, *second color*. Everything else, and every mix, is {{b n i u c=light1 z=1.2|words}}:
  // b = bold, n = not bold, i = italic, u = not italic, c = a color, z = the size compared to the rest. \ in front of a sign means: just the sign.
  // Inside the maker it is a list of letters, each with its own style. So a style is on or off, and signs can't pile up.
  const SMALL = .74, INKS = {...P}, isInk = c => c === "accent" || HEX.test(c) || Object.hasOwn(INKS, c);
  function letters(s) {
    const out = []; let first = true;
    for (const line of String(s ?? "").split("\n")) {
      if (!first) out.push({t: "\n"}); first = false;
      const bits = []; let i = 0;
      while (i < line.length) {
        const free = line.slice(i).match(/^\{\{([a-z0-9#=. ]*)\|((?:\\.|[^\\}]|\}(?!\}))*)\}\}/i);
        if (free) { const st = {}; for (const w of free[1].split(" ")) { if (w === "b") st.b = true; if (w === "n") st.b = false; if (w === "i") st.i = true; if (w === "u") st.i = false; if (w.startsWith("c=") && isInk(w.slice(2))) st.c = w.slice(2); if (w.startsWith("z=")) { const z = +w.slice(2); if (z >= .3 && z <= 4 && z !== 1) st.z = z; } }
          for (const ch of free[2].replace(/\\(.)/g, "$1")) for (const u of ch.split("")) bits.push({t: u, ...st}); i += free[0].length; continue; }
        if (line[i] === "\\" && "*~{}|\\".includes(line[i + 1] || "x")) { bits.push({t: line[i + 1]}); i += 2; continue; }
        const m = line.startsWith("**", i) ? "**" : line.startsWith("~~", i) ? "~~" : line[i] === "*" ? "*" : null;
        if (m) { bits.push({mark: m}); i += m.length; continue; }
        bits.push({t: line[i++]});
      }
      // marks work in pairs. One without a partner is just a sign.
      const on = {}, left = {}; for (const x of bits) if (x.mark) left[x.mark] = (left[x.mark] || 0) + 1;
      const lone = {}; for (const k in left) if (left[k] % 2) lone[k] = left[k]; const seen = {};
      for (const x of bits) {
        if (!x.mark) { const st = {...x}; if (on["**"] && st.b === undefined) st.b = true; if (on["~~"] && !st.z) st.z = SMALL; if (on["*"] && !st.c) st.c = "accent"; out.push(st); continue; }
        seen[x.mark] = (seen[x.mark] || 0) + 1; if (seen[x.mark] === lone[x.mark]) { for (const u of x.mark) out.push({t: u}); continue; } on[x.mark] = !on[x.mark];
      }
    }
    return out;
  }
  const alike = (a, b) => a.b === b.b && a.i === b.i && a.c === b.c && a.z === b.z;
  function runs(ls) { const out = []; for (const x of ls) { const q = out[out.length - 1]; if (q && alike(q, x) && x.t !== "\n" && q.t !== "\n") q.t += x.t; else out.push({...x}); } return out; }
  const styled = x => x.b !== undefined || x.i !== undefined || x.c !== undefined || x.z !== undefined;
  function write(ls) {
    const rs = runs(ls.map(x => x.t === "\n" ? {t: "\n"} : x)), safe = s => s.replace(/[\\*{}|]|~(?=~)|~$/g, "\\$&");
    return rs.map((x, i) => {
      if (x.t === "\n") return "\n"; const s = safe(x.t); if (!styled(x)) return s;
      const near = [rs[i - 1], rs[i + 1]].some(q => q && q.t !== "\n" && styled(q)), tidy = !near && x.t.trim() === x.t && s === x.t, only = [x.b !== undefined, x.i !== undefined, x.c !== undefined, x.z !== undefined].filter(Boolean).length === 1;
      if (tidy && only) { if (x.b === true) return `**${s}**`; if (x.z === SMALL) return `~~${s}~~`; if (x.c === "accent") return `*${s}*`; }
      return `{{${[x.b === true ? "b" : x.b === false ? "n" : "", x.i === true ? "i" : x.i === false ? "u" : "", x.c ? "c=" + x.c : "", x.z ? "z=" + x.z : ""].filter(Boolean).join(" ")}|${s}}}`;
    }).join("");
  }
  const plain = s => letters(s).map(x => x.t).join(""); // the words without any style
  // type or delete: the letters from a to b become the new words, in the style of the letter in front
  function replace(s, a, b, put = "") {
    const ls = letters(s), like = ls[a - 1] && ls[a - 1].t !== "\n" ? ls[a - 1] : ls[b > a ? a : b] && ls[a]?.t !== "\n" ? ls[a] : {}, {t: _, ...st} = like?.t ? like : ls.slice(0, a).reverse().find(x => x.t !== "\n") || {}; // on a new line: the style of the line above
    ls.splice(a, b - a, ...put.split("").map(ch => ch === "\n" ? {t: ch} : {t: ch, ...st})); return write(ls);
  }
  // give the letters from a to b a style. undefined takes that style away.
  function format(s, a, b, st) { const ls = letters(s); for (let i = a; i < b; i++) if (ls[i] && ls[i].t !== "\n") for (const k in st) st[k] === undefined ? delete ls[i][k] : ls[i][k] = st[k]; return write(ls); }

  // Reset: the letters from a to b get back the style they had in the text "was". New words in between get none.
  function restyle(s, was, a = 0, b = 1e6) {
    const L = letters(s), M = letters(was); let p = 0, q = 0; while (p < L.length && p < M.length && L[p].t === M[p].t) p++; while (q < L.length - p && q < M.length - p && L[L.length - 1 - q].t === M[M.length - 1 - q].t) q++;
    return write(L.map((x, i) => i < a || i >= b ? x : i < p ? M[i] : i >= L.length - q ? M[i - L.length + M.length] : {t: x.t}));
  }

  const html = (s, big, gaps) => runs(letters(s)).map(x => {
    if (x.t === "\n") return "<br>";
    let h = esc(x.t); if (gaps) h = h.replace(/_{3,}/g, '<span class="gap">$&</span>'); if (big) h = h.replace(/([ft])\1/g, '<span style="letter-spacing:.002em">$1</span>$1').replace(/(\p{L})-(?=\p{L})/gu, "$1\u2011"); // the headline font sets "ff" and "tt" too tight. And never split re-reads over two lines
    if (!styled(x)) return h;
    return `<span data-run style="${x.b === undefined ? "" : `font-weight:${x.b ? big ? 800 : 700 : big ? 500 : 400};`}${x.i === undefined ? "" : `font-style:${x.i ? "italic" : "normal"};`}${x.z ? `font-size:${x.z}em;` : ""}${x.c ? `color:${x.c === "accent" ? "var(--ac)" : hex(x.c)}` : ""}">${h}</span>`;
  }).join("");
  const words = (s, gaps) => html(s, false, gaps), headline = s => html(s, true);
  const paras = s => String(s).split(/\n+/).map(x => x.trim()).filter(Boolean);
  const lum = h => { const v = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(x => x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  const hex = c => HEX.test(c) ? c : P[c]; // a color is a name from the brand or a color number like #1F4A3A
  const contrast = (a, b) => { const [x, y] = [lum(hex(a)), lum(hex(b))].sort((p, q) => q - p); return (x + .05) / (y + .05); };
  const boxOf = (d, id) => (d.extra || []).find(x => x.id === id);
  // the words of any part: a field of this slide type, your name, or an extra text box
  const val = (d, f) => BOX.test(f) ? boxOf(d, f)?.text ?? "" : f === "handle" ? d.name ?? (B.handle || B.name) : f === "next" ? d.next ?? "" : d[f] === undefined ? (LAYOUTS[d.layout].sample[f] || "") : d[f];
  const setVal = (d, f, v) => { if (BOX.test(f)) { const x = boxOf(d, f); if (x) x.text = v; } else if (f === "handle") d.name = v; else d[f] = v; };
  const move = (d, part) => ({x: 0, y: 0, k: 1, ...(d.move && d.move[part])}), look = (d, part) => (d.style && d.style[part]) || {};
  const baseBold = (d, part) => { const L = LAYOUTS[d.layout]; return look(d, part).bold ?? (part === "word" || part === "sign" || (part === "head" && L.style !== "soft")); };
  // page = {n: 2, of: 6}. Stories and wide pictures have nothing to swipe, so they get no arrow and no number.
  const hasPage = (d, size, page) => !!page && page.of > 1 && size === "feed" && d.page !== false;
  const hasArrow = (d, size, page) => d.arrow === undefined ? size === "feed" && d.next === undefined && (page ? page.n < page.of : !LAYOUTS[d.layout].last) : d.arrow;
  const strip = (d, size) => size === "feed" && !(d.handle === false && d.page === false) ? 128 : 0; // the strip under a full photo
  const css = o => Object.entries(o).map(([k, v]) => `${k}:${v}`).join(";");
  const INKVAR = {label: "--lb", head: "--hd", text: "--pc", after: "--pc", next: "--nx", list: "--li", prompt: "--boxtx", box: "--boxlb", word: "--boxtx", handle: "--nm", page: "--ft", arrow: "--ar"};
  const partAttr = (d, part, extra) => {
    const m = move(d, part), s = look(d, part), o = [`translate:${m.x || 0}px ${m.y || 0}px`, `--k:${m.k || 1}`];
    if (s.color) o.push(`${INKVAR[part] || "--pc"}:${hex(s.color)}`);
    if (s.italic !== undefined && part !== "word") o.push(`font-style:${s.italic ? "italic" : "normal"}`);
    if (s.bold !== undefined && part !== "word") o.push(`font-weight:${s.bold ? part === "head" ? 800 : 700 : part === "head" ? 500 : 400}`);
    if (s.align) o.push(`text-align:${s.align}`); if (m.w && !["handle", "page", "arrow"].includes(part)) o.push(`width:${m.w}px;max-width:none`);
    if (extra) o.push(extra); return `data-part="${part}" style="${o.join(";")}"`;
  };
  // the lines of a part. While you type in it, empty lines stay and every line knows where it starts.
  let typing = null;
  function lines(d, part, wrap) {
    const s = val(d, part), on = typing === part; let at = 0;
    let rows = on || part !== "list" ? String(s).split("\n") : paras(s); // empty lines between stay, at the start and end they don't
    if (!on) { while (rows.length && !plain(rows[0]).trim()) rows = rows.slice(1); while (rows.length && !plain(rows[rows.length - 1]).trim()) rows = rows.slice(0, -1); }
    return rows.map((x, i) => { const a = `data-ln data-at="${at}"`; at += plain(x).length + 1; return wrap(words(x, d.light) + (!plain(x) ? "<br data-x>" : ""), a, i); }).join("");
  }
  // lines to fill in: ___ is a line that runs to the edge, | starts the next column. A first row without lines is the heading.
  // Every letter stays in the page, also the hidden ones, so typing works the same as everywhere else.
  function cellsOf(x) {
    const ls = letters(x), cells = [[]], seps = []; let sep = "";
    for (let i = 0; i < ls.length; i++) {
      if (ls[i].t === "|") { let c = cells[cells.length - 1]; while (c.length && c[c.length - 1].t === " ") sep = c.pop().t + sep; sep += "|"; while (ls[i + 1]?.t === " ") { sep += " "; i++; } seps.push(sep); sep = ""; cells.push([]); }
      else cells[cells.length - 1].push(ls[i]);
    }
    return cells.map((c, i) => ({text: write(c), gap: /_{3}/.test(c.map(q => q.t).join("")), sep: seps[i] || ""}));
  }
  // time bars: "name | time | one line about it". The first number in the time sets how long the bar is.
  function bars(d) {
    const on = typing === "list"; let at = 0, all = String(val(d, "list")).split("\n").map(x => { const p = plain(x), r = {at, p, cells: cellsOf(x)}; at += p.length + 1; r.n = parseFloat((plain(r.cells[1]?.text || "").match(/\d+(?:[.,]\d+)?/) || ["0"])[0].replace(",", ".")); return r; }).filter(r => on || r.p.trim());
    const max = Math.max(...all.map(r => r.n), 0) || 1;
    return all.map(r => `<li data-ln data-at="${r.at}">${r.cells.map((c, i) => `<span class="${["nm", "tm"][i] || "ds"}">${words(c.text, d.light)}${!r.p ? "<br data-x>" : ""}${c.sep ? `<span class="sep">${c.sep}</span>` : ""}</span>`).join("")}${r.n ? `<i contenteditable="false" style="width:${Math.max(4, r.n / max * 100).toFixed(1)}%"></i>` : ""}</li>`).join("");
  }
  function rows(d) {
    const s = val(d, "prompt"), on = typing === "prompt"; let at = 0;
    const all = String(s).split("\n").map(x => { const r = {at, plain: plain(x), cells: cellsOf(x)}; at += r.plain.length + 1; return r; }).filter(r => on || r.plain.trim());
    const n = Math.max(1, ...all.map(r => r.cells.length)), cols = Array.from({length: n}, (_, i) => n === 1 || all.some(r => r.cells.length > 1 && r.cells[i]?.gap) ? "minmax(0,1fr)" : "max-content");
    return `<div class="rows" ${host("prompt")} style="grid-template-columns:${cols.join(" ")}">${all.map((r, i) => {
      const tab = r.cells.length > 1, hd = !i && tab && all.length > 1 && !r.cells.some(c => c.gap);
      return `<p data-ln data-at="${r.at}" class="${hd ? "hd" : tab && all[0].cells.length > 1 && !all[0].cells.some(c => c.gap) ? "tab" : ""}">${r.cells.map(c => `<span class="cell${c.gap ? " fill" : ""}${tab ? "" : " wide"}">${words(c.text, true)}${!r.plain ? "<br data-x>" : ""}${c.sep ? `<span class="sep">${c.sep}</span>` : ""}</span>`).join("")}</p>`; }).join("")}</div>`;
  }
  // a conversation in the prompt box: every line starts with "You:" or "AI:". "You (Search: it looks things up):" puts that label above the bubble
  const TALK = /^\s*(You|AI)(?:\s*\(([^()\n]{1,60})\))?:\s*/i, isTalk = d => LAYOUTS[d.layout].fields.includes("prompt") && plain(val(d, "prompt")).split("\n").filter(x => TALK.test(x)).length > 1;
  function talk(d) {
    let at = 0, who = "me", named = ""; const on = typing === "prompt";
    return `<div ${partAttr(d, "prompt")}><div class="talk" ${host("prompt")}>${String(val(d, "prompt")).split("\n").map(x => { const p = plain(x), a = `data-ln data-at="${at}"`, m = p.match(TALK), n = m ? m[0].length : 0, ls = letters(x); at += p.length + 1; if (m) who = /^ai$/i.test(m[1]) ? "ai" : "me"; if (!on && !p.trim()) return ""; const first = !named.includes(who), tag = m?.[2]?.trim() || (first ? who === "ai" ? "AI" : "You" : ""); named += who; return `<p ${a} class="${who}${tag ? " new" : ""}" data-who="${esc(tag)}">${n ? `<span class="sep">${words(write(ls.slice(0, n)))}</span>` : ""}${words(write(ls.slice(n)))}${p.length === n ? "<br data-x>" : ""}</p>`; }).join("")}</div></div>`;
  }
  // stickers, icons, logos
  function sticks(d, src) {
    const K = window.STICKERS; if (!K) return "";
    return (d.pics || []).map(x => {
      const k = move(d, x.id).k || 1, col = look(d, x.id).color, at = `left:${x.x}px;top:${x.y}px;width:${x.w * k}px;height:${x.h * k}px`; let inner = "", more = "";
      if (x.src) inner = `<img alt="" draggable="false" decoding="sync" src="${esc(src(x.src))}"/>`;
      else if (x.icon) inner = `<svg viewBox="0 0 24 24" fill="none" stroke="${hex(col || autoInk(d))}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${K.ICONS[x.icon][1]}"/></svg>`;
      else { const T = K.STICKERS[x.sticker], fill = col || autoFill(d), ink = ["dark2", "dark1", "white", "ink"].find(c => contrast(c, fill) >= 4.5) || "ink", [ls, fs] = wrapSticker(x.text, T.room); more = `;--tilt:${T.tilt}deg;--fs:${fs}px;color:${hex(ink)}`;
        inner = `<svg viewBox="0 0 ${T.w} ${T.h}"><path fill="${hex(fill)}" d="${T.path}"/></svg><b${T.up ? ` style="margin-bottom:${T.up * k}px"` : ""}>${esc(ls.join("\n"))}</b>`; }
      return `<div class="stick" ${partAttr(d, x.id, at + more)}>${inner}</div>`; }).join("");
  }
  const autoInk = d => LAYOUTS[d.layout].kind === "onepager" ? "dark1" : ["light1", "dark1", "dark2"].filter(c => !(d.duo && c === "dark2") && !(d.color === "tint" && !d.duo && c === "dark1")).find(c => contrast(c, d.color) >= 4.5) || "ink";
  const autoFill = d => ["light1", "tint"].includes(d.color) ? d.duo ? "dark1" : "dark2" : "light1";
  const ruler = document.createElement("canvas").getContext("2d");
  // splits the words over 1 to 3 lines and takes the biggest letters that fit
  function wrapSticker(text, [w, h]) {
    ruler.font = `800 100px '${B.fonts.head}'`; const ws = String(text).trim().split(/\s+/), wide = l => ruler.measureText(l).width / 100; let best = [[String(text)], 10];
    const go = (lines, i) => { if (i === ws.length) { const fs = Math.floor(Math.min(w / Math.max(...lines.map(wide), .1), h / lines.length, 64)); if (fs > best[1]) best = [lines, fs]; return; } go([...lines.slice(0, -1), lines[lines.length - 1] + " " + ws[i]], i + 1); if (lines.length < 3) go([...lines, ws[i]], i + 1); };
    if (ws.length < 9) go([ws[0]], 1); return best;
  }
  const oneBlock = (d, part, big) => { const s = val(d, part), h = html(s, big); return h + (typing === part && (!plain(s) || plain(s).endsWith("\n")) ? "<br data-x>" : ""); };
  const host = (part, own) => `data-host="${part}"${own ? ' data-ln data-at="0"' : ""}${typing === part ? ' contenteditable="true" spellcheck="false"' : ""}`;

  const ARROW = d => `<svg ${partAttr(d, "arrow")} viewBox="0 0 72 32" fill="none" stroke-width="5"><path d="M0 16h68M54 2l14 14-14 14"/></svg>`;
  // a prompt looks like the field you paste it into. The small line under it names a folder and an AI.
  const icon = (p, w) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"><path d="${p}"/></svg>`;
  const chat = (d, k) => typeof d[k] === "string" ? d[k] : B.chat[k];
  // words to fill in, and lines under their own small title, need no box in the lighter design. boxed = true or false when someone picked it by hand.
  const isPlain = d => LAYOUTS[d.layout].fields.includes("prompt") && (d.boxed === undefined ? !!d.light && /_{3}/.test(plain(val(d, "prompt"))) || d.light === 2 && !!plain(val(d, "box")).trim() : !d.boxed);
  const isField = d => !isPlain(d) && LAYOUTS[d.layout].fields.includes("prompt") && (!!val(d, "prompt") || typing === "prompt") && !val(d, "box");
  const FIELD = d => { const f = chat(d, "folder"), m = chat(d, "model");
    return `<div class="prompt field" ${partAttr(d, "prompt")}><div class="chat"><div ${host("prompt")}>${lines(d, "prompt", (h, a) => `<p ${a}>${h}</p>`)}</div><div class="bar">${icon("M12 4v16M4 12h16", 1.8)}<i>${icon("M12 20V4M5 11l7-7 7 7", 2.4)}</i></div></div>${f || m ? `<div class="ctx"><span>${f ? icon("M3 7a2 2 0 0 1 2-2h4l2.5 3H19a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z", 1.8) + esc(f) : ""}</span><span>${esc(m)}</span></div>` : ""}</div>`; };
  const NEXT = '<svg viewBox="0 0 96 38" fill="none" stroke-width="6"><path d="M0 19h91M73 3l17 16-17 16"/></svg>';
  const MARK = '<svg class="mark" viewBox="0 0 132 92" fill="currentColor"><path d="M22 0h34q-9 40-9 92H0Q0 38 22 0zM92 0h34q-9 40-9 92H70Q70 38 92 0z"/></svg>';

  // a background with a free color: takes the brand colors that are easy to read on it
  function schemeFor(bg) {
    const text = contrast("white", bg) >= contrast("ink", bg) ? "white" : "ink", accent = ["light1", "dark1", "dark2"].find(c => contrast(c, bg) >= 4.5) || text;
    const items = contrast(bg, "white") >= 4.5 ? bg : "dark1";
    return {bold: {text, para: text, label: accent, sign: accent, accent, foot: text, box: accent, number: accent, items}, soft: {text: accent, para: text, label: accent, sign: accent, accent: text, foot: accent}};
  }
  const scheme = color => B.backgrounds[color] || schemeFor(color);

  function colors(d) {
    const L = LAYOUTS[d.layout], one = d.duo && scheme(d.color).duo || d.light && scheme(d.color).light, dark = d.duo && scheme(d.color).duo ? "dark1" : "dark2", c = one || scheme(d.color)[L.style], bold = one || scheme(d.color).bold, P = new Proxy({}, {get: (_, k) => hex(k)});
    const own = L.kind === "tip" ? c.number : c.sign;
    const sign = look(d, "sign").color || d.signColor && d.signColor !== d.color ? d.signColor : own;
    const bare = isPlain(d), field = isField(d), box = bare ? d.color : field ? d.boxColor || (one ? d.color === "light1" ? "tint" : "light1" : B.chat.box) : d.boxColor && d.boxColor !== d.color ? d.boxColor : (c.box || bold.box);
    const darkBox = contrast("white", box) > contrast("ink", box);
    return {bg: P[d.color], tx: P[c.text], hd: P[d.headColor || c.text], pc: P[d.textColor || c.para], li: P[d.textColor || c.text], lb: P[c.label], sg: P[sign], ac: P[c.accent], ft: P[c.foot], nm: P[one ? c.foot : ["rule", "muted"].find(g => contrast(g, d.color) >= 4.5) || c.foot], ar: P[L.kind === "onepager" && d.light === 2 ? contrast(d.color, "white") >= 4.5 ? d.color : "dark1" : L.style === "soft" ? c.foot : c.accent], nx: P[L.style === "soft" ? c.text : c.accent],
      box: P[box], boxtx: P[bare ? d.textColor || c.para : one ? darkBox ? "light1" : dark : darkBox ? "white" : "ink"], talkln: P[d.color === "white" || box === d.color ? "rule" : box], mine: P[d.duo ? "dark1" : d.color === "dark1" || d.color === "dark2" ? "light1" : one ? "dark2" : "dark1"], minetx: P[d.color === "dark1" || d.color === "dark2" ? d.color : "white"], boxlb: P[bare ? c.label : one ? darkBox ? "tint" : dark : darkBox ? "light1" : "dark1"], boxar: P[darkBox ? "ink" : "white"], boxln: field && box === d.color ? P[c.text] : "transparent", // same color as the slide: a thin line shows the field
      items: P[d.signColor && contrast(d.signColor, "white") >= 4.5 ? d.signColor : bold.items],
      ink: P.ink, muted: P.muted, rule: P.rule, paper: P.white, nophoto: P.rule};
  }

  const bandOf = (d, size) => isLight(d, size) ? 300 : 392;
  const picHeight = (d, size) => { const L = LAYOUTS[d.layout], Z = SIZES[size]; return L.full ? Z.h - strip(d, size) : L.kind === "onepager" ? bandOf(d, size) : Z.w > Z.h ? Z.h : Math.round(Z.h * .56); };
  const picWidth = (d, size) => { const L = LAYOUTS[d.layout], Z = SIZES[size]; return L.kind === "onepager" ? 500 : Z.w > Z.h && !L.full ? Math.round(Z.w * .42) : Z.w; };

  // where the photo sits inside its frame: x and y go from 0 to 1, zoom starts at 1 (= just fills the frame)
  function photoBox(ph, fw, fh) {
    const s = Math.max(fw / ph.w, fh / ph.h) * (ph.zoom || 1), w = ph.w * s, h = ph.h * s;
    return {w, h, s, left: (fw - w) * (ph.x ?? .5), top: (fh - h) * (ph.y ?? .5)};
  }

  function photoHTML(d, size, src) {
    const fw = picWidth(d, size), fh = picHeight(d, size), ph = d.photo;
    let inner = "<div>Drop your photo here</div>";
    if (ph) { const b = photoBox(ph, fw, fh); inner = `<img alt="" decoding="sync" draggable="false" src="${esc(src(ph.src))}" style="width:${b.w}px;height:${b.h}px;left:${b.left}px;top:${b.top}px"/>`; }
    return `<div class="pic" data-part="photo" style="height:${fh}px;width:${fw}px;left:${LAYOUTS[d.layout].kind === "onepager" ? 0 : SIZES[size].w - fw}px">${inner}</div>`;
  }

  // ---------- build one slide ----------
  function markup(d, size, src, page) {
    const L = LAYOUTS[d.layout], b = [], v = f => L.fields.includes(f) ? val(d, f) : "";
    const has = f => v(f) || typing === f; // a part you are typing in stays, also when it is empty
    const label = has("label") ? `<div class="top" ${partAttr(d, "label")} ${host("label", 1)}>${oneBlock(d, "label")}</div>` : "";
    const handle = d.handle === false ? "" : `<span ${partAttr(d, "handle")} ${host("handle", 1)}>${oneBlock(d, "handle")}</span>`;
    const number = hasPage(d, size, page) ? `<span ${partAttr(d, "page")}>${page.n}/${page.of}</span>` : "", arrow = hasArrow(d, size, page) ? ARROW(d) : "";
    const foot = handle || number || arrow ? `<div class="foot">${handle}${number}${arrow}</div>` : "";
    const extra = (d.extra || []).map(x => `<div class="extra" ${partAttr(d, x.id, `left:${x.x}px;top:${x.y}px;${move(d, x.id).w ? "" : `width:${x.w}px`}`)} ${host(x.id)}>${lines(d, x.id, (h, a) => `<p ${a}>${h}</p>`)}</div>`).join("") + sticks(d, src);
    if (L.full) return photoHTML(d, size, src) + (strip(d, size) ? foot : "") + extra;
    if (L.kind === "onepager") {
      const items = typing === "list" ? v("list").split("\n") : paras(v("list")), rows = Math.max(1, Math.ceil(items.length / 2)), g = Math.min(48, 37 * Math.sqrt(5 / rows)) * (d.scale || 1) * (isLight(d, size) ? .9 : 1), room = isLight(d, size) ? 850 : 790;
      b.push(`<div class="band">${L.photo ? photoHTML(d, size, src) : '<svg class="sign"><text data-part="sign"></text></svg>'}<h2 ${partAttr(d, "head")} ${host("head", 1)}>${oneBlock(d, "head", true)}</h2></div>`);
      b.push(`<div class="grid" ${partAttr(d, "list", `--g:${g}px;grid-template-rows:repeat(${rows},${room / rows}px)`)} ${host("list")}>${lines(d, "list", (h, a, i) => `<div class="${i % rows ? "" : "first"}"><i contenteditable="false">${i + 1}</i><span ${a}>${h}</span></div>`)}</div>`);
      b.push(foot + extra);
      return b.join("");
    }
    const boxTitle = has("box") ? `<b ${partAttr(d, "box")} ${host("box", 1)}>${oneBlock(d, "box")}</b>` : "";
    if (L.photo) b.push(photoHTML(d, size, src));
    if (v("sign") || L.icon) b.push('<svg class="sign"><text data-part="sign"></text></svg>');
    if (!L.photo) b.push(label);
    b.push('<div class="main">');
    if (L.mark) b.push(MARK);
    if (L.photo) b.push(label);
    b.push(`<h2 ${partAttr(d, "head")} ${host("head", 1)}>${oneBlock(d, "head", true)}</h2>`);
    if (has("word")) b.push(`<div class="prompt" ${partAttr(d, "word", `--w:${Math.min(d.light ? 104 : 150, Math.round(1200 / Math.max(1, plain(v("word")).length)))}px`)}><b>Comment</b><strong ${host("word", 1)}>${oneBlock(d, "word")}</strong></div>`);
    if (has("text")) b.push(`<div class="txt" ${partAttr(d, "text")} ${host("text")}>${lines(d, "text", (h, a) => `<p ${a}>${h}</p>`)}</div>`);
    if (isTalk(d)) b.push(talk(d));
    else if (isField(d)) b.push(FIELD(d));
    else if (has("prompt") && isPlain(d)) b.push(`<div class="prompt plain${/_{3}|\|/.test(plain(val(d, "prompt"))) ? "" : " tight"}" ${partAttr(d, "prompt")}>${boxTitle}${rows(d)}</div>`);
    else if (has("prompt")) b.push(`<div class="prompt" ${partAttr(d, "prompt")}>${boxTitle}<div ${host("prompt")}>${lines(d, "prompt", (h, a) => `<p ${a}>${h}</p>`)}</div></div>`);
    if (d.layout === "bars") b.push(`<ol class="bars" ${partAttr(d, "list", `--bar:${hex(d.color === "light1" || d.color === "dark2" ? "tint" : "light1")}`)} ${host("list")}>${bars(d)}</ol>`);
    else if (has("list")) b.push(`<ol ${partAttr(d, "list")} ${host("list")}>${lines(d, "list", (h, a, i) => `<li><b contenteditable="false">${i + 1}</b><span ${a}>${h}</span></li>`)}</ol>`);
    if (has("after")) b.push(`<p class="after" ${partAttr(d, "after")} ${host("after", 1)}>${oneBlock(d, "after")}</p>`);
    if (d.next !== undefined) b.push(`<div class="next" ${partAttr(d, "next")}><span ${host("next", 1)}>${oneBlock(d, "next")}</span>${NEXT}</div>`);
    b.push(`</div>${foot}${extra}`);
    return b.join("");
  }

  let bench;
  function workbench() {
    if (!bench) { bench = document.createElement("div"); bench.style.cssText = "position:absolute;left:-9999px;top:0;visibility:hidden;contain:strict;width:1920px;height:1920px"; document.body.appendChild(bench); }
    return bench;
  }

  function build(d, size = "feed", src = s => s, page, edit = null) { // edit = the part you are typing in
    if (SIZES[size].base) return padded(build(d, SIZES[size].base, src, page, edit), d, SIZES[size]);
    const L = LAYOUTS[d.layout], Z = SIZES[size], c = colors(d), el = document.createElement("div");
    el.className = `cm ${L.style} ${L.kind}${isLight(d, size) ? " light" : ""}${isLight(d, size) && isWordy(d) ? " wordy" : ""}${L.photo ? " hasphoto" : ""}`;
    const vars = {width: Z.w + "px", height: Z.h + "px", "--fh": `'${B.fonts.head}'`, "--fb": `'${B.fonts.body}'`, "--fl": `'${B.fonts.label}'`, "--s": d.scale || 1};
    for (const k in c) vars["--" + k] = c[k];
    if (size === "story") Object.assign(vars, {"--topy": "270px", "--footy": "290px", "--mainy": "390px"});
    el.style.cssText = css(vars);
    typing = edit; try { el.innerHTML = markup(d, size, src, page); } finally { typing = null; }
    const w = workbench(); w.appendChild(el);
    if (!L.full) { fit(el, d, size); hold(el, d); }
    w.removeChild(el);
    return el;
  }

  // the 3:4 shape: the same slide with a wider edge above and below. A photo at the top grows into that edge.
  function padded(el, d, Z) {
    el.classList.add("pad"); const pic = el.querySelector(".pic"), L = LAYOUTS[d.layout]; if (!pic || !d.photo && !L.photo) return el;
    const more = Z.pad * (L.full && !strip(d, "feed") ? 2 : 1), fw = parseFloat(pic.style.width), fh = parseFloat(pic.style.height) + more; pic.style.height = fh + "px"; pic.style.top = L.kind === "onepager" ? 0 : -Z.pad + "px";
    if (d.photo) { const b = photoBox(d.photo, fw, fh), i = pic.querySelector("img"); Object.assign(i.style, {width: b.w + "px", height: b.h + "px", left: b.left + "px", top: b.top + "px"}); } return el;
  }

  // A part moved by hand stays at its height, also when other words get longer. Without this it would travel along.
  const FLOW = ["head", "text", "prompt", "word", "list", "after", "next"];
  function hold(el, d) {
    for (const p of FLOW) {
      const m = d.move?.[p], e = m && (m.x || m.y || m.top !== undefined) && el.querySelector(`[data-part="${p}"]`); if (!e) continue;
      let own = 0; for (let n = e; n && n !== el; n = n.offsetParent) own += n.offsetTop;
      if (m.top === undefined) m.top = own + (m.y || 0); m.y = m.top - own; e.style.translate = `${m.x || 0}px ${m.y}px`;
    }
  }

  // the lighter design is for the tall slides. light = 2 also covers the two loud covers and the one-pagers. Older posts have light = true and stay as they are.
  const isLight = (d, size) => { const L = LAYOUTS[d.layout]; return !!d.light && SIZES[size].h > SIZES[size].w && !L.full && (d.light === 2 || L.kind !== "onepager" && !(L.kind === "cover" && L.style === "bold")); };
  // only a headline and text, nothing below: a big headline and small text sit at the bottom, so there is no hole under them (lighter design)
  const isWordy = d => d.light === 2 && d.low !== false && !d.extra?.length && (["point", "softtext", "comment"].includes(d.layout) || d.layout === "list" && paras(val(d, "list")).length < 6 || d.layout === "tip" && typing !== "prompt" && !plain(val(d, "prompt")).trim());
  const isLow = d => { const L = LAYOUTS[d.layout]; return d.low ?? (L.kind === "cover" || !!L.icon || d.layout === "ask" || isWordy(d)); }; // the words sit at the bottom instead of at the usual height
  function fitLight(el, d, size) {
    const L = LAYOUTS[d.layout]; if (L.kind === "onepager") return fitPager(el, d, size);
    const Z = SIZES[size], sc = d.scale || 1, h = el.querySelector("h2"), main = el.querySelector(".main"), loud = L.kind === "cover" && L.style === "bold", low = isLow(d) && !L.photo, more = size === "story" ? 200 : 0;
    const top = L.photo ? picHeight(d, size) + 54 : L.kind === "list" ? 186 + more : 318 + more, end = Z.h - (size === "story" ? 370 : 146);
    if (!low) { main.style.top = top + "px"; main.style.bottom = "auto"; }
    h.style.setProperty("--k", 1); const max = Math.round(sc * (L.photo && loud ? 98 : L.photo ? 55.6 : L.kind === "list" && !isWordy(d) ? 71 : low ? L.style === "soft" ? 106.7 : 115.6 : 88.9)), min = L.photo ? 40 : 52;
    const fits = f => { h.style.setProperty("--f", f + "px"); return h.scrollWidth <= h.clientWidth + 1 && (low ? main.offsetTop >= (L.icon ? 330 : loud && val(d, "sign") ? 480 : 190) + more : main.offsetTop + main.offsetHeight <= end); };
    let ok = false, t = 1, f = max; for (; f >= max - 12; f -= 4) if (ok = fits(f)) break;
    if (!ok) { f = max - 12; while (t > .84 && !ok) { t = Math.round((t - .04) * 100) / 100; main.style.setProperty("--t", t); ok = fits(f); } }
    if (!ok) for (f -= 4; f >= min; f -= 4) if (ok = fits(f)) break;
    el._tooMuch = !ok ? 2 : t < .9 ? 1 : 0; h.style.setProperty("--k", move(d, "head").k || 1);
    if (L.icon) return putRibbon(el, d, Z.w - 88 - 150, 150, Math.min(300, main.offsetTop - 60));
    const ch = L.fields.includes("sign") ? val(d, "sign") : ""; if (!ch || !el.querySelector("svg.sign")) return; // the same small size on every slide
    if (loud) { // on a cover the number stays the hero: right above the headline, whole and with air around it
      const base = main.offsetTop - 58; if (ch === "→") return putArrow(el, d, {x0: 88, x1: 88 + 340, cy: base - 100, a: 100, th: 50});
      const m = glyph(ch), z = Math.min(300 / m.h, 820 / m.w, (base - 170 - more) / m.h); return putSign(el, d, {z, x: 88, y: base - m.h * z, m});
    }
    const y = size === "story" ? 262 : 84; if (ch === "→") return putArrow(el, d, {x0: Z.w - 88 - 190, x1: Z.w - 88, cy: y + 74, a: 62, th: 32});
    const m = glyph(ch), z = Math.min(148 / m.h, 520 / m.w); putSign(el, d, {z, x: Z.w - 88 - m.w * z, y, m});
  }

  function fitPager(el, d, size) { // the strip at the top of a one-pager
    const light = isLight(d, size), band = bandOf(d, size), sign = el.querySelector("svg.sign"), h = el.querySelector("h2"), sc = d.scale || 1, setF = f => h.style.setProperty("--f", f + "px"); let left = 560; h.style.setProperty("--k", 1);
    if (sign) { const m = glyph(val(d, "sign")), z = Math.min((light ? 190 : 300) / m.h, (light ? 330 : 480) / m.w), top = band - (light ? 52 : 46) - m.h * z, x = light ? 88 : 70; putSign(el, d, {z, x, y: top, m}); left = x + m.w * z + (light ? 48 : 72); }
    h.style.left = left + "px";
    let f = Math.round((light ? 76 : 104) * sc); for (; f > (light ? 34 : 40); f -= 4) { setF(f); if (h.scrollWidth <= h.clientWidth + 1 && h.offsetHeight <= (light ? 200 : 310)) break; }
    h.style.setProperty("--k", move(d, "head").k || 1);
  }

  // ---------- make the words fit, then put the big sign into the space that is left ----------
  function fit(el, d, size) {
    if (isLight(d, size)) return fitLight(el, d, size);
    const L = LAYOUTS[d.layout], Z = SIZES[size], W = Z.w, H = Z.h, sc = d.scale || 1, soft = L.style === "soft", loud = L.kind === "cover" && !soft, wide = W > H;
    const h = el.querySelector("h2"), hm = move(d, "head");
    h.style.setProperty("--k", 1);
    const setF = f => h.style.setProperty("--f", f + "px");
    if (L.kind === "onepager") return fitPager(el, d, size);
    const main = el.querySelector(".main"), ratio = soft ? 1.08 : .96;
    const max = Math.round(sc * (soft ? (L.kind === "cover" ? 124 : 96) : {cover: wide ? (W < 1600 ? 128 : 168) : size === "story" ? 180 : 160, statement: 144, tip: 112, list: 132}[L.kind]));
    const maxLines = soft ? 8 : L.kind === "statement" || (wide && L.photo) ? 6 : L.kind === "cover" ? 3 : 4;
    const minTop = L.photo && wide ? 130 : L.photo ? H * .56 + 50 : loud ? H * .36 : size === "story" ? 370 : 190;
    if (wide) main.style.right = "auto", main.style.width = Math.round(L.photo ? W * .58 - 160 : W * .59) + "px";
    const fits = f => { setF(f); return h.scrollWidth <= h.clientWidth + 1 && main.offsetTop >= minTop && Math.round(h.offsetHeight / (f * ratio)) <= maxLines; };
    // 1) headline smaller, 2) then the other text a little smaller, 3) then the headline smaller again
    const floor = Math.min(max, soft ? 72 : 80); let ok = false, f = max, t = 1;
    for (; f >= floor; f -= 4) if (ok = fits(f)) break;
    if (!ok) { f = floor; for (; t > .8 && !ok; ) { t = Math.round((t - .04) * 100) / 100; main.style.setProperty("--t", t); ok = fits(f); } }
    if (!ok) for (f = floor - 4; f >= 52; f -= 4) if (ok = fits(f)) break;
    el._tooMuch = !ok ? 2 : [...main.querySelectorAll("p,li")].some(e => parseFloat(getComputedStyle(e).fontSize) < Math.min(35.5, 35.5 * sc)) ? 1 : 0;
    h.style.setProperty("--k", hm.k || 1);

    if (L.icon) { putRibbon(el, d, W - 88 - 232, 232, Math.min(size === "story" ? 700 : 430, main.offsetTop - 60)); return; }
    const ch = L.fields.includes("sign") ? val(d, "sign") : ""; if (!ch || !el.querySelector("svg.sign")) return;
    const lab = el.querySelector(".top"), lb = lab ? {right: lab.offsetLeft + textWidth(lab), bottom: lab.offsetTop + lab.offsetHeight} : {right: 88, bottom: 88};
    const headRight = h.getBoundingClientRect().left - el.getBoundingClientRect().left + textWidth(h);
    const y1 = wide && loud ? H * (ch === "→" ? .72 : 1.035) : loud ? main.offsetTop - 50 : Math.min(size === "story" ? 800 : 560, main.offsetTop + h.offsetTop + h.offsetHeight - 20);
    if (ch === "→") { // a drawn arrow, never cropped
      const x1 = W - 88, y0 = lb.bottom + 60, hh = Math.max(80, Math.min(y1 - y0, W * .36)), w = Math.min(W - 176, wide ? W - headRight - 150 : W, hh * 2, loud ? 1e4 : W * .3);
      const a = Math.min(hh, w / 1.6) / 2, th = a * .54, cy = y0 + Math.max(y1 - y0, hh) / 2, x0 = x1 - w;
      putArrow(el, d, {x0, x1, cy, a, th}); return;
    }
    if (d.light === 2 && wide && loud) { const m = glyph(ch), z = Math.min(H * .44 / m.h, Math.max(200, W - headRight - 88 - 70) / m.w); return putSign(el, d, {z, x: W - 88 - m.w * z, y: 88, m}); } // lighter: whole, with air around it
    const beside = wide || !loud || lb.right < W * .5; // a long series name: the sign goes under it instead of next to it
    const m = glyph(ch), y0 = size === "story" && !loud ? 250 : !beside ? lb.bottom + 44 : loud ? -H * .035 : 64, room = W - (wide ? headRight : beside ? lb.right : 88) - 56;
    const cut = !loud || m.narrow ? 0 : .16 * m.lastShare; // wide numbers run off the right edge a little, narrow ones stay whole
    const z = Math.max(40 / m.h, Math.min((y1 - y0) / m.h, (loud ? room : Math.min(W * .4, W - headRight - 124)) / (m.w * (1 - cut))));
    const ink = m.w * z;
    putSign(el, d, {z, x: W - ink * (1 - cut) - (cut ? 0 : loud ? 60 : 64), y: y0, m});
  }

  // where the letters are, word by word. The blank at the end of a line doesn't count.
  function wordRects(node) {
    const r = document.createRange(), w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT), out = [];
    while (w.nextNode()) for (const m of w.currentNode.data.matchAll(/\S+/g)) { r.setStart(w.currentNode, m.index); r.setEnd(w.currentNode, m.index + m[0].length); out.push(...r.getClientRects()); }
    return out;
  }
  const textWidth = node => { const a = node.getBoundingClientRect().left; return Math.max(0, ...wordRects(node).map(q => q.right - a)); };
  const pen = document.createElement("canvas").getContext("2d");
  // real size of a sign's ink at font size 1
  function glyph(t) {
    pen.font = `800 1000px "${B.fonts.head}"`; const m = pen.measureText(t), last = pen.measureText([...t].pop());
    const l = m.actualBoundingBoxLeft / 1000, w = l + m.actualBoundingBoxRight / 1000, a = m.actualBoundingBoxAscent / 1000, h = a + m.actualBoundingBoxDescent / 1000;
    const lw = (last.actualBoundingBoxLeft + last.actualBoundingBoxRight) / 1000;
    return {t, l, w, a, h, narrow: lw < .45, lastShare: Math.min(1, lw / w)};
  }
  const around = (m, cx, cy) => `translate(${m.x || 0} ${m.y || 0}) translate(${cx} ${cy}) scale(${m.k || 1}) translate(${-cx} ${-cy})`;
  function inkAfter(b, m) { const k = m.k || 1, cx = b.x + b.w / 2, cy = b.y + b.h / 2; return {x: cx - b.w * k / 2 + (m.x || 0), y: cy - b.h * k / 2 + (m.y || 0), w: b.w * k, h: b.h * k}; }
  function putSign(el, d, s) {
    const t = el.querySelector("svg.sign text"), m = move(d, "sign"), b = {x: s.x, y: s.y, w: s.m.w * s.z, h: s.m.h * s.z};
    t.textContent = s.m.t; t.setAttribute("font-size", s.z); t.setAttribute("x", s.x + s.z * s.m.l); t.setAttribute("y", s.y + s.z * s.m.a);
    t.setAttribute("transform", around(m, b.x + b.w / 2, b.y + b.h / 2)); el._sign = b;
  }
  function putArrow(el, d, {x0, x1, cy, a, th}) {
    const svg = el.querySelector("svg.sign"), m = move(d, "sign"), b = {x: x0, y: cy - a, w: x1 - x0, h: a * 2};
    svg.innerHTML = `<path data-part="sign" fill="none" stroke="var(--sg)" stroke-width="${th}" d="M${x0} ${cy}H${x1 - th * .75}M${x1 - a} ${cy - a + th * .35}L${x1 - th * .72} ${cy}L${x1 - a} ${cy + a - th * .35}"/>`;
    svg.firstChild.setAttribute("transform", around(m, b.x + b.w / 2, b.y + b.h / 2)); el._sign = b;
  }
  // a bookmark that hangs from the top edge
  function putRibbon(el, d, x, w, h) {
    const svg = el.querySelector("svg.sign"), m = move(d, "sign");
    svg.innerHTML = `<path data-part="sign" fill="var(--sg)" d="M${x} -600H${x + w}V${h}L${x + w / 2} ${h - w * .42}L${x} ${h}Z"/>`;
    svg.firstChild.setAttribute("transform", around(m, x + w / 2, h / 2)); el._sign = {x, y: 0, w, h};
  }
  // move a part without building the slide again (used while dragging)
  function nudge(el, part, m) {
    const p = el.querySelector(`[data-part="${part}"]`); if (!p) return;
    if (part === "sign") p.setAttribute("transform", around(m, el._sign.x + el._sign.w / 2, el._sign.y + el._sign.h / 2));
    else p.style.translate = `${m.x}px ${m.y}px`;
  }

  // ---------- where is each part? (in slide pixels) ----------
  function boxes(el, d) {
    const R = el.getBoundingClientRect(), s = R.width / el.offsetWidth, out = {};
    const conv = q => ({x: (q.left - R.left) / s, y: (q.top - R.top) / s, w: q.width / s, h: q.height / s});
    for (const p of el.querySelectorAll("[data-part]")) {
      const part = p.dataset.part;
      if (part === "sign") { if (el._sign) out.sign = {...inkAfter(el._sign, move(d, "sign")), lines: null}; continue; }
      if (PIC.test(part)) { out[part] = {...conv(p.getBoundingClientRect()), lines: null}; continue; }
      if (["photo", "prompt", "word", "arrow"].includes(part)) { out[part] = {...conv(p.getBoundingClientRect()), lines: null}; if (!["prompt", "word"].includes(part)) continue; }
      const lines = wordRects(p).filter(q => q.width > 1).map(conv), frame = conv(p.getBoundingClientRect());
      if (BOX.test(part) || (!lines.length && p.matches("[contenteditable]") && frame.h > 1)) { out[part] = {...frame, lines: lines.length ? lines : null}; continue; } // an extra text is its whole frame, also when it's still empty
      if (!lines.length) continue;
      if (["prompt", "word"].includes(part)) { out[part].text = lines; continue; }
      const x = Math.min(...lines.map(q => q.x)), y = Math.min(...lines.map(q => q.y));
      out[part] = {x, y, w: Math.max(...lines.map(q => q.x + q.w)) - x, h: Math.max(...lines.map(q => q.y + q.h)) - y, lines};
    }
    return out;
  }

  // ---------- the check: what would look wrong when posted? Returns plain sentences. ----------
  function check(d, size = "feed", page) {
    const L = LAYOUTS[d.layout], Z = SIZES[size], out = [], say = m => out.includes(m) || out.push(m);
    if (!L.sizes.includes(size)) say(`“${L.name}” isn't made for this size. Use another slide type.`);
    const same = L.fields.filter(f => L.sample[f] && val(d, f) === L.sample[f] && f !== "sign" && !(L.fine || []).includes(f) && !(f === "label" && !/name/i.test(L.sample.label)));
    if (same.length) say(`Still to write: ${same.map(f => PARTS[f].toLowerCase()).join(", ")}.`);
    if (L.fields.includes("head") && !val(d, "head").trim()) say("The headline is empty.");
    if (L.photo && !d.photo) say("The photo is missing.");
    if (L.photo && d.photo && photoBox(d.photo, picWidth(d, size), picHeight(d, size)).s > 1.5) say("The photo is small and may look blurry. Use the original picture if you have it.");
    if (page && page.n === 1 && page.of > 1 && val(d, "prompt") && L.fields.includes("prompt")) say("A prompt never goes on the cover. Put a cover in front of it.");
    if (L.kind === "onepager" && paras(val(d, "list")).length > 12) say("More than 12 points get hard to read on one picture.");
    if ((d.extra || []).some(x => plain(x.text).trim() === NEW_BOX || !plain(x.text).trim())) say("Still to write: extra text.");
    if (page && page.of > 1 && d.next !== undefined && page.n === page.of) say("This slide points to the next one, but it's the last slide.");
    if (L.full) return out;
    const el = build(d, size, undefined, page), w = workbench(); w.appendChild(el);
    const b = boxes(el, d);
    if (el._tooMuch) say(el._tooMuch > 1 ? "Too much text for one slide. Shorten it or split it over two slides." : "A lot of text for one slide. The letters got smaller to fit. Shorter reads better on a phone.");
    const text = [...TEXTS, "page", ...(d.extra || []).map(x => x.id)].filter(p => b[p]);
    const name = partName;
    for (const p of text) {
      const q = b[p];
      if (q.x < -2 || q.y < -2 || q.x + q.w > Z.w + 2 || q.y + q.h > Z.h + 2) say(`${name(p)} is cut off at the edge.`);
      else if (q.x < 48 || q.x + q.w > Z.w - 48 || q.y < 30 || q.y + q.h > Z.h - 40) say(`${name(p)} is very close to the edge.`);
    }
    if (size === "story") for (const p of text) if (b[p].y < 230 || b[p].y + b[p].h > Z.h - 230) say(`${name(p)} may sit under Instagram's own buttons.`);
    const small = [...el.querySelectorAll("p,h2,.top,.foot span,li span:not(.sep),.grid span,.ctx,[data-run]")].some(e => parseFloat(getComputedStyle(e).fontSize) < 26);
    if ([d.color, d.headColor, d.textColor].some(c => HEX.test(c)) || d.headColor || d.textColor) { // brand colors on their own are already checked
      const c = colors(d), on = L.kind === "onepager" ? [["head", c.hd, 3]] : [["head", c.hd, 3], ["text", c.pc, 4.5], ["list", c.li, 4.5], ["after", c.pc, 4.5], ["next", c.nx, 3]];
      for (const [p, ink, need] of on) if (b[p] && contrast(ink, c.bg) < need) say(`${PARTS[p]} is hard to read on this color. Pick a lighter or darker one.`);
    }
    const c = colors(d); // colors picked by hand
    if (!L.photo) for (const p of text) {
      const bg = ["prompt", "word", "box"].includes(p) ? c.box : L.kind === "onepager" && p !== "head" ? c.paper : c.bg, inks = [look(d, p).color, ...(p === "page" ? [] : letters(val(d, p)).filter(x => x.t.trim()).map(x => x.c))].filter(x => x && x !== "accent");
      if (inks.some(x => contrast(x, bg) < 2.5)) say(`${partName(p)} is hard to read on this color. Pick a lighter or darker one.`);
    }
    if (small) say("Some letters are very small for a phone.");
    const hit = (a, c, slack) => a.x + slack < c.x + c.w && c.x + slack < a.x + a.w && a.y + slack < c.y + c.h && c.y + slack < a.y + a.h;
    const lines = p => b[p].lines ? b[p].lines.map(q => ({x: q.x, y: q.y + q.h * .16, w: q.w, h: q.h * .68})) : [b[p]];
    if (b.sign && b.arrow && hit(b.sign, b.arrow, 4)) say("The big sign and the arrow overlap.");
    text.forEach((p, i) => {
      text.slice(i + 1).concat(b.sign ? ["sign"] : [], b.arrow ? ["arrow"] : []).forEach(o => { if (!(p === "prompt" && o === "box") && lines(p).some(x => lines(o).some(y => hit(x, y, 4)))) say(`${name(p)} and ${name(o).toLowerCase()} overlap.`); });
      if (b.photo && L.kind !== "onepager" && lines(p).some(x => hit(x, b.photo, 4))) say(`${name(p)} sits on the photo. Check that you can read it.`);
    });
    for (const x of d.pics || []) { const q = b[x.id]; if (!q) continue; if (q.x + q.w < 40 || q.y + q.h < 40 || q.x > Z.w - 40 || q.y > Z.h - 40) say("A sticker or icon is off the slide."); const under = text.find(p => lines(p).some(y => hit(q, y, x.icon || x.src ? 6 : 16))); if (under) say(`A sticker or icon covers ${under === "page" ? "the page number" : name(under).toLowerCase()}.`); }
    if (d.layout === "bars") { const n = [...el.querySelectorAll(".bars li")].filter(x => !x.querySelector("i")).length; if (n) say(`${n === 1 ? "One line has" : n + " lines have"} no time yet. Write it like this: name | 2 hours | one line about it.`); }
    if (L.kind === "onepager") for (const cell of el.querySelectorAll(".grid div")) if (cell.querySelector("span").offsetHeight + 18 > cell.offsetHeight + 1) say("One point in the list is too long.");
    w.removeChild(el);
    return out;
  }

  // does the last line lead over to the next slide? "If it's a no", "Then:", "..."
  function continues(d) {
    const end = f => paras(plain(val(d, f))).pop() || "", own = ["after", "list", "prompt", "text", "head"].filter(f => LAYOUTS[d.layout].fields.includes(f)).map(end).filter(Boolean), more = (d.extra || []).map(x => end(x.id)).filter(Boolean);
    // "This is what goes in:" above a prompt or an extra text leads to that, not to the next slide
    return [...own.filter((x, i) => !/:\s*$/.test(x) || !i && !more.length), ...more.filter((x, i) => !/:\s*$/.test(x) || i === more.length - 1 && more.length === 1 && !d.pics)].some(x => /(→|\bnext slide\b.*|:|\bif (it['’]s|it is|that['’]s|your answer is|not|so|yes|no)\b[^.!?]{0,14})\s*$/i.test(x) && !/_{3}/.test(x));
  }

  // ---------- numbers that count, and warnings about the whole post ----------
  const numbered = s => (LAYOUTS[s.layout].kind === "tip" || s.layout === "softphoto") && /^\d+$/.test(plain(val(s, "sign")).trim()), nrOf = s => +plain(val(s, "sign"));
  // the number every tip should have. A slide that goes on from the one before may share its number. A number typed by hand (own) stays, and counting goes on from there.
  function count(slides, start) {
    let n = null; const want = new Map();
    slides.forEach((s, i) => { if (!numbered(s)) return; const on = slides[i - 1]?.next !== undefined && numbered(slides[i - 1]) && nrOf(slides[i - 1]) === nrOf(s); n = n === null ? s.own ? nrOf(s) : start ?? nrOf(s) : on ? n : s.own ? nrOf(s) : n + 1; want.set(s, n); }); return want;
  }
  const inOrder = slides => [...count(slides)].every(([s, n]) => nrOf(s) === n);
  function renumber(slides, start) { for (const [s, n] of count(slides, start)) if (nrOf(s) !== n) { s.sign = String(n); delete s.own; } }
  const firstNr = slides => { const s = slides.find(numbered); return s && nrOf(s); };
  const NUMS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"], THINGS = "questions?|steps?|tips?|habits?|things?|ways?|prompts?|ideas?|rules?|mistakes?|reasons?|lessons?|points?";
  const COUNTED = new RegExp(`\\b(\\d{1,2}|${NUMS.slice(2).join("|")})\\s+(?:[\\p{L}’'-]+\\s+){0,2}?(${THINGS})\\b`, "giu");
  // -> [{i, m}]: slide number and sentence
  function checkPost(slides) {
    const out = [], tips = slides.map((s, i) => ({s, i})).filter(x => numbered(x.s)), want = count(slides), off = tips.find(x => nrOf(x.s) !== want.get(x.s));
    if (off) { const n = nrOf(off.s), twin = tips.find(x => x.i < off.i && nrOf(x.s) === n); out.push({i: off.i, m: twin ? `Number ${n} is also on slide ${twin.i + 1}.` : `This is number ${n}, but ${want.get(off.s)} would come next.`}); }
    else { const seen = new Map(); for (const x of tips) { const n = nrOf(x.s), at = seen.get(n); if (at !== undefined && slides[x.i - 1]?.next === undefined) { out.push({i: x.i, m: `Number ${n} is also on slide ${at + 1}.`}); break; } if (at === undefined) seen.set(n, x.i); } }
    const nrs = [...new Set(tips.map(x => nrOf(x.s)))], all = nrs.length, top = Math.max(0, ...nrs);
    if (all > 1) slides.forEach((s, i) => {
      if (numbered(s) || /\bpart\s*\d/i.test(["label", "head", "text"].map(f => plain(val(s, f))).join(" "))) return; const L = LAYOUTS[s.layout], sign = L.fields.includes("sign") ? plain(val(s, "sign")).trim() : "";
      const text = ["head", "text", "after"].filter(f => L.fields.includes(f)).map(f => (f === "head" && L.kind === "cover" && /^\d+$/.test(sign) ? sign + " " : "") + plain(val(s, f))).join("\n");
      const hit = [...text.matchAll(COUNTED)].find(m => { if (/\b(all|the|my|these) $/i.test(text.slice(0, m.index))) return false; // "my guide with all 10 habits" is about the guide
        const n = +m[1] || NUMS.indexOf(m[1].toLowerCase()); return i === 0 || /^[A-Z\d]/.test(m[1]) || /^(question|step|tip|habit)/i.test(m[2]) ? n !== all && n !== top : false; });
      if (hit) out.push({i, m: `It says “${hit[0].replace(/\s+/g, " ")}”, but ${all} slides have a number.`});
    });
    slides.forEach((s, i) => { if (s.layout !== "onepager") return; const n = plain(val(s, "sign")).trim(), k = paras(val(s, "list")).length; if (/^\d+$/.test(n) && +n !== k && val(s, "list") !== LAYOUTS.onepager.sample.list) out.push({i, m: `The big number says ${n}, but the list has ${k} points.`}); });
    // the big number and the headline are read as one sentence: "5 tips to ..."
    const c = slides[0]; if (LAYOUTS[c.layout].kind === "cover" && LAYOUTS[c.layout].fields.includes("sign")) { const n = plain(val(c, "sign")).trim(), h = plain(val(c, "head")).replace(/\s+/g, " ").trim();
      if (/^\d+$/.test(n) && /^\p{Lu}/u.test(h) && !/^(AI|I)\b/.test(h)) out.push({i: 0, m: `The number and the headline read as one: “${n} ${h.split(" ").slice(0, 5).join(" ")}…”. Start the headline with what you count, like “${n} tips to…”.`});
      else if (/^\d+$/.test(n) && new RegExp(`(^|\\D)${n}\\s+\\p{L}`, "u").test(plain(val(c, "text")))) out.push({i: 0, m: `The number ${n} is on the cover twice: big, and again in the text.`}); }
    if (slides[0].light === 2) { const seen = {}; slides.forEach((s, i) => { if (LAYOUTS[s.layout].kind !== "tip" && LAYOUTS[s.layout].kind !== "statement" || LAYOUTS[s.layout].last || LAYOUTS[s.layout].photo) return; for (const p of ["head", "text"]) { const z = sizeOf(s, p); if (z) (seen[p + (isWordy(s) ? "+" : "")] ??= []).push([i, z]); } });
      for (const p in seen) { const most = common(seen[p].map(x => x[1])); for (const [i, z] of seen[p]) if (Math.abs(z - most) > 2) out.push({i, m: `${PARTS[p.replace("+", "")]} is ${Math.round(z)} here and ${Math.round(most)} on most slides.`}); } }
    return out;
  }
  const common = a => [...a].sort((x, y) => a.filter(z => Math.abs(z - y) <= 2).length - a.filter(z => Math.abs(z - x) <= 2).length || y - x)[0];
  // how big are the letters of a part really, in pixels on the slide?
  const measured = new Map();
  function sizeOf(d, part, size = "feed") {
    const key = size + part + JSON.stringify(d, (k, v) => k === "src" ? v.length : k === "pics" || k === "extra" && !BOX.test(part) ? undefined : v); if (measured.has(key)) return measured.get(key);
    const el = build(d, size, () => "", {n: 1, of: 9}), w = workbench(); w.appendChild(el); const e = el.querySelector(`[data-part="${part}"]`); let z = null;
    if (e) z = part === "sign" ? e.getAttribute("font-size") * move(d, "sign").k : parseFloat(getComputedStyle((part === "word" ? e.querySelector("strong") : e.matches("[data-ln]") ? e : part === "prompt" ? e.querySelector("p") : e.querySelector("[data-ln]")) || e).fontSize);
    w.removeChild(el); z = z || null; if (measured.size > 800) measured.clear(); measured.set(key, z); return z;
  }

  // what a slide says, for people who can't see it. Your own description (alt) comes first.
  function describe(d) {
    if (typeof d.alt === "string") return d.alt; const L = LAYOUTS[d.layout], v = f => L.fields.includes(f) ? plain(val(d, f)).replace(/_{3,}/g, "…").replace(/\s*\|\s*/g, " / ").trim() : "", end = s => s && !/[.!?…:]$/.test(s) ? s + "." : s, flat = s => paras(s).map(end).join(" ");
    const sign = v("sign") === "→" ? "" : v("sign"), items = paras(v("list"));
    return [L.photo ? "[Say what the photo shows.]" : "", end([sign, v("head").replace(/\s+/g, " ")].filter(Boolean).join(L.kind === "tip" || d.layout === "softphoto" ? ". " : " ")), v("word") ? `Comment ${v("word")}` : "", flat(v("text")), v("prompt") ? `${end(v("box") || (isPlain(d) ? "To fill in" : "Prompt")).replace(/\.$/, ":")} ${flat(v("prompt"))}` : "", items.length ? items.map((x, i) => `${i + 1}. ${end(x)}`).join(" ") : "", flat(v("after")), ...(d.extra || []).map(x => flat(plain(x.text))), ...(d.pics || []).filter(x => x.sticker).map(x => `Sticker: ${end(x.text)}`), d.next ? end(plain(d.next)) : ""].filter(Boolean).join(" ");
  }

  // ---------- fonts ----------
  const fontCSS = (window.BRAND_FONTS || []).map(f => `@font-face{font-family:'${f.name}';src:url(data:font/woff2;base64,${f.data}) format('woff2');font-weight:${f.weight};${f.stretch ? `font-stretch:${f.stretch};` : ""}}`).join("\n");
  const sheet = document.createElement("style"); sheet.textContent = fontCSS + CSS; document.head.appendChild(sheet);
  const ready = Promise.all([`800 20px "${B.fonts.head}"`, `500 20px "${B.fonts.head}"`, `400 20px "${B.fonts.body}"`, `700 20px "${B.fonts.body}"`, `500 20px "${B.fonts.label}"`].map(f => document.fonts.load(f, "Aa→“"))).then(() => document.fonts.ready);

  // ---------- slide -> picture ----------
  const wait = ms => new Promise(ok => setTimeout(ok, ms));
  async function canvas(d, size = "feed", page) {
    const Z = SIZES[size], el = build(d, size, undefined, page), box = document.createElement("div"), st = document.createElement("style");
    st.textContent = fontCSS + CSS; box.append(st, el);
    const xml = new XMLSerializer().serializeToString(box);
    const img = new Image();
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${Z.w}" height="${Z.h}"><foreignObject width="100%" height="100%">${xml}</foreignObject></svg>`);
    await img.decode();
    const c = document.createElement("canvas"); c.width = Z.w; c.height = Z.h; const x = c.getContext("2d", {willReadFrequently: true});
    // fonts and photos inside the picture can arrive a moment late: draw until two drawings in a row are the same
    let before = "", now = "x", tries = 0;
    while (now !== before && tries++ < 12) { before = now; await wait(120); x.clearRect(0, 0, Z.w, Z.h); x.drawImage(img, 0, 0); now = print(x.getImageData(0, 0, Z.w, Z.h).data); }
    return c;
  }
  const print = a => { let h = 0; for (let i = 0; i < a.length; i += 52) h = (h * 31 + a[i] + a[i + 1] * 3 + a[i + 2] * 7) | 0; return String(h); };

  // a post file can come from anywhere: keep only what we know
  function clean(raw) {
    if (!raw || !Array.isArray(raw.slides) || !raw.slides.length) throw new Error("This isn't a carousel file.");
    const str = v => typeof v === "string" ? v : undefined, num = (v, a, b, or) => typeof v === "number" && isFinite(v) ? Math.min(b, Math.max(a, v)) : or;
    const list = o => Object.keys(o).join(", "), known = c => typeof c === "string" && (HEX.test(c) || Object.hasOwn(B.backgrounds, c));
    const ALL = [...new Set(Object.values(LAYOUTS).flatMap(l => l.fields))];
    const one = (s, i) => {
      const L = Object.hasOwn(LAYOUTS, s.layout) && LAYOUTS[s.layout]; if (!L) throw new Error(`Slide ${i + 1}: there is no layout "${s.layout}". Use one of: ${list(LAYOUTS)}.`);
      const color = s.color || L.color; if (!known(color)) throw new Error(`Slide ${i + 1}: there is no color "${color}". Use one of: ${list(B.backgrounds)}, or a color number like #1F4A3A.`);
      const o = {layout: s.layout, color, scale: num(s.scale, .6, 1.3, num(raw.scale, .6, 1.3, raw.version === 1 ? 1 : B.textScale || 1))}; // posts from before the smaller letters stay as they were
      for (const f of ["headColor", "textColor"]) if (known(s[f])) o[f] = s[f];
      for (const f of L.fields) { const v = Array.isArray(s[f]) ? s[f].join("\n") : typeof s[f] === "number" ? String(s[f]) : str(s[f]); if (v !== undefined) o[f] = f === "sign" ? [...v].slice(0, 4).join("") : v; }
      for (const f of ALL) if (!L.fields.includes(f) && str(s[f])) o[f] = s[f]; // words of another slide type wait here, in case you switch back
      if (!(raw.version >= 3)) for (const f of ["text", "prompt", "after", "list"]) if (o[f]) o[f] = paras(o[f]).join("\n"); // older posts: empty lines didn't show, so they go
      if (L.fields.includes("prompt")) for (const f of ["folder", "model"]) if (str(s[f]) !== undefined) o[f] = [...s[f]].slice(0, 24).join("");
      for (const f of ["signColor", "boxColor"]) if (known(s[f])) o[f] = s[f];
      const li = s.light ?? raw.light; if (li === true || li === 2) o.light = li;
      const du = s.duo ?? raw.duo; if (du === "dark1") o.duo = du; if (str(s.next) !== undefined) o.next = s.next.replace(/\s*\n\s*/g, " "); if (str(s.alt) !== undefined) o.alt = s.alt;
      for (const f of ["arrow", "handle", "page", "low", "boxed", "own"]) if (typeof s[f] === "boolean") o[f] = s[f];
      if (Array.isArray(s.extra)) { const ids = new Set(); o.extra = s.extra.slice(0, 20).filter(x => x && BOX.test(x.id) && typeof x.text === "string" && !ids.has(x.id) && ids.add(x.id)).map(x => ({id: x.id, text: x.text, x: num(x.x, -1920, 1920, 88), y: num(x.y, -1920, 1920, 600), w: num(x.w, 60, 1920, 500)})); if (!o.extra.length) delete o.extra; }
      if (Array.isArray(s.pics)) { const K = window.STICKERS || {ICONS: {}, STICKERS: {}}, ids = new Set(); o.pics = s.pics.slice(0, 20).map((x, n) => { if (!x) return; const id = PIC.test(x.id) ? x.id : "pic" + i + "x" + n; if (ids.has(id)) return; ids.add(id);
        const q = {id}, T = Object.hasOwn(K.STICKERS, x.sticker) && K.STICKERS[x.sticker]; if (T) { q.sticker = x.sticker; q.text = str(x.text) === undefined ? T.text : [...x.text].slice(0, 40).join(""); } else if (Object.hasOwn(K.ICONS, x.icon)) q.icon = x.icon; else if (/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(x.src || "")) { q.src = x.src; if (str(x.name)) q.name = x.name.slice(0, 40); } else return;
        q.x = num(x.x, -1920, 1920, 760); q.y = num(x.y, -1920, 1920, 900); q.w = num(x.w, 20, 1920, T ? T.w : 130); q.h = num(x.h, 20, 1920, T ? T.h : 130); if (typeof x.color === "string" && isInk(x.color)) ((s.style ??= {})[id] ??= {}).color = x.color; return q; }).filter(Boolean); if (!o.pics.length) delete o.pics; }
      if (str(s.name) !== undefined) o.name = s.name;
      const parts = [...Object.keys(PARTS), ...(o.extra || []).map(x => x.id), ...(o.pics || []).map(x => x.id)];
      if (s.style && typeof s.style === "object") { o.style = {}; for (const k of parts) { const v = s.style[k]; if (!v) continue; const q = {}; if (typeof v.color === "string" && v.color !== "accent" && isInk(v.color)) q.color = v.color; if (typeof v.bold === "boolean") q.bold = v.bold; if (typeof v.italic === "boolean") q.italic = v.italic; if (["left", "center", "right"].includes(v.align)) q.align = v.align; if (Object.keys(q).length) o.style[k] = q; } if (!Object.keys(o.style).length) delete o.style; }
      if (s.base && typeof s.base === "object") { o.base = {}; for (const k of parts) if (typeof s.base[k] === "string") o.base[k] = s.base[k]; if (!Object.keys(o.base).length) delete o.base; }
      const p = s.photo; if (p && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(p.src || "") && p.w > 0 && p.h > 0) o.photo = {src: p.src, w: +p.w, h: +p.h, x: num(p.x, 0, 1, .5), y: num(p.y, 0, 1, .5), zoom: num(p.zoom, 1, 4, 1)};
      if (s.move) { o.move = {}; for (const k of parts) if (s.move[k]) { o.move[k] = {x: num(s.move[k].x, -1920, 1920, 0), y: num(s.move[k].y, -1920, 1920, 0), k: num(s.move[k].k, .3, 4, 1)}; if (s.move[k].top !== undefined) o.move[k].y = num(s.move[k].y, -3840, 3840, 0); const w = num(s.move[k].w, 60, 1920); if (w) o.move[k].w = w; const top = num(s.move[k].top, -3840, 3840); if (top !== undefined) o.move[k].top = top; } }
      return o;
    };
    return {kind: "carousel", version: 3, name: str(raw.name) || "", places: Array.isArray(raw.places) ? raw.places.filter(x => typeof x === "string").slice(0, 9) : undefined, size: SIZES[raw.size] && !SIZES[raw.size].base ? raw.size : "feed", caption: str(raw.caption) || "",
      slides: raw.slides.map(one), covers: Array.isArray(raw.covers) && raw.covers.length ? raw.covers.slice(0, 6).map(one) : undefined}; // covers = other covers to pick from
  }

  // the grid you can switch on in the maker: 6 columns inside the margins, 8 rows, and the middle
  function grid(size) {
    const Z = SIZES[size], m = 88, gap = 24, top = size === "story" ? 250 : 88, bottom = Z.h - (size === "story" ? 250 : 80), w = (Z.w - 2 * m - 5 * gap) / 6;
    return {cols: Array.from({length: 6}, (_, i) => ({a: m + i * (w + gap), b: m + i * (w + gap) + w})), rows: Array.from({length: 9}, (_, i) => top + i * (bottom - top) / 8), cx: Z.w / 2, cy: Z.h / 2, w: Z.w, h: Z.h};
  }
  // where every part sits when nobody has moved it
  function defaults(d, size, page) { const q = {...d, move: undefined, extra: undefined}, el = build(q, size, undefined, page), w = workbench(); w.appendChild(el); const b = boxes(el, q); w.removeChild(el); return b; }

  window.SLIDES = {wrapSticker, PIC, picOf, sizeOf, common, isTalk, numbered, nrOf, inOrder, renumber, firstNr, checkPost, describe, continues, restyle, FLOW, paras, letters, write, replace, format, words: html, setVal, look, baseBold, boxOf, partName, editable, BOX, NEW_BOX, ONE_LINE, SMALL, grid, defaults, isField, isPlain, isLow, isLight, SIZES, LAYOUTS, ROLES, PARTS, role, hasArrow, hasPage, build, nudge, boxes, check, canvas, clean, val, move, photoBox, picWidth, picHeight, ready, contrast, hex, plain, HEX};
})();

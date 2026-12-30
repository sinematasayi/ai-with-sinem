// THE LIGHTER DESIGN AND THE COLOR SETS of a guide page. The same idea as the lighter slides: more white space,
// smaller letters, no box around the overview, one leading color per guide. The sets themselves live in brand/brand.js (looks).
// Loaded before parts/guide.js, which builds the page.
(function () {
  const B = window.BRAND, P = B.palette;
  const setOf = name => B.looks.find(k => k.name === name);

  // the colors of a guide with a color set. s = the settings, contrast = from the slides
  function colors(s, contrast) {
    const k = setOf(s.set), lead = k.end, light = s.design === "light", main = k.main, C = B.backgrounds[s.cover];
    const own = s.cover === k.cover || s.cover === k.end, c = k.duo && C.duo || (light || own && s.cover === "dark2") && C.light || C.bold; // one color family wherever the brand has one
    const calm = c => ["white", "light2"].includes(c), dark = main === "dark2" || main === "dark1", one = main === "tint" || main === "light1";
    const tx = dark ? P.tint : one ? P[lead] : P.ink, hd = dark ? P.light1 : one ? P[lead] : P.ink, ac = dark ? P.light1 : P[lead], ruled = `color-mix(in srgb,${tx} ${one || dark ? 32 : 18}%,transparent)`;
    const box = dark || one ? "light1" : "white", boxtx = dark ? P[main] : one ? P[lead] : P.ink, act = dark ? P[main] : P[lead], E = k.duo ? B.backgrounds[k.end].duo : B.backgrounds[k.end].light || B.backgrounds[k.end].bold;
    const v = {white: P[main], ink: tx, dark1: ac, dark2: ac, light1: P.light1, muted: one || dark ? tx : P.muted, rule: ruled, hd, num: ac,
      cbg: P[s.cover], ctx: P[c.text], cpara: P[c.para], csign: calm(s.cover) ? P[lead] : P[c.sign], clab: calm(s.cover) ? P[lead] : P[c.label], me: P[c.foot],
      box: P[box], boxtx, boxlb: act, btn: act, btntx: P.white, ph: act, boxln: box === "white" ? `color-mix(in srgb,${P[lead]} 40%,${P[main]})` : "transparent",
      mine: dark ? P.light1 : P[lead], minetx: dark ? P[main] : P.white, ai: dark ? P.tint : P[box], aitx: boxtx,
      tbg: light ? "transparent" : P[lead], ttx: light ? tx : P.white, tnum: light ? ac : P.light1, trule: light ? ruled : "rgba(255,255,255,.6)",
      ebg: P[k.end], etxt: P[E.para], ehd: P[E.text], elab: P[E.label], ebtn: P.light1, ebtntx: P[k.end], endme: P[E.foot]};
    return v;
  }

  // ---- for every guide with a color set ----
  const SET = `
.set h1,.set h2,.set h3,.set .big,.set .hook .big{color:var(--hd)}
.set .cover h1{color:var(--ctx)}.set .cover .sub{color:var(--cpara)}.set .cover .foot a{color:var(--me)}
.set .toc h2,.set .panel h2{color:inherit}
.set code{background:color-mix(in srgb,currentColor 9%,transparent)}
.set .chat,.set .prompt.cmd{box-shadow:inset 0 0 0 1.5px var(--boxln)}
.set .talk p{background:var(--ai);color:var(--aitx);box-shadow:inset 0 0 0 1.5px var(--boxln)}.set .talk .you{background:var(--mine);color:var(--minetx);box-shadow:none}
@media screen{.set .end{color:var(--etxt)}.set .end h2{color:var(--ehd)}.set .end .next{border-color:color-mix(in srgb,currentColor 40%,transparent)}}
@media print{.set .end .next .lab{color:var(--hd)}}
@page{background:PAGECOLOR;@bottom-left{color:FOOTCOLOR}@bottom-right{color:FOOTCOLOR}}@page cover{background:COVERCOLOR}
`;

  // ---- the lighter design ----
  const LIGHT = `
body.light{font-size:16px;letter-spacing:-.01em}.light main .wrap{max-width:calc(620px + 2*var(--side))}
.light p,.light li{line-height:1.5}.light .prompt:not(.cmd) pre{font-size:calc(15px*var(--zp,1))}
.light h2{font-size:27px;line-height:1.05}
.light .cover h1{padding-top:calc(var(--sb)*1px);line-height:1}
.light .cover .sub{font-size:17px;line-height:1.45;margin-top:20px;max-width:520px}
.light .cover svg.num,.light .cover.under svg.num{height:min(96px,calc(170px/var(--r)));left:var(--side);right:auto;top:68px}
.light .deal{padding-top:64px;gap:28px}.light .deal .lab{font:800 19px/1.2 var(--fh);letter-spacing:-.015em;text-transform:none;margin:0 0 6px}.light .deal .lab+p{margin-top:0}
.light .hook{padding-top:72px}.light .hook .big{font-size:29px;line-height:1.08;margin-bottom:22px}.light .hook .big.much{font-size:24px;line-height:1.16}
.light .toc,.light .panel{margin-top:80px}
.light .toc h2,.light .panel h2{margin-bottom:26px}
.light .toc a{font-size:16px;padding:13px 0;gap:18px}.light .toc b{font-size:17px;min-width:20px}.light .toc.ten b{min-width:28px}
.light .toc li:last-child a{border-bottom:1px solid var(--trule)}
.light .part{padding-top:88px}
.light .step{padding-top:104px}
.light .step .top{grid-template-columns:1fr;margin-bottom:20px;align-items:start}
.light .step .top svg.num{grid-column:1;grid-row:2;justify-self:start;margin-top:14px;height:min(54px,calc(120px/var(--r)))}
.light .step h3{grid-column:1;grid-row:3;margin-top:22px;line-height:1.05}
.light .step.bare h3{grid-row:1;margin-top:0}
.light .text>*+*{margin-top:15px}.light .text h4{margin-top:42px;font-size:18px}.light .text h4+*{margin-top:14px}
.light .text .prompt{margin-top:28px}.light .text .prompt+*{margin-top:28px}
.light .prompt.cmd{border-radius:20px}.light .prompt.cmd button{border-radius:12px}.light .end .get{border-radius:2px}
.light .prompt pre{line-height:1.5}
.light .talk{gap:12px;padding-top:4px}
.light .talk p{position:relative;padding:12px 18px;margin-top:26px}
.light .talk p>strong:first-of-type{position:absolute;bottom:calc(100% + 5px);left:2px;font-size:13px;line-height:1.2;white-space:nowrap;color:var(--hd)}
.light .talk .you>strong:first-of-type{left:auto;right:2px}
.light .talk p>strong:first-of-type+br{display:none}
.light .talk p.again{margin-top:0}.light .talk p.again>strong:first-of-type{display:none}
.light .end{margin-top:112px;padding:72px 0 36px}.light .end h2{font-size:34px;margin:16px 0 28px}
@media screen and (min-width:720px){
 body.light{font-size:16px}.light h2{font-size:32px}
 .light .cover{min-height:660px}.light .cover .wrap{padding-top:48px;padding-bottom:44px}
 .light .cover h1{max-width:760px;padding-top:calc(var(--sbl)*1px);font-size:calc(var(--fl2)*1px)}.light .cover .sub{font-size:19px}
 .light .cover svg.num,.light .cover.under svg.num{height:min(150px,calc(300px/var(--r)));left:var(--side);right:auto;top:92px}
 .light .deal{padding-top:96px;gap:56px}
 .light .hook{padding-top:104px}.light .hook .big{font-size:38px}.light .hook .big.much{font-size:29px}
 .light .toc,.light .panel{margin-top:112px}.light .toc a{font-size:16px;padding:14px 0}.light .toc b{font-size:18px;min-width:26px}
 .light .part{padding-top:120px}
 .light .step{padding-top:148px}.light .step .top{margin-bottom:22px}.light .step .top svg.num{margin-top:16px;height:min(68px,calc(150px/var(--r)))}.light .step h3{margin-top:26px}
 .light .end{margin-top:148px;padding:104px 0 44px}.light .end h2{font-size:46px}
}
@media print{
 .light p,.light li{line-height:1.46}.light main .wrap{max-width:none}.light .prompt:not(.cmd) pre{font-size:calc(var(--ps,10)*1pt*var(--zp,1))}
 .light body,body.light{font-size:calc(var(--ps,10)*1pt)}
 .light .cover h1{padding-top:0}.light .cover .sub{font-size:14pt;margin-top:7mm;max-width:130mm}
 .light .cover svg.num,.light .cover.under svg.num,.light .cover.low svg.num{height:min(42mm,calc(80mm/var(--r)));left:22mm;right:auto;top:32mm}
 .light h2{font-size:18pt}
 .light .deal{padding-top:0;gap:12mm}.light .deal .lab{font-size:12.5pt;margin-bottom:1.5mm}
 .light .hook{padding-top:calc(14mm*var(--air,1))}.light .hook .big{font-size:23pt;max-width:150mm}.light .hook .big.much{font-size:17pt}
 .light .first-part{padding-top:0!important}
 .light .toc,.light .panel{margin-top:calc(14mm*var(--air,1))}.light .toc h2,.light .panel h2{margin-bottom:5mm}
 .light .toc a{font-size:10pt;padding:2.2mm 0;gap:4mm}.light .toc b{font-size:11.5pt;min-width:6mm}.light .toc.ten b{min-width:9mm}
 .light .part{padding-top:0;margin-top:calc(15mm*var(--air,1))}
 .light .step{padding-top:0;margin-top:calc(18mm*var(--air,1))}
 .light .step .top{margin-bottom:4.5mm}.light .step .top svg.num{margin-top:3mm;height:min(13mm,calc(30mm/var(--r)))}.light .step h3{margin-top:5mm}.light .step.bare h3{margin-top:0}
 /* the structure comes first: a step, a part or a prompt stays whole. Only what is longer than a page is divided, before a subheading */
 .light .step,.light .part,.light .deal,.light .hook,.light .prompt.long,.light .text ul,.light .text ol,.light .talk{break-inside:avoid}
 .light .text p:has(+.prompt),.light .text p:has(+ul),.light .text p:has(+ol),.light .text p:has(+.talk),.light .text p:has(+.pin){break-after:avoid}
 .light.two .toc ol{columns:2;column-gap:10mm}.light.two .toc li{break-inside:avoid}
 .light .text>*+*{margin-top:calc(3.4mm*var(--air,1))}.light .text h4{font-size:11.5pt;margin-top:calc(8mm*var(--air,1))}
 .light .text .prompt{margin-top:calc(4.6mm*var(--air,1))}.light .text .prompt+*{margin-top:calc(4.6mm*var(--air,1))}
 .light .prompt.cmd{border-radius:4.5mm}
 .light .talk{gap:2.4mm}.light .talk p{padding:2.6mm 4.4mm;margin-top:calc(5.4mm*var(--air,1));border-radius:4.4mm 4.4mm 4.4mm 1mm}.light .talk .you{border-radius:4.4mm 4.4mm 1mm 4.4mm}
 .light .talk p>strong:first-of-type{font-size:8.5pt;bottom:calc(100% + 1mm)}.light .talk p.again{margin-top:0}
 .light .end{margin-top:calc(16mm*var(--air,1));padding:0}.light .end .next .lab{font-size:20pt}
}`;

  window.GUIDELIGHT = {setOf, colors, CSS: SET, LIGHT};
})();

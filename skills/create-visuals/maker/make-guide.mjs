// CLAUDE'S SIDE of the guide maker. Turns a finished guide into a web page, a PDF and a cover picture.
// It uses the same engine as guide-maker.html (parts/guide.js), so the result is what you see there.
//
//   node make-guide.mjs my-guide.md           makes this guide, saves everything in posts/guides/<name>/
//   node make-guide.mjs --all                 makes every guide you made before again
//   add --open                                opens the maker at this guide
//   add --design light|bold, --set "Second and accent" (a color set from brand/brand.js), --cover dark1|dark2|light1|light2|white, --sign 7, --label "Guide", --mark "words to highlight",
//       --model "Claude", --folder "Your folder" (the small line under every prompt)
//                                             changes the look of one guide. It is remembered in guide-looks.json
import fs from "node:fs";
import path from "node:path";
import {execFile} from "node:child_process";
import {fileURLToPath, pathToFileURL} from "node:url";
import {promisify} from "node:util";
import {browser, show} from "./make.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), OUT = path.join(HERE, "posts", "guides"), LOOKS = path.join(HERE, "guide-looks.json");
const args = process.argv.slice(2), stop = m => { throw new Error(m); };
const take = f => { const i = args.indexOf(f); if (i < 0) return undefined; const v = args[i + 1]; if (v === undefined || v.startsWith("--")) stop(`${f} needs a value.`); args.splice(i, 2); return v; };
const flag = f => { const i = args.indexOf(f); if (i >= 0) args.splice(i, 1); return i >= 0; };
const json = (f, or) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch (e) { if (e.code === "ENOENT") return or; stop(`Can't read ${f}: ${e.message}`); } };

// a guide file. The title, the steps and the look all come from its text.
const load = file => { if (!fs.existsSync(file)) stop(`There is no file at ${file}`); return {file, path: path.basename(file), slug: path.basename(file).replace(/\.md$/i, ""), raw: fs.readFileSync(file, "utf8")}; };

// the finished carousels in posts/, only their words. The maker compares a guide with its carousel.
function carousels() {
  const dir = path.join(HERE, "posts"), out = []; for (const d of fs.existsSync(dir) ? fs.readdirSync(dir) : []) { const f = path.join(dir, d, d + ".json"); if (!fs.existsSync(f)) continue;
    try { const p = JSON.parse(fs.readFileSync(f, "utf8")); out.push({name: p.name || d, time: Math.round(fs.statSync(f).mtimeMs), slides: p.slides.map(s => Object.fromEntries(["layout", "sign", "head", "text", "list", "prompt", "after"].filter(k => s[k]).map(k => [k, s[k]])))}); } catch {} }
  return out;
}

// the PDF as pictures, with the Mac's own tools. Only for looking at it.
const PICTURES = `ObjC.import("PDFKit");ObjC.import("AppKit");function run(a){const d=$.PDFDocument.alloc.initWithURL($.NSURL.fileURLWithPath(a[0]));const n=Number(d.pageCount),out=[];for(let i=0;i<n;i++){const im=d.pageAtIndex(i).thumbnailOfSizeForBox($.NSMakeSize(794,1123),0);const r=$.NSBitmapImageRep.imageRepWithData(im.TIFFRepresentation);out.push(ObjC.unwrap(r.representationUsingTypeProperties($.NSBitmapImageFileTypeJPEG,$()).base64EncodedStringWithOptions(0)))}return JSON.stringify(out)}`;

async function main() {
  const all = flag("--all"), open = flag("--open"), set = {};
  const from = take("--changes"); // what you copied in the maker with "Copy my changes"
  for (const k of ["design", "set", "look", "cover", "sign", "label", "mark", "model", "folder"]) { const v = take("--" + k); if (v !== undefined) set[k] = v; }
  const looks = json(LOOKS, {}), LIST = path.join(HERE, "posts", "guides.js"), START = "window.GUIDES = ";
  let before = []; try { before = JSON.parse(fs.readFileSync(LIST, "utf8").slice(START.length)).list.filter(g => fs.existsSync(g.file)).map(g => load(g.file)); } catch {}
  const todo = all ? before : args.map(f => load(path.resolve(f)));
  if (!todo.length) stop(all ? "No guides made yet." : "Which guide? Use: node make-guide.mjs my-guide.md [--open]");
  const guides = [...before.filter(b => !todo.some(g => g.slug === b.slug)), ...todo].sort((a, b) => a.slug.localeCompare(b.slug));
  if (from) { const m = fs.readFileSync(from, "utf8").match(/^\{.*"slug".*\}\s*$/m); if (!m) stop("There are no settings in that text."); const {slug, ...rest} = JSON.parse(m[0]); if (todo.length !== 1 || todo[0].slug !== slug) stop(`These changes belong to ${slug}.`); Object.assign(set, rest); }
  if (Object.keys(set).length) { if (from || !looks[todo[0]?.slug]) set.design ??= from ? "bold" : "light"; set.v = 3; if (todo.length !== 1) stop("Change the look of one guide at a time."); const was = {...looks[todo[0].slug]}; if (set.set && !set.cover) delete was.cover; looks[todo[0].slug] = {...was, ...set, time: Date.now()}; }
  const b = await browser(), t0 = Date.now(); let bad = 0;
  try {
    const go = async (f, ok) => { await b.send("Page.navigate", {url: pathToFileURL(f).href + (ok ? "?quiet" : "")}); const want = path.basename(f); for (let i = 0; i < 200; i++) { if (await b.run(`document.readyState==="complete"&&location.pathname.endsWith(${JSON.stringify("/" + encodeURIComponent(want))})${ok ? "&&!!window.GUIDEMAKER" : ""}`).catch(() => false)) return; await new Promise(r => setTimeout(r, 40)); } stop(`${want} didn't load. ${b.errors.join(" ")}`); };
    const size = (w, h, s = 1) => b.send("Emulation.setDeviceMetricsOverride", {width: w, height: h, deviceScaleFactor: s, mobile: w < 700});
    const shot = async clip => (await b.send("Page.captureScreenshot", {format: "png", captureBeyondViewport: true, clip: {x: 0, y: 0, scale: 1, ...clip}})).data;
    const maker = path.join(HERE, "guide-maker.html"); await go(maker, true); await b.run("GUIDEMAKER.started");
    const good = await b.run("[Object.keys(GUIDE.LOOKS),Object.keys(BRAND.backgrounds),BRAND.looks.map(k=>k.name)]"), posts = carousels(); for (const [k, list] of [["look", good[0]], ["cover", good[1]], ["set", good[2]], ["design", ["light", "bold"]]]) if (set[k] && !list.includes(set[k])) stop(`There is no ${k} "${set[k]}". Use: ${list.join(", ")}.`);
    const made = [];
    for (const g of todo) {
      const a = [g.raw, g.path, looks[g.slug] || {}].map(x => JSON.stringify(x)).join(","), r = await b.run(`GUIDEMAKER.make(${a})`), dir = path.join(OUT, r.slug); fs.mkdirSync(dir, {recursive: true});
      const to = f => path.join(dir, f); fs.writeFileSync(to(r.slug + ".html"), r.html); fs.writeFileSync(to(r.slug + "-cover.png"), Buffer.from(await b.run(`GUIDEMAKER.cover(${a})`), "base64"));
      made.push({...r, dir, to, notes: await b.run(`GUIDEMAKER.check(${a})`), twin: await b.run(`GUIDEMAKER.compare(${JSON.stringify(g.raw)},${JSON.stringify(g.path)},${JSON.stringify(posts)})`)});
    }
    const pictures = f => promisify(execFile)("osascript", ["-l", "JavaScript", "-e", PICTURES, f], {encoding: "utf8", maxBuffer: 1 << 28}).then(x => JSON.parse(x.stdout)).catch(() => []);
    for (const r of made) { // the finished page itself: the PDF, and pictures to look at
      await size(390, 844, 1.5); await go(r.to(r.slug + ".html")); await b.run("document.fonts.ready.then(()=>1)"); r.H = await b.run("document.documentElement.scrollHeight"); r.phone = await shot({width: 390, height: r.H});
      const pdf = Buffer.from((await b.send("Page.printToPDF", {preferCSSPageSize: true, printBackground: true, generateTaggedPDF: true, generateDocumentOutline: true})).data, "base64"); fs.writeFileSync(r.to(r.slug + ".pdf"), pdf);
      r.pages = pictures(r.to(r.slug + ".pdf"));
    }
    for (const r of made) {
      const pages = await r.pages, H = r.H, phone = r.phone; if (!pages.length) console.log("  Open the PDF itself to check it.");
      const n = Math.ceil(H / 1500); await b.send("Page.navigate", {url: "about:blank"}); await size(1700, 900);
      const sheet = async (html, name) => { await b.run(`document.body.style.cssText="margin:0;padding:20px;background:#dcdcd8;display:flex;flex-wrap:wrap;gap:16px;width:1700px;box-sizing:border-box";document.body.innerHTML=${JSON.stringify(html)};Promise.all([...document.images].map(i=>i.decode())).then(()=>1)`); fs.writeFileSync(r.to(name), Buffer.from(await shot({width: 1700, height: await b.run("document.body.offsetHeight")}), "base64")); };
      await sheet(`<img src="data:image/png;base64,${phone}" style="position:absolute;width:0">` + Array.from({length: n}, (_, i) => `<div style="width:264px;height:1015px;overflow:hidden;background:#fff"><img src="data:image/png;base64,${phone}" style="width:264px;margin-top:-${i * 1015}px"></div>`).join(""), "look-phone.png");
      if (pages.length) await sheet(pages.map(p => `<img src="data:image/jpeg;base64,${p}" style="width:319px">`).join(""), "look-pdf.png");
      bad += r.notes.length; console.log(`${r.title}\n  ${r.steps} steps, ${r.settings.design === "light" ? "lighter" : "bold"}, ${r.settings.set || "the old colors"}, PDF: ${pages.length || "?"} pages${r.notes.length ? "" : ", passed the check"}`); r.notes.forEach(m => console.log("  CHECK " + m)); if (r.twin) console.log(`  CAROUSEL "${r.twin.name}": ${r.twin.list.length ? r.twin.list.length + " difference" + (r.twin.list.length === 1 ? "" : "s") : "says the same"}`); if (todo.length < 3) { r.twin?.list.forEach(x => console.log("    " + x.m)); console.log("  " + r.dir); }
    }
    if (Object.keys(set).length) fs.writeFileSync(LOOKS, JSON.stringify(looks, null, 2) + "\n");
    fs.mkdirSync(path.join(HERE, "posts"), {recursive: true}); const data = {time: Date.now(), carousels: posts, ...(open && made[0] ? {open: made[0].slug} : {}), list: guides.map(g => ({file: g.file, path: g.path, raw: g.raw, settings: looks[g.slug]}))};
    fs.writeFileSync(LIST + ".new", START + JSON.stringify(data)); fs.renameSync(LIST + ".new", LIST);
    console.log(`${guides.length} guides in the maker. ${made.length ? `${made.length} made, ${bad ? bad + " to look at" : "all passed"}, ` : ""}${((Date.now() - t0) / 1000).toFixed(1)} seconds.`);
    if (b.errors.length) console.log("Errors in the page: " + [...new Set(b.errors)].join(" | "));
    if (open) show(maker);
  } finally { await b.close().catch(() => {}); }
}
await main().catch(e => { console.error(e.message.replace(/^(Error: )+/, "")); process.exitCode = 1; });

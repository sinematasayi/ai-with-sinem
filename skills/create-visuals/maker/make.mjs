// CLAUDE'S SIDE of the carousel maker. Turns a post file (words, layouts, colors) into pictures.
// The post also shows up in the maker by itself, under Archive (through posts/from-claude.js).
// It opens the same carousel-maker.html in an invisible Chrome window, so the result is what you see in the maker.
//
//   node make.mjs post.json            makes the pictures, checks every slide, saves everything in posts/<name>/
//   node make.mjs post.json --open     same, and opens the maker right at this carousel
//   node make.mjs post.json --out dir  same, in another folder
//   node make.mjs post.json --for instagram,linkedin,story,article,substack   also makes the files ready to post: 3:4 for Instagram, the PDF for LinkedIn, the cover in other shapes
//   node make.mjs --changes pasted.txt   takes what you copied with "Copy my changes for Claude", lists what is different, and saves it with the pictures
//   node make.mjs --words post.json    shows only the words of a post (photos are huge, never print the file itself)
//   node make.mjs --options            lists the layouts, their words, and the colors
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {spawn, execFileSync} from "node:child_process";
import {fileURLToPath, pathToFileURL} from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const CHROMES = [process.env.CHROME, "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"];
const CHROME = CHROMES.find(f => f && fs.existsSync(f));
// opens the maker in the browser. If that doesn't work here, it says which file to open.
export function show(file) {
  const [cmd, a] = process.platform === "darwin" ? ["open", ["-a", "Google Chrome", file]] : process.platform === "win32" ? ["cmd", ["/c", "start", "", "chrome", file]] : ["xdg-open", [file]];
  try { execFileSync(cmd, a, {stdio: "ignore"}); } catch { console.log(`Open this file in Chrome: ${file}`); }
}
const args = process.argv.slice(2);
const take = f => { const i = args.indexOf(f); return i < 0 ? null : args.splice(i, 2)[1]; };
const flag = f => { const i = args.indexOf(f); if (i >= 0) args.splice(i, 1); return i >= 0; };
const stop = m => { throw new Error(m); }; // shown as one plain line at the very end, after Chrome is closed

export async function browser(size = [1440, 900]) {
  if (!CHROME) stop("NO CHROME: can't make pictures here. Give the user the maker folder and the slide text instead (SKILL.md, Without Chrome).");
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "carousel-"));
  const p = spawn(CHROME, [...(process.getuid?.() === 0 ? ["--no-sandbox"] : []), "--headless", "--disable-gpu", "--no-first-run", "--remote-debugging-port=0", `--user-data-dir=${profile}`, `--window-size=${size}`, "about:blank"], {stdio: ["ignore", "ignore", "pipe"]});
  const url = await new Promise((ok, no) => { let t = ""; p.stderr.on("data", d => { t += d; const m = t.match(/DevTools listening on (ws:\S+)/); if (m) ok(m[1]); }); p.on("exit", () => no(new Error("Chrome closed: " + t.slice(-300)))); setTimeout(() => no(new Error("Chrome didn't start in time.")), 20000).unref(); });
  const ws = new WebSocket(url); await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
  let id = 0, session; const open = new Map(), errors = [];
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) { const [ok, no] = open.get(m.id); open.delete(m.id); m.error ? no(new Error(m.error.message)) : ok(m.result); }
    else if (m.method === "Runtime.exceptionThrown") errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    else if (m.method === "Log.entryAdded" && m.params.entry.level === "error") errors.push(m.params.entry.text); };
  const send = (method, params = {}) => new Promise((ok, no) => { open.set(++id, [ok, no]); ws.send(JSON.stringify({id, method, params, sessionId: session})); });
  const {targetId} = await send("Target.createTarget", {url: "about:blank"}); session = (await send("Target.attachToTarget", {targetId, flatten: true})).sessionId;
  await send("Page.enable"); await send("Runtime.enable"); await send("Log.enable");
  const run = async js => { const r = await send("Runtime.evaluate", {expression: js, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception?.description || r.exceptionDetails.text).split("\n")[0]); return r.result.value; };
  const goto = async (query = "?quiet") => { await send("Page.navigate", {url: pathToFileURL(path.join(HERE, "carousel-maker.html")).href + query}); for (let i = 0; i < 200; i++) { if (await run("!!window.MAKER").catch(() => false)) return; await new Promise(r => setTimeout(r, 50)); } throw new Error("The carousel maker didn't load. " + errors.join(" ")); };
  const close = async () => { const gone = new Promise(r => p.once("exit", r)); await send("Browser.close").catch(() => {}); ws.close(); await Promise.race([gone, new Promise(r => setTimeout(r, 4000).unref())]); fs.rmSync(profile, {recursive: true, force: true, maxRetries: 5}); };
  return {send, run, goto, close, errors};
}

// can people read the words on the brand's colors?
const COLORS = `(()=>{const P=BRAND.palette,lum=h=>{const [r,g,b]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b},ratio=(a,b)=>{const [x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return (x+.05)/(y+.05)},out=[];
if(BRAND.name==="Your Name")out.push("brand.js still says Your Name.");
for(const k of ["dark1","dark2"])if(ratio(P[k],P.white)<4.5)out.push(k+" is too light for white text. Pick a darker shade in brand.js.");
for(const k of ["light1","light2","tint"])if(Math.min(ratio(P[k],P.dark1),ratio(P[k],P.dark2))<4.5)out.push(k+" is too close to the dark colors. Pick a lighter shade in brand.js.");return out})()`;

const read = f => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch (e) { stop(`Can't read ${f}: ${e.message}`); } };

// a photo in a post file can be a path ("photo": "~/Pictures/me.jpg") or {"path": ..., "x", "y", "zoom"}
async function photos(post, base, b) {
  for (const [i, s] of [...(post.slides || []), ...(post.covers || [])].entries()) {
    for (const x of s.pics || []) if (x.path) { // a logo: {"path": "logo.svg", "x": 88, "y": 700, "h": 90}
      const f = path.resolve(base, x.path.replace(/^~(?=\/)/, os.homedir())); if (!fs.existsSync(f)) stop(`Slide ${i + 1}: there is no logo at ${f}`); const type = /\.svg$/i.test(f) ? "image/svg+xml" : /\.png$/i.test(f) ? "image/png" : "image/jpeg";
      const got = await b.run(`MAKER.logo(${JSON.stringify(fs.readFileSync(f).toString("base64"))}, "${type}")`), r = got.w / got.h; delete x.path; x.src = got.src; if (x.h && !x.w) x.w = Math.round(x.h * r); else if (x.w && !x.h) x.h = Math.round(x.w / r); else if (!x.w) { x.w = got.w; x.h = got.h; } x.name ??= path.basename(f).replace(/\.[^.]+$/, "");
    }
    const p = typeof s.photo === "string" ? {path: s.photo} : s.photo; if (!p?.path) continue;
    let f = path.resolve(base, p.path.replace(/^~(?=\/)/, os.homedir())); if (!fs.existsSync(f)) stop(`Slide ${i + 1}: there is no photo at ${f}`);
    let data; if (/\.hei[cf]$/i.test(f)) { if (process.platform !== "darwin") stop(`Slide ${i + 1}: turn ${f} into a JPEG first.`); const t = fs.mkdtempSync(path.join(os.tmpdir(), "photo-")), j = path.join(t, "p.jpg"); execFileSync("sips", ["-s", "format", "jpeg", f, "--out", j], {stdio: "ignore"}); data = fs.readFileSync(j); fs.rmSync(t, {recursive: true}); } else data = fs.readFileSync(f);
    const got = await b.run(`MAKER.photo(${JSON.stringify(data.toString("base64"))})`).catch(() => stop(`Slide ${i + 1}: Chrome can't open ${f}. Use a JPEG or PNG.`));
    const {path: _, ...rest} = p; s.photo = {...got, ...rest};
  }
}

// puts the post on the list the maker reads. A post whose folder is gone drops off the list.
const LIST = path.join(HERE, "posts", "from-claude.js"), START = "window.FROM_CLAUDE = ";
function hand(id, post, open) {
  let all = []; try { all = JSON.parse(fs.readFileSync(LIST, "utf8").slice(START.length)); } catch {}
  all = all.filter(x => x.id !== id && fs.existsSync(path.join(HERE, "posts", x.id))); for (const x of all) delete x.open; all.push({id, time: Date.now(), post, ...(open ? {open: true} : {})});
  fs.mkdirSync(path.dirname(LIST), {recursive: true}); fs.writeFileSync(LIST + ".new", START + JSON.stringify(all)); fs.renameSync(LIST + ".new", LIST);
}

// what you changed by hand, as text. The photos come from the file on this computer.
const slugOf = s => s.toLowerCase().replace(/['’]/g, "").normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60).replace(/-$/, "");
function changed(file) {
  const t = fs.readFileSync(file, "utf8"), at = t.indexOf("{"); if (at < 0) stop("There are no changes in this text. It starts with: My changes to the carousel.");
  let post; try { post = JSON.parse(t.slice(at, t.lastIndexOf("}") + 1)); } catch { stop("This text isn't complete. Copy it again."); }
  const logos = new Map(), all = path.join(HERE, "posts"), files = fs.existsSync(all) ? fs.readdirSync(all).map(d => path.join(all, d, d + ".json")).filter(f => fs.existsSync(f)) : [], have = new Map(); let old = null;
  for (const f of files) { let p; try { p = JSON.parse(fs.readFileSync(f, "utf8")); } catch { continue; } if (path.basename(f, ".json") === slugOf(post.name || "")) old = p; for (const s of [...(p.slides || []), ...(p.covers || [])]) { if (s.photo?.src) have.set(`${s.photo.w}x${s.photo.h}-${s.photo.src.length}`, s.photo); for (const x of s.pics || []) if (x.src) logos.set("keep:" + x.src.length + ":" + x.src.slice(-24), x.src); } }
  [...post.slides, ...(post.covers || [])].forEach((s, i) => { s.pics = s.pics?.filter(x => { if (!x.src?.startsWith("keep:")) return true; const src = logos.get(x.src); if (src) x.src = src; else console.log(`LOGO Slide ${i + 1}: the picture "${x.name || "logo"}" isn't on file here. Ask for the file from the button Save.`); return !!src; }); if (!s.photo?.keep) return; const p = have.get(s.photo.keep); if (p) s.photo = {src: p.src, w: p.w, h: p.h, x: s.photo.x, y: s.photo.y, zoom: s.photo.zoom}; else { delete s.photo; console.log(`PHOTO Slide ${i + 1}: this photo isn't on file here. Ask for the file from the button Save.`); } });
  if (!old) console.log("NEW There is no earlier version with this name here."); else {
    const show = v => v === undefined ? "(nothing)" : JSON.stringify(v, (k, x) => k === "src" ? "(photo)" : x), n = Math.max(old.slides.length, post.slides.length); if (old.slides.length !== post.slides.length) console.log(`CHANGED ${old.slides.length} slides are now ${post.slides.length}`);
    for (let i = 0; i < n; i++) { const a = old.slides[i] || {}, b = post.slides[i] || {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (show(a[k]) !== show(b[k])) console.log(`CHANGED Slide ${i + 1}, ${k}: ${show(a[k])}  ->  ${show(b[k])}`); }
    if ((old.caption || "") !== (post.caption || "")) console.log(`CHANGED caption: ${show(old.caption)}  ->  ${show(post.caption)}`);
  }
  return post;
}

async function main() {
  if (flag("--options")) {
    const b = await browser(); try { await b.goto();
    console.log(await b.run(`Object.entries(SLIDES.LAYOUTS).map(([k,l])=>k.padEnd(14)+l.name.padEnd(20)+'words: '+(l.fields.join(', ')||'none')+(l.photo?' + photo':'')+'  | sizes: '+l.sizes.join(', ')).join('\\n')+'\\n\\ncolors: '+Object.keys(BRAND.backgrounds).join(', ')+'\\nsizes: '+Object.keys(SLIDES.SIZES).join(', ')+'\\nstickers: '+Object.keys(STICKERS.STICKERS).join(', ')+'\\nicons: '+Object.keys(STICKERS.ICONS).join(', ')+'\\nplaces: '+Object.keys(FILES.PLACES).join(', ')+'\\nstarters: '+BRAND.starters.map(s=>s.name).join(', ')`)); } finally { await b.close(); } return;
  }
  const changes = flag("--changes"), words = flag("--words"), wantOpen = flag("--open"), out = take("--out"), places = (take("--for") || "").split(",").map(x => x.trim()).filter(Boolean), file = args[0];
  if (!file) stop("Use: node make.mjs post.json [--open] [--for instagram,linkedin,story,article,substack] [--out folder]  |  --words post.json  |  --changes pasted.txt  |  --options");
  const pasted = changes, post = pasted ? changed(file) : read(file);
  if (words) { console.log(JSON.stringify(post, (k, v) => k === "src" ? `(photo, ${Math.round(v.length / 1365)} KB)` : v, 1)); return; }
  const b = await browser();
  try {
    // the lighter design, unless the file says "light": false. Files saved in posts/ stay as they were
    if (post.light === undefined && ![...(post.slides || []), ...(post.covers || [])].some(s => s.light !== undefined) && !path.resolve(file).startsWith(path.join(HERE, "posts") + path.sep)) post.light = 2;
    for (const x of post.slides || []) if (x.layout === "tip") x.prompt ??= ""; // no prompt in the file means no box
    await b.goto(); await photos(post, path.dirname(path.resolve(file)), b);
    await b.run(`MAKER.load(${JSON.stringify(post)})`);
    const name = await b.run("MAKER.name()"), n = await b.run("MAKER.post.slides.length"), dir = path.resolve(out || path.join(HERE, "posts", name)); fs.mkdirSync(dir, {recursive: true});
    for (const f of fs.readdirSync(dir)) { const m = f.match(new RegExp(`^${name}-(\\d\\d)\\.png$`)); if (m && +m[1] > n) fs.unlinkSync(path.join(dir, f)); } // pictures from an earlier, longer version
    const save = (f, d) => fs.writeFileSync(path.join(dir, f), Buffer.from(d, "base64"));
    for (let i = 0; i < n; i++) save(`${name}-${String(i + 1).padStart(2, "0")}.png`, await b.run(`MAKER.picture(${i})`));
    save("overview.png", await b.run("MAKER.overview()")); if (post.covers?.length) save("covers.png", await b.run("MAKER.overview(true)"));
    const all = await b.run("Object.keys(FILES.PLACES)"), wrong = places.filter(x => !all.includes(x)); if (wrong.length) stop(`There is no place "${wrong[0]}". Use: ${all.join(", ")}.`);
    if (places.length) for (const [f, d] of await b.run(`MAKER.files(${JSON.stringify(places)})`)) { const to = f.split("/").slice(1).join("/"); fs.mkdirSync(path.dirname(path.join(dir, to)), {recursive: true}); save(to, d); }
    const done = await b.run("JSON.stringify(MAKER.post)"); fs.writeFileSync(path.join(dir, name + ".json"), done); if (!out && !pasted) { hand(name, JSON.parse(done), wantOpen); if (wantOpen) show(path.join(HERE, "carousel-maker.html")); }
    const check = [...await b.run(`[...MAKER.check(), ...MAKER.post.slides.flatMap((s, i, a) => i < a.length - 1 && s.next === undefined && SLIDES.continues(s) ? ["Slide " + (i + 1) + ": This seems to go on, on the next slide. If so, set next."] : [])]`), ...await b.run(COLORS)]; const bad = check.length; check.forEach(m => console.log("CHECK " + m));
    const made = n === 1 ? "1 picture made" : `${n} pictures made`; console.log(bad ? `${made}, ${bad} to fix.` : `${made}, every slide passed the check.`); console.log(dir);
    if (b.errors.length) console.log("Errors in the page: " + b.errors.join(" | "));
  } finally { await b.close().catch(() => {}); }
}
if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) await main().catch(e => { console.error(e.message.replace(/^(Error: )+/, "")); process.exitCode = 1; });

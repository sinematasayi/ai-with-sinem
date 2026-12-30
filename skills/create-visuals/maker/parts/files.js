// THE FILES. Turns a post into pictures and a PDF, in the right size for each place, and packs them into one folder.
(function () {
  const S = window.SLIDES;

  // what = slides (one picture each), pdf (all slides in one file) or cover (slide 1 in another shape)
  const PLACES = {
    instagram: {name: "Instagram post", note: n => n === 1 ? "One picture." : `${n} pictures to swipe.${n <= 6 ? " They also fit in a Substack Note." : ""}`, size: "insta", what: "slides"},
    linkedin: {name: "LinkedIn carousel", note: n => `The same ${n} slides in one PDF.`, size: "feed", what: "pdf"},
    story: {name: "Instagram story or Reel cover", note: () => "Your cover, tall.", size: "story", what: "cover"},
    article: {name: "LinkedIn article cover", note: () => "Your cover, wide.", size: "wide", what: "cover"},
    substack: {name: "Substack cover", note: () => "Your cover, for the article and its thumbnail.", size: "substack", what: "cover"},
    picture: {name: "One picture", note: () => "For LinkedIn or inside a Substack article.", size: "feed", what: "slides"}
  };
  const first = ["instagram", "linkedin", "substack"]; // ticked when you haven't chosen yet

  // which places make sense for this post?
  function possible(post) {
    if (post.size !== "feed") return ["picture"]; if (post.slides.length === 1) return ["instagram", "picture"];
    return ["instagram", "story", "linkedin", "article", "substack"].filter(id => PLACES[id].what !== "cover" || S.LAYOUTS[post.slides[0].layout].sizes.includes(PLACES[id].size));
  }
  const chosen = post => { const p = possible(post); return p.length === 1 ? p : p.filter(id => (post.places || (p.includes("picture") ? p : first)).includes(id)); };
  const sizeOf = (post, id) => PLACES[id].what === "cover" || id === "instagram" ? PLACES[id].size : post.size, shape = size => { const Z = S.SIZES[size]; return `${{insta: "3:4", feed: "4:5", story: "9:16", wide: "16:9", substack: "3:2"}[size]} · ${Z.w} × ${Z.h} pixels`; };
  const asCover = d => ({...d, move: undefined, extra: undefined, pics: undefined, next: undefined, arrow: false}); // parts moved by hand and extra text boxes belong to the post, not to the other shapes
  const page = (post, i) => ({n: i + 1, of: post.slides.length});

  const bytes = async (c, type, q) => new Uint8Array(await (await new Promise(ok => c.toBlob(ok, type, q))).arrayBuffer());
  const png = c => bytes(c, "image/png");
  const nr = i => String(i + 1).padStart(2, "0");

  // -> [["my-post/instagram/my-post-01.png", bytes], ...]
  async function make(post, ids, name, say = () => {}) {
    const out = [], drawn = {}, slideOf = async (i, size) => drawn[size + i] ??= await S.canvas(post.slides[i], size, page(post, i));
    for (const id of ids) {
      const P = PLACES[id], dir = `${name}/${id}/`; say(`Making ${P.name}`);
      if (P.what === "cover") out.push([`${dir}${name}-${id}.png`, await png(await S.canvas(asCover(post.slides[0]), P.size))]);
      else {
        const pages = [];
        for (let i = 0; i < post.slides.length; i++) { say(`${P.name}: slide ${i + 1} of ${post.slides.length}`); const c = await slideOf(i, sizeOf(post, id)); P.what === "pdf" ? pages.push({w: c.width, h: c.height, jpeg: await bytes(c, "image/jpeg", 1)}) : out.push([`${dir}${name}-${nr(i)}.png`, await png(c)]); }
        if (P.what === "pdf") out.push([`${dir}${name}.pdf`, pdf(pages)]);
      }
    }
    if (post.caption.trim()) out.push([`${name}/caption.txt`, new TextEncoder().encode(post.caption)]);
    if (post.slides.length > 1) out.push([`${name}/picture-descriptions.txt`, new TextEncoder().encode(descriptions(post))]);
    return out;
  }
  const descriptions = post => post.slides.map((s, i) => `Slide ${i + 1}: ${S.describe(s)}`).join("\n\n") + "\n";

  // a simple PDF: one picture per page
  function pdf(pages) {
    const enc = new TextEncoder(), out = [], at = []; let n = 0;
    const put = x => { const b = typeof x === "string" ? enc.encode(x) : x; out.push(b); n += b.length; };
    const obj = (id, ...body) => { at[id] = n; put(`${id} 0 obj\n`); body.forEach(put); put("\nendobj\n"); };
    put("%PDF-1.4\n"); put(new Uint8Array([37, 226, 227, 207, 211, 10]));
    obj(1, "<</Type/Catalog/Pages 2 0 R>>"); obj(2, `<</Type/Pages/Count ${pages.length}/Kids[${pages.map((_, i) => `${3 + i * 3} 0 R`).join(" ")}]>>`);
    pages.forEach((p, i) => {
      const a = 3 + i * 3, w = p.w / 2, h = p.h / 2, draw = `q ${w} 0 0 ${h} 0 0 cm /I Do Q`;
      obj(a, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${w} ${h}]/Resources<</XObject<</I ${a + 1} 0 R>>>>/Contents ${a + 2} 0 R>>`);
      obj(a + 1, `<</Type/XObject/Subtype/Image/Width ${p.w}/Height ${p.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${p.jpeg.length}>>\nstream\n`, p.jpeg, "\nendstream");
      obj(a + 2, `<</Length ${draw.length}>>\nstream\n${draw}\nendstream`);
    });
    const x = n; put(`xref\n0 ${at.length}\n0000000000 65535 f \n${at.slice(1).map(o => String(o).padStart(10, "0") + " 00000 n \n").join("")}trailer\n<</Size ${at.length}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF\n`);
    const all = new Uint8Array(n); let o = 0; for (const b of out) { all.set(b, o); o += b.length; } return all;
  }

  // puts all files into one (a zip, without extra compression)
  function zip(files) {
    const T = Array.from({length: 256}, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ n >>> 1 : n >>> 1; return n >>> 0; }), crc = a => { let c = -1; for (const b of a) c = T[(c ^ b) & 255] ^ c >>> 8; return (c ^ -1) >>> 0; };
    const now = new Date(), time = now.getHours() << 11 | now.getMinutes() << 5 | now.getSeconds() >> 1, date = now.getFullYear() - 1980 << 9 | now.getMonth() + 1 << 5 | now.getDate(), out = [], dir = []; let off = 0;
    for (const [name, a] of files) {
      const n = new TextEncoder().encode(name), c = crc(a), h = new DataView(new ArrayBuffer(30)), d = new DataView(new ArrayBuffer(46));
      const common = (v, o) => { v.setUint16(o, 20, true); v.setUint16(o + 2, 0x800, true); v.setUint16(o + 6, time, true); v.setUint16(o + 8, date, true); v.setUint32(o + 10, c, true); v.setUint32(o + 14, a.length, true); v.setUint32(o + 18, a.length, true); v.setUint16(o + 22, n.length, true); };
      h.setUint32(0, 0x04034b50, true); common(h, 4); d.setUint32(0, 0x02014b50, true); d.setUint16(4, 20, true); common(d, 6); d.setUint32(42, off, true);
      out.push(h.buffer, n, a); dir.push(d.buffer, n); off += 30 + n.length + a.length;
    }
    const size = dir.reduce((s, x) => s + x.byteLength, 0), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, size, true); e.setUint32(16, off, true);
    return new Blob([...out, ...dir, e.buffer], {type: "application/zip"});
  }

  window.FILES = {shape, descriptions, PLACES, possible, chosen, sizeOf, asCover, page, make, png, zip};
})();

// YOUR BRAND. Everything that makes the slides yours lives in this one file.
// Change the name and the four colors, and every slide and guide page follows.

window.BRAND = {
  name: "Your Name",
  handle: "**your**name", // bottom left on every slide, in gray. The stars make a part bold
  labels: [], // names of your series, if you have any. They show up as suggestions
  guides: "", // where your guides live online, for links between guides, e.g. "https://example.com/guides"

  // the small line under a prompt, like in a real chat
  chat: {folder: "Your folder", model: "AI model", box: "white"}, // box = the color of the prompt field on slides

  // fonts.js holds these three. Free to use, see font-licenses/
  fonts: {head: "Bricolage Grotesque", body: "Geist", label: "Geist Mono"},

  // dark1 and dark2 carry white text, so they have to be dark. light1 and light2 carry dark text, so they have to be light.
  // tint is a lighter light1. Leave it empty and it's worked out for you.
  palette: {
    dark1: "#1F4D4A", dark2: "#7A2E1D", light1: "#F3D9A4", light2: "#F4EFE6",
    tint: "", white: "#FFFFFF", ink: "#111111", muted: "#5C5C5C", rule: "#E8E8E8"
  },

  light: 2, // new posts start in the lighter design: more white space, smaller letters. Can be switched off per post, under Layout. 0 = bold
  textScale: .9, // how big the words are on new posts. 1 = as big as they fit

  // Special editions only, for something extra. They aren't part of your brand colors.
  extras: [
    {name: "Midnight", hex: "#14213D"}, {name: "Forest", hex: "#1F4A3A"}, {name: "Terracotta", hex: "#A8431F"}, {name: "Rose", hex: "#EBBFC8"},
    {name: "Sky", hex: "#BFD6F2"}, {name: "Sage", hex: "#C3D0B4"}, {name: "Lilac", hex: "#CFC2E6"}, {name: "Apricot", hex: "#F7C196"}
  ],

  // One entry per background. "bold" is for tips, builds and sport, "soft" is for reflections.
  // text = headline, para = smaller text, label = series name, sign = the big number or arrow,
  // accent = *highlighted words*, foot = your name, box = the prompt box, number = the sign on tip slides
  backgrounds: {
    dark1: {name: "Main dark",
      duo: {text: "light1", para: "tint", label: "light1", sign: "light1", accent: "light1", foot: "tint", box: "light1", number: "light1", items: "dark1"}, // duo = the colors for "Main and accent"
      bold: {text: "white", para: "white", label: "light1", sign: "light1", accent: "light1", foot: "white", box: "light1", number: "light1", items: "dark2"},
      soft: {text: "light1", para: "white", label: "light1", sign: "light1", accent: "white", foot: "light1"}},
    dark2: {name: "Second dark",
      light: {text: "light1", para: "tint", label: "light1", sign: "light1", accent: "light1", foot: "tint", box: "light1", number: "light1", items: "dark2"}, // light = one color family, in the lighter design
      bold: {text: "white", para: "white", label: "light1", sign: "light1", accent: "light1", foot: "white", box: "light1", number: "light1", items: "dark1"},
      soft: {text: "light1", para: "white", label: "light1", sign: "light1", accent: "white", foot: "light1"}},
    light1: {name: "Accent",
      duo: {text: "dark1", para: "dark1", label: "dark1", sign: "dark1", accent: "dark1", foot: "dark1", box: "dark1", number: "dark1", items: "dark1"},
      light: {text: "dark2", para: "dark2", label: "dark2", sign: "dark2", accent: "dark2", foot: "dark2", box: "dark2", number: "dark2", items: "dark2"},
      bold: {text: "ink", para: "ink", label: "ink", sign: "dark1", accent: "dark1", foot: "ink", box: "dark1", number: "dark2", items: "dark1"},
      soft: {text: "dark2", para: "ink", label: "dark2", sign: "dark2", accent: "dark1", foot: "dark2"}},
    tint: {name: "Light accent",
      duo: {text: "dark1", para: "dark1", label: "dark1", sign: "dark1", accent: "dark1", foot: "dark1", box: "dark1", number: "dark1", items: "dark1"},
      light: {text: "dark2", para: "dark2", label: "dark2", sign: "dark2", accent: "dark2", foot: "dark2", box: "dark2", number: "dark2", items: "dark2"},
      bold: {text: "dark2", para: "dark2", label: "dark2", sign: "dark2", accent: "dark2", foot: "dark2", box: "dark2", number: "dark2", items: "dark2"},
      soft: {text: "dark2", para: "dark2", label: "dark2", sign: "dark2", accent: "dark2", foot: "dark2", box: "dark2", number: "dark2", items: "dark2"}},
    light2: {name: "Soft",
      bold: {text: "ink", para: "ink", label: "dark1", sign: "dark1", accent: "dark1", foot: "ink", box: "dark1", number: "dark2", items: "dark1"},
      soft: {text: "dark1", para: "ink", label: "dark1", sign: "dark1", accent: "dark2", foot: "dark1"}},
    white: {name: "White",
      bold: {text: "ink", para: "ink", label: "dark1", sign: "dark1", accent: "dark1", foot: "muted", box: "dark1", number: "dark2", items: "dark2"},
      soft: {text: "dark1", para: "ink", label: "dark1", sign: "dark1", accent: "dark2", foot: "dark1"}}
  },

  // Colors for a whole carousel or guide, in the order they are shown: cover, main part, end.
  looks: [
    {name: "Main and white", cover: "dark1", main: "white", end: "dark1"},
    {name: "Main and accent", cover: "dark1", main: "tint", end: "dark1", duo: "dark1"},
    {name: "Second", cover: "dark2", main: "dark2", end: "dark2"},
    {name: "Second and white", cover: "dark2", main: "white", end: "dark2"},
    {name: "Second and accent", cover: "dark2", main: "tint", end: "dark2"},
    {name: "White", cover: "white", main: "white", end: "dark1"},
    {name: "Soft", cover: "dark2", main: "light2", end: "dark2"}
  ],

  // The kinds of posts on the start screen, by what they do. Colors are picked later, under Layout.
  // A new kind = one more block here. show = the slides on its card. end = the ending that fits best (any other can be picked).
  // brief = what Claude has to keep in mind when it shortens a text for this kind.
  starters: [
    {name: "Education", note: "Share a guide, a case study, tips or steps", end: "list",
      brief: "People can do it themselves afterwards. Keep numbered steps or tips all, in order. Slide 2 is my own moment if there is one, or else why it matters. A case study keeps its own order: the problem, what I did, what came out, what I learned. No result yet? Write \"Result: pending\" and what will be measured.", show: [0, 2, 3], slides: [
      {layout: "sign", color: "dark1", label: "Guide", sign: "3"},
      {layout: "point", color: "white"},
      {layout: "tip", color: "white", sign: "1"},
      {layout: "tip", color: "white", sign: "2", prompt: ""},
      {layout: "tip", color: "white", sign: "3"}]},
    {name: "Reflection", note: "Share a thought in a few quiet lines, with or without photos", end: "ask",
      brief: "Use my own sentences, word for word where you can. One thought moves forward from slide to slide, and the turn gets its own slide. Don't make it a lesson or a list of tips.", show: [0, 1, 2], slides: [
      {layout: "quote", color: "dark1", label: "A thought"},
      {layout: "softphoto", color: "white"},
      {layout: "softtext", color: "white", label: "What I think now"}]},
    {name: "One-pager", note: "Everything on one picture that people save", slides: [
      {layout: "onepager", color: "dark1"}]}
  ]
};

// the light tint, if it's empty: your light1 mixed with white
(P => { P.tint ||= "#" + [1, 3, 5].map(i => Math.round(255 - (255 - parseInt(P.light1.slice(i, i + 2), 16)) * .38).toString(16).padStart(2, "0")).join(""); })(window.BRAND.palette);

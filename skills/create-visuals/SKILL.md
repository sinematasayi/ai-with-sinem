---
name: create-visuals
description: Use when you want a carousel, one-pager, story or cover picture from anything you have - a guide, article, case study, post, essay, link, saved idea, voice note or finished slide text ("make a carousel from this") - or want to change one you made. Also turns a finished guide into a web page and a PDF. Claude shortens the source to slides, picks the layouts, makes the pictures in your colors with your name on them, and checks them. You can open the same slides in the carousel maker and change everything by hand. Not for captions and other written copy (create-copy) and not for video (create-video-script).
---

# Create visuals

**Role on your content team:** designer.

The designer's job is to make finished words easy to stop at, read and save. One idea per slide, big letters, lots of space. The layouts are ready, so nobody designs from zero.

The skill comes with two small tools in `maker/`: the **carousel maker** (`carousel-maker.html`) and the **guide maker** (`guide-maker.html`). They open in Chrome, need no internet and send nothing out. Claude uses the same tools in the background, so both always give the same result.

## First time: set up the maker

Do this once, then skip it.

1. **Copy the `maker/` folder** to a place the user keeps, for example `content-maker/` in the folder they work in. Always work in that copy. It holds their colors and their posts, and an update of the skill would overwrite the original.
2. **Get their look.** Read their brand file if there's one (Visual identity). If name or colors are missing, ask once, in one message: "Which name goes on the slides, and do you have brand colors? Two dark ones and two light ones are ideal. No colors yet? I'll start with a neutral set, and you can change it any time."
3. **Put it in `brand/brand.js`:** the name and the four colors `dark1`, `dark2`, `light1` and `light2`. If they give fewer colors, choose shades that go with theirs and say which ones you chose. Leave the rest alone. `handle` is the small name at the bottom of every slide.

Don't wait for a brand file. The neutral set works.

## Where are you running?

- **On the user's computer** (Claude Code or the desktop app with a folder): everything below works, if Node (version 22 or newer) and Google Chrome are installed.
- **In a chat:** try step 4 below. If it says `NO CHROME` or Node is missing, go to "Without Chrome".

**Without Chrome.** Write the slide text and give the user two things: a zip of their maker folder with their brand filled in, and the slide text in this form:

```
Slide 1: headline

Slide 2: headline
One or two sentences.

Slide 3: 1. headline of the first tip
One sentence.
Prompt: the prompt to copy
```

Then tell them: "Unzip the folder and open carousel-maker.html in Chrome. Pick what the post should do, paste the text and choose to keep every word. Then go through Layout, Text and Preview, and download." For a guide page: give them the guide as a `.md` file. They open `guide-maker.html` and drop it in.

## The kinds

| Kind | Use it when people should get |
|---|---|
| **Education** | How to do it themselves, or what the user did and learned: a guide, a case study, tips, steps, prompts |
| **Reflection** | A thought or a moment, in the user's own sentences, with or without photos |
| **One-pager** | Everything on one picture |

A case study is an Education carousel with its own order: the problem, what they did, what came out, what they learned. No result yet? Write "Result: pending" and what will be measured.

If the user names a source, take the kind that fits, say which one you took, and make it. If they name no source, ask in one message what to turn into a post, what it should do and how it should end (checklist, comment a word, save or share, closing question).

## Steps

1. **Design only approved text.** If there's no approved slide text yet, show 3 hooks for slide 1 and one line per slide first, then the full text. Wait for a yes to each, then keep every word. What they bring decides how much you may change:

   | Source | What you do |
   |---|---|
   | Finished slide text, for example from create-copy | Keep every word |
   | A guide, article, case study or research brief | Shorten it, close to word for word. Never add a fact, number or experience. A number from a source keeps its source, on the slide or in the caption |
   | An essay | Use their own sentences and only cut. Leave out private details (health, loss, names) and say so |
   | A saved idea, voice note or rough thought | Write the slide text with create-copy first if it's installed, then carry on here. If only they can fill a gap, ask once |

   How to shorten: one idea per slide, a headline of up to 9 words, then up to 25 words. 5 to 12 slides. Slide 1 makes people stop. If it tells a story, one part per slide, and the turn gets its own slide. If it teaches, slide 2 says why it matters, then the steps. Numbered steps all stay, in order. Prompts stay word for word; if one is too long for a slide, shorten it and say so. The full piece always holds more than the slides, and the last slide can offer it.
2. **Pick the starting point.** `brand/brand.js` has a ready-made order for each kind of post (`starters`), each with a `brief`: follow it. Then pick one of the color sets under `looks`. The hook they picked is slide 1. Put two others under `covers`, in another layout where it fits. Use the ending `comment` only if something finished exists to send.
3. **Write the post file** (format below). Write the caption with create-copy if it's installed, and put it in `caption`.
4. **Make it:**

   ```
   node content-maker/make.mjs post.json
   ```

   Add `--for instagram,linkedin,story,article,substack` for the files ready to post in every format. Everything is saved in `posts/<name>/` in the maker folder, with an `overview.png`. The carousel also shows up in the maker under Archive.
5. **Fix what it reports.** Every `CHECK` line is something a viewer would notice. Too much text means fewer words, never smaller letters.
6. **Look at `overview.png` yourself.** Can someone read each slide in two seconds on a phone? Does slide 1 make sense alone? Does every slide add something? Then read all slides once in order, like someone who sees them for the first time, and again after every round of changes. Do the counts match? On the cover, read the big number and the headline as one sentence: "5 tips to…" works, "5 Put AI on…" doesn't.
7. **Check the words:** true, nothing made up, no client, company or personal names unless the user said they can be public.
8. **Show the overview** and say which words are new. Offer to open it in the maker: the same command with `--open`. Change what they ask for.

## The post file

```json
{
  "name": "Late invoices",
  "size": "feed",
  "caption": "The text under the post",
  "slides": [
    {"layout": "sign", "color": "dark1", "label": "Guide", "sign": "3", "head": "prompts for late invoices"},
    {"layout": "tip", "color": "white", "label": "Prompt", "sign": "1", "head": "Start friendly.", "text": "Why it helps.", "prompt": "A prompt to copy."},
    {"layout": "softphoto", "color": "dark2", "label": "The moment", "head": "Words", "photo": {"path": "me.jpg", "y": 0.3, "zoom": 1.2}}
  ],
  "covers": [
    {"layout": "quote", "color": "dark2", "head": "Another cover to pick from"}
  ]
}
```

- `node make.mjs --options` lists every layout with its words, the colors, sizes, stickers and icons. `examples/` has a full carousel and a one-pager.
- **Lighter is the default:** more white space, smaller letters, headlines at the same height. `"light": false` next to `name` makes a post bold, when they ask for it.
- **Color sets** are under `looks` in `brand/brand.js`. "Main and accent" also needs `"duo": "dark1"` next to `name`.
- On a `tip` slide, leave out `prompt` when there's nothing to copy. The words then move to the bottom, so there's no hole. Examples, names and tools go in the text as a normal sentence, not in a box of their own.
- **Prompts look like a chat field.** `model` and `folder` fill the small line under it. For a back-and-forth, start the lines with `You:` and `AI:` and they become chat bubbles. Five short lines fit best.
- **Numbers** on tip slides count by themselves. `"own": true` keeps a number that jumps on purpose.
- **Slides that belong together:** a short line in `next`, like `"next": "If it's a no"`, gets an arrow to the next slide.
- **Stickers, icons and logos** go in `pics` on a slide: `{"sticker": "burst", "text": "My favorite", "x": 600, "y": 70}`, `{"icon": "brain", "x": 88, "y": 860, "w": 200, "h": 200}` or `{"path": "logo.svg", "x": 88, "y": 700, "h": 90}`. One on the slide that matters most is enough, never over text. Logos only from a file they give you.
- **Lines to fill in:** write `___` in `prompt` and it becomes a line to write on.
- **Time bars** (`bars`): for courses or a plan. In `list`, one line each: `name | 1.5 hours | one line about it`.
- `list` takes one point per line, or a list. `**words**` are bold, `*words*` get the second color, `~~words~~` are smaller. Put the few words people must not miss in bold, at most one spot per slide.
- `alt` describes a slide for people who can't see it. Leave it out and it follows the words. Write one for every slide with a photo.
- A `photo` can be a path. Use the user's own photos, never stock pictures. iPhone photos (HEIC) only work on a Mac.
- Every slide gets the user's name and the page number. `"handle"`, `"page"` and `"arrow"` set to `false` hide them on one slide.
- **When they paste "My changes to the carousel …"** (the button "Copy my changes for Claude", step Preview): save the text in a file and run `node make.mjs --changes pasted.txt`. It lists every change and saves the new version. Work on from that one.
- **Changing a post the user saved:** run `node make.mjs --words file.json` to read it. Never print the file itself, because photos are huge. Change only what they ask for and keep everything under `move`, `style`, `extra` and `name`: that's what they did by hand.

## Changing things by hand

Both makers have the same three pages: Home starts something new, Draft is the current one, Archive holds the rest. A draft has three steps: Layout, Text, Preview. Click a part to change its size, color or bold, click again to type, drag to move it. There are stickers, icons, extra text boxes, a grid and Undo. "⚠ Check" means something is off, for example a count that doesn't match. Offer this when a change is quicker by hand, and say which button does it.

## Guide pages

For a finished guide, for example from create-guide:

```
node content-maker/make-guide.mjs my-guide.md
```

It makes a web page, a PDF and a cover in `posts/guides/<name>/`. Add `--set "Second and accent"` for a color set from `brand/brand.js`, `--design bold` for bigger letters, and `--open` to open it in the guide maker. The guide needs a title line starting with `#` and numbered steps, like `### 01 · Name`.

- **The guide file is the source.** Never change its words here: fix the guide first, then run it again.
- **Same colors** for a guide and its carousel. If both were made here, the command also lists where they differ. A shorter text on a slide is fine, a missing prompt or a number that isn't in the guide isn't.
- **Cards:** a table whose second column is `Time` becomes cards with a big title.
- **Chat bubbles:** quote lines with `> **You:** …` and `> **AI:** …`, with an empty `>` line between them.
- **When they paste "My changes to the guide page …":** show the old and new words, and after a yes change them in the guide file. Then save the pasted text and run `node make-guide.mjs my-guide.md --changes pasted.txt` to keep the design.

## Don't

- write new facts or numbers to fill a slide
- make letters smaller to fit more words
- put photos or finished posts anywhere public without asking
- copy a design from someone else's post

## Done when

Every slide passes the check, the user has said yes to the overview, and the pictures are ready to post.

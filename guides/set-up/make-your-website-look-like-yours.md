---
title: "Website, part 2 · 7 prompts to make your website look like yours: from font to animation"
level: Set up
for: Non-technical people who built a site with Claude Code and want it to look like theirs
date: 2026-12-11
verified: 2026-12-11
---

# Website, part 2 · 7 prompts to make your website look like yours: from font to animation

**I give:** 7 prompts, one per design stage, each with the tools that help at that stage.
**You get:** a website that looks like yours, built up one stage at a time, with only the tools you need right now.

Most AI-built websites look the same, because Claude picks the average when nobody directs it. Be the creative director of your own website: these 7 prompts take you from your first font to advanced animation, one stage at a time. I wrote them after I found myself with 20 tabs of design tools open and no idea how to use any of them to get started.

## Why this works

Every design tool solves one problem at one stage, so you only need the next one. Less is more: the skeleton has to be ready before you make it look pretty. And keep the site in plain HTML and CSS for as long as you can. When you understand each line, you can change one thing without breaking three others.

## The 7 prompts

### 01 · Get inspired and direct the design of your website

Without a direction, Claude falls back on the default look. Save 5–6 screenshots of sites you love from [Land-book](https://land-book.com), [Recent](https://recent.design) (formerly Godly) or [Awwwards](https://www.awwwards.com). Award winners lean on heavy animation: take the taste, leave the workload for later.

```
You're helping me act as the creative director of my own website. It's plain HTML and CSS.
Here are screenshots of sites I like: [ATTACH 5–6 SCREENSHOTS].
For each one, tell me in one line what I probably like about it: fonts, colors, layout, spacing or mood.
Then turn what they have in common into one design direction, in three sentences: fonts, colors, layout and mood.
Ask me one question at a time until I agree with it. Borrow the style only, never text, logos or images.
Save the agreed direction as direction.md. Don't change any code yet.
```

### 02 · Pick and pair your fonts: one for headings, one for text

Fonts change the look more than any other choice, and good ones are free. Start with one family, and [add a second](https://fonts.google.com/knowledge/choosing_type/pairing_typefaces) only if it looks clearly different without fighting the first. [Google Fonts](https://developers.google.com/fonts/faq) and [Fontshare](https://www.fontshare.com/licenses/itf-ffl) allow commercial use and hosting on your own site. In the EU, self-host: a [Munich court ruled in 2022](https://www.gesetze-bayern.de/Content/Document/Y-300-Z-BECKRS-B-2022-N-612?hl=true) that loading Google Fonts from Google without consent broke GDPR. [Bunny Fonts](https://fonts.bunny.net/about) is a privacy-friendly alternative.

```
Read direction.md. Suggest three font options from Google Fonts or Fontshare: either one family for headings and text, or one font for headings and one for body text.
For each option: the names, why it fits my direction, and its license, including whether I can use it commercially and host it on my own site.
Build a test page that shows my real headline and one paragraph in each option, so I can compare them in the browser.
When I pick one, host the font files in this repo, keep only the weights I use, and update the fonts in my design tokens. If it's a Fontshare font, don't trim or change the files: its license doesn't allow it.
```

### 03 · Write your style file (DESIGN.md): start from a real site's, then make it yours

Without written rules, page two never quite matches page one. A DESIGN.md is one text file that describes your look: colors, fonts, spacing, buttons, do's and don'ts. [getdesign.md](https://getdesign.md) and [Refero Styles](https://styles.refero.design) collect DESIGN.md files written from the styles of real websites. Start from one close to your direction, then replace its colors and fonts with yours.

```
I want a DESIGN.md: one file that describes my site's look, so every page stays consistent.
Start from this example: [PASTE A DESIGN.MD FROM GETDESIGN.MD OR REFERO STYLES, or "none, start from scratch"].
Rewrite it for my site, using direction.md, my fonts and my design tokens. Replace every color, font and name that belongs to the original brand. Keep the sections: colors, fonts, spacing, buttons, layout, do's and don'ts.
Show me the file and wait for my yes. Then save it as DESIGN.md and add this line to CLAUDE.md: "Follow DESIGN.md for every design change."
```

### 04 · Fix one section that looks off, using real examples

Usually one part looks off: the hero (the big first screen), the call to action or the footer. The [SheCodes Sections Gallery](https://www.shecodes.io/books/sections-gallery) names each part. [Supahero](https://www.supahero.io), [Footer Design](https://www.footer.design) and [CTA Gallery](https://www.cta.gallery) each show dozens of one kind of section. For small pieces like a button or a toggle, [Uiverse](https://uiverse.io) has free elements in plain CSS.

```
The [SECTION, e.g. "footer"] on my site looks off: [WHAT BOTHERS YOU, e.g. "it feels crowded"].
Here's an example I like: [SCREENSHOT OR LINK].
Tell me in plain words what the example does differently, then give me two ways to bring that into my [SECTION] within DESIGN.md, with the trade-offs and your recommendation.
Change only that section. Show me the preview at phone and desktop size, and wait for my yes before you commit.
```

### 05 · Try a bolder style on a copy, so your live site stays safe

[StyleKit](https://www.stylekit.top/en) has 150+ visual styles with prompts, and [Mobbin](https://mobbin.com) shows real app and website screens (limited free plan). Many such libraries assume Tailwind or [React](https://react.dev), a JavaScript library for building sites out of components, and [21st.dev](https://21st.dev) is React only. So have Claude translate the style into plain CSS. Try it on a copy, a Git branch or a copied folder, so your live site stays untouched.

```
I want to try a bolder style: [STYLE OR LINK, e.g. "a style I like on StyleKit"].
First check whether this folder uses Git. If it does, create a new branch called [BRANCH NAME, e.g. "bold-test"] and explain in one line what a branch is. My live site stays on main. If it doesn't, make a copy of the site folder called [FOLDER NAME, e.g. "my-site-bold-test"] and work only in the copy.
Translate the style into plain HTML and CSS: no Tailwind, no React, no new libraries. Update DESIGN.md in the branch or copy only.
Show me the preview, then ask me: keep it, change it or drop it. If I keep it, bring it into my live site after my yes. If I drop it, delete the branch or the copy.
```

### 06 · Add your first motion in plain CSS, with a "reduce motion" switch

CSS animates on its own, with [no JavaScript needed](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_animations/Using_CSS_animations): a hover effect, a fade-in, a gentle slide. [Animate.css](https://animate.style) adds ready-made effects with one link. Some visitors get dizzy from movement on screen, so the [accessibility guidelines](https://www.w3.org/WAI/WCAG21/Understanding/animation-from-interactions.html) ask that motion can be turned off, and CSS can follow the [reduce motion setting](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion) on their device.

```
Add [EFFECT, e.g. "a soft fade-in on each section as it appears"] to my site in plain CSS. Animate only opacity and transform, which browsers handle smoothly.
Wrap every animation in a prefers-reduced-motion check, so visitors who turned on "reduce motion" see no movement. Explain in one line what that check does.
Add the motion rules to DESIGN.md, including how long animations take.
Show me the preview, then show me how to switch on reduce motion on my laptop to test it.
```

### 07 · Add advanced animation, then check what it costs in speed

[GSAP](https://gsap.com/pricing), a JavaScript animation library, is now free. [Unicorn Studio](https://www.unicorn.studio/docs/pricing/) and [Spline](https://spline.design/pricing) let you design moving backgrounds and 3D without code. Their free plans have limits: Unicorn Studio's is non-commercial only, and Spline's exports carry a watermark. Every library adds weight: the median mobile page in 2024 loaded [558 KB of JavaScript, 44% of it unused](https://almanac.httparchive.org/en/2024/javascript). Unused code still has to be [downloaded and run](https://developer.chrome.com/docs/lighthouse/performance/bootup-time), and Google's ranking uses [Core Web Vitals](https://developers.google.com/search/docs/appearance/core-web-vitals), which measure speed.

```
Run Lighthouse on my homepage and write down the performance score.
Then add [EFFECT AND TOOL, e.g. "a moving gradient behind the hero, made in Unicorn Studio"]. Before you add anything, tell me what it loads, how big it is, and whether its free plan allows my use.
Keep the prefers-reduced-motion check: no movement for visitors who turned it on.
Run Lighthouse again and show me the score before and after. If performance drops below 90, tell me why and suggest a lighter option.
```

## How to use it

1. **Set up:** a plain HTML and CSS site, for example from [Website, part 1](build-your-own-website-with-claude-code.md), and Claude Code on a Pro or Max plan. Git (free, on your own computer) helps, but you don't need a GitHub account. Add Anthropic's [Frontend Design plugin](https://claude.com/marketplace/plugins/frontend-design), which steers Claude away from default fonts and colors: type `/plugin install frontend-design@claude-plugins-official` and confirm.
2. **Run the prompts in order,** one per message, in default mode. 01–03 are the foundation. Use 04–07 when you hit the problem they solve, and stop when your site looks like yours.
3. **Make it stick:**
   - Always on: 03 → DESIGN.md, which CLAUDE.md tells Claude to follow every session
   - Set up once: 01, 02
   - Per task: 04–07 → paste when you need them

## If it goes wrong

**Anything else**
```
This didn't work. I expected [WHAT YOU EXPECTED, e.g. "a calm footer"]. I got [WHAT YOU GOT, e.g. "three new colors"]. Ask me one question at a time until you find the cause. Then give me the fixed prompt.
```

## Next

- Start here if you don't have a site yet: [Website, part 1 · Build your website with Claude Code: 8 prompts from empty folder to live site](build-your-own-website-with-claude-code.md)
- Directed your own design? Send me your link: hello@sinematasayi.com

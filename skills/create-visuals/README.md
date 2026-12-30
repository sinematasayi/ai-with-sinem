# Create visuals

**Role on your content team:** designer.

Turns a guide, an article, a case study or a rough idea into a carousel, a one-pager or a cover picture, in your colors. It also turns a finished guide into a web page and a PDF.

It's for you if you have something worth saying and don't want to spend an evening moving text boxes around.

## What you get

Pictures in the right size for Instagram, a PDF for LinkedIn, and covers for stories, Substack and articles. Two small tools come with it, the carousel maker and the guide maker. They open in Chrome, so you can change words, sizes, colors and photos by hand, drag things around and add stickers. Claude shows you the words first and only makes the slides after your yes. They work without internet and send nothing out.

## Before you start

- **Google Chrome.** The makers run in it.
- **For Claude to make the pictures for you:** Claude Code on your computer, with [Node](https://nodejs.org) version 22 or newer. In a normal chat, Claude writes the slide text and you paste it into the maker. That takes a few more clicks.
- **Your name and colors.** Claude asks once. No colors yet? It starts with a neutral set.

## Install it

This skill is part of the [content team](https://github.com/sinematasayi/ai-with-sinem/tree/main/plugins). In Claude Code you install the team once and have all eight skills.

**Only want this one, or using Claude on the website or in the app?** Download this folder, zip it, and upload the zip in Claude under Customize → Skills. [Step 03 of my install guide](https://github.com/sinematasayi/ai-with-sinem/blob/main/guides/set-up/install-a-claude-skill-from-github-safely-in-4-steps.md#03--download-and-install-it) shows every click. In Claude Code, copy the folder into `~/.claude/skills/`.

## Try it

```
Use the create-visuals skill. Make a carousel from [YOUR SOURCE, e.g. "the guide I've attached"]. It should end with [ENDING, e.g. "save this for later"].
```

## Make it yours

Everything that makes the slides yours is in one file, `maker/brand/brand.js`: your name, four colors, the color sets and the kinds of posts. The fonts are free to use, and their licenses are in `maker/brand/font-licenses/`.

---
Made by [Sinem Atasayi](https://sinematasayi.com) · Part of the content team · Version 1.1.0, 2026-12-30

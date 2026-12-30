# Copy editing

**Role on your content team:** editor.

You write it, Claude gets it ready to publish: a post, caption, essay, newsletter, script, or a guide or case study in your own format.

It's for you if you'd rather write in your own words and want a second pair of eyes that keeps your voice, checks your facts and doesn't rewrite everything.

## What you get

Your piece, edited lightly by default: clearer, tighter and right for the platform, with your phrasing kept wherever it works. Final copy first, clean and ready to post. Then a few alternative hooks, titles or endings, and a short note on any fact that needs a source. If you want a bigger rewrite, ask for it.

## Before you start

You can use this skill right away. It gets a lot better with your brand file, a short note on who you write for, what you write about, how you sound, where you post and what's off-limits. With that, the skill knows which of your habits to keep.

If you have one, upload it when the skill asks. If you don't, you can make one in about 15 minutes with the free [Brand Guide 101](../build-your-brand-guide/) skill. And if you just want to get going, skip it and add it later.

## Install it

This skill is part of the [content team](https://github.com/sinematasayi/ai-with-sinem/tree/main/plugins). In Claude Code you install the team once and have all eight skills.

**Only want this one, or using Claude on the website or in the app?** Download this folder, zip it, and upload the zip in Claude under Customize → Skills. [Step 03 of my install guide](https://github.com/sinematasayi/ai-with-sinem/blob/main/guides/set-up/install-a-claude-skill-from-github-safely-in-4-steps.md#03--download-and-install-it) shows every click. In Claude Code, copy the folder into `~/.claude/skills/`.

## Try it

Paste this as your first message:

```
Use the copy-editing skill. Edit this [WHAT, e.g. "LinkedIn post" or "Substack essay"]: [YOUR DRAFT]
```

## Example

**You say:** "Edit this Substack essay," with your draft pasted in.

**You get:** one line saying what Claude thinks the piece is for, then your essay with the same thoughts in the same words, moved and tightened where it helps. Any gap only you can fill is marked for you, never filled in. Below it, two other titles and one closing option.

## Make it yours

The files in `references/types/` say what a post, an article and an essay need, with the lengths and limits for LinkedIn, Instagram and Substack. Change them to match how you write. Leave step 2 of `SKILL.md` alone: it keeps the edit light unless you ask for more.

---
Made by [Sinem Atasayi](https://sinematasayi.com) · Part of the content team · Version 1.1.0, 2026-12-30

# Create copy

**Role on your content team:** copywriter.

Writes your posts, captions, articles, emails, bios and landing pages, in your voice, from your notes or from a piece you've already finished.

It's for you if you know what you want to say but don't want to start from a blank page, or if you have a finished guide or case study and want it on LinkedIn, Instagram or Substack.

## What you get

First a short plan: three hooks and an outline, so you can say no before anything is written. Then final copy, ready to paste. Below it: the point Claude picked and two others you could swap in, two other openings, one strong closing line, and a list of every line you didn't say yourself. Claude asks only for what's missing that only you know. When you start from a finished piece, it makes one point from it and links back, instead of squeezing the whole thing into a post.

## Before you start

You can use this skill right away. It gets a lot better with your brand file, a short note on who you write for, what you write about, how you sound, where you post and what's off-limits. With that, the skill writes in your voice.

If you have one, upload it when the skill asks. If you don't, you can make one in about 15 minutes with the free [Brand Guide 101](../build-your-brand-guide/) skill. And if you just want to get going, skip it and add it later.

## Install it

This skill is part of the [content team](https://github.com/sinematasayi/ai-with-sinem/tree/main/plugins). In Claude Code you install the team once and have all eight skills.

**Only want this one, or using Claude on the website or in the app?** Download this folder, zip it, and upload the zip in Claude under Customize → Skills. [Step 03 of my install guide](https://github.com/sinematasayi/ai-with-sinem/blob/main/guides/set-up/install-a-claude-skill-from-github-safely-in-4-steps.md#03--download-and-install-it) shows every click. In Claude Code, copy the folder into `~/.claude/skills/`.

## Try it

Paste this as your first message:

```
Use the create-copy skill. Write a [WHAT, e.g. "LinkedIn post"] from [YOUR MATERIAL, e.g. "my voice note below" or "the case study I've attached"].
```

## Example

**You say:** "Write a LinkedIn post from my case study," with the case study attached.

**You get:** three hooks to pick from and a short outline. After your yes, the post itself: one point from the case study, a hook in under 10 words, and a pointer to the full piece in the first comment. Underneath, two other points it could have made, two other openings and the lines it added.

## Make it yours

`references/types/post.md` and `article.md` hold the lengths and limits for LinkedIn, Instagram and Substack. Add a row for any other platform you use, or change the numbers to match what works for you. If your brand file says something different about a platform, the skill follows your brand file.

---
Made by [Sinem Atasayi](https://sinematasayi.com) · Part of the content team · Version 1.1.0, 2026-12-30

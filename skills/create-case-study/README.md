# Create a case study

**Role on your content team:** case study writer.

Turns your notes on something you built or tested into a case study a non-technical reader can follow.

It's for you if you've built something (a workflow, a tool, an AI setup) or tested something, and want to show what happened without writing it all up yourself.

## What you get

One case study of 600 to 900 words, about a 3 to 4 minute read. It leads with the result, then tells the problem, what you built and what changed, with at most one thing readers can copy to start their own build. It ends with what you learned and what you'd do differently. Claude asks once for the facts only you have, like your numbers, and never makes them up. No numbers yet means "Result: pending". This case study is your master copy: posts for LinkedIn, Instagram or Substack come after, with create-copy.

## Before you start

You can use this skill right away. It gets a lot better with your brand file, a short note on who you write for, what you write about, how you sound, where you post and what's off-limits. With that, the skill writes in your voice.

If you have one, upload it when the skill asks. If you don't, you can make one in about 15 minutes with the free [Brand Guide 101](../build-your-brand-guide/) skill. And if you just want to get going, skip it and add it later.

Have your notes ready, in any form: a voice note, bullet points, a summary of the build. Numbers help most: before and after, in whatever unit you measured.

## Install it

This skill is part of the [content team](https://github.com/sinematasayi/ai-with-sinem/tree/main/plugins). In Claude Code you install the team once and have all eight skills.

**Only want this one, or using Claude on the website or in the app?** Download this folder, zip it, and upload the zip in Claude under Customize → Skills. [Step 03 of my install guide](https://github.com/sinematasayi/ai-with-sinem/blob/main/guides/set-up/install-a-claude-skill-from-github-safely-in-4-steps.md#03--download-and-install-it) shows every click. In Claude Code, copy the folder into `~/.claude/skills/`.

## Try it

Paste this as your first message:

```
Use the create-case-study skill. Here's what I built: [YOUR NOTES, e.g. "a voice note on the AI workflow I set up for our weekly report"]. The reader is [WHO, e.g. "marketers who want to build something similar"].
```

## Example

**You say:** a long voice note on how you built your own AI content team, what broke and what you'd change.

**You get:** [I built my own AI content team](https://github.com/sinematasayi/gtm-library/blob/main/use-cases/06-ai-content-team/case-study.md), a case study I made with this skill. It's in the `examples/` folder too, so Claude can learn the structure from it.

## Make it yours

Change `references/case-study.md` if your case studies need a different structure or length. Leave the "Nothing made up" checks in `references/checks.md` alone: they keep invented numbers out of your proof.

---
Made by [Sinem Atasayi](https://sinematasayi.com) · Part of the content team · Version 1.1.0, 2026-12-30

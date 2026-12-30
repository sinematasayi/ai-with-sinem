# Create a guide

**Role on your content team:** guide writer.

Writes a whole step-by-step guide for you, built around prompts your readers can copy and paste.

It's for you if you've figured out how to do something with AI and want to show other people, without spending a weekend writing it up.

## What you get

One finished guide in a fixed shape: what the reader gets, why it works, what you need, 3 to 10 prompts or steps, a checklist to tick off, and a fix for when something goes wrong. Claude checks every fact and click path on the vendor's own site, and tells you what it assumed and which prompts it hasn't tested. You answer a few questions and approve.

## Before you start

You can use this skill right away. It gets a lot better with your brand file, a short note on who you write for, what you write about, how you sound, where you post and what's off-limits. With that, the skill writes in your voice.

If you have one, upload it when the skill asks. If you don't, you can make one in about 15 minutes with the free [Brand Guide 101](../build-your-brand-guide/) skill. And if you just want to get going, skip it and add it later.

## Install it

This skill is part of the [content team](https://github.com/sinematasayi/ai-with-sinem/tree/main/plugins). In Claude Code you install the team once and have all eight skills.

**Only want this one, or using Claude on the website or in the app?** Download this folder, zip it, and upload the zip in Claude under Customize → Skills. [Step 03 of my install guide](https://github.com/sinematasayi/ai-with-sinem/blob/main/guides/set-up/install-a-claude-skill-from-github-safely-in-4-steps.md#03--download-and-install-it) shows every click. In Claude Code, copy the folder into `~/.claude/skills/`.

## Try it

Paste this as your first message:

```
Use the create-guide skill. Write a guide on [YOUR TOPIC, e.g. "the 5 prompts I use to plan my week"]. After reading it, the reader can [WHAT THEY CAN DO, e.g. "plan a week in 10 minutes"]. Here's what I did: [YOUR NOTES, or "ask me"].
```

## Example

**You say:** "Write a guide on how to stop oversharing with ChatGPT, Claude and Gemini. After it, the reader knows what their chatbot keeps about them and how to clean it up."

**You get:** [7 steps to stop oversharing with AI](https://github.com/sinematasayi/ai-with-sinem/blob/main/guides/set-up/7-steps-to-stop-oversharing-with-ai.md), a guide I made with this skill. Every setting in it links to the vendor's own help page, because menus change and AIs often make up menu names.

## Make it yours

Change `references/guide.md` if your guides look different: the sections, the length, the voice defaults. Leave Step 2 of `SKILL.md` alone, where Claude checks every fact and click path. That's the part that keeps made-up steps out of your guide.

---
Made by [Sinem Atasayi](https://sinematasayi.com) · Part of the content team · Version 1.1.0, 2026-12-30

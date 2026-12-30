# Save an idea

**Role on your content team:** your idea bank.

Turns a voice note or a quick thought into a short, readable idea note, and saves it where you keep your ideas, if you want.

It's for you if your best ideas show up while you're walking, cooking or about to fall asleep, and they get lost in your voice memos.

## What you get

One idea note per idea: a light edit of what you said, in your words, plus your raw text underneath so nothing is lost. Claude also answers two questions: where the idea fits (platform, type, topic), and what to do if it doesn't. It never drafts the piece. That happens later, when you pick the idea up.

## Before you start

You can use this skill right away. It gets better with your brand file, a short note on who you write for, what you write about, where you post and what's off-limits. With that, Claude can tell you where an idea fits in your brand.

If you have one, upload it when the skill asks. If you don't, you can make one in about 15 minutes with the free [Brand Guide 101](../build-your-brand-guide/) skill. And if you just want to get going, skip it and add it later.

You get the note in the chat, ready to copy. If you'd rather keep your ideas in one place, like Notion or a folder on your computer, tell Claude where. It can save there if it's connected to it.

## Install it

This skill is part of the [content team](https://github.com/sinematasayi/ai-with-sinem/tree/main/plugins). In Claude Code you install the team once and have all eight skills.

**Only want this one, or using Claude on the website or in the app?** Download this folder, zip it, and upload the zip in Claude under Customize → Skills. [Step 03 of my install guide](https://github.com/sinematasayi/ai-with-sinem/blob/main/guides/set-up/install-a-claude-skill-from-github-safely-in-4-steps.md#03--download-and-install-it) shows every click. In Claude Code, copy the folder into `~/.claude/skills/`.

## Try it

Paste this as your first message:

```
save idea: [YOUR VOICE NOTE OR THOUGHT, as messy as it came out]
```

## Example

**You say:** a two-minute voice note, full of "um"s and false starts, about something you noticed at work.

**You get:** one note in the chat. The idea's title, in your words. Where it fits, for example "LinkedIn · post · AI at work". What to watch out for, if anything. Then the cleaned-up version and your raw text, ready for whichever writing skill you use next. If Claude saves the note somewhere for you, you get a short summary instead.

## Make it yours

Change the fields in "Where it goes" in `SKILL.md` to match the columns you already use for ideas. Leave the "Don't" list alone: it keeps Claude from drafting before you've decided the idea is worth it.

---
Made by [Sinem Atasayi](https://sinematasayi.com) · Part of the content team · Version 1.1.0, 2026-12-30

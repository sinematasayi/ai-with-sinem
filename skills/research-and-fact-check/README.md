# Research and fact-check

**Role on your content team:** researcher.

Looks up a topic for you and gives you a short brief where every fact has a source you can open.

It's for you if you want to know what's true before you write, post or decide something, or if you're curious about a topic and don't want to read 20 tabs.

## What you get

A research brief with the short answer first, then the findings with their sources, and a list of what Claude couldn't confirm. You choose the size: a quick brief (5 to 8 sources, about a page) or due diligence (every claim backed, as long as it needs). It doesn't write the post or the article for you. That comes after, once you know the facts.

In my tests, one brief took about 15 minutes in Claude Code.

## Before you start

Web search has to be switched on in Claude, because the skill doesn't answer from memory. It also reads a lot of web pages, so it uses more of your plan than a normal chat. Start with a quick brief.

## Install it

This skill is part of the [content team](https://github.com/sinematasayi/ai-with-sinem/tree/main/plugins). In Claude Code you install the team once and have all nine skills. Only want this one? Here's how:

**In Claude, on the website or in the app:** download this folder, zip it, then upload the zip under Customize → Skills. [Step 03 of my install guide](https://github.com/sinematasayi/ai-with-sinem/blob/main/guides/set-up/install-a-claude-skill-from-github-safely-in-4-steps.md#03--download-and-install-it) shows every click.

**In Claude Code:** copy this folder into `~/.claude/skills/`.

If you've never installed someone else's skill before, read [how to do that safely](https://github.com/sinematasayi/ai-with-sinem/blob/main/guides/set-up/install-a-claude-skill-from-github-safely-in-4-steps.md) first.

## Try it

Paste this as your first message:

```
Use the research-and-fact-check skill. Quick brief on [YOUR TOPIC OR QUESTION]. It's for [WHAT YOU NEED IT FOR, e.g. "a LinkedIn post" or "just to know"]. What I think I know so far: [WHAT YOU HEARD OR READ, or "nothing yet"].
```

Name the skill like this, because Claude has its own research tools and might pick one of those instead.

## Example

**You say:** "I read that Gemini keeps temporary chats for 72 hours."

**The brief says:** That's out of date. Google now keeps them for around two months. Then it gives you the link to [Google's own privacy page](https://support.google.com/gemini/answer/13594961?hl=en), so you can see for yourself (checked on 2026-12-15).

## Make it yours

Change the number of sources or the parts of the brief in `SKILL.md` if you need it shorter or longer. Leave step 4 alone, where Claude checks every fact on the original source. That's the part that keeps made-up facts out.

And still open the sources yourself before you publish a number or a date. In my tests the briefs were right on the big things, but a small detail was wrong now and then.

---
Made by [Sinem Atasayi](https://sinematasayi.com) · Version 1, released 2026-12-15

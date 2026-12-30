# Plugins

A plugin is a set of skills that work together. You install it in one go.

## Content team

Just bring an idea. You and Claude work on it together until you have a full set of content for the platforms you use: a guide, a case study, a video script, an article, a post, a carousel. Claude can do the research too, and nothing is final until you say yes.

![How the content team works, in three steps: build your story, make the masterpiece first, create your content. If you don't want to go in depth, skip step 2.](content-team.svg)

### Do you want to go in depth?

- **Yes:** you want to teach something, show how you built or tested it, or share a longer reflection. Make that first: it's your masterpiece. Then say "make the set", and Claude turns it into a video script, a post and a carousel, each with its own point.
- **No:** one post, video or carousel says it all. Skip step 2.

**Want it to sound like you?** Say "make my brand file". [build-your-brand-guide](../skills/build-your-brand-guide/) asks you questions for about 15 minutes, and the skills that write and design use the result.

### Start here

An idea is enough. You don't need to set anything up first:

```
Write a LinkedIn post about [YOUR IDEA, e.g. "why I stopped sending weekly reports"].
```

### Install it

**In Claude, on the website or in the app:** pick the skills you want from [the list](../skills/README.md), download each folder, zip it, and upload the zip under Customize → Skills. [Step 03 of my install guide](../guides/set-up/install-a-claude-skill-from-github-safely-in-4-steps.md#03--download-and-install-it) shows every click.

**In Claude Code:**

```
/plugin marketplace add sinematasayi/ai-with-sinem
/plugin install content-team@ai-with-sinem
```

### Good to know

- Nothing gets posted. Claude hands you the finished piece, and you decide.
- Claude marks what you didn't say yourself, so you can check it.
- The carousel maker needs Google Chrome. In a normal chat you paste the slide text into it yourself. In Claude Code, Claude makes the pictures for you.

---
Made by [Sinem Atasayi](https://sinematasayi.com) · Version 1.2.0, 2026-12-30

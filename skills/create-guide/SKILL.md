---
name: create-guide
description: Use when you want to write, draft or outline a how-to guide built around copy-paste prompts or steps. Claude writes the whole guide from a few answers or your notes; you supply the facts only you have, and approve. Not when you wrote the guide yourself and only want it edited.
---

# Create a guide

**Role on your content team:** guide writer.

Turns a few answers (or your notes) into one finished guide: a numbered list of copy-paste units, built around prompts, ready to publish.

## Roles

- **Claude writes the whole guide:** structure, wording, prompts, research, fact checks.
- **You supply the facts only you have, and approve.**
- If you wrote the guide yourself, this isn't the skill for it: ask Claude to edit your draft instead.

## Your brand file

This skill works right away, but it works best with the user's brand file: a short file on who they write for, what they write about, how they sound, where they post and what's off-limits.

First, check whether there's a brand file.

If there is one, read it and follow it for voice, audience and anything off-limits.

If there isn't, say this once and let the user choose:

  > You can use this skill right away. I suggest, to get output that fits your brand, either upload your brand file, or make one in about 15 minutes with the free Brand Guide 101 skill (build-your-brand-guide). So, what would you want to do: Start now, upload, or interview?

If they want to start now, go ahead in a clear, neutral voice and don't bring up the brand again. At the end, add one line: "Want this to sound more like you? Upload your brand file or run Brand Guide 101."

If they upload a file, read it and carry on.

If they pick the interview, run build-your-brand-guide right here if it's installed. It comes with the content team. Then carry on with this task and use the new file. If it isn't installed, give them this link and offer to start without it: https://github.com/sinematasayi/ai-with-sinem/tree/main/skills/build-your-brand-guide

After that, read `references/checks.md` and `references/guide.md` (the guide template, who fills what, voice and the self-check). Read the template before drafting.

It can start from a one-line ask, notes on something the user built, a draft, or an idea they saved earlier (ask where they keep their ideas if they mention one). None is required.

## Two outcomes

- **Reader outcome:** what the reader can do after the guide. One sentence. It shapes the title.
- **Done:** the user approves the file. Claude never commits, pushes or publishes for them.

## Step 1 · Collect input (one message at most)

**Must-answers (3):**
1. **Reader outcome:** After this guide, the reader can ___.
2. **Units:** the prompts the user used, or what each prompt or step should do. Notes on what they built count.
3. **Proof (only for guides that promise a business result):** a result, screenshot or before/after from their own use that is already public.

If their message or notes already answer these, skip to Step 2. Otherwise send one message: the must-answers, plus the optional list below. They can answer as a voice-to-text dump, skip any optional item, or say "you decide".

**Optional:**
- **Category:** a section or series the guide belongs to
- **Reader:** who exactly, and what they're doing when they need this
- **Problem:** what goes wrong for them today, and what it costs
- **Origin:** what the user was building when they figured this out
- **Default questioned:** which common habit this guide proves wrong
- **Why it works:** the one insight behind it
- **What you need:** tool, plan, anything to install
- **What breaks:** what went wrong when they or others used it, and what fixed it
- **Next:** related guide and call to action

After they answer: structure the dump first. Ask follow-ups only for missing must-answers: at most 3, in one message. Then draft.

Who fills what is in `references/guide.md`. Never invent what only the user can supply; leave it out and say so.

## Step 2 · Check facts

- Every outside claim gets a source link. Search and verify it. If it can't be verified, drop it.
- Tool, plan and pricing details: verify on the vendor's site. They change often.
- **Settings and menu paths:** give the verified click path, or link the vendor's help page. Never tell the reader to ask the AI where its own settings are: AIs often invent menu names.
- Run `references/checks.md`.

## Step 3 · Plan, then draft

Show the title, the points and their order, and wait for a yes (`references/checks.md`, Plan).

Fill the template in `references/guide.md`. Keep its order, unit rules, length and voice.

**Keep the reader in every unit, not just the title.** Write the `for:` line in the header first: who the reader is and what they use AI for. Then check each unit against it. Examples, tools, stakes and difficulty must fit that reader. For example: no client data in a guide for personal use, no Copilot for someone who only uses ChatGPT at home, no jargon in a guide for beginners.

## Step 4 · Self-check before delivering

Run the self-check in `references/guide.md` and fix what fails. Then two more checks:
- Does every unit fit the reader in the `for:` line, and does it name only tools that reader uses?
- Does any step send the reader to ask the AI for its own menus or settings? Replace it with a verified path or the vendor's help page.

## Step 5 · Deliver

- Save it right away as one markdown file, named lowercase-with-dashes after the title, with `status: draft` in the header, so it never lives only in the chat. If you can't save files where you're working, give it as one block the user can copy. Ask where they keep their guides if it isn't clear.
- In the reply, up to 3 bullets: what Claude assumed, what's left out because only the user can supply it, and which prompts Claude wrote and are untested. Don't repeat the guide in chat.

## Step 6 · Revise until approved

- Apply the user's feedback. Change only what they ask for, plus the minimum around it.
- Re-run the self-check after each round.
- Done when they approve the file: set its `status:` to `approved`. Never commit, push or publish for them.

## Ready to move on when

The user has approved the guide. Then offer once: "Want me to make the set?" That's create-copy ("The set"): a video, a LinkedIn post and a carousel, all from the approved guide, never from an earlier draft. If they want the guide as a web page or a PDF, that's create-visuals.

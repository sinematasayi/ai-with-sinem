---
name: create-case-study
description: Use whenever you want a case study or a write-up of something you built or tested, or its results, even from a voice note. Claude turns your raw material in any form (voice-to-text, messy notes, a summary of the build) into a master copy with the bottom line first, then the problem, the build and the after, an optional starting point for readers who want to build their own, and the lesson. Versions for other platforms come after, with create-copy.
---

# Create a case study

**Role on your content team:** case study writer.

Turn the user's build notes into a 3 to 4 minute case study that a non-technical reader can follow and a builder can learn from. It should read like the user explaining their build to an interesting person, never like AI copy. It isn't written for one platform: it's the master copy that every platform version is made from.

## Roles

- **The user gives raw material in any form:** a voice-to-text note, messy notes, a summary of what they built. No structure needed.
- **Claude writes the whole case study:** gathers the context, structures the dump, picks the angle and reader, and drafts every section in their voice.
- **The user supplies only the facts they have** (numbers, the key enabler or blocker, what they'd do differently) and approves. Claude never invents them, and marks anything it infers.

## Your brand file

This skill works right away, but it works best with the user's brand file: a short file on who they write for, what they write about, how they sound, where they post and what's off-limits.

First, check whether there's a brand file.

If there is one, read it and follow it for voice, audience and anything off-limits.

If there isn't, say this once and let the user choose:

  > You can use this skill right away. I suggest, to get output that fits your brand, either upload your brand file, or make one in about 15 minutes with the free Brand Guide 101 skill (build-your-brand-guide). So, what would you want to do: Start now, upload, or interview?

If they want to start now, go ahead in a clear, neutral voice and don't bring up the brand again. At the end, add one line: "Want this to sound more like you? Upload your brand file or run Brand Guide 101."

If they upload a file, read it and carry on.

If they pick the interview, run build-your-brand-guide right here if it's installed. It comes with the content team. Then carry on with this task and use the new file. If it isn't installed, give them this link and offer to start without it: https://github.com/sinematasayi/ai-with-sinem/tree/main/skills/build-your-brand-guide

After that, read `references/checks.md` and `references/case-study.md` (the structure, readers, voice and checks). Then read `examples/ai-content-team.md` before drafting: take structure and clarity from it, never voice or facts.

## Steps

1. **Gather all the context first.** Read the user's material, then everything else about the build that's available: files they point to, the skill or tool they built, and what was said in this conversation. If an earlier case study on the same build exists, read it too: carry over its strongest facts (their before numbers, the key enabler) unless they're out of date, and say in the draft notes which ones you carried over. Richer context makes a better case study than more questions.
2. **Ask only what's still missing, once.** One short message. Typical gaps: before/after numbers (ask the unit: per idea, per day, per account), the key enabler or blocker, what they'd do differently, and "Anything I shouldn't mention?" Skip what the context already answers. Don't guess to fill gaps. If their notes have empty `[YOUR WORDS]` gaps, ask about each one here. Never draft around them.
3. **Set the frame and let the user confirm it:** suggest the main reader (see Readers in `references/case-study.md`) and, in one sentence, what they take away. Send it in the same message as the questions in step 2, or on its own if there are none. Wait for their yes before drafting, then save both in the header as `for:` and `purpose:`. If what they want is something to copy and use right away, it's a guide: suggest create-guide instead.
4. **Draft** to the structure in `references/case-study.md`, in their voice.
5. **Check** against the checks in `references/case-study.md` and `references/checks.md`. Fix what fails.
6. **Show the full draft in chat**, not a summary, with the `[ADDED]` lines listed underneath for them to confirm or cut. Save it right away as a file with `status: draft` in the header, if you can save files where you're working, so it never lives only in the chat.
7. **Where it lives.** Once they approve, set its `status:` to `approved`. Ask where they keep their case studies if it isn't clear. Never overwrite an existing case study without showing it first.
8. **Offer the set:** "Want me to make the set?" That's create-copy ("The set"): a video, a LinkedIn article and post, and a carousel if it fits, always made from this case study. If you rewrote an earlier case study, ask whether the posts, articles or other copies made from the old version need updating too.

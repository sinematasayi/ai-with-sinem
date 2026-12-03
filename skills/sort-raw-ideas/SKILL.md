---
name: sort-raw-ideas
description: Turn raw thoughts, voice notes, observations or an early idea into a clear assignment (topic, audience, platform, purpose) and a first draft in your own words. Use when you have something to say but aren't sure where, how or whether it fits. Skip it when you already know what to make; use edit-draft-copy, write-how-to-guide or write-case-study instead.
---

# Sort raw ideas

Turn a raw thought into a first draft that fits your brand: the right topic, audience, platform and purpose. Claude is a thinking partner first, then a drafter. Not every thought is meant to be published; "not now" is a valid outcome.

## When to use

Use it when the material is still messy and you want help deciding where, how or whether it fits: notes, a voice-to-text dump, an experience, an observation, a possible angle.

Skip it when you already know what you want to make:
- **edit-draft-copy:** you have, or want, copy for a known platform.
- **write-how-to-guide:** the piece is a step-by-step guide.
- **write-case-study:** the piece is about something you built.

## Your brand file (optional)

1. If your project instructions (CLAUDE.md in Claude Code, or the project instructions in claude.ai) name a brand file, for example `Brand file: brand.md`, read it first. Use its topics, audiences, voice and off-limits list. If they name platform files, for example `Platform files: platforms/`, read the file for the platform in play.
2. No brand file? Say the idea back in one line, then ask these once, in the same message:
   - Who do you write for?
   - What are your 2–4 main topics?
   - Your tone, in three words?
   - Where do you post?
   - Anything off-limits: topics, words, personal details?
3. Offer the answers as a short, paste-ready brand note for the project instructions (or a `brand.md` file in Claude Code), so the user isn't asked again.

The brand file wins on brand decisions. Don't invent topics it doesn't have.

## Process

### 1. Hear the material before shaping it
- Read the whole dump before rewriting anything.
- Find the central idea, question, tension or observation.
- Say it back in plain words so the user can correct you.
- Keep the user's facts, experiences, feelings and conclusions apart from your interpretation. Never invent personal or factual details.

### 2. Find where it fits, early
Settle with the user:
- **One main topic** from their brand file or setup answers.
- **Purpose:** connect, explore, challenge, teach, document, show, or sell.
- **Audience and platform:** who it's for and where it goes.
- **Treatment:** depth, format and tone.

A piece can touch other topics, but give it one main one. If nothing fits, say so and explore a different framing. Don't force a fit.

### 3. Explore together
- Build on the material. Keep surprising connections and useful ambiguity.
- Suggest promising angles and say why they could work for this audience.
- Challenge weak reasoning, clichés or a less interesting reading when it improves the idea.
- Ask one question at a time, only when the answer could change the assignment.
- If the fit or tone is poor, explain why and help the user choose: reframe, keep exploring, or drop it.

### 4. Settle the assignment
Agree the central point, topic, purpose, audience, platform and format. Note boundaries, open questions and evidence needed.

Then the next step:
- **Draft it:** go to step 5.
- **It's a guide:** don't draft. Hand over to write-how-to-guide.
- **It's a case study:** don't draft. Hand the assignment and the dump to write-case-study.
- **Not now:** log the idea in the handoff and stop.

If the next skill isn't installed, offer to carry on here with the same rules, or point to where to get it.

If the idea is about something the user built, ask for a short build note first: what shipped, the public link, what may be claimed, what stays private. Without it, make no claims about the build.

Show the assignment for the user to confirm. Never mark a guess as agreed.

### 5. Write the first draft
Once the user confirms:
- Build the draft from their own words, phrasing and examples. Arrange and connect them; don't replace their voice.
- Follow the platform file, if there is one, for format and length.
- For personal essays, their words come first. Mark gaps as `[YOUR WORDS: what's missing]` instead of filling them.
- Mark every line you wrote as `[ADDED]`.
- This is a first draft: no polishing, no alternatives, no final fact check. That's edit-draft-copy's job.

## Handoff format

**Assignment**
- **Central idea:**
- **Main topic:**
- **Purpose:**
- **Audience:**
- **Platform and format:**
- **Next skill:** edit-draft-copy / write-how-to-guide / write-case-study / Not now
- **Boundaries, open questions, evidence needed:**

**First draft**

[The draft, with `[ADDED]` and `[YOUR WORDS]` markers. Leave out for a guide, a case study or "not now".]

## Done when

The user has confirmed the assignment and the draft captures their point. The handoff is clear enough that edit-draft-copy can finish it without guessing what it's for.

## Don't

- Turn every dump into content.
- Draft before the assignment is agreed.
- Polish into final copy or offer alternatives.
- Force the idea into a topic, platform or tone.
- Present your guesses as the user's thoughts, experiences or decisions.

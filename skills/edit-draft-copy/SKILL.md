---
name: edit-draft-copy
description: Turn your own draft of any format (post, caption, newsletter, blog, or a guide or case study you wrote yourself) into publish-ready copy for a platform. Works on text and style. Edits lightly by default, checks claims, and offers a few aligned alternatives. Also adapts an approved piece (post, guide, case study) for another platform. Use when you know what you want to make. Not for raw, undecided ideas (sort-raw-ideas), or for having Claude write a guide or case study to a set structure (write-how-to-guide, write-case-study).
---

# Edit draft copy

Turn the user's copy into a finished, publish-ready piece for the platform it's meant for. The user writes; Claude edits, checks and offers options. Brand fit and copy review are part of this skill.

## When to use

It starts in one of three ways:
- **Direct (default):** the user brings a draft or rough copy and says what it's for.
- **From sort-raw-ideas:** the user brings its handoff, with an agreed assignment and a first draft.
- **Adapt:** the user brings an approved piece and wants it for another platform. See adapt mode in step 2.

No usable copy? Ask whether they want a full draft written from the agreed direction before going on.

Works on any format the user wrote: post, caption, newsletter, blog, or a guide or case study in their own format. It works on text and style, not structure.

Not for raw thoughts where the user is unsure whether or where the idea fits (sort-raw-ideas), or for having Claude write a guide or case study to a set structure (write-how-to-guide, write-case-study). To edit a guide or case study those skills wrote, keep going in that skill so its checks still run.

## Your brand file (optional)

1. If your project instructions (CLAUDE.md in Claude Code, or the project instructions in claude.ai) name a brand file, for example `Brand file: brand.md`, read it for voice, topics, audience and off-limits. If they name platform files, for example `Platform files: platforms/`, read the one for this platform.
2. No brand file? In your first message, state the assignment in one line (step 1), then ask once: who the piece is for, the tone in three words, and anything off-limits. Infer the platform's format from what's normal there and say so.

A platform file is an optional note on one channel's format: length, structure, what works there.

The brand file wins on brand decisions; the platform file wins on format. Don't copy their rules into the copy or the chat.

## Process

### 1. Set the assignment
**With a sort-raw-ideas handoff:** use it as the brief. Don't reopen what's already agreed. Resolve every `[ADDED]` and `[YOUR WORDS]` marker with the user; none survives into final copy.

**Without a handoff:** infer the topic, purpose, audience, platform and format from the message and the copy. State them in one line and go on unless corrected. Ask one question only if the platform or purpose can't be inferred.

Either way: if the direction is unclear, clashes with the copy or changes mid-way, say so. Don't guess or quietly change the brief.

### 2. Set the editing scope
- **Default: targeted edit.** Keep the user's point of view, emphasis, humour and wording where they work. Improve clarity, flow, structure and platform fit without replacing their argument.
- If they ask for an expansion or a rewrite, do it within the assignment.
- If a big change seems needed but wasn't asked for, explain why and ask first.
- If they ask for a narrow edit, change only that passage and the minimum around it.
- **Adapt mode:** reshape an approved piece for another platform. Expand or cut to fit. Keep facts and claims exactly as they are; add nothing new. For personal essays, mark where their own reflection is needed as `[YOUR WORDS: what's missing]`.
- **Always adapt from the master copy** (the approved original), never from another platform's version.

Treat the user's wording, emphasis and omissions as intent. Don't add sections, personal details, feelings, certainty, claims or lessons they didn't ask for.

### 3. Develop the copy for the platform
- Follow the platform file, or the platform's usual format, for length and structure.
- Keep the purpose and the reader's benefit visible throughout.
- Match the tone in the brand file. Humour, warmth and boldness come from the idea and the user's voice, never as decoration.
- Use a hook, close or call to action only when the substance supports it.
- For personal essays, the user's words come first; don't write the essay for them unless asked.

### 4. Check claims
- Check factual, statistical, quoted and time-sensitive claims. Prefer primary sources.
- For content about something the user built, use their build note as the limit: what shipped, what may be claimed. Never invent results, numbers, clients or outcomes.
- When a claim lacks support: name it, say what evidence would support it, and suggest the closest wording that holds. Don't silently cut an important claim or present it as checked.
- If the evidence undermines the main point, stop and tell the user. Offer to reframe here or go back to sort-raw-ideas.
- Keep any verification note outside the copy.

### 5. Review and finalise
Review the whole piece against the assignment, the brand file and the platform. Fix what hurts accuracy, clarity, voice or fit. Every edit needs a reason; don't change a line just to change it.

Share it in the output format below, take feedback, repeat until the user approves. The final copy must be clean enough to post without deleting your comments.

### 6. Offer alternatives
Include alternatives with the final copy by default, all within the assignment and the user's tone:
- **Short post or caption:** 2–3 alternative lines for the hook, title or close, plus one distinct full version when a second approach is useful.
- **Long-form:** 2–3 alternative titles or key passages, and one alternative version of the section with a real choice. Don't duplicate the whole piece unless asked.
- **Narrow edit:** alternatives for the edited passage only.
- No useful alternative? Say so instead of padding.

Alternatives never add a new claim, persona, purpose, platform or emotion.

## Output format

**Final copy:** the recommended, publish-ready copy first, in the platform's format.

**Alternatives:** clearly labelled so the user can compare.

**Verification note (only when needed):** claims that need evidence, sources checked, or assumptions the user must settle.

## Done when

The user approves the copy as final. For another platform, run this skill again in adapt mode from the approved master copy.

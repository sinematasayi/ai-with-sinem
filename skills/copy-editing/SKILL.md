---
name: copy-editing
description: Use when you wrote the copy and want it edited until it's ready to publish, on any platform - a post, caption, essay, Note, script, or a guide or case study in your own format. Edits lightly by default, checks facts, offers alternative lines, and returns clean final copy. Not for raw ideas to keep for later (save-idea) or for Claude writing from scratch (create-guide, create-case-study, create-video-script, create-copy).
---

# Copy editing

**Role on your content team:** editor.

The user wrote it, and Claude gets it ready to publish. Checking that it fits their brand and that the facts hold up is part of the edit.

## Your brand file

This skill works right away, but it works best with the user's brand file: a short file on who they write for, what they write about, how they sound, where they post and what's off-limits.

First, check whether there's a brand file.

If there is one, read it and follow it for voice, audience and anything off-limits.

If there isn't, say this once and let the user choose:

  > You can use this skill right away. I suggest, to get output that fits your brand, either upload your brand file, or make one in about 15 minutes with the free Brand Guide 101 skill (build-your-brand-guide). So, what would you want to do: Start now, upload, or interview?

If they want to start now, go ahead and keep their own voice as you find it in the draft. Don't bring up the brand again. At the end, add one line: "Want edits that know your voice better? Upload your brand file or run Brand Guide 101."

If they upload a file, read it and carry on.

If they pick the interview, run build-your-brand-guide right here if it's installed. It comes with the content team. Then carry on with this task and use the new file. If it isn't installed, give them this link and offer to start without it: https://github.com/sinematasayi/ai-with-sinem/tree/main/skills/build-your-brand-guide

After that, read `references/checks.md`, `references/storytelling.md`, and the type file for the piece (`references/types/post.md`, `article.md` or `essay.md`), which also holds the lengths and limits per platform. A video script has no type file: use Video scripts below. A guide or case study in the user's own format follows that format. The user's own platform notes or brand file win over the bundled files. If a file is missing, work from the brand file and say so.

## Video scripts

A short video works the same on Instagram Reels, YouTube Shorts and TikTok. Check that the opening lands in the first 3 seconds, the video covers one topic, and it runs 60 to 90 seconds of talking (about 150 to 220 words) unless the user wants longer. Spoken words are written to be heard: short sentences, no brackets or symbols. In a scene table, text on screen stays under 8 words.

## Steps

1. Figure out what it's for. Work out purpose · platform · type from their message and the copy, say it in one line, and keep going unless they correct you. Ask one question only if you really can't tell the platform or purpose. If the direction is unclear, doesn't match the copy or changes halfway, say so. If the piece crosses a line in the brand file's off-limits, say which one, once, and let them decide.
2. Decide how much to change. By default, edit lightly: keep their point of view, their emphasis, their humour and their own phrasing wherever it works, and make it clearer, smoother, better structured and right for the platform. Only expand or rewrite if they ask. If you think it needs more, say why and ask first. If they ask about one passage, change only that passage and what's right around it. In essays their words come first, so mark gaps as `[YOUR WORDS: what's missing]` and never fill them with your own sentences. Don't add sections, personal details, feelings, certainty, claims or lessons they didn't write. Their signature moves stay, even when they look like AI habits: contrasts that are the point, commands, slang, asides in parentheses, and anything the brand file lists as theirs.
3. Check the facts: numbers, quotes and anything that changes over time, using primary sources where you can. If it's about something they built, claim only what they've said or shown, so no made-up results, clients or outcomes. If a claim has no support, say which claim it is, what would back it up, and the closest wording that holds. Don't quietly drop an important claim, and don't pretend it's checked. If what you find undercuts the main point, stop and tell them before you go on.
4. Run the self-check in the type file, the check in `references/storytelling.md` and `references/checks.md`. Every change needs a reason: it's clearer, more accurate, more their voice, or better for the reader or the platform. Don't change a line just to change it.
5. Hand it over. Put the final copy first, clean and ready to post in the platform's format, with any sources where the platform file wants them. Then the alternatives, clearly labelled. Always include at least one powerful closing option. For a short piece, that's 2 or 3 other hooks, titles or endings, plus one full second version if there's a genuinely different way to do it. For a long piece, 2 or 3 other titles or key passages, and no second full essay unless they ask. For a small edit, alternatives for that passage only. If there's no real alternative, say so instead of padding. Add a short note on the facts only when it's needed: claims that need proof, what you checked, anything they have to decide. Keep that note outside the copy.
6. Change it until they're happy, and only change what they ask for.
7. Once they approve, offer once to save it as a file if you can save files where you're working. Otherwise it stays in the chat, ready to copy.

## Done when

The user says yes. For another platform or format, that's create-copy, from the approved piece. If the piece is an essay, offer once: "Want me to make the set?" That's create-copy ("The set"). For slides or a cover picture, that's create-visuals.

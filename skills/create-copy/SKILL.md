---
name: create-copy
description: "Use when you want Claude to write any copy that isn't a guide, a case study or a video script - a landing page, email, bio, ad, LinkedIn post, LinkedIn article, carousel text, caption or Substack Note - from raw material, notes, a research brief or a finished piece (a guide, case study or essay) for another platform or format. Also when you say \"make the set\" or \"repurpose this\": Claude suggests every piece one finished piece or idea can become and makes them together. You supply the facts only you have, and approve. Not when you wrote it yourself (copy-editing), and not when the new piece is a guide, case study or video script (create-guide, create-case-study, create-video-script), and not for the slides themselves (create-visuals)."
---

# Create copy

**Role on your content team:** copywriter.

Claude writes any copy the user needs, in their voice: a landing page, an email, a bio, an ad, a post, a LinkedIn article, a caption or a Substack Note. It starts from whatever they bring, like notes, a voice note, a research brief or a finished piece they want on another platform or in another format. The style follows what the copy has to do, so a sales page sounds different from a post that teaches something. The user adds the facts only they know and says yes before anything is final. Guides, case studies and video scripts have their own skills.

## Your brand file

This skill works right away, but it works best with the user's brand file: a short file on who they write for, what they write about, how they sound, where they post and what's off-limits.

First, check whether there's a brand file.

If there is one, read it and follow it for voice, audience and anything off-limits.

If there isn't, say this once and let the user choose:

  > You can use this skill right away. I suggest, to get output that fits your brand, either upload your brand file, or make one in about 15 minutes with the free Brand Guide 101 skill (build-your-brand-guide). So, what would you want to do: Start now, upload, or interview?

If they want to start now, go ahead in a clear, neutral voice and don't bring up the brand again. At the end, add one line: "Want this to sound more like you? Upload your brand file or run Brand Guide 101."

If they upload a file, read it and carry on.

If they pick the interview, run build-your-brand-guide right here if it's installed. It comes with the content team. Then carry on with this task and use the new file. If it isn't installed, give them this link and offer to start without it: https://github.com/sinematasayi/ai-with-sinem/tree/main/skills/build-your-brand-guide

After that, read `references/checks.md`, `references/storytelling.md` and, only when the piece has one, its type file: `references/types/post.md` for a short post, `references/types/article.md` for a LinkedIn article. Everything else has no fixed template. The user's own platform notes or brand file win over the type files. If they've shared pieces they wrote or liked, read the two or three closest ones before you draft.

## From a finished piece

The master copy is the fullest approved version: a guide, case study, essay, long article or research brief. Every other version is made from it. If there's a guide, case study or essay on the topic, that's the master, not the article or the brief.

- Work only from the master, never from another platform's version. A copy of a copy drifts.
- Don't change or contradict anything in the master. You can add context, explanation or sourced facts when they help this piece; mark each one `[ADDED]` for the user to confirm. Claims about their builds stay within what they've said or shown.
- Choose which it is, and name it in the plan line, one line above the finished copy (purpose · where it goes · one point or reshape):
  - **One point:** one idea from the master, with a link to it. The default for posts, captions and Notes.
  - **Reshape:** the whole piece in a new format, like an article, a carousel or a newsletter. Cut what doesn't fit the format, but don't change what stays. For a LinkedIn article, also name its kind: lesson from a build, argument or explainer, and its point in one sentence (`references/types/article.md`).
- Link back to the master wherever the platform allows it.
- For a personal essay or newsletter, the user's own reflection is something only they have. If it's missing, ask for it in step 2. Never fill it in.
- The master usually answers step 2. Never ask what it already tells you.
- If the new piece is a guide, a case study or a video script, stop and suggest create-guide, create-case-study or create-video-script, with the master as raw material. The one exception is a video script inside a set (next section).

## The set: everything from one finished piece or idea

Use this when they say "make the set" or "repurpose this", or say yes when another skill offers it. For a single piece, go straight to Steps.

1. **Check the master.** It has to be approved: a guide, case study, essay, long article or research brief. A saved idea with one clear point can be the master too: write that point in one sentence and let them confirm it with the list. If the idea is little more than a title, ask for a few sentences first and never fill it in for them. If they send a new voice note with "make the set from this", run save-idea first if it's installed.
2. **Suggest the set** as a short numbered list: the piece, the platform and the one point it makes. Use only the platforms they're on. Every piece makes a different point from the master. A saved idea has only one point, so there each piece gets its own way in: a moment, a question, an example or a list.

   | Master | Video | LinkedIn | Substack | Carousel |
   |---|---|---|---|---|
   | **Guide** | Yes | Post that links to the guide | Only with their own reflection | Yes |
   | **Case study** | Yes | Article, and a post that leads to it | Only with their own reflection | If it has clear steps |
   | **Essay** | Yes | Post, if the topic suits it | Note that leads to the essay | Optional |
   | **Long article** | Yes | Post that leads to it | Only with their own reflection | If it has clear steps |
   | **Research brief** | Yes | Article, and a post that leads to it | Only with their own reflection | Yes |
   | **Saved idea** | Yes | Post, if the topic suits it | Note | Yes, or a one-pager |

   Leave out what doesn't suit this master and what they've already made, and say why in a few words.

3. **Ask for everything in the same message:** the list to confirm or cut, the questions from `references/checks.md` once for the whole set, and what only they can give. For a video that's the goal, viewer and takeaway (create-video-script, step 1) plus one question about their reaction. Then wait.
4. **Show all plans in one message,** one for each piece (`references/checks.md`, Plan), and wait for a yes. If they say no to one, change only that plan.
5. **Make each piece from the master, never from another piece.** Video scripts come from create-video-script. For a carousel, write the text slide by slide. Once they approve it, create-visuals makes the slides and keeps every word.
6. **Hand over the set together.** They approve piece by piece, and one that needs another round doesn't hold up the rest.

## From a voice note or raw notes

When they bring a voice note, a transcript or a long dump of notes:

- Before drafting, split it into passages and tag each one: **story** (a real moment, with a place, a person and what happened), **system** (a process or rule they use), **list** (three or more things that belong together), **contrarian take** (something they believe that most people around them don't), **one-liner** (a sentence that works on its own), **vulnerable moment** (a failure, a fear, something they got wrong). Use the list to choose what goes in.
- Don't only tidy the note. Build the piece on their strongest opinion and keep their most surprising line. If the opinion is missing, suggest one or two and let them pick before drafting. Use their sentences as they said them, fixing only grammar and the "um"s. Keep the raw lines that feel a bit uncomfortable: they're often what readers respond to most. Anything you add to connect their passages is marked `[ADDED]`.
- Passages that don't fit this piece aren't lost: list them at the end of the handover as ideas for later.

## Steps

First go through "Before you start" and "Before you write" in `references/checks.md`.

1. Collect what they gave you: their notes or the master copy, an idea they saved earlier, a research brief, and notes on the build if it's about something they built. If outside facts are missing, look them up (`references/checks.md`, Facts). If the whole piece depends on facts, run the research-and-fact-check skill first if they have it.
2. **Ask the questions in `references/checks.md`, decide the rest.** Work out from their material who it's for, what they take away, where it goes and how long it is. If it could lead to different points and it isn't clear which one they mean, add 2 or 3 points to choose from, your pick first. Ask once. If they skip the question about their own moment, ask once more before drafting a personal piece, then go without it.
3. **Pick the strongest point.** If they name the point, use it. If one point clearly stands out, pick it. If not, ask first (step 2). A post, caption, Note, carousel or article makes one point. Settle the takeaway and the last line first, then the outline, then the hooks. Take opinions from their material and never make one up.
4. **Show the plan and wait for a yes** (`references/checks.md`, Plan). For the hooks, look for a tension in their own words first.
5. Write the draft and let the purpose set the style. Copy that should convert leads with what the reader gets, uses the buyer's own words, shows only proof that's public, and ends with one clear next step. Copy that teaches explains why before how, in plain steps. Copy that connects is built on something they believe, and their own moment supports it. Never retell their answers in order. Write a carousel slide by slide; once they approve the text, create-visuals makes the slides. If the brand file sets a different voice strength per platform, follow it. If there's a type file, follow it. Use their own words and examples as much as you can. Link every tool, product or company you name to its own website the first time it appears, wherever the platform allows links. This comes on top of the sources and citations, never instead of them. Mark every line they didn't say `[ADDED]`, and every gap only they can fill `[YOUR WORDS: what's missing]`. If you can save files where you're working, save posts and articles right away with `status: draft` at the top, and update that same file every round.
6. **Edit it before they see it.** Run every check in `references/checks.md`, the check in `references/storytelling.md` and the type file's self-check. Compare the copy with the writing samples in the brand file. Rewrite it until they could post it without another edit.
7. **Hand over final copy, ready to paste.** No markers in the text. Below it, briefly: the point you chose and two others they could swap in, two other openings, one powerful closing, the lines they didn't say, and which checks ran. If the user has no personal detail to add, still hand over finished copy, with no markers and nothing made up. Below it, add one line: "Want it more personal? Tell me about a time this happened."
8. **Learn from their edits.** Change only what they ask for. Once they approve, compare the first version with the approved one. If an edit is likely to come up again, suggest one rule for their brand file and ask yes or no.
9. Once they approve a saved piece, set its `status:` to `approved`. Offer to keep the approved text with their writing samples, so the next piece can learn from it.

## Done when

The user says yes. For another platform or format, run this skill again from the master copy.

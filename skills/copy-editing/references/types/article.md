# Type: article

An article is a blog post on LinkedIn: **the user's opinion, told personally.** One argument or story, developed at length, under their name. A case study holds the build and the facts; the article says what they think because of them. They can share facts, but never the same point. A post wins attention in the feed for a day or two. An article stays on their profile, can be found through search engines, and is read by people who chose to spend a few minutes on the topic.

This file says what every article needs. If your brand file says something different, follow your brand file.

## Who writes

Either of you. Claude drafts it with create-copy (reshape), or the user writes it and Claude edits it with copy-editing.

## When it's worth writing

Only when the piece makes a point the master copy doesn't: a new angle, argument or story, from the same facts or new ones. If it would only retell the guide or case study, write a post and link to the master instead.

## Three starting points

| Kind | Starts from | What the article adds |
|---|---|---|
| **Lesson from a build** | A case study and the user's notes | One thing they believe because of the build, argued with their own moments. The build's facts appear only as evidence for that belief |
| **Argument** | The user's raw material, plus a guide as the master | A position they hold, tested against evidence |
| **Explainer** | A research brief | What they'd choose and when, and why: their recommendation, with their own moment in it |

Name the kind in create-copy's plan line, for example: `educational · LinkedIn article · reshape (argument)`.

Before drafting, write the article's point as one sentence that starts with "I think" or "I learned that". Show it in the plan line. If you can't write that sentence, there's no article yet: ask the user for their view, or suggest a post instead.

## What every article needs

1. **A title with a position.** Specific enough that the reader knows what they'll get, and with an opinion or a clear promise. Write it last, once the argument is clear. Offer 3 options at handover.
2. **The argument in the first two paragraphs.** Start with the claim, the tension or their moment, never with background ("AI tools are everywhere…"). Most readers decide in those two paragraphs.
3. **One line of thought.** Everything serves one argument or one story. A second idea is a second article.
4. **Subheadings every few paragraphs**, so a skimmer can follow the argument from the headings alone. Sentence case.
5. **At least one moment only the user could tell**, if they gave one. Without it, it reads like anyone's article, so offer to add one below the copy.
6. **Evidence inline.** Every outside claim gets a link where it's made. Tools, products and companies link to their own site the first time they appear.
7. **The master, linked once**, where it helps most: "the prompts are in the guide", "the full build is in the case study".
8. **A strong close the piece has earned.** An observation, a question, a recommendation or one related resource. No hard sell; a lesson is optional.

## Length and format

- 600–1,500 words. Clarity beats the count: if the argument is made in 700, stop at 700.
- Short paragraphs (1–3 sentences). Bold one or two moments per section at most.
- **No tables.** LinkedIn's article editor doesn't support them ([LinkedIn Help](https://www.linkedin.com/help/linkedin/answer/a521719)). Turn a table into a short list or into subheadings.
- Put prompts in a quote block, or leave them in the master and link to it.
- Sources: inline links in the text. A short source list at the end only if there are many.

## Before publishing

The user does these in LinkedIn. Claude lists them at handover.

- Write it on desktop or a tablet browser. The article editor isn't in the mobile app.
- Cover image: 1920 × 1080 px, their own or credited ([LinkedIn Help](https://www.linkedin.com/help/linkedin/answer/a518855/cover-images-in-articles?lang=en)).
- Share it to the feed with a short post.

## Self-check

- [ ] Says something the master doesn't
- [ ] Kind named (lesson from a build, argument or explainer)
- [ ] The point fits in one sentence starting with "I think" or "I learned that"
- [ ] Someone who read the master couldn't predict this article. If they could, it's a retelling: rewrite around the opinion
- [ ] Title with a position, 3 options offered
- [ ] The argument is clear by the end of paragraph 2, with no background opening
- [ ] One line of thought, and the subheadings alone tell the argument
- [ ] At least one moment only the user could tell, if they gave one. No marker in the final copy
- [ ] Every outside claim and tool linked inline; master linked once
- [ ] 600–1,500 words, no tables, prompts in quote blocks or in the master
- [ ] Strong, earned close, no hard sell
- [ ] Passes `references/checks.md`

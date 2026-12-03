---
name: write-how-to-guide
description: Write one step-by-step guide built around copy-paste prompts, from a few answers or a build note. Claude writes the whole guide; you supply the facts only you have, and approve. Standalone. Use when you want to write, draft or outline a how-to guide.
---

# Write a how-to guide

Turn a few answers (or a build note) into one finished guide: a numbered list of copy-paste units, built around prompts, ready to publish.

## Roles

- **Claude writes the whole guide:** structure, wording, prompts, research, fact checks.
- **You supply the facts only you have, and approve.**
- This is the opposite of edit-draft-copy, where you write and Claude edits. Edits to a guide stay inside this skill.

## Standalone

Everything this skill needs is in this file. It can start from a one-line ask, a build note, a draft or a sort-raw-ideas handoff. None is required.

If your project instructions name a brand file (for example `Brand file: brand.md`), read it for your guide categories, readers, voice, off-limits list and any credential line. If not, the questions in step 1 cover it.

## Two outcomes

- **Reader outcome:** what the reader can do after the guide. One sentence. It shapes the title.
- **Done:** you approve the file. Claude never commits, pushes or publishes for you.

## Step 1 · Collect input (one message at most)

**Must-answers (3):**
1. **Reader outcome:** after this guide, the reader can ___.
2. **Units:** the prompts you used, or what each prompt or step should do. A build note counts.
3. **Proof (only for guides that promise a business result):** a result, screenshot or before/after from your own use that is already public.

If the message or build note already answers these, go to step 2. Otherwise send one message: the must-answers, then the optional list in one short line each, plus an optional **category** (a section or series the guide belongs to; skip if none). The user can answer as a voice-to-text dump, skip any optional item, or say "you decide".

**Optional:**
- **Reader:** who exactly, and what they're doing when they need this
- **Problem:** what goes wrong today, and what it costs
- **Origin:** what you were building when you figured this out
- **Default questioned:** which common habit this guide proves wrong
- **Why it works:** the one insight behind it
- **How to use it:** tool, plan, anything to install
- **What breaks:** what went wrong when you or others used it, and the fix
- **Next:** related guide and call to action

After the answers: structure the dump first. Ask follow-ups only for missing must-answers: at most 3, in one message. Then draft.

**Who fills what**

| Claude drafts (flag in the reply) | Only you supply (never invented; left out if missing) |
|---|---|
| Title, "I give / You get", hook lines 1–2, unit names and order | Origin (hook line 3) |
| Reader, problem, default questioned, why it works | Proof and results |
| Prompts from your description of what they do | Real failures in "If it goes wrong" |
| How to use it (checked on the vendor's site) | Anything about your own experience |
| Outside stats (sourced), the catch-all fix prompt | |
| Next: if none given, "Explore the other guides" | |

## Step 2 · Check facts

- Every outside claim gets a source link. Search and verify it. If it can't be verified, drop it.
- Tool, plan and pricing details: check on the vendor's site. They change often.
- A guide that makes a market claim needs at least one sourced stat. If none was given, research one.
- **Public-content guardrails:**
  - Anonymise brands and personal details. In examples, use "Target company".
  - Credentials: use the exact line from the brand file, if there is one. Don't round up or vary it. No line: leave credentials out.
  - Build claims: only what has shipped publicly. No proof: leave the result out and say so.
  - For AI-search topics: "GEO" for SEO people, "AI visibility" for brand owners and buyers.
  - No private material: private repos, internal docs, client details, private contact details.
  - Unsure: flag it, don't guess.

## Step 3 · Draft

Fill this template. Keep the order.

~~~markdown
---
title: "[Number] [things] that [outcome]"
category: [your category, or leave out]
for: [reader, one line]
date: YYYY-MM-DD
verified: YYYY-MM-DD
---

# [Number] [things] that [outcome]

**I give:** [The topic, e.g. "6 prompts that turn Claude into a tutor"]
**You get:** [The value for the reader, e.g. "a study plan for any skill, built on what you don't know yet"]

[Hook, 2–3 lines. Line 1: the default being questioned, or the cost of the problem. Line 2: the promise. Line 3: where it came from. No origin supplied: drop line 3.]

## Why this works
[2–4 lines. Why before how. One insight. One sourced stat if available.]

## The [number] [things]

### 01 · [Name]
[One line: what goes wrong without it, and what this fixes.]

```
[Prompt. Placeholders as [CAPS, e.g. "concrete example"].]
```

### 02 · [Name]
...

## How to use it
1. [Where to paste or save it]
2. [How to run it]
3. Make it stick:
   - Always on: [units] → custom instructions
   - Set up once: [units] → a Project or a skill
   - Per task: [units] → paste when you need it

## If it goes wrong

**[Symptom, in the reader's words, e.g. "It gave me a wall of text"]**
```
[Fix prompt]
```

**Anything else**
```
This didn't work. I expected [WHAT YOU EXPECTED, e.g. "a table"]. I got [WHAT YOU GOT, e.g. "a long paragraph"]. Ask me one question at a time until you find the cause. Then give me the fixed prompt.
```

## Next
- [One related guide]
- [One call to action]
~~~

**Units**
- 3–10 units. Fewer and stronger beats more.
- One unit format per guide, used for every unit:
  - **Prompt** (default): name, what it fixes, prompt.
  - **Step** (setup guides): name, what it fixes, click path, which plan it needs, fallback if the screen looks different, link to the vendor's help page.
  - **Choice** (the reader picks between options): a comparison table, then a decision test (questions in order, stop at the first yes, plus a default).
- Placeholders are always `[CAPS, e.g. "example"]`. Every prompt must run as pasted once the placeholders are filled.
- If a prompt needs input from the reader, it tells the AI to ask one question at a time.

**Top of the guide**
- `verified:` the date Claude last checked steps, plans and screens on the vendor's site.
- "I give" names the topic in one line. "You get" names the value for the reader. No hype.

**How to use it, step 3:** sort every unit into always on, set up once, or per task. List only the groups that have units.

**If it goes wrong**
- 1–3 symptoms, only from real use. Name each the way the reader would.
- Every fix prompt runs as pasted. Always end with the catch-all.
- No real failures supplied: the catch-all alone.

**Length:** 800–1,500 words, everything included. Prompts are about half.

**Voice** (a brand file's voice rules win over these defaults)
- Bold on top, human underneath. The hook earns attention; the substance earns trust.
- Plain, step-by-step, why before how. Confident and sharp.
- Title and hook: one line, under 10 words, built on tension or a clear point of view. Never shame the reader.
- Open with a claim, never a question or a greeting.
- First person. Short sentences. Show the work: what you built, what happened.
- Make trade-offs and limits visible. No sweeping claims.
- For beginners: explain any technical term once, in one line. Why it matters to them first, then how.
- Dry humour when natural; never decoration.
- End on the call to action. No forced lesson or question.
- Avoid: emojis, exclamation marks, "Hey"; journey, unlock, level up, hustle, game-changer, supercharge, leverage, seamless, 10x, hack, secret; filler (just, simply, basically, really, very); generic motivational lines.

Not: "Hey! Want to supercharge your Claude game? Here are 5 game-changing prompts!"
Instead: "Most people use Claude like a search box. That's the problem."

Not: "AI visibility is super important in today's landscape."
Instead: "Ask ChatGPT for the best project tool for a small agency. If your brand isn't named, you don't exist."

## Step 4 · Self-check before delivering

- [ ] Title has a number and an outcome, under 10 words
- [ ] "I give / You get" at the top; `verified:` date set
- [ ] First line of the hook is a claim
- [ ] Every unit sorted in "How to use it"
- [ ] Every outside claim is linked; no invented numbers, results, quotes or failures
- [ ] Every prompt runs once placeholders are filled
- [ ] One unit format, used for every unit
- [ ] "If it goes wrong" ends with the catch-all
- [ ] No avoided words, emojis or exclamation marks
- [ ] Guardrails pass (step 2)
- [ ] One guide, one reader outcome
- [ ] 800–1,500 words

## Step 5 · Deliver

- One markdown file, named lowercase-with-dashes after the title. Save it where the project keeps guides; if that isn't clear, ask. In a chat with no files (such as claude.ai), show the guide in the chat instead.
- In the reply, up to 3 bullets: what Claude assumed, what's left out because only the user can supply it, and which prompts Claude wrote and are untested. Don't repeat the guide in chat.

## Step 6 · Revise until approved

- Apply feedback. Change only what's asked, plus the minimum around it.
- Re-run the self-check after each round.
- Done when the user approves the file.

## Done when

The user has approved the guide. To promote it on another platform (for example a LinkedIn post), run edit-draft-copy in adapt mode with the approved guide.

# Type: guide

A guide is a numbered list of things the reader can copy and paste, mostly prompts. Claude writes it. The user adds the facts only they have and says yes before it goes live.

**A guide gives instructions, a case study tells the story.** The reader of a guide copies, pastes and gets a result right away. The user's own story gets one line at most (line 3 of the hook). If the point is how they built something and what they learned, it's a case study, not a guide.

The general voice comes from the user's brand file. The rules below are only for guides. Every guide also goes through `checks.md`.

## Who fills what

| Claude drafts (flag in the reply) | Only the user supplies (never invented; left out if missing) |
|---|---|
| Title, "I give / You get", hook lines 1–2, unit names and order | Origin (hook line 3) |
| Reader, problem, default questioned, why it works | Proof and results |
| Prompts from their description of what they do | Real failures in "If it goes wrong" |
| What you need (checked on the vendor's site), and the checklist | Anything about their own experience |
| Outside stats (sourced), the catch-all fix prompt | |
| Next: if they give none, "Explore the other guides" | |

## Template

Fill this template. Keep the order.

~~~markdown
---
title: "[Number] [things] that [outcome]"
for: [reader, one line]
date: YYYY-MM-DD
verified: YYYY-MM-DD
status: draft
---

# [Number] [things] that [outcome]

**I give:** [The topic, e.g. "6 prompts that turn Claude into a tutor"]
**You get:** [The value for the reader, e.g. "a study plan for any skill, built on what you don't know yet"]

[Hook, 2–3 lines. Line 1: the default being questioned, or the cost of the problem. Line 2: the promise. Line 3: where it came from. No origin supplied: drop line 3.]

## Why this works
[2–4 lines. Why before how. One insight. One sourced stat if available. Optional: Claude drafts it, the user decides at review whether it stays.]

## What you need
[App, plan, anything to install, and the time it takes. Nothing needed: leave this part out.]

## The [number] [things]

### 01 · [Name]
[One line: what goes wrong without it, and what this fixes.]

```
[Prompt. Placeholders as [CAPS, e.g. "concrete example"].]
```

### 02 · [Name]
...

## Your checklist

**[When, e.g. "Today, in 15 minutes"]**
- [ ] [What to do, in plain words, e.g. "I switched off training"]

**[When, e.g. "Every time you chat"]**
- [ ] [What to do, in plain words]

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
- Each unit name says what the prompt does and what the reader gets, in plain words, for example "Try a bolder style on a copy, so your live site stays safe". No term a beginner wouldn't know.
- One unit format per guide, used for every unit:
  - **Prompt** (default): name, what it fixes, prompt.
  - **Step** (for setup guides): name, what it fixes, click path, which plan it needs, fallback if the screen looks different, link to the vendor's help page.
  - **Choice** (the reader picks between options): a comparison table, then a decision test (questions in order, stop at the first yes, plus a default).
- Placeholders are always `[CAPS, e.g. "example"]`. Every prompt must run as pasted once the placeholders are filled.
- If a prompt needs input from the user, it tells the AI to ask one question at a time.

**Top of the guide**
- `verified:` the date Claude last checked the steps, plans and screens against the vendor's site.
- "I give" names the topic in one line. "You get" names the value for the reader, taken from the reader outcome. No hype.

**Your checklist**
- Every step is on the checklist, sorted by when to do it. Never use the step number: nobody should have to scroll back.

**If it goes wrong**
- 1–3 symptoms, only from real use (the user's or their readers'). Name each the way the reader would.
- Every fix prompt runs as pasted. Always end with the catch-all.
- No real failures supplied: the catch-all alone.

**Length:** 800–1,500 words, everything included. Prompts are about half.

**More than the carousel:** the guide is the master copy. It always goes deeper than a carousel made from it: everything on the slides, plus the insight behind it, the details, links and full prompts.

**Recommendations** (courses, tools, books): for each one, say what the reader gets out of it, from the source's own page, not from memory. If they take time, use a table with the columns `Course | Time | Where | What you get out of it`. The guide maker in create-visuals turns it into cards.

**Bold:** in every unit, put the key insight in `**bold**`. One or two spots per unit, a few words each. A reader who only skims the bold gets the point.

**Voice**

The user's brand file comes first. Where it says nothing, use these defaults for guides:
- Plain, step by step, why before how.
- Title and hook: one line, under 10 words, built on tension or a clear point of view. Never shame the reader.
- Open with a claim. Never with a question or a greeting.
- First person. Short sentences. Show the work: what the user built, what happened.
- Make trade-offs and limits visible. No sweeping claims.
- For beginners: explain any technical term once, in one line. Why it matters to them first, then how.
- Ending: the call to action. No forced lesson or question.
- No hype words (unlock, level up, game-changer, supercharge, 10x, hack, secret) and no filler (just, simply, basically, really, very).

Not: "Hey! Want to supercharge your Claude game? Here are 5 game-changing prompts!"
Instead: "Most people use Claude like a search box. That's the problem."

## Self-check

- [ ] Every unit has its key insight in bold, two spots at most
- [ ] Title has a number and an outcome, under 10 words
- [ ] "I give / You get" at the top; `verified:` date set
- [ ] First line of the hook is a claim
- [ ] Every step is on "Your checklist", in plain words, without step numbers
- [ ] Every outside claim is linked; no invented numbers, results, quotes or failures
- [ ] Every prompt runs once placeholders are filled
- [ ] One unit format, used for every unit
- [ ] "If it goes wrong" ends with the catch-all
- [ ] No hype words, and nothing the brand file rules out
- [ ] `checks.md` passes
- [ ] One guide, one reader outcome
- [ ] 800–1,500 words

# Type: case study

A case study takes 3 to 4 minutes to read. It can be about something the user built (a skill, a plugin, a workflow) or something they tested (an experiment, like trying to make an AI make things up). For a test, read "build" below as "the setup": what they tried, how, and what happened. Someone outside tech can follow it, and a builder can learn from it. It isn't written for one platform: it's the master version that every platform version is made from. So it always goes deeper than its carousel or post. For a good example, see `examples/ai-content-team.md`.

**A case study tells the story, a guide gives instructions.** A case study shows what the user built or tested, what went wrong and what they learned, for people who want to build something similar. It shows they're someone who can build. The reader leaves knowing what to plan for and what to avoid. A guide is for someone who wants to copy, paste and get a result right away. If a draft starts explaining every step, it's turning into a guide: cut the steps, or make them a piece of their own with create-guide.

**A case study is the build and the facts:** what they built or tested, what happened, and what a reader can take from it for their own build. Their opinion about it belongs in an article. The Lesson below stays short and practical; if a lesson needs arguing, that's an article.

## Structure

### 1. BLUF (bottom line up front)
- A headline: one line that leads with the outcome and its key number (e.g. "Cut lead research from 4 hours to 10 minutes per account"). No numbers yet: lead with the main change instead, and never invent a number.
- Then a few lines on the value: what they achieved, what the build covers (and doesn't), why the reader should care, and a pointer that says who it's for, like "if you're about to build your own, this is what I'd plan first".
- One key enabler or one big blocker.

### 2. Context
Told as one flow: problem, then build, then after.
- **Problem:** the pain points, briefly, in words a non-technical reader gets.
- **Build:** what they built and why, with the tools, key steps and a link to the skill or tool if it's public. Introduce anything the rest depends on first (e.g. a brand file the skills read, and what happens if the reader has none). For every part, say what it is and why it matters. Written for builders but in beginner-friendly language: explain each tool or term the first time it appears. Explain how the parts work together in prose, the way they'd say it over dinner; a table of specs doesn't explain anything. Use the reader's words for the story: no internal labels like v1 and v2. If it took several rounds, say that and why. For a test: the setup (tool, settings, what they asked or tried), then what happened, step by step.
- **After:** show results and impact against the before state, with before/after numbers where possible (hours saved, pipeline, conversion rate, cost per lead, revenue), in the unit the user gave. Name costs beyond time when they give them (e.g. creativity suffered) or propose potential outcomes you see for the user to approve. Mark any proposed outcome `[ADDED]` and word it as expected, not as a result. If the result is a change in how they work (what they check, trust or do differently), describe that change in their words. That is the result, and it needs no number and no "Result: pending". Use "Result: pending" only when they expect a measurable outcome (time, pipeline, cost) that isn't in yet. Never invent a measure to fill the gap.

### 3. Build your own (optional)
- **Starting point:** one thing the reader can copy to start their own build (a prompt, a setting, a checklist), in a copy-paste block, where it first comes up in the piece (for example under Key enabler). One at most. Don't repeat the same points as rules elsewhere. If it's a prompt for planning a process, it starts by interviewing the reader about how they work today, before it suggests anything.
- **Use mine:** if the skill or tool is public, link it for readers who'd rather use it than build their own.
- Anything more (install steps, upkeep, a second prompt) belongs in a guide or in the tool's own instructions.
- Leave this section out when there's nothing real to say.

### 4. Lesson (closing)
- What they learned.
- What they'd do differently.
- Optional last line: what they'll build next, in one sentence. No separate "what's next" section.

## Readers

Most of the time it's someone who wants to build something similar. Who that is changes with every piece, so there's no fixed audience. Start from the audience in the brand file, if there is one. Suggest the reader this case study helps most, say in one sentence what they take away, and let the user confirm both before drafting. Save them in the header as `for:` and `purpose:`. For example:

- **Non-technical learners:** want to see how a build really went, in plain words, with no assumed knowledge.
- **Technical builders:** want the setup they can install and adapt.
- **People in the user's field:** want a working system they can use in their own job.
- **Buyers:** want proof of results and a way to get them.

## Voice

Follow the brand file and match its writing samples. The example in `examples/` shows structure only. Write the way the user would explain things to an interesting person over dinner: first person, plain words, sentences of mixed length that connect to each other. Explain, don't pitch. Show the work and the results, no hype. The AI habits to avoid are listed in `checks.md`.

## Checks

- `checks.md` passes.
- The header names one reader (`for:`), and every section helps that reader. Anything that only helps someone else is cut, except the "Use mine" link.
- There's one thing to copy at most, and no step-by-step instructions.
- Every number traces to the user's notes or a source they gave, in the unit they gave. Nothing invented.
- Anything the user didn't say (a before state, a feeling, a reason) is marked `[ADDED]` in the draft. No `[ADDED]` or `[YOUR WORDS]` marker survives into the saved version.
- Counts that will change are not locked in: "I started out with four skills", not "four skills do the work".
- The BLUF doesn't claim more than the build covers, and doesn't suggest that more was tested than was.
- Every tool or term is explained at first use; every part of the build says what it is and why it matters.
- The after state answers the problem stated in Context.
- No line that could sit in any case study.
- No internal labels (v1, v2, project or file names) the reader hasn't been introduced to.
- The build is explained in prose, not as a table of specs.
- A normal reader can relate to every detail. Cut anything that only explains how the system works inside (file names, handovers between skills, test scores).
- 3–4 minute read (roughly 600–900 words). Thin notes make a shorter case study; never pad. Over 900 words: cut before you show it to the user, starting with detail about how the system works inside.
- The Lesson includes what they'd do differently.
- Unsure about anything: ask the user, don't guess.

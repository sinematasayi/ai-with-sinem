# ai-with-sinem

My public repo of AI guides and skills for people outside tech who want to upskill in AI. This has evolved rather naturally as a side quest as I was on the mission to automate my GTM job, and make myself redundant. Everything that isn't GTM lives here; GTM and GEO use cases stay in gtm-library.

## Who this repo is for
- High-agency people who want to learn AI but don't know where to start: curious, not technical, a bit overwhelmed.
- Each piece should leave them able to do one thing they couldn't before, without code.

## How it's organised
- Only reader-facing pieces live here: guides, skills, and case studies outside GTM (`case-studies/`, one file each, named after the title like a guide, and linked in README.md). Posts and other working files stay in the private claude-coach repo (`content/`).
- Every guide or skill answers one use case: a moment when a reader would reach for it ("I want to set up Claude", "What is a CLAUDE.md?", "Why is Claude giving me wrong answers").
- Two maturity levels: Set up (tools, connectors, GitHub basics) → Work smarter (prompts, shortcuts, saving usage, everyday use cases). More coming over time. 

## Safety rules — this repo is public
1. Never write API keys, tokens or passwords into any file.
2. No phone number anywhere: not in files, not in code, not in commit messages.
3. No postal address anywhere.
4. No client or prospect names.
5. Before every commit, check the staged files against these rules. If anything breaks them, stop and tell me.

## How guides are written
- Reader: someone outside tech, curious but overwhelmed. Why it matters to them first, then how.
- Guide format: I give / You get → hook → why this works → what you need → 3–10 numbered units (prompts or steps) → your checklist → if it goes wrong → next. The two best-practice guides (10 habits…, 5 Claude Code habits…) use an older format; refit them when they're next updated.
- Voice: plain English, first person, short sentences, no hype.
- Levels: **Set up** goes in `guides/set-up/`, **Work smarter** in `guides/work-smarter/`.
- Files: the guide's title in kebab-case, e.g. `3-prompts-that-show-you-when-claude-is-guessing.md`. For a long title with a colon, use only the part before it, e.g. `website-part-1-build-your-website-with-claude-code.md`. If the title changes, rename the file and fix every link to it.

## How skills are added
- Every public skill is a one-off copy of a private claude-coach skill, made with release-skill. It doesn't stay in sync; a major change means a new release and version number.
- Names: kebab-case, verb first, in words a beginner gets (e.g. `create-guide`).
- Every skill folder has a README a non-technical person can follow.

## Keep the README current
When a guide or case study goes live, add it to its table in README.md in the same commit. If it's taken down or renamed, update the table too. New skills go in `skills/README.md` and new plugins in `plugins/README.md`, not in the main README.

## How to work with me
- I'm a beginner: explain each step and command, the why before the how. Apply ELI5.
- Show me drafts and wait for "publish" before committing or pushing.

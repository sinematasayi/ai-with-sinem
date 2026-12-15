---
type: guide
status: approved
piece: claude-code-habits
last_updated: 2026-12-09
---

# 5 Claude Code habits that save time and plan usage

*Simple habits and commands to work faster in Claude Code and use less of your plan.*

## The one idea
Claude reads in "tokens": small pieces of text, usually less than a whole word. Everything costs tokens: your messages, Claude's replies, the files it opens. And at every step, Claude re-reads the whole session from the start. So the bigger the session, the faster you hit your limits and the less sharp Claude gets. Claude Code gives you a few simple tools to keep sessions small and on track.

---

## 1. Write your rules in CLAUDE.md

**Why it matters:** CLAUDE.md is a file in your project folder that Claude Code reads at the start of every session. Rules written there once don't need to be repeated, and every session starts on the same page.

**How to do it:** Create a file called `CLAUDE.md` in your project folder. Keep it short: what the project is, how you like to work, any safety rules. Or type `/init` and Claude drafts one for you.

**Good to know:** Claude follows CLAUDE.md most of the time, not every time. It's a guideline, not a lock. Also, new sessions start in "auto mode": Claude runs routine commands without asking you first. If you'd rather approve each step, press **Shift + Tab** to switch modes.

**Mini prompt:**
```
Create a CLAUDE.md for this project. Include: what this project is in one sentence, that I'm a beginner and want each step explained before you do it, and that you always ask me before deleting anything. Keep it under 15 lines.
```

---

## 2. Use plan mode for big tasks

**Why it matters:** If Claude starts in the wrong direction, you pay for the work and then again for the redo. A two-minute plan is far cheaper. Claude Code has a dedicated switch for it: in plan mode, Claude can look around and propose a plan, but it can't change any files until you approve.

**How to do it:** Type `/plan`, or press **Shift + Tab** until the bottom of the window shows "plan mode". Read the plan, correct it, then approve it.

**Mini prompt:**
```
Let's stay in plan mode while we build [desired outcome, e.g. a roadmap], and wait for my confirmation before building it.
```

---

## 3. Know the shortcut commands

Type these in the message box. They save you tokens, time, or both.

| Command | What it does | When to use it |
|---|---|---|
| `/clear` | Starts a fresh, empty session in the same window and folder. Same effect as opening a new session, just quicker | You finished one task and start an unrelated one |
| `/compact` | Shrinks the session into a summary and keeps going. Summarizing a long session is itself a big request | A long session you want to continue, but lighter. Don't need the history? `/clear` is cheaper |
| `/rewind` | Goes back to an earlier point, undoing the chat and the edits Claude made to files after it (also: press **Esc** twice). Changes made by commands Claude ran in the terminal are not undone | Claude went the wrong way: jump back instead of arguing. Before big changes, save a git commit as your real safety net |
| `/btw` | Asks a quick side question that doesn't get added to the session | "What does this word mean?" without cluttering the work |
| `/usage` | Shows how much of your plan's limits you've used, and what used it | Once in a while, or when things feel slow |
| `/context` | Shows what's filling up the session right now | When you wonder why a session got heavy |
| `/model` | Switches the model, and saves it as your default for new sessions too | At the start of a session (switching mid-way resets caching) |

---

## 4. Say what "done" looks like, and ask for proof

**Why it matters:** Claude stops when the work *looks* done. If it has nothing to check against, you become the tester, and mistakes stay hidden until you stumble on them. "All done!" on its own tells you very little.

**How to do it:** Before Claude starts, describe what finished looks like (e.g. "the page opens without errors and shows all 3 sections"). When it's done, ask what it checked and to show you the result: the output, a screenshot, the file.

**Mini prompt:**
```
Done means: [what it should look like]. When you're done, show me the result and what you checked.
```

---

## 5. Let Claude interview you first

**Why it matters:** You don't need to know exactly what you want before you start. Claude can ask the questions you didn't think of. What comes out is a written spec: a short description of what to build and when it counts as done. Building from that in a fresh session starts clean and focused.

**How to do it:** Ask Claude to interview you and save the answers as a file. Then type `/clear` and ask it to build from that file.

**Mini prompt:**
```
I want to [goal] but haven't thought it through yet. Interview me until you could write the spec, then save it as SPEC.md.
```
Then, in the fresh session:
```
Build what's described in SPEC.md. Plan first and wait for my OK.
```

---

## 30-second checklist

- [ ] My project has a short CLAUDE.md
- [ ] I know which mode I'm in (Shift + Tab)
- [ ] Big task? Plan mode first (`/plan`)
- [ ] New task → `/clear`
- [ ] Long session I want to keep → `/compact`
- [ ] Wrong direction → `/rewind`, not "No, I meant…" (and git commit before big changes)
- [ ] Side question → `/btw`
- [ ] I told Claude what "done" looks like and asked for proof
- [ ] Not sure what I want? Claude interviews me first
- [ ] I checked `/usage` once in a while

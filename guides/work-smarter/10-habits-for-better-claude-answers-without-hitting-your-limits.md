---
type: guide
status: approved
piece: claude-habits
last_updated: 2026-12-09
---

# 10 habits for better Claude answers without hitting your limits

*A beginner's guide to getting more out of Claude while doing less*

## First, understand this one idea behind everything

**Claude reads in "tokens". Tokens are small pieces of text, usually less than a whole word.** Everything costs tokens: your messages, Claude's replies, files it opens, screenshots, even its own setup instructions.

**Claude doesn't keep notes as it goes.** Every time it replies, it re-reads the *whole* conversation from the start. So a long chat isn't just long: every new step in it gets more expensive.

**More tokens means you hit your plan's limits sooner, Claude gets slower, and it gets less sharp** (it starts forgetting the details from early on).

Every tip below comes back to this one idea.

---

## 1. One task, one chat

**Why it matters:** A chat that covers five topics drags all five along, re-reading them at every step. A fresh chat starts light and focused. Imagine yourself reading 5 different books vs. reading one book from the beginning.

**How to do it:** When a task is done, start a new chat for the next one. Unrelated question? New chat.

**Mini prompt** (before you close a long chat):
```
Summarize what we decided and what's still open in 3-5 bullet points, so I can start a fresh chat with it.
```

---

## 2. Write down what Claude should always know

**Why it matters:** If you re-explain your preferences in every chat, you type them again every time, and the results vary. Written down once, they're loaded automatically, so every chat starts on the same page. They travel along with every chat, so keep them short.

**How to do it:** Use the built-in places for this: your profile preferences, or a project's instructions in Claude.ai. Keep it short: who you are, how you like answers, any rules.

**Mini prompt:**
```
Based on this chat, write 5 short rules about how I like to work that I can save as my standing instructions so I don't have to repeat myself each time.
```

---

## 3. Switch off connectors you don't need

**Why it matters:** Connected apps (Gmail, Notion, Canva…) can add instructions that Claude carries around, even when you don't use them. In one of my own sessions, this setup was about half of all my usage. How much it costs you depends on your "Tool access" setting (see below).

**How to do it:**
- **Pause for now:** in the message box, click **+ → Connectors** and toggle off what this task doesn't need. Switch it back on later; no new sign-in needed.
- **Load only when needed:** in the same menu, open **Tool access** and pick the option that loads connectors only when Claude needs them.
- **Never use it?** In **Settings → Plugins**, find the connector and click **⋯ → Remove**.
- **Unused plugins:** disable them too. They bring their own skills and connectors.

**Mini prompt:**
```
Which of my connectors do you actually need for this task? List the ones I can switch off.
```

---

## 4. Be specific: what to change, and what you want back

**Why it matters:** Spot the difference between "Look through everything and find…", which makes Claude read a lot, and "Change the second bullet in my CV", which makes it read one thing. The same goes for the answer: long explanations and play-by-plays cost tokens too. Just like your partner cannot read your thoughts, neither can Claude.

**How to do it:** Name the document, the section, or the exact sentence. Give your reasoning and the result you want, not just the problem. Ask for the outcome in a few lines, and for details only when you need them.

**Mini prompt:**
```
In my CV, shorten the summary to 3 lines and highlight my achievements from the past 10 years relevant to this job description. Ask me first if anything is unclear, to avoid a second round of review. When done, tell me the result in 3 lines.
```

---

## 5. Edit your message instead of correcting it

**Why it matters:** "No, I meant…" adds a new message, and Claude keeps re-reading the wrong answer at every step after it. Editing your original message replaces it: the wrong reply drops out of the chat.

**How to do it:** Hover over your last message, click the pencil icon, fix it and send again.

**Mini prompt:** none needed, just the pencil.

---

## 6. Keep a steady rhythm

**Why it matters:** If you keep going soon, Claude can reuse the unchanged start of the chat at a lower cost ("caching"). After a long break, or if you switch models mid-chat, that shortcut is gone and Claude re-reads everything at full cost. Anthropic doesn't say exactly how long the shortcut lasts in the Claude app, so don't count on it surviving a long break.

**How to do it:**
- Finish a task in one go rather than coming back hours later.
- After a long break, start fresh with a summary (tip 1).
- Pick your model at the start and stick with it.

**Mini prompt** (when coming back after a break):
```
Here's where we left off: [paste summary]. Let's continue with [next step].
```

---

## 7. Agree on a plan before big tasks

**Why it matters:** If Claude starts in the wrong direction, you pay for the work and then again for the redo. A two-minute plan is far cheaper than a big fix later on.

**How to do it:** For anything larger than a quick edit, ask for a short plan first. Correct it, then say go.

**Mini prompt:**
```
Before you start, give me a 5-step plan and wait for my OK.
```

---

## 8. Match the model to the job

**Why it matters:** The biggest, most thoughtful model uses your limits fastest. A simple rewrite or summary doesn't need it.

**How to do it:** Use a lighter, faster model for everyday tasks (summaries, short emails, small edits). Keep the most capable one for hard thinking: strategy, complex analysis, tricky problems. Choose at the start of the chat (see tip 6).

**Mini prompt:**
```
Is this a task for a lighter model, or does it need the most capable one? Answer in one line along with your recommendation.
```

---

## 9. Turn repeat tasks into a reusable recipe ("skills")

**Why it matters:** If you explain the same multi-step task every week, you pay for the explanation every week, and the results vary. A saved recipe (a "skill" or a saved prompt) is short to call and gives the same quality each time.

**How to do it:** The third time you do the same thing, ask Claude to write it down as a reusable instruction. Save it as a skill, in a project, or in your notes.

**Mini prompt:**
```
Turn what we just did into a reusable step-by-step instruction I can use next time with one sentence.
```

---

## 10. Check where your usage goes

**Why it matters:** You can't improve what you can't see.

**How to do it:** In Claude.ai, go to **Settings → Usage** to see how much of your plan's limits you've used (in Claude Code, type `/usage` for a breakdown of what used it). Claude itself can't see your usage numbers in a normal chat, so don't ask it for them. Ask what makes the chat heavy instead.

**Mini prompt:**
```
What in this chat is making it heavy: long files, many topics, or tools? Give me one thing I could change.
```

---

## TL;DR | The 30-second checklist

- [ ] New task → new chat
- [ ] My preferences are saved, so I don't need to repeat them
- [ ] Only the connectors this task needs are on
- [ ] I named exactly what I want changed, and asked for the result in a few lines
- [ ] Misunderstood? I edited my message instead of adding a correction
- [ ] I finish in one go, or restart with a summary
- [ ] Big task? Plan first
- [ ] The model fits the job
- [ ] Repeat tasks have a saved recipe
- [ ] I checked my usage once in a while

*Using Claude Code? See [5 Claude Code habits that save time and plan usage](5-claude-code-habits-that-save-time-and-plan-usage.md) for the extras.*

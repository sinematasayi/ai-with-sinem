---
title: "5 parts of a first prompt that works"
level: Work smarter
for: People who talk to AI engines (e.g. ChatGPT, Claude or Gemini) every day and want to get better results
date: 2026-12-12
verified: 2026-12-11
type: guide
status: live
piece: prompting
last_updated: 2026-12-12
---

# 5 parts of a first prompt that works

**I give:** 5 parts that make one first prompt do the job
**You get:** a usable answer on the first try, with no magic phrases and no "prompt engineering"

Prompt engineering is mostly a job title. What gets you good answers is a good brief, the kind you'd give a colleague on a new project.

## The 5 parts

### 01 · Give the context a new colleague would need
Without it, the AI fills the gaps with average guesses, and that's exactly how you get an average answer.

```
Help me [TASK, e.g. "plan a week in Portugal in May"].
Context: I'm [WHO YOU ARE, e.g. "traveling with my partner and two kids under 6"]. It's for [WHY, e.g. "our first trip abroad with the kids"]. What matters most is [PRIORITY, e.g. "short travel days"].
```

### 02 · Say what a good result looks like
Without it, the AI decides when it's done, not you. Tell it how you'll judge the answer.

```
Help me [TASK, e.g. "plan a week in Portugal in May"].
A good result is [WHAT DONE LOOKS LIKE, e.g. "a day-by-day plan I can book from, with no day over 2 hours of driving"]. I'll judge it by [YOUR TEST, e.g. "whether my partner says yes without changes"].
```

### 03 · Set the limits, and ask for the trade-off
Without them, you get an answer that's correct and useless: too expensive, too long, too much.

```
Help me [TASK, e.g. "plan a week in Portugal in May"].
Stay within: [LIMIT 1, e.g. "€2,500 in total"], [LIMIT 2, e.g. "no flights after 6 pm"], [LIMIT 3, e.g. "one hotel change at most"].
If a limit clashes with the result I want, tell me the trade-off before you go ahead.
```

### 04 · Choose the format before it does
Without it, you get a wall of text you have to turn into something usable yourself.

```
Help me [TASK, e.g. "plan a week in Portugal in May"].
Give it to me as [FORMAT, e.g. "a table: day, place, drive time, one thing to do"]. Keep it [LENGTH, e.g. "to one screen"]. Leave out [WHAT YOU DON'T WANT, e.g. "restaurant tips"].
```

### 05 · Let it ask before it answers
Without it, the AI guesses the parts you left out. OpenAI's reasoning models already "often ask clarifying questions" when they can ([OpenAI](https://developers.openai.com/api/docs/guides/reasoning-best-practices)). Make it the rule.

```
Help me [TASK, e.g. "plan a week in Portugal in May"].
Before you start, ask me the questions you need answered to do this well, one at a time. When you have enough, show me your plan in 3 lines and wait for my OK.
```

### Finally, put it all in one master prompt
Use the parts you need. Most tasks need three or four, not all five.

```
Help me [TASK, e.g. "plan a week in Portugal in May"].
Context: [WHO YOU ARE AND WHY, e.g. "two adults, two kids under 6, our first trip abroad with them"].
A good result is [WHAT DONE LOOKS LIKE, e.g. "a day-by-day plan I can book from"].
Stay within: [LIMITS, e.g. "€2,500, no day over 2 hours of driving"]. If a limit clashes with the result, tell me the trade-off first.
Format: [FORMAT AND LENGTH, e.g. "a table, one screen"]. Leave out [WHAT YOU DON'T WANT, e.g. "restaurant tips"].
Before you start, ask me what you need to know, one question at a time.
```

## How to use it

1. Copy the master prompt into a note you can reach fast.
2. Fill in the parts that matter for the task, delete the rest, and paste it as your first message.
3. Make it stick:
   - Always on: the "who I am" half of 01 → your chatbot's custom instructions or a Project, so you stop retyping it
   - Per task: 02 to 05 → paste when you need them

## If it goes wrong

**Anything else**
```
This didn't work. I expected [WHAT YOU EXPECTED, e.g. "a table"]. I got [WHAT YOU GOT, e.g. "a long paragraph"]. Ask me one question at a time until you find the cause. Then give me the fixed prompt.
```

## Next

- [10 habits for better Claude answers without hitting your limits](10-habits-for-better-claude-answers-without-hitting-your-limits.md)
- Want a guide on something? Write to me at hello@sinematasayi.com

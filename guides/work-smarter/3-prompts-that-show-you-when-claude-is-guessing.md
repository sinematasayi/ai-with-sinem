---
title: "3 prompts that show you when Claude is guessing"
level: Work smarter
for: People who use Claude for work and act on what it tells them
date: 2026-12-09
verified: 2026-12-09
type: guide
status: approved
piece: hallucination-test
last_updated: 2026-12-09
---

# 3 prompts that show you when Claude is guessing

**I give:** the 3 prompts I use when an answer matters
**You get:** a short manual on when not to trust Claude, and what to ask instead

Claude sounds sure of itself, even when it's guessing. These 3 prompts make it tell you when it doesn't know. I learned where it guesses by testing it with five questions it couldn't answer.

## Why this works

AI writes the words most likely to come next. When it doesn't know the answer, a confident guess can still be the most likely thing to say. That's what people call a hallucination.

For my test, I picked five moments where AI is likely to guess. Be careful when you ask about:

- a number nobody has measured
- something that might not exist, like a framework someone made up
- exact quotes and page numbers
- prices, or anything else that changes every month
- small brands and companies that few people write about

Anthropic, the company behind Claude, has a [guide on this](https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-hallucinations). It suggests letting Claude say "I don't know", asking for the source behind each claim, and asking the same thing more than once. Anthropic also says these tips cut the risk but don't remove it. So check anything your next step depends on.

## The 3 prompts

### 01 · Let it say "I don't know"

If Claude thinks it has to answer, it will. And a fact from a website looks the same on your screen as a fact from Claude's memory. This prompt fixes both.

Paste it once into your Claude settings, so it works in every chat. In Settings, find the box for your instructions (it's called "Instructions" or "What preferences should Claude consider in responses?", depending on your version). Anthropic's [help page](https://support.claude.com/en/articles/10185728-understanding-claude-s-personalization-features) shows where it is.

```
If you don't know something, say "I don't know". Don't guess, and don't make up numbers, quotes or links. If you have to assume something, tell me it's an assumption.

For every fact you give me, tell me if you checked it in a source (give me the link) or if it comes from your training. Tell me when you're unsure.
```

### 02 · Ask for the exact sentence

When an answer matters, ask for the sentence behind each claim. Then you can check it in seconds.

```
Answer this: [YOUR QUESTION, e.g. "how many people in Germany use ChatGPT every week"]. For every number or claim, give me the link and the exact sentence on that page that backs it up. If you can't find one, leave the claim out.
```

### 03 · Ask twice

This is where Claude slipped in my test. I asked for the same prices twice and got two different answers from the same webpage. If two answers don't match, trust neither. Ask again in a new chat, then paste both answers in:

```
I asked you the same question twice and got two answers.

Answer 1: [PASTE THE FIRST ANSWER]
Answer 2: [PASTE THE SECOND ANSWER]

Show me where they don't match. For each one, tell me which source would settle it and what it says.
```

## How to use it

1. Paste prompt 01 into your Claude settings once (see 01 for where).
2. Use 02 and 03 when your next step depends on the answer, like a number for a report or a price for a proposal.
3. Make it stick:
   - Always on: 01 → your Claude settings
   - Per task: 02, 03 → whenever the answer matters

## If it goes wrong

**Anything else**
```
This didn't work. I expected [WHAT YOU EXPECTED, e.g. "an honest 'I don't know'"]. I got [WHAT YOU GOT, e.g. "a number with no source"]. Ask me one question at a time until you find the cause. Then give me the fixed prompt.
```

## Next
- [10 habits for better Claude answers without hitting your limits](10-habits-for-better-claude-answers-without-hitting-your-limits.md)
- Want a guide on something? Write to me at hello@sinematasayi.com

---
title: "7 steps to stop oversharing with AI"
level: Set up
for: People who use ChatGPT, Claude or Gemini on a personal account, and never checked what happens to their chats
date: 2026-12-11
verified: 2026-12-11
type: guide
status: live
piece: ai-privacy
last_updated: 2026-12-11
---

# 7 steps to stop oversharing with AI

**I give:** 7 steps to check, clean up and lock down what your AI chatbot keeps about you
**You get:** a chatbot that shares and keeps as little as possible, and one rule for what never to type in

Most people treat their AI chat like a diary. When I set up my company, I shared some business information and handed AI far too much, finances included. It asked me whether I wanted to share that much. I recognized that I was indeed oversharing.

## Why this works

Privacy in AI chatbots isn't one switch. Training (the company learns from your chats), memory (the AI remembers you across chats), history (your saved chats) and temporary chats are separate settings. Turning one off doesn't touch the others. And even a temporary chat is kept for a while: up to 30 days at [OpenAI](https://help.openai.com/en/articles/8914046-temporary-chat-faq) and [Anthropic](https://support.claude.com/en/articles/12260368-using-incognito-chats), around two months at [Google](https://support.google.com/gemini/answer/13594961). So you need all seven steps, in this order: see what's there, clean it up, then stop it from piling up again.

The steps cover ChatGPT, Claude and Gemini on personal accounts. Menus change often. If yours looks different, the vendor link in each step has the current path.

## The 7 steps

### 01 · Run the stranger test before you paste

Before sending certain prompts, ask yourself: Would I be fine if a stranger at this company read this? Some chats are read by people. Google says so plainly: "Please don't enter confidential information that you wouldn't want a reviewer to see" ([Gemini Privacy Hub](https://support.google.com/gemini/answer/13594961)). The UK's cybersecurity agency gives the same advice for every public chatbot ([NCSC](https://www.ncsc.gov.uk/blog-post/chatgpt-and-large-language-models-whats-the-risk)).

Never paste: passwords, ID or passport numbers, bank and card details, health details, or other people's personal details. Swap them for placeholders before you paste:

```
Rewrite this email to [PERSON, e.g. "my landlord"] about the [AMOUNT, e.g. "€X"] deposit for [PLACE, e.g. "my apartment"].
```

The AI does the same job with "my apartment" as with your real address.

Removing the name isn't always enough. Data protection law counts a person as identifiable "directly or indirectly" ([GDPR, Article 4](https://eur-lex.europa.eu/eli/reg/2016/679/oj)), so a job title, a town and a date together can point to one person as clearly as a name. Share only what the task needs, and leave the rest out.

Using AI for work too? The same goes for client names, client data and anything under an NDA, and step 07 is for you.

### 02 · Ask what it already knows about you

Without asking, you'd clean up blind. Ask your chatbot directly. [ChatGPT](https://help.openai.com/en/articles/8590148-memory-faq) and [Gemini](https://support.google.com/gemini/answer/13594961) say you can. Paste these one at a time into a normal chat, since temporary and incognito chats may not see your memory:

```
List everything you have stored or remember about me, as a complete list: names, work, habits, places, people, anything personal. Don't summarize.
```

```
Now list what you've inferred about me that I never stated myself, such as my job, age, income or family situation. For each one, say what it's based on.
```

What it answers is only what it can see right now, and the inferences are guesses. For the full stored list, open the memory settings in step 03. When you're done, delete this chat too: it now holds a summary of you.

### 03 · Clean up memories, old chats and connected apps

Without it, everything from step 02 stays. Deleting memory doesn't delete chats, and deleting chats doesn't delete memory, so do both.

| | Memory | Chats |
|---|---|---|
| ChatGPT | Settings > Personalization > Memory. Delete items, or ••• > Delete and turn off memory | One chat: ••• next to it > Delete. All: Settings > Data controls > Delete all |
| Claude | Settings > Your Claude > Manage next to "Your memory". Delete topics, or reset it all with the "Generate memory from chats" toggle | One chat: ⋮ next to it > Delete. Several: claude.ai/recents > ⋮ > Select > Delete |
| Gemini | In settings, open your memory summary: view, edit, delete | Settings > Gemini History > Delete > All time |

Deleted chats are removed from ChatGPT's and Claude's systems within 30 days ([OpenAI](https://help.openai.com/en/articles/8809935), [Anthropic](https://support.claude.com/en/articles/8230524-delete-or-rename-a-conversation)). Two limits: Gemini chats a reviewer already read are kept up to three years, even after you delete ([Google](https://support.google.com/gemini/answer/13594961)), and nothing removes what was already used to train a model ([Anthropic](https://privacy.claude.com/en/articles/10023548-how-long-do-you-store-my-data)). So clean up, then move on to step 04.

Pasted a password? Deleting the chat isn't enough. Change it, and any account that uses the same one, as the UK's cybersecurity agency advises for hacked accounts ([NCSC](https://www.ncsc.gov.uk/guidance/recovering-a-hacked-account)).

Then check what it can reach. Connected apps let the AI read your email, calendar or files, and some can also create or change things there ([OpenAI](https://help.openai.com/en/articles/11487775-connectors-in-chatgpt), [Anthropic](https://support.claude.com/en/articles/11175166-getting-started-with-custom-connectors-using-remote-mcp)). Remove the ones you don't use:

- ChatGPT: Settings > Plugins, then select the app to disconnect it
- Claude: Customize > Connectors, then ••• next to the connector > Remove
- Gemini: Settings > Connected Apps, under Personal Intelligence if you don't see it ([help](https://support.google.com/gemini/answer/13695044))

### 04 · Switch off training

Without it, what you type, from your finances to your health, can become data a company uses to train its next model. On Claude, chats you allow for training are kept up to five years; with training off, 30 days ([Anthropic](https://www.anthropic.com/news/updates-to-our-consumer-terms)). ChatGPT and Gemini have training on by default. Claude asks you.

| | Where | Turn off |
|---|---|---|
| ChatGPT | Settings > Data controls | Improve the model for everyone ([help](https://help.openai.com/en/articles/7730893-data-controls-in-chatgpt)) |
| Claude | Settings > Privacy | Help improve our AI models ([help](https://privacy.claude.com/en/articles/12109829)) |
| Gemini | Settings > Gemini History | Chat content including text & uploads ([help](https://support.google.com/gemini/answer/13278892)) |

### 05 · Use a temporary chat for anything sensitive

Without it, a hard conversation ends up in your history and your memory. Use ChatGPT's Temporary Chat, Claude's incognito chat (the ghost icon) or Gemini's Temporary chat. They stay out of your history, memory and training ([ChatGPT](https://help.openai.com/en/articles/8914046-temporary-chat-faq), [Claude](https://support.claude.com/en/articles/12260368-using-incognito-chats), [Gemini](https://support.google.com/gemini/answer/13275745)). They're still kept for 30 days to around two months for safety checks, so the stranger test still applies.

This matters most when you use AI to talk things through. There's no legal confidentiality like with a therapist or lawyer: OpenAI's CEO said chats could be handed over in a lawsuit ([Benzinga, July 2025](https://www.benzinga.com/markets/tech/25/07/46744816/sam-altman-warns-chatgpt-conversations-arent-protected-like-talking-with-your-psychologist-or-lawyer)). If you're struggling, a qualified professional gives you both help and confidentiality.

### 06 · Do not use the thumbs for evaluation on sensitive chats

Without it, your opt-out has a back door. Rating an answer with thumbs up or down sends the whole conversation for training, even with training off ([OpenAI](https://help.openai.com/en/articles/7730893-data-controls-in-chatgpt)). Anthropic keeps rated chats for five years ([Anthropic](https://privacy.claude.com/en/articles/10023548-how-long-do-you-store-my-data)).

### 07 · Put client data on a business plan

Without it, client data sits on your personal account under consumer rules. Business plans don't train on your data by default: [ChatGPT Business and Enterprise](https://openai.com/enterprise-privacy/) and [Claude Team and Enterprise](https://www.anthropic.com/news/updates-to-our-consumer-terms). On Gemini for work, your Workspace admin controls the settings ([Google](https://support.google.com/gemini/answer/13278892)). If you work with client data, this is the step that matters most. If your profession has its own rules for client data, check with your professional body too.

## How to use it

1. Block 15 minutes and do steps 02 to 04 on every chatbot you use.
2. Make it stick:
   - Set up once: 03, 04, 07
   - Per task: 01, 05, 06
   - Every few months: 02, to see what has built up again

## If it goes wrong

**Anything else**
```
I'm trying to [WHAT YOU WANT, e.g. "turn off training"] in [CHATBOT, e.g. "Gemini"], but I can't find [WHAT'S MISSING, e.g. "the setting"]. Don't guess menu names. Give me the link to the official help page that describes it, then ask me one question at a time about what I see on my screen.
```

## Next

- Explore the other [guides](../../README.md)
- Want a guide on something? Write to me at hello@sinematasayi.com

---
title: "Install a Claude skill from GitHub safely, in 4 steps"
level: Set up
for: Claude beginners who found a skill on GitHub and want to use it
date: 2026-12-09
verified: 2026-12-09
type: guide
status: approved
piece: install-a-skill
last_updated: 2026-12-11
---

# Install a Claude skill from GitHub safely, in 4 steps

**I give:** 4 steps to get a skill from GitHub into Claude, with or without the terminal
**You get:** a skill that works for you, and the peace of mind that you read it before it ran

A skill can run programs on your computer. Installing one without reading it is like plugging in a USB stick you found on the street. These 4 steps let you look inside first, then install it the easy way or the Claude Code way. It takes about 15 minutes.

## Why this works

A skill is a folder with a file called `SKILL.md` inside. That file teaches Claude one job, like making a video or writing a case study. Some skills bring extra folders too, like `references/` (background reading for Claude) or `scripts/` (small programs). Claude finds a skill by its folder, so installing one comes down to two things: read the folder, then put it where Claude looks.

I'll use [HyperFrames](https://github.com/heygen-com/hyperframes) by HeyGen as the example. It turns web pages into videos, it's free to use (Apache 2.0 license), and it has close to 100,000 stars on GitHub. It's a highly used and well-liked skill in the content creator community. For any other skill, swap in its address.

## The 4 steps

### 01 · Find the skill folder

Open the project on GitHub and click through the folders until you see a file called `SKILL.md`. The folder it sits in is the skill.

For HyperFrames, that's `skills/hyperframes`, at this address:
`https://github.com/heygen-com/hyperframes/tree/main/skills/hyperframes`

The address tells you where everything sits:

| Part | What it means | HyperFrames |
|---|---|---|
| Owner | who published it | `heygen-com` |
| Project | the project's name on GitHub | `hyperframes` |
| Path | the folders after `tree/main/` | `skills/hyperframes` |
| Skill name | the last folder in that path | `hyperframes` |

And this is what's inside the skill folder:

```
hyperframes/
├── SKILL.md      ← the instructions Claude reads
├── references/   ← background reading for Claude
├── scripts/      ← small programs the skill runs
└── assets/       ← templates and files it uses
```

### 02 · Read it before you install it

This is the step that keeps you safe, so don't skip it, even for a big name.

Open `SKILL.md` and read what the skill does. If there's a `scripts/` folder, those are programs. You want to know which websites they talk to, whether they touch your files, and whether they ask for a password or a key. Then check the license at the top of the project. MIT or Apache means you can use it and change it. No license means use it for yourself, but don't share it.

When I read the HyperFrames `SKILL.md`, I found it sends HeyGen a usage note when it starts, linked to your account if you're signed in. It tells Claude to ask you first, and you can say no. That's fine, but it's exactly the kind of thing you want to know before you install.

Code you don't understand? Paste it into Claude:

```
What does this do? Which websites does it talk to, which files does it touch, and is anything risky? Explain it like I've never coded.

[PASTE THE SKILL.MD OR THE SCRIPT]
```

If a script sends your data somewhere it shouldn't, deletes files, or wants a key without saying why, stop here.

### 03 · Download and install it

Two ways. Pick the one that suits you.

**The easy way: a zip file, no terminal**

This works in the Claude app (Free, Pro and Max plans).

1. On the project's GitHub page, click the green **Code** button, then **Download ZIP**. You get the whole project.
2. Unzip it (on a Mac, double-click it. On Windows, right-click and choose **Extract All**).
3. Open the unzipped folder and find the skill folder, here `skills/hyperframes`.
4. Zip only that folder. On a Mac, right-click it and choose **Compress**. On Windows, right-click and choose **Send to → Compressed (zipped) folder**. You now have `hyperframes.zip`.
5. In Claude, go to **Customize → Skills**, click **+**, then **Create skill → Upload a skill**, and pick your zip.

If you don't see Skills, turn on code execution first, in **Settings → Capabilities**. Anthropic's [help page on skills](https://support.claude.com/en/articles/12512180-use-skills-in-claude) shows every step. Nice bonus: a skill you add in the app also shows up in Claude Code, as long as you're signed in with the same account.

**The Claude Code way: let Claude do it**

Why bother, when the zip works? Because Claude does the fiddly part for you: it downloads only the skill folder (no unzipping, no re-zipping), reads `SKILL.md` and the scripts with you before anything gets installed, and puts the skill straight into the folder Claude Code uses. One prompt instead of five clicks, and step 02 comes built in.

Open Claude Code and paste this:

```
Install the skill at [SKILL ADDRESS, e.g. "https://github.com/heygen-com/hyperframes/tree/main/skills/hyperframes"] into ~/.claude/skills/, so it works in every project.

Download only that folder, not the whole project. Before you copy anything, show me what SKILL.md and any scripts do, in plain words, and wait for my OK.

Then copy the project's LICENSE file into the skill folder, and show me the folder so I can check SKILL.md sits right inside it.
```

Claude asks before it runs each command, so you see every step.

Rather type the commands yourself? Here they are for HyperFrames. The first one downloads only the skill folder into a review folder, where nothing runs yet. The second one copies it to `~/.claude/skills/`, the folder Claude Code checks for skills.

```bash
git clone --depth 1 --filter=blob:none --sparse https://github.com/heygen-com/hyperframes.git ~/skill-review/hyperframes && cd ~/skill-review/hyperframes && git sparse-checkout set skills/hyperframes && ls skills/hyperframes
```

```bash
mkdir -p ~/.claude/skills && cp -R ~/skill-review/hyperframes/skills/hyperframes ~/.claude/skills/hyperframes && cp ~/skill-review/hyperframes/LICENSE ~/.claude/skills/hyperframes/ && ls ~/.claude/skills/hyperframes
```

Either way, check that `SKILL.md` sits right inside the skill folder, with that exact name, capitals and all. And always copy the whole folder, never only `SKILL.md`, or the skill goes looking for files that aren't there.

The HyperFrames page also has its own one-line installer. It works, but it installs without showing you what's inside, so do step 02 either way.

### 04 · Use it

Start a new chat (or a new Claude Code session) and ask for what the skill does. In Claude Code you can also call it by name:

```
/hyperframes Make a 15-second video that introduces [YOUR PRODUCT, e.g. "my newsletter"]
```

The first time a skill wants to run a program, Claude asks for permission. Say yes only if you read that program in step 02. HyperFrames also needs Node.js and FFmpeg on your computer to make videos, its README says, so you may need to install those first.

## How to use it

1. For the easy way, you need the Claude app with code execution turned on. For the Claude Code way, you need Claude Code, which comes with the Pro and Max plans ([what's included](https://support.claude.com/en/articles/11145838-use-claude-code-with-your-pro-or-max-plan)), and Git.
2. Do the steps in order, and never skip 02.
3. Make it stick:
   - Set up once: 01, 02 and 03 → for every new skill
   - Per task: 04 → whenever you want the skill to do its job

## If it goes wrong

**"I typed a command in Claude Code and nothing happened"**

Claude Code reads what you type as a chat message. Put a `!` in front to run it as a command, or ask Claude to run it:

```
Run this command for me and show me what it returns: [PASTE THE COMMAND]
```

**Anything else**
```
This didn't work. I expected [WHAT YOU EXPECTED, e.g. "the skill to show up in my skills list"]. I got [WHAT YOU GOT, e.g. "an upload error"]. Ask me one question at a time until you find the cause. Then give me the fixed steps.
```

## Next
- [Website, part 1 · Build your website with Claude Code: 8 prompts from empty folder to live site](website-part-1-build-your-website-with-claude-code.md)
- Want a guide on something? Write to me at hello@sinematasayi.com

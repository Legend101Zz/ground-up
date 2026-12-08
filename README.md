# /ground-up

**First-principles lessons for a smart beginner.** `/ground-up` is a [Claude Code](https://claude.com/claude-code)
skill that teaches one topic, system or codebase as a single interactive HTML page. It follows three rules:

1. **Nothing is used before it is explained.** No term, symbol or acronym appears before a plain definition.
2. **Nothing hard is left out.** The lesson ends at real depth: the actual math, the actual code, the edge cases,
   and the places where the simple picture is wrong. When something is hard, the lesson adds more steps. It
   never drops the hard part.
3. **Every sentence is plain English.** Technical words for technical things, everyday words for everything else.
   Each new idea is said simply first, then exactly. You should understand each sentence the first time you read
   it.

![The first screen of a lesson: title, subtitle, a short lead, and a hero picture of the two linked views](docs/images/first-screen.png)

**Example lesson:** [Perceptrons and loss surfaces](https://legend101zz.github.io/ground-up/perceptrons-loss-surfaces.html)
(open it in a browser; drag the line and the dot, step the algorithm).

![An interactive figure from the lesson: the same rule drawn as a line among the mornings and as a dot in weight space, with a Tidy / Messy toggle, a stepper, a live readout and a "Try this" list](docs/images/linked-views.png)

To see what the plain-English rules changed, compare it with
[the same topic from an earlier version of the skill](https://legend101zz.github.io/ground-up/perceptrons-loss-surfaces-round3.html).

## Install

**Ask your agent.** Paste this into Claude Code (or any coding agent that can run shell commands):

> Install the /ground-up skill by following https://github.com/Legend101Zz/ground-up/blob/main/INSTALL.md

[`INSTALL.md`](INSTALL.md) is written for an agent: where to put the folder, what to check, how to verify, and what
to tell you afterwards.

**Or run the installer** (it copies one folder to `~/.claude/skills/ground-up` and moves any old copy aside):

```bash
curl -fsSL https://raw.githubusercontent.com/Legend101Zz/ground-up/main/install.sh | bash
```

**Or install it as a plugin** inside Claude Code. Plugin skills are namespaced, so the command becomes
`/ground-up:ground-up`:

```
/plugin marketplace add Legend101Zz/ground-up
/plugin install ground-up@ground-up
```

Then start a new session.

## Use

| You type | You get |
|---|---|
| `/ground-up how DNS resolves a name` | A lesson on a concept, algorithm, protocol or system |
| `/ground-up ./path/to/a/repo` | A lesson that traces one real request or command through that code |
| `/ground-up binary search quick` | The same teaching in the terminal, with ASCII diagrams and no HTML |
| `/ground-up` | It asks what to teach |

After a lesson, in the same session:

| You type | It does |
|---|---|
| `quiz me` | One question at a time. A wrong answer gets a narrower question, not the answer. |
| `deeper on part 5` | Rewrites that part in place with more formal depth, proofs and edge cases |
| `simpler on part 3` | Rewrites that part with more rungs and worked steps, same destination |
| `save state` | Writes a resume file; `/ground-up ~/ground-up/lessons/<slug>.state.md` picks up there |

It only runs when you type `/ground-up`. Asking "explain X" gets a normal answer
(`disable-model-invocation: true`).

Lessons are written to `~/ground-up/lessons/<slug>.html` and opened in your browser. Working files (the
ground-truth script, the claims audit) go to `~/ground-up/work/<slug>/`. Set `GROUND_UP_NO_OPEN=1` to skip opening.

## What a lesson contains

- **A first screen that orients you:** title, the question it answers, the lesson's central picture, and a route
  map of named parts.
- **Parts that build the idea** the way you might have invented it: the job, the mechanism worked once by hand,
  then one idea per part (an attempt, where it fails on the example, the one fix), the full formal version, where
  the simple picture breaks, a program of 40 lines or fewer with its real output, a recap, and where to go next.
- **Interactive figures** chosen from the shape of the idea: draggable plots, sliders, steppers, sequence diagrams,
  state machines, and linked views (drag in one picture and the other follows). Each says what to try.
- **Predict-then-reveal questions**, five teach-back questions with model answers, common wrong ideas, and a
  glossary built from every definition on the page.
- **One running example**, worked by hand at small scale and drawn at realistic scale, so every number connects.
- **Plain sentences:** one idea each, about 11 words on average, with one name for each thing and no figures of
  speech the page has not set up.

## How it checks its own work

Before writing, the skill writes and runs a script that computes every number the page will show, and audits
every "always / never / only / exactly" claim against a source or a computation. After writing:

1. **Lint** (`scripts/lint_lesson.mjs`, Node, no packages): the parts are present and in order, every term is
   defined before its first use, operators such as Σ, ‖x‖ and log are defined, no "simply / obviously / just",
   captions state a takeaway, at least three predictions and five teach-back questions, SVG text is at least
   12px, and the page has no external requests except KaTeX. It also checks the sentences: the page fails if they
   average more than 14 words, if more than 8% run over 25 words, or if it uses dashes, many bracketed asides, or
   stock words like "delve" and "leverage". It warns on very long sentences, choppy fragments, announced
   importance ("Here's the key insight"), "not X, it's Y", and arithmetic packed into a sentence.
2. **Render** (`scripts/render_lesson.mjs`, drives your own Chrome over the DevTools protocol, no packages):
   horizontal overflow, tiny or overlapping labels, KaTeX errors. It clicks every button, moves every slider and
   drags every handle, fails any control that changes nothing, checks that linked views follow, and screenshots
   every figure in light and dark mode for the agent to look at.
3. **Cold read:** a fresh subagent that has seen nothing but the page reads it as a beginner and lists undefined
   terms, steps taken on trust, contradictions, unanswerable questions, and every sentence it had to read twice.
   The author fixes them.

## Requirements and cost

- Claude Code with skills (built and tested on CLI 2.1.331).
- Node 22 or newer for the two check scripts. A Chrome-family browser for the render check (optional; without one
  the skill says the render check did not run).
- A full lesson takes about 45–50 minutes and roughly $14–17 of tokens on Claude Opus at API prices. `quick` mode
  is about 12 minutes.

## What is in the skill folder

```
skills/ground-up/
  SKILL.md                      the workflow, the teaching contract (short form), the lesson spine, the look
  references/
    teaching-contract.md        every rule with a bad and a good example, and the fault that taught it
    plain-english.md            how each sentence is written, with before-and-after examples and sources
    concept-mode.md             sizing, the hard part, ground truth, claims audit, running example, plan
    codebase-mode.md            read before explaining, trace one path, cite file + symbol, verified vs inferred
    diagrams.md                 shape-to-visual table, figure rules, stepper / drag / linked-view / heat-map patterns
    cold-read.md                the brief for the fresh-reader check
  assets/lesson-template.html   the page: CSS, light and dark themes, and the GU runtime
  scripts/lint_lesson.mjs       structural checks
  scripts/render_lesson.mjs     headless-browser checks and screenshots
  examples/                     the best finished lesson, and what to match in it
  FAILURES.md                   every rule added after the first build, with the fault that produced it
  RESEARCH.md                   the reference skills studied and the patterns taken from each
```

## How it was built

The skill was written, then tested in rounds. Rounds 1 and 2 built three lessons (perceptrons and loss surfaces,
Kafka consumer-group rebalancing, and the Express 4.21.2 request pipeline) plus one lesson written without the
skill. A fresh "beginner" reviewer read each one and answered its questions from the page alone. A fresh "expert"
reviewer checked its facts against primary sources. Round 3 came from reading the pages side by side. The no-skill
page was nicer to read, so the skill took its look (hero picture, named parts, short paragraphs, lab-style figures)
and kept its own rigor. Round 4 made the sentences plain. It drew on plain-language standards, reading research on
beginners, and studies of what makes recent model prose tiring; the sources are in
[`RESEARCH.md`](skills/ground-up/RESEARCH.md). Every fault found became a rule, recorded in
[`FAILURES.md`](skills/ground-up/FAILURES.md) and next to the rule it produced.

The perceptron lesson, without the skill and with it:

| | Without the skill | Round 3 | Round 4 (plain English) |
|---|---|---|---|
| Lint and render checks | 45 and 116 failures | pass | pass |
| Words per sentence, on average | 12.4 | 15.7 | 11.9 |
| Sentences over 25 words | 5% | 13% | 3% |
| Hard part present (expert) | no | yes | yes, taught in full |
| Real code you can run | none | 35 lines, with its output | 40 lines, with its output |
| Factual errors (expert) | 5 | 4 | 2 (every recomputed number matched) |

A blind reader, not told which page was newer, found the round 4 page clearly easier to read than round 3. It had
to reread one sentence per 165 words, against one per 100, and it said the round 4 page taught more. The expert
judged round 4 deeper than round 3.

Known weak spots:

- New material brings new over-strong claims. The last expert check found two errors and some loose statements,
  listed in [`examples/README.md`](skills/ground-up/examples/README.md). Two of them came from plain writing
  itself: an invented simple cause and a dropped condition. The rule written for them ("plain is not looser") has
  not been tested yet.
- Sentences that carry a formula and then keep going are the hardest sentences left. The lint check for them was
  tightened after the last run, so it has not been tested on a full lesson either.
- Figure labels drop under 12px on a phone-width screen.
- Only the perceptron lesson has been rebuilt with the current rules. `deeper on`, `simpler on` and `save state`
  have not been tested end to end.

## Other agents

`SKILL.md` follows the open skill format, so agents such as Codex CLI or Gemini CLI can load it from their skills
folder (see [`INSTALL.md`](INSTALL.md)). Two parts are Claude Code features: the manual-only flag and
`${CLAUDE_SKILL_DIR}`. It has only been tested in Claude Code.

## License

MIT

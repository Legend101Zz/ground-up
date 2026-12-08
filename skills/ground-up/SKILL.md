---
name: ground-up
description: Teach one topic, system, or codebase from first principles as an illustrated HTML lesson for a smart beginner. Manual only.
argument-hint: "<topic | path> [quick]"
disable-model-invocation: true
---

# /ground-up

Target: `$ARGUMENTS`

If the target above is empty, reply only "What should I teach? Give me a concept, a system, or a path to code." and
stop.

This skill is the whole process. Run it directly: do not route through brainstorming, planning, or other process
skills, and ask no questions except for an empty target. Make each judgment call yourself and state it in the plan.
Drawing skills are welcome: if `dataviz` is available, load it before the first chart (its palette and mark rules
apply; this skill's rules win where they differ).

## The reader

A **smart beginner**: zero prior vocabulary, full intelligence. Two duties, both always:

- **Nothing is used before it is explained.** No term, symbol, acronym, or library name before a plain definition.
- **Nothing hard is left out.** The lesson ends at real depth: the actual math, the actual code, the edge cases,
  the places where the simple picture is wrong. When something is hard, add more steps. Never drop the hard
  part.
- **Every sentence is plain English.** Technical words for technical things, everyday words for everything else.
  The reader should understand each sentence the first time they read it.

## Modes

| Target | Mode | Read |
|---|---|---|
| ends with the word `quick` | Same contract, taught in the terminal with ASCII diagrams, no HTML. Drop the word before classifying. | this file |
| a `*.state.md` file | Resume: read it, restate where we were in three lines, continue with the follow-up commands. | this file |
| an existing path (file, folder, repo) | Codebase mode | `references/codebase-mode.md` |
| anything else | Concept mode (ideas, algorithms, protocols, systems) | `references/concept-mode.md` |

Always read `references/teaching-contract.md`, `references/plain-english.md` and `references/diagrams.md` before
writing a lesson.

## Workflow

1. **Classify and size.** Pick the mode. **Cover what the title promises:** every noun in the reader's topic is
   taught to depth on this page, in one lesson of 25–45 minutes. Write a syllabus instead (`concept-mode.md` §1)
   only for a field ("databases") or a large codebase. Never fit a topic on one page by dropping the hard part.
   **Slug:** lowercase words joined by hyphens, from the topic ("perceptrons-loss-surfaces") or, for code, the
   repository name plus the lesson's focus ("express-request-pipeline"). Never from the working directory.
2. **Gather ground truth before writing.** Work in `~/ground-up/work/<slug>/`.
   - Concept: write and run a small script that computes every number the lesson will show; save `truth.json`.
     Check system facts (defaults, message names, versions) against primary sources. Write the claims audit
     (`concept-mode.md` §3): every always / never / only / exactly / first claim, verified in its true scope.
   - Codebase: read the real code and trace one real request or command end to end; run it if you can.
3. **Write the lesson plan** (the outline in `concept-mode.md` §5: hard part, running example, part titles, hero
   picture, predictions, figures). Show it, then continue without waiting.
4. **Build the lesson** from `${CLAUDE_SKILL_DIR}/assets/lesson-template.html`. Copy it to
   `~/ground-up/lessons/<slug>.html` and fill it. Keep its runtime (`GU`), CSS and components (hero, route map,
   `.eq`, `.key`, `.lab`, `.try`, recap cards); add only lesson-specific CSS. The runtime numbers parts and figures
   and builds the route map and glossary; refer to a part or figure with `<a data-ref="its-id"></a>`.
   Write one part at a time. When a part is done, read it again against `references/plain-english.md`, as if you
   were saying it aloud to a friend, and rewrite every sentence you would not say out loud. Then start the next
   part.
5. **Verify, then fix what fails.** Run the two scripts; do not read their source, because each finding names the
   rule and the line. Repeat until both pass, and fix the sentence warnings too (each marks a sentence a reader
   will stumble on):
   - `node "${CLAUDE_SKILL_DIR}/scripts/lint_lesson.mjs" ~/ground-up/lessons/<slug>.html`
   - `node "${CLAUDE_SKILL_DIR}/scripts/render_lesson.mjs" ~/ground-up/lessons/<slug>.html`
     Then Read `contact-sheet.png` and `contact-sheet-dark.png` from the printed folder and look for overlap,
     clipped text, empty or unreadable figures, and figures that do not match the text. Exit code 2 means no
     browser: say so in the summary instead of claiming the render passed.
   - Run the "Build it yourself" program and confirm the page shows its real output.
   - Compare each live readout at its default state with `truth.json`.
   - Answer the five teach-back questions using only the page. Any you cannot answer means a missing step.
   - **Cold read.** Start one fresh subagent with the brief in `references/cold-read.md` and only the lesson's path.
     Fix every undefined term, trust step, and contradiction it reports, then re-run lint and render. The author
     cannot see its own undefined terms: in testing, every lesson that passed lint still had 20 or more.
6. **Deliver.** Open the file (`open` on macOS, `xdg-open` on Linux; skip if `GROUND_UP_NO_OPEN` is set) and print
   the terminal summary below.

```
Lesson:   ~/ground-up/lessons/<slug>.html
The idea: <three plain sentences that use the real terms>
Parts:    01 <idea title> · 02 <idea title> · … (the route map's titles)
Checks:   lint PASS · render PASS (<n> figures, <m> controls exercised) · cold read: <k> items fixed
Opened:   yes | no (GROUND_UP_NO_OPEN is set) | no (<reason>)
Next:     "quiz me" · "deeper on part N" · "simpler on part N" · "save state"
```

Every line reports what actually happened. Write "opened" only after running the open command in this session.

## The teaching contract (short form; full rules with examples in `references/teaching-contract.md`)

1. **Start from the problem.** A concrete situation and a puzzle the reader cannot yet solve. Definitions later.
2. **Reinvent it.** Naive approach → exactly where it fails on a concrete case → smallest fix → next failure. One
   new idea per step. The real technique should feel like the thing the reader would have built.
3. **Concrete before abstract.** Each idea first as a tiny example with real numbers worked by hand, then the
   general statement. One running example for the whole lesson, at two scales: one or two items worked by hand,
   inside a realistic set (15–40 points, a real-sized system) that the figures show.
4. **Define on first use, then use the real word.** `<dfn data-def="one plain sentence">term</dfn>` at the first
   occurrence anywhere on the page (figures and the puzzle included). Afterwards use the proper term.
5. **Explain every symbol.** For each formula (`data-formula` slot): name every symbol, give its shape or
   units, substitute the running example's numbers, show the arithmetic.
6. **No skipped steps.** Never write: simply, obviously, clearly, it turns out, just, magic, under the hood, as you
   know, it can be shown. Write the step. Out of scope? Say so in a "Taken on trust" box.
7. **Analogies come with their breaking point**, in the same `data-analogy` block.
8. **Explain why with a causal chain.** "Because X, Y happens, which forces Z." Restating is not explaining.
9. **Predict before reveal**, at least three times, answers behind a click; each wrong prediction gets the
   specific wrong model that leads there.
10. **Arrive at the real thing.** Full equations, pseudocode, a runnable implementation under about 40 lines with
    no framework, then "Where the simple picture lies": edge cases, limits, what practitioners do differently.
11. **End with compression and a check.** Recap cards (the lesson in five to seven numbered sentences),
    misconceptions with corrections, five teach-back questions (explain, not recall) with hidden model answers,
    what to learn next.
12. **Write plain English** (`references/plain-english.md`). Say each new idea simply first, in everyday words,
    then exactly, with its term and formula. Give each sentence one idea, and vary the length: the page averages
    under 14 words a sentence, with few over 25. A second thought gets its own sentence. Call each thing by one
    name every time. Say literally what happens ("the loss goes down"). Set up a picture word ("bowl") once, with
    a figure, and reuse it. Use only real terms, never a label you made up while working. Plain is not looser:
    keep every condition, and check every "because" in the plain pass like any other claim.

Every number on the page comes from the ground-truth script. Every figure uses the running example's numbers.

## Lesson spine

The spine is the teaching order, invisible to the reader. Each part is a `<section data-spine="role">` holding at
least one `<figure>` or one `data-worked` example, and its `<h2>` names the **idea** the part teaches, like a
chapter of a good article, never the role ("Break it, fix it" fails lint).

| Role (`data-spine`) | What the part does | Heading, for example |
|---|---|---|
| `puzzle` | The job and the question, concretely | "The job: sorting points" |
| `prerequisites` | Optional. Tools are taught just in time as `<h3>Shorthand: …</h3>` where first needed | "Two tools: arrows and shadows" |
| `by-hand` | The mechanism, worked once by hand | "The perceptron: a weighted vote" |
| `break-fix` | One per idea: attempt, failure on the example, the one fix | "Every perceptron is a line" |
| `real-thing` | Full formal version, formula slot, algorithm | "The algorithm, in full" |
| `simple-picture-lies` | Edge cases and limits, each taught | "The wall: what one line can't do" |
| `build-it` | ≤40-line program and its real output | "Build it yourself: forty lines of Python" |
| `check-yourself` | Recap cards, wrong ideas, five questions | "Recap and check yourself" |
| `where-next` | A map of next topics, then sources | "Where to go from here" |

## Look and voice

The page reads like a well-designed explorable article, not a textbook. The template carries the look; the writing
carries the rest (`teaching-contract.md` §14):

- **First screen:** kicker, title, italic subtitle, a lead that says what the reader will see, meta chips, the
  **hero picture** (the lesson's central image from the running example's data), then the route map.
- **Rhythm:** sentences of one idea, paragraphs of one idea (about 40–90 words), the key phrase in `<strong>`, a
  `.key` box ending each part. Plain English often takes more words than dense English. That is fine: keep every
  idea and every step. Formulas sit in `.eq` cards with a one-line plain caption; inline math stays short.
- **Math as text:** `<var>x</var><sub>1</sub>`, `<b class="vec">w</b>`, Unicode (− × · ≤ ‖ Σ). Use KaTeX
  (`\[ … \]`, loaded on demand) only for built-up fractions, sums with limits, roots over expressions, matrices.
- **Figures** are cards: interactive ones are wide `.lab` cards with a title saying what to do, controls, a live
  readout, a legend, and a "Try this" list of two to four experiments.

## Figures (full rules in `references/diagrams.md`)

Choose the visual from the shape of the idea: surface → draggable plot or heat map with contours; parameter →
slider with a live plot and number; process → stepper; parts → box-and-arrow with labelled arrows; actors →
sequence diagram; states → state machine; hierarchy → tree; data changing shape → before/after tables. Hand-written
inline SVG; KaTeX is the only external dependency. Caption = the takeaway as a sentence. At most about nine nodes.
Two views of one thing are linked through one shared state (`data-link`). A toggle between the case that works and
the case that breaks beats two figures. Controls live inside their `<figure>` so the render check can use them.

## Follow-up commands (same session, after a lesson)

- **`quiz me`**: one question per message, then stop and wait. Prefer predict, explain, and apply-to-a-new-case
  over recall. On a wrong answer, do not give the answer: ask a narrower question that exposes the contradiction.
  Explain only after two failed attempts, then retest the same idea from a different angle. Codebase mode: update
  each concept's rating in the journal as results come in (`codebase-mode.md` §6).
- **`deeper on <part>`** / **`simpler on <part>`**: rewrite that part in place in the same file. Deeper
  adds formal depth, proofs, edge cases. Simpler adds steps and worked examples; it never drops the hard part.
  Recompute any new numbers with the truth script, re-run lint and render, then say what changed in 2–4 bullets.
- **`save state`**: write `~/ground-up/lessons/<slug>.state.md`: topic, lesson path, sections covered, quiz
  results per concept (confused / learning / confident), misconceptions seen, open questions, the next step, and
  the line `Resume with: /ground-up ~/ground-up/lessons/<slug>.state.md`.

## Quick mode

Same contract and spine in the terminal. ASCII diagrams with labelled arrows; worked numbers; predictions as
"Predict: …" with the answers collected under "Answers" at the end of the message; teach-back model answers there
too. No HTML, no lint.

## Quality bar

`examples/` holds the best finished lesson from testing. Before building your first figure, read
`examples/README.md` (what to match, and what in the example is wrong), then skim the lesson and match its look,
its depth, its worked arithmetic, its linked figures and its plain sentences. If its topic is yours, build your
own running example and wording; never copy from it.

## Files

- `references/teaching-contract.md`: every rule with a bad and a good example. Read before writing.
- `references/plain-english.md`: how each sentence is written, with before-and-after examples. Read before writing.
- `references/diagrams.md`: shape-to-visual table, SVG rules, stepper / slider / drag / linked-view / contour /
  clickable-code patterns. Read before drawing.
- `references/concept-mode.md`: sizing, the hard part, ground truth, running example, plan outline.
- `references/codebase-mode.md`: reading order, tracing, citations, verified vs inferred, the learning journal.
- `assets/lesson-template.html`: page scaffold, CSS, and the `GU` runtime.
- `references/cold-read.md`: the fresh-reader brief for step 5.
- `scripts/lint_lesson.mjs`, `scripts/render_lesson.mjs`: the checks in step 5.
- `FAILURES.md`: faults seen in reviewed lessons and the rule each produced.

# Research notes (Phase 1, 2026-12-07)

Sources were read as reference only. Patterns were taken; no text was copied.

**Claude Code skills docs** (code.claude.com/docs/en/skills, CLI 2.1.331). Confirmed: `disable-model-invocation: true`
keeps the description out of Claude's context and blocks a model-initiated call unless the user's message contains
`/ground-up`; the command runs directly only when it starts the message; `$ARGUMENTS` is replaced by the typed
arguments (empty string when none); `${CLAUDE_SKILL_DIR}` is substituted in SKILL.md; `-p "/ground-up …"` runs
user-invoked skills headless. No conflict with the brief. Note: `$` followed by a digit in SKILL.md is an argument
placeholder, so SKILL.md avoids it.

| Source | Adopted | Left out |
|---|---|---|
| janestreet `socratic-tutor` | Intent guard (here: the slash command itself is the guard). Quiz: one question per message, then stop. Wrong answer → narrower question that exposes the contradiction; explain only after two failed attempts, then retest from another angle. `save state` resume block. | Diagnostic placement, 0–5 skill map, mastery-gated course. The brief says explain first; questioning is a light layer. |
| ktaletsk `learn-codebase` | Prediction before reveal. Architecture before files. `.claude/learning-journal.md` with confused / learning / confident ratings, updated when quizzed. | Socratic-only teaching, AskUserQuestion menus, interest discovery, spaced-review scheduling. |
| archify.si | Diagram catalogue by question (parts, sequence, lifecycle, data flow, tree, timeline). Validate layout before delivery: text size, overflow, label clearance, checked in a real browser. Optional hand-off of architecture diagrams to Archify when installed. | Typed-JSON diagram sources and the Archify runtime as a dependency; the lesson must work without it. Hand-written figures keep their numbers in one `truth` file instead. |
| wheresryan.sh (Anatomy) | Every rule written from an observed fault, with the fault kept next to the rule (FAILURES.md + "Fault that taught it" lines). Truth first: one script computes every number. Checks the model can read: exit codes, numbers, screenshots, contact sheets, driven by headless Chrome over the DevTools Protocol with no packages. Finished example as the quality bar. Reviewers rebuild and look themselves. | Isometric drawing kit, WebGL, the audit's geometry machinery. |
| nicobailon `visual-explainer` | One claim per figure; the caption states it. Draw the mechanism, not the name; every arrow carries a verb or the thing that crosses it. Steppers for processes. Render, then look at one contact sheet. KaTeX `<` must be `&lt;`. | The kit/register system, slides, video, Pi/MCP integration, "text is caption" (this skill needs worked prose). |
| npm `talk-to-me-in-html` 1.2.0 | Classify the topic by shape before choosing a visual. One idea per section. Prediction checks with immediate reveal. Recap card + say-it-back with hidden model answer. A dependency-free Node lint that says it cannot judge teaching. Analogy → mapping → where it breaks. Ladder of abstraction (concrete instance first, name last). | ADHD hook-first theming, topic-derived palettes, taste vendor files, emoji/em-dash bans, screenshot/video capture. |
| sayed-moin-ahmed `learn-with-claude` | Read the real code first; a generic explanation is the worst output. Stopping rule for reading: happy path traced with no gaps. Captions cite `path` + symbol, never line numbers. | Slide deck mode, spaced-repetition card store inside the skill folder. |
| alexanderop `walkthrough` | Clickable overview diagram: each node opens a panel with file path, symbol, and a short real excerpt. 5–9 concept nodes, not one node per function. | Mermaid from CDN, forced dark mode, delegating all reading to subagents. |

**Deliberately added beyond the sources:** structural slots the linter can count (`data-formula` must hold a
symbols table and a substitution; `data-analogy` must hold its breaking point; `<dfn data-def>` builds the
glossary), and a dependency-free render check that clicks every control and drags every handle to catch dead
controls and broken linked views.

## Plain English (round 4, 2026-12-08)

Read as reference only. Patterns were taken; no text was copied. The rules are in `references/plain-english.md`.

| Source | Adopted | Left out |
|---|---|---|
| JCarterJohnson `unslop-ai-text` (Reddit study of 7,984 posts on spotting AI text) | Readers' top named signs: the dash, "not X, it's Y", even sentence rhythm, the five-paragraph shape, stock words. Fix a dash with a full stop or comma, not a colon. Over-correction (choppy fragments) is its own sign. Count by density, not single hits. | Its voice registers and "pin a speaker" method (a lesson has one register). Its Python scanner. |
| Anthropic prompting guides, Fable 5 and 5.2 | Write for a reader with no context. No made-up labels. Readable beats short. Positive examples beat bans. Hard word caps make prose choppy, so lint uses a page average. Prompt style may carry into output style, so the skill's own text is plain. | Agent-report formatting advice. |
| Arize 2026, Opus 5 vs 5.5 posts | The tics are moves (announcing importance, contrast reframes, signposts, stock metaphors), not words; a phrase list caught 6%. Removed tics come back as others (lists of three, bold-label bullets). | |
| Reinhart et al., PNAS 2025 | Instruction-tuned models overuse nouns made from verbs and "-ing" clauses, and do not reliably imitate a sample style when asked. So the rules are explicit and checked. | |
| ISO 24495-1, GOV.UK, US Plain Language Guidelines, Simple English Wikipedia | One idea per sentence; split over 25 words; explain a specialist term at first use; the same term every time; "simple English is not shorter English". | Simple English Wikipedia's bans on "you" and contractions (a lesson talks to the reader). |
| McNamara et al. 1996, Ozuru et al. 2005, Britton & Gülgöz 1991, Gilabert et al. 2005 | Beginners gain from explicit links: repeat the noun, write the connective, keep one term per thing, old before new; then ask the reader to make one link. | |
| Mayer's multimedia principles | Signaling through content, coherence, pre-training, personalization ("you"). | |

**Tried and left out:** a rare-word check against a frequency list (English Wikipedia top 10,000, MIT). It flagged
real jargon ("parabola", "stochastic") but also "can't", "yourself", "messy" and "downhill", because encyclopedia
text rarely uses them. Too noisy to act on; undefined terms stay with `<dfn>` and the cold reader.

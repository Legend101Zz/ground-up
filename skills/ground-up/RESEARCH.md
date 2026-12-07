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

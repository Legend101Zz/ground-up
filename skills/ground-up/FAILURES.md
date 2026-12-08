# Failures log

Every rule added after the first build is recorded here: the fault seen in a reviewed lesson, then the rule it
produced and where that rule lives. The fault is also quoted next to its rule in the reference file, because a
rule that carries its reason is followed better.

Format: **Fault observed** (lesson, who saw it) → **Rule** (file · section).

## Round 0: baseline (lesson 1 generated without the skill, 2026-12-07)

The brief's rules were written before any lesson existed. The baseline showed which of them a capable model breaks
when left alone; each fault below is covered by a rule from the first build.

- **Figures had no captions** (7 of 15 figures; "Figure 3." paragraphs instead), linter → every `<figure>` has a
  `<figcaption>` over eight words stating the takeaway (diagrams.md · rule 2; lint `figcaption`).
- **116 SVG labels rendered under 12px at 1280px**, render check → author `viewBox` width = display width, font-size
  ≥ 13 (diagrams.md · rule 7; lint + render `svg-text-size`).
- **About 17 terms undefined**, among them classifier, Σ, log, e, curvature, tangent, feature, beginner reader →
  `<dfn data-def>` at first occurrence, checked by position (teaching-contract.md · §4; lint `dfn-first-use`).
- **Gradients used, derivative never taught**, so "the perceptron rule is gradient descent" rested on an asserted
  formula, beginner reader → prerequisites taught with numbers, derivative before gradient (concept-mode.md · §6).
- **No pseudocode, no runnable code**, beginner reader → "The real thing" + "Build it yourself" with real output
  (teaching-contract.md · §10; lint `build-output`).
- **No prediction checks; review questions were recall-style**, linter → ≥ 3 `data-predict`, 5 explain-style
  `data-teachback` (teaching-contract.md · §9, §11).
- **"just" used five times as a step-skipper**, linter → banned words (teaching-contract.md · §6; lint `skipped-step`).
- **Inconsistent counts** ("twenty-two examples" vs twenty in Figure 1), beginner reader → one truth script feeds
  every number (concept-mode.md · §3).

## Round 1: three lessons with the skill, two reviewers each (2026-12-07)

- **20–25 undefined terms per lesson, almost all in sections 5, 6 and 9** (all three beginner readers; lint passed
  every page) → deep sections get no exemption; config names, error codes and API names are terms
  (teaching-contract.md · §4) **and** a cold read by one fresh subagent before delivery (cold-read.md; SKILL.md
  step 5).
- **Operators used undefined: H⁻¹, ᵀ, Hw, log, e, cos θ, max** (perceptron and Kafka beginner readers) → operators
  are symbols (teaching-contract.md · §5) **and** lint `notation` check for 16 operator families.
- **"leader" used for two different things in one section** (Kafka beginner) → one word, one meaning
  (teaching-contract.md · §4).
- **Contents numbered 1–12, headings 1–9; text referred to "section 4b"** (Kafka beginner) → template contents list
  uses each heading's own number; break-fix sections are 4.1, 4.2, … (lesson-template.html; SKILL.md step 4; lint
  `numbering`).
- **Header said every number comes from `truth.py`, a file the reader never sees** (perceptron and Express
  beginners) → never mention work files (teaching-contract.md · §13; lint `work-file`).
- **A paragraph on finding the coordinator brought vocabulary nothing else used; the reader got lost there** (Kafka
  beginner) → scope discipline (teaching-contract.md · §13).
- **About 40 undefined items in the Express lesson, mostly JavaScript features inside code panels; Express itself
  never said to be a library; a `next('route')` demo shown without its code** (Express beginner) → excerpts are
  text, trimmed and glossed; say what the subject is; show every demo's code (codebase-mode.md · §4).
- **"Not linearly separable" claimed for data a line with a bias separates; sign(0) = −1 defined, then score 0
  counted as a mistake; "exactly 5 corrections" true for one visiting order of 24; fixed-order pass called
  stochastic; "first machine that learned"** (perceptron expert) → claims exactly as strong as the evidence
  (teaching-contract.md · §12) **and** a claims audit before building (concept-mode.md · §3; SKILL.md step 2).
- **"Learning is walking downhill" while the lesson's own run raised the perceptron loss on 3 of 5 updates**
  (perceptron expert) → check the headline claim on the running example; its failure leads "Where the simple
  picture lies" (teaching-contract.md · §10).
- **Expert's "missing" list was standard textbook material never mentioned** (subgradients, NP-hardness of the
  mistake count, whitening, convergence rates) (perceptron expert) → coverage check against a named canonical
  reference (teaching-contract.md · §10).
- **Cooperative member said to "commit and revoke" a moving partition; the 4.4.0 client only revokes and rejoins,
  so about 320 messages are redelivered, not 40. A real-broker check matched every assignment but never measured
  duplicates** (Kafka expert) → every actor's behaviour is checked in its own source; a counted cost is simulated
  from the code path and measured, not only the end state (concept-mode.md · §3).
- **KIP-429's "two rolling restarts" repeated, while the 4.4.0 docs say one bounce** (Kafka expert) → design
  documents for *why*, current docs and source for *what happens now* (concept-mode.md · §3).
- **Final handler's status rule simplified to "404, or 500 if an error is pending" (the lesson's own example
  answers 400); a matched layer said to go "straight to" `handle_request`, skipping `process_params`** (Express
  expert) → no silent hops on the traced path; read the decision the lesson promises (codebase-mode.md · §1).
- **Linked data-space and weight-space views moved by dragging only; gradient-descent steppers lived in other
  figures** (my review against the brief) → the linked pair has drag in both views and a stepper that moves both
  (diagrams.md · P4).
- **Near-duplicate figures: perceptron fig 3 repeated fig 1; Kafka's where-next map repeated the list below it**
  (perceptron and Kafka beginners) → one picture, one figure (diagrams.md · rule 13).
- **Contour lines without a legend, an unlabelled axis, a slider labelled `d` for the formula's t_m** (perceptron
  and Kafka beginners) → every axis and encoding labelled in the figure; controls use the text's symbols
  (diagrams.md · rule 14).
- **A diverging path drawn across the axis labels** (my contact-sheet review) → clip data to the plot
  (diagrams.md · rule 15).
- **Lesson sessions read the full lint and render scripts (about 25 KB) before using them** (session logs) → run
  the scripts, do not read their source (SKILL.md step 5).
- **Render check's "after" screenshots showed step 1 again (Next, then Back) and reset buttons were reported dead**
  (beginner readers; baseline render) → after-shot taken at the first change, steppers captured at their last step,
  no-change controls retried after other controls moved the state (render_lesson.mjs).

## Round 2: the three lessons regenerated with the round 1 rules, re-reviewed (2026-12-07)

What the round 1 rules fixed, as seen in round 2: the cooperative-commit error (Kafka) and the separability,
sign(0) and "walking downhill" errors (perceptron) were gone; the final handler's real status rule was taught
(Express); undefined terms fell from about 25 to about 17 (Kafka) and from about 40 to about 25 (Express); the
contents and headings agreed; the perceptron's linked views gained a stepper that moves both.

- **New Kafka errors in new territory: "exactly once" claimed for an external card charge through Kafka
  transactions; a timing race from one broker run presented as client behaviour (600 records from one poll, max
  500); ILLEGAL_GENERATION named for a removed member, which fails the member-id check first** (Kafka expert) →
  guarantees checked against the running example's actual effect; one run is not a guarantee; error codes name the
  check that fires first (teaching-contract.md · §12).
- **New Express errors from describing without dumping: "a route keeps one entry per HTTP method"; "each file
  names its collection `proto`"** (Express expert) → dump every structure you describe, with a second case that
  would break the sentence; check "each file" claims on each file (codebase-mode.md · §2).
- **Three of five Kafka teach-back questions answerable by finding one paragraph** (Kafka clean re-read) → at least
  two questions combine sections or apply to an unseen case (teaching-contract.md · §11).
- **Express "Where next" map repeated the five paragraphs below it, again** (Express beginner) → lint `where-next`
  warning when the map is followed by more than 260 words outside Sources.
- **Two sessions wrote "opened it in your browser" without running any open command** (session logs) → summary
  has an `Opened:` line that reports what happened; "opened" only after the command ran (SKILL.md step 6).
- **The perceptron session named its files `run2-perceptron` after its working folder** (session output) → slug
  rule (SKILL.md step 1).
- **A reviewer's text dump in a shared scratch file was overwritten by a concurrent agent with a copy holding the
  model answers** (Kafka beginner reviewer, reported by itself) → cold-read brief: read directly, write only in
  your own folder (cold-read.md).
- **Render check flagged KaTeX's hidden accessibility markup as overflow** (render runs) → ignore `.katex-mathml`
  (render_lesson.mjs).
- **The perceptron lesson's answer to its own puzzle named a correlate as the cause ("the margin shrinks, so the
  wedge narrows"); a counterfactual shows one update overshooting an unchanged edge causes the jump** (perceptron
  expert) → test every named cause with a counterfactual in the truth script (teaching-contract.md · §8).
- **"Where next" preview called the logistic loss bowl-shaped; on separable data it has no minimum** (perceptron
  expert) → previews are claims and get the same audit (teaching-contract.md · §12).


## Round 3: owner review of the round 2 lesson against the no-skill baseline (2026-12-07)

The owner read both perceptron pages and preferred the no-skill baseline: "damn good", against "can be made better"
for the skill's page. The reviewers had scored the skill page higher on rigor (fewer undefined terms, fewer factual
errors, the hard part present); the owner was judging whether it is a page a person wants to read. Both matter, so
these rules change the look and the shape and keep every rigor rule.

- **The skill page read as a dense textbook: 120–180-word paragraphs, inline KaTeX in most sentences, boxed worked
  examples everywhere; the baseline read as an article with short paragraphs, formula cards and "Key idea" boxes**
  (owner) → voice and rhythm (teaching-contract.md · §14; lint `dense-paragraph`, `key-idea`).
- **Headings named roles ("4.3 · Break it, fix it"); the baseline's named ideas ("Every perceptron is a line")**
  (owner) → idea headings, roles only in `data-spine`, runtime numbering and route map (SKILL.md spine; lint
  `idea-title`, `numbering`).
- **First screen was plain text; the baseline opened on a hero picture of the two linked views and a route map**
  (owner) → hero header with the central picture (template; diagrams.md · rule 17; lint `hero`).
- **Figures were bare panels; the baseline's were titled lab cards with a readout, a legend and "Try this"** (owner)
  → figure anatomy (diagrams.md · rule 16; lint `try-this`).
- **"Perceptrons and loss surfaces" became lesson 1 of 3 under a 20-minute cap, so loss surfaces and gradient
  descent were deferred; the baseline covered the whole arc in 40 minutes** (owner) → cover what the title promises,
  25–45 minutes, syllabus only for a field (SKILL.md step 1; concept-mode.md · §1).
- **A four-apple running example made every figure four dots; the baseline drew twenty points with a Tidy / Messy
  toggle and worked one point by hand** (owner) → one example at two scales, working and breaking variants in one
  figure (concept-mode.md · §4; diagrams.md · P8).
- **Prerequisites front-loaded as "Four small tools"; the baseline taught the dot product as shorthand when it was
  first needed** (owner) → just-in-time `Shorthand:` blocks, prerequisites part optional (concept-mode.md · §6; lint
  spine).
- **The baseline session loaded the `dataviz` skill for its charts; the skill told sessions to load no other
  skills** (session logs) → drawing skills welcome, process skills not (SKILL.md).
- **The new template's `.lab` margin came after `.wide` and cancelled it, so wide figure cards stayed narrow and
  their labels rendered near 8px; the template also turned on smooth scrolling, so the render check dragged handles
  before they had scrolled into place and reported them dead** (round 3 lesson session, reported in its summary) →
  `.lab.wide` rule after `.lab` (lesson-template.html); the render check scrolls instantly (render_lesson.mjs).

- **Expert check of the round 3 perceptron lesson: every recomputed number matched, but four claims were stronger
  than the truth: orthogonal scores called "unrelated", twenty films said to draw twenty lines (17 distinct), a
  textbook chapter credited with hinge loss it does not contain, and a recap that dropped the body's "usually"**
  (expert reviewer) → relationship words, counted coincidences, summaries keep qualifiers, source contents checked
  (teaching-contract.md · §12). Untested: no round after this one.

Round 3 regenerated only the perceptron lesson with these rules. The Kafka and Express lessons were not rebuilt.

## Round 4: plain English (2026-12-08)

The owner asked for lessons in "nice simple language": in-depth and technical, but easy to read. They cited reader
reports that recent models write dense, jargon-heavy text that is tiring to decode. Research notes are in
`RESEARCH.md`; the rules are in `references/plain-english.md`.

- **The round-3 page passed every check yet averaged 15.7 words per sentence (the liked no-skill page: 12.4), with
  13% over 25 words (5%), nested definitions, formulas inside long sentences, and figures of speech the page never
  set up ("fan of flat terraces", "two clamps cross")** (owner request; measured) → plain-english.md; contract rule
  12; lint `sentence-length`, `asides`, `dash`, `plain-word` (fail) and `long-sentence`, `semicolon-chain`,
  `not-x-but-y`, `announce`, `ing-ending`, `choppy` (warn); cold read reports HARD TO READ sentences.
- **The skill's own text used the figures of speech it now forbids ("rungs", "destination", "earns its place"),
  and the contract recommended the announcing opener "Here is the first big idea."** (self-review; Anthropic's
  guides say prompt style can carry into output) → skill text rewritten plainly; §14 opener advice changed.
- **Lint skipped every paragraph after the first formula card in a part, because classes are copied up to parent
  elements** (calibration) → prose checks read each element's own class.

Tested. Micro-test: one Bloom-filter part written five times with the old skill and five with the new. New:
10.3–11.2 words per sentence, 0% over 25 in all five. Old: 12.0–15.1 words, 0–13% over 25. Full run: the
perceptron lesson rebuilt ($16.98, 51 minutes): 11.9 words per sentence, 3% over 25, 1 aside, lint and render
pass. A blind reader, not told which page was newer, found the new page "clearly" easier: one sentence it had to
reread per 165 words, against one per 100. It also said the new page taught more. The expert matched every
recomputed number and judged the new page deeper than round 3, with the hard part taught in full.

- **The reader's hardest remaining sentences carried a formula and then kept going; the run left its
  `maths-in-prose` warnings unfixed** (blind reader) → `maths-in-prose` now also catches formula-plus-more
  sentences and fails above 1 per 1000 words; SKILL.md step 5 says to fix sentence warnings too. Untested.
- **Two of the expert's errors came from plain writing: a tidy invented cause ("morning 1's arrow is long, so the
  rule swings far", though length changes no call) and a dropped condition ("the least curved direction decides
  how many steps", true only for small steps)** (expert reviewer) → "Plain is not looser" (plain-english.md §1;
  contract rule 12). Untested.
- **The round-3 rules for claims held only in part: a recap-style overgeneralization returned ("shrink any reading
  ten times and the least number of updates grows about a hundred times"; humidity ÷10 gives 12 updates, not
  300)** (expert reviewer) → no new rule; the claims audit (concept-mode.md §3) already covers it.

Tried and left out: a rare-word check against a word-frequency list (see RESEARCH.md).

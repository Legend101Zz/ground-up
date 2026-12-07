# Concept mode: teaching an idea or a system

Use for anything that is not a path: a mathematical idea, an algorithm, a protocol, a distributed system.

## 1. Size it honestly

**Cover what the title promises.** The reader named a topic; every noun in it is taught to depth on this page. A
lesson is a 25–45 minute read: roughly 4,000–7,000 words plus figures, as many break-fix parts as the ideas need
(usually four to seven), with optional derivations folded into `details.deep` expanders. Tools the lesson leans on
are taught where first needed, so they do not count against the size.

> **Fault that taught it (owner review, after round 2):** "Perceptrons and loss surfaces" became lesson 1 of 3 under
> a 20-minute cap. The page covered the perceptron and its mistake bound and deferred loss surfaces and gradient
> descent to lessons 2 and 3. The no-skill page covered the whole arc in one 40-minute read, and the owner preferred
> it.

Too big only when the topic is a field ("transformers", "databases", "Kubernetes"), or a codebase whose one
traced path still needs more than about seven parts. Then write a syllabus and build lesson 1:

```
~/ground-up/lessons/<topic-slug>-syllabus.md
1. <lesson title> — after it you can … (prerequisite for 2, 3)
2. …
```

Show the syllabus, then build lesson 1 at full depth. Never fit a big topic on one page by dropping the hard part.

## 2. Find the hard part first

Before planning, write down in one sentence the thing an expert would check the lesson for: the step where
beginners' models go wrong, the edge case practitioners hit, the result that needs real math. The lesson exists
to get the reader there. Put it in the plan; it must appear in "The real thing" or "Where the simple picture lies",
taught with the same care as the easy parts.

## 3. Ground truth before writing

Create `~/ground-up/work/<slug>/` and write a small script (`truth.py` with the standard library, or `truth.mjs`)
that computes **every number the lesson will show**: the running example's values, every intermediate in each
worked example, every step of each stepper, every value a figure draws, and the output of the "Build it yourself"
program. Run it. Save its output as `truth.json`.

- Copy numbers into the page from `truth.json`, never from mental arithmetic.
- Embed the relevant part as `const TRUTH = {...}` in the page so figures draw from the same values.
- When a figure recomputes live (slider, drag), the JS port must reproduce `truth.json` at the default state.
  Check this once in the render pass by reading a live readout and comparing it with `truth.json`.
- Determinism: fixed inputs and seeds. No `Math.random()` on the page.

**Systems and protocols** (a consumer group, a consensus algorithm, a cache): the ground truth is two things.

1. A small simulation of the mechanism with the running example's real sizes (for example 6 partitions,
   3 consumers, one joins), printing the state after each step. The stepper shows exactly these states.
2. Facts checked against primary sources: the specification, official documentation, the design proposal, or the
   source code, with the version they apply to. Defaults, timeouts, message names, and "since version X" claims
   are the facts most often wrong. List the sources in "Where next" under "Sources", and put the version in the
   text when behaviour changed across versions ("since Kafka 3.1 …").

If a fact cannot be checked (no network, no source), say so in a trust box rather than stating it flatly.

**Every actor's behaviour is checked on its own side.** A system lesson says what each component does at each step
(the broker opens the barrier, the client commits, the client revokes). For each such claim, cite the class and
method that does it in the version taught, read in that component's source. Protocol documents say what crosses the
wire; they do not say what a client does before or after sending. When the lesson counts a cost (duplicates,
messages waiting, requests), the simulation must model the code path that produces it, and a real-system check, if
you run one, must measure that cost, not only the end state.

**Design documents describe a plan; current docs and source describe the system.** A KIP, RFC or design note is
cited for *why*; for *what happens now*, check the current documentation or source of the version taught, and say
so when they differ.

> **Fault that taught it (round 1):** the Kafka lesson ran a real 4.4.0 broker and matched every assignment, yet
> claimed a cooperative member "commits and revokes" a moving partition. The 4.4.0 client's
> `ConsumerCoordinator.onJoinComplete` only calls `onPartitionsRevoked` and rejoins; about 320 messages are
> redelivered, not 40. It also repeated KIP-429's "two rolling restarts", while the 4.4.0 docs say one bounce.

**Claims audit.** Before building, list in `~/ground-up/work/<slug>/claims.md` every claim the lesson will make
with *always, never, no … can, only, exactly, guarantees, first*, every default and version, and every named
method. Next to each, write how it was verified: a truth-script check in the field's general setting (not just the
running example's restricted one), or a primary source. Rewrite any claim to its true scope
(`teaching-contract.md` §12).

## 4. Choose the running example

One example, at two scales, used from the first part to "Build it yourself":

- **The hand slice:** one to four items small enough to work by hand with every multiplication shown (one point
  scored, one update applied, one message sent).
- **The realistic set** the figures show: 15–40 points in the plane, a table of a few dozen rows, six partitions and
  three consumers, a real request through real middleware. The hand-slice items are members of it, highlighted in
  the figures, so the reader sees their arithmetic land in the bigger picture.

Where the idea has a case that works and a case that breaks (separable and not, tidy and messy, one consumer and a
rebalance), make both variants of the same set and switch between them with a toggle in the same figure.

> **Fault that taught it (owner review, after round 2):** a running example of four apples made every figure four
> dots and turned the lesson into arithmetic on a toy. The no-skill page used twenty points with a "Tidy / Messy"
> toggle and worked one point by hand; its figures looked like real data and the owner preferred it.

If a later step needs a bigger case (for example to show scaling), grow the same example and say so.

## 5. Plan the ladder

The plan is a short outline, shown before building:

```
Topic:            <one line; every noun in it is covered>
Hard part:        <the sentence from step 2>
Running example:  <hand slice> inside <realistic set>; <the working and the breaking variant>
Hero picture:     <the lesson's central image, drawn from the running example>
Parts:            01 <idea title> (role) · 02 … (the route map, in order)
Prerequisites:    <taught just in time, in part NN: …> <assumed: …>
Ladder:           naive attempt → breaks on <case> → fix; … (one idea per rung)
Predictions:      <three or more moments with a plausible wrong answer>
Figures:          <id, shape, pattern, what it proves>
Real thing:       <equations, pseudocode, the ≤40-line program and its output>
Simple picture lies: <three or more points>
```

## 6. Prerequisites, taught just in time

List every idea the lesson leans on: notation (subscripts, sums, vectors), mathematics (slope, derivative), and
computing (function, loop, process, network message). For each, either teach it in a few sentences with a tiny
example from the running example, or mark it as assumed in the hero's meta line. A reader should never meet a
concept that is neither taught nor marked.

Teach each tool **right before the part that first needs it**, as `<h3>Shorthand: …</h3>` with one worked number,
not in a block at the start. A `data-spine="prerequisites"` part is for the rare tool every part uses.

> **Fault that taught it (owner review, after round 2):** the perceptron lesson opened its second section with
> "Four small tools": vectors, dot products, slopes and a floor, all before the reader knew why. The no-skill page
> introduced the dot product as "shorthand" at the moment it saved writing, and read as a story.

Derivatives and gradients are the common trap: if the lesson uses a gradient, teach the slope of a one-variable
function with numbers first, then partial slopes, then the gradient as the list of partial slopes.

## 7. Write the sections

Follow the spine in SKILL.md. Every `<h2>` names the idea of its part. Notes per role:

- **The puzzle:** the situation, the stakes in numbers, and a question. No terms yet.
- **The smallest version, by hand:** the running example worked completely by hand: every multiplication shown.
- **Break it, fix it:** one `<section data-spine="break-fix">` per rung. Each states the attempt, runs it on the
  example, shows where it fails (a figure or a table), and introduces exactly one fix.
- **The real thing:** formal statement with the formula slot (symbols, shapes, substitution), pseudocode, and how
  each line of pseudocode maps to a rung of the ladder.
- **Where the simple picture lies:** at least three points, each taught: the case, why the simple picture fails
  there (causal chain), and what practitioners do.
- **Build it yourself:** ≤40 lines, no framework, standard library only, run before delivery, with its exact
  printed output shown and tied back to a figure.
- **Check yourself:** recap cards (`ol.recap.compression`, five to seven), the hero picture again with every
  label the lesson taught, misconceptions, five teach-back questions (`ol.quiz`).
- **Where next:** a small map of next topics, each with why it comes next, and the sources.

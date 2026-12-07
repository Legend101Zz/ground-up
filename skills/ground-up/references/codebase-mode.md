# Codebase mode: teaching code

Use when the target is a path: a file, a module, or a whole repository.

## 1. Read before explaining

1. Find the entry points and configuration: `package.json` / `pyproject.toml` / `Cargo.toml` / `go.mod`, the
   `main` or exported module, CLI definitions, server start-up, and the README's first example.
2. Pick **one real request or command** a user of this code would send. Prefer the README's first example.
3. Follow it end to end, opening each function it calls, until the happy path has no gaps: you can name every hop
   from input to output without "probably" or "somehow".
4. Stop reading there. Do not tour framework internals or every file in a folder. A dependency the path calls
   gets one sentence about what it does for this path, unless the lesson cannot be understood without it.

Ready when you can draw the trace with no placeholder boxes. Not ready while you are still hedging.

**No silent hops.** Every function the traced path passes through appears in the trace, even if only as one line
("`process_params` runs `app.param` callbacks here; this app has none; lesson 3 covers them"). Never write
"straight to" when something runs in between. When the real code has more branches than your pseudocode (two exits
to `done`, a HEAD special case), say how many and where.

**Read the decision you promise.** If the lesson's promise depends on a dependency's rule ("where an error lands"
depends on how the final handler picks a status), read that function in the dependency and teach its real rule,
checked by running the edge cases the lesson itself shows.

> **Fault that taught it (round 1):** the Express lesson said the final handler answers "404, or 500 when an error
> is pending"; `finalhandler`'s `getErrorStatusCode` uses `err.status` first, so the lesson's own decode example
> answers 400. It also said a matched layer goes "straight to" `handle_request`, skipping `process_params`, about
> 140 lines on the main path that a reader of `lib/router/index.js` meets immediately.

## 2. Run it when you can

Real data shapes beat described ones. If the code can run locally without credentials or services, write a tiny
driver in `~/ground-up/work/<slug>/` that exercises the traced path and logs the actual objects at each hop
(for example, the request object's relevant fields before and after each middleware). Install dependencies only
inside the work folder or a copy, never globally, and never modify the user's repository except the journal.

If it cannot run, build the sample payloads by reading the code, and label them "constructed from the code, not
captured" in the lesson.

**Dump every structure you describe.** A sentence about the shape of a data structure ("a route keeps one entry
per method") is checked against an actual dump of that structure from a run of the running example, with a second
case that would break the sentence (two handlers on one route, an `.all`). A sentence about "each file" or "every
layer" is checked on each one, not inferred from the two you read first.

> **Fault that taught it (round 2):** the Express lesson said "a route keeps one entry per HTTP method" (its stack
> holds one layer per handler function; methods live in `route.methods`) and "each file names its method
> collection `proto`" (two files do; `application.js` uses `app`). Both came from reading, not dumping.

## 3. Lesson order

Map this onto the spine in SKILL.md. Headings name the idea ("One request, nine hops"), never the role.

| Role | Codebase content |
|---|---|
| `puzzle` | What problem this code solves and for whom, as a concrete situation without its vocabulary |
| `by-hand` | The parts and how they connect: an overview figure of at most nine clickable nodes (diagrams.md, P6); the hero picture is its small version |
| `break-fix` | The design reinvented: the naive structure, where it fails, the structure the code actually uses (labelled as inference where it is your reasoning) |
| `real-thing` | One concrete trace with real data shapes: a stepper through the hops, an actual sample payload at each hop; then the key functions with annotated excerpts |
| `simple-picture-lies` | The non-obvious decisions and gotchas: error paths, ordering rules, mutation, performance traps, version differences |
| `build-it` | A ≤40-line, dependency-free re-implementation of the core mechanism, run, with output; then one small exercise: a change to make in the real code and how to test it |
| `check-yourself`, `where-next` | As in concept mode |

Language and framework features the trace relies on (closures, `this`, prototypes, async/await, decorators) are
taught just in time, as `<h3>Shorthand: …</h3>` right before the first excerpt that uses them.

## 4. Citations

- Cite **file path and symbol** for every claim about the code: `lib/router/index.js` · `proto.handle`. No line
  numbers; they rot on the next commit.
- Excerpts are real code, trimmed with `// …` marking each cut. Never paraphrase code inside a code block.
- **An excerpt is text the reader must read.** Every language feature in an excerpt (`this`, `bind`, `new`,
  `typeof`, `...args`, a regex lookahead, a promise) is either taught in a "Shorthand" block before it, glossed in a
  comment on that line, or cut with `// …`. Trim each excerpt to the lines the lesson explains; a panel excerpt
  is 5–12 lines, not the whole function. Every identifier an excerpt shows (`layerError`, `matchLayer`,
  `handle_error`) is explained the first time it appears, even inside a figure panel.
- **Say what the subject is** in the first two sections: "Express is a library: code you load into your program
  that …". Name the runtime and the tools the trace uses (Node, npm, a test runner) the same way.
- **Show every demo's code.** A behaviour demonstrated on the page (`next('route')`, an OPTIONS request) shows the
  code that produces it and names the function that answers.

> **Fault that taught it (round 1):** the Express lesson's beginner reader scored 5/5 but listed about 40 undefined
> items, most of them JavaScript features inside the clickable code panels (`bind`, `new`, `typeof`, `switch`,
> spread, regex lookaheads). The page never said what Express is, and a `next('route')` demo and an OPTIONS row
> appeared without the code that produced them.
- Name the version or commit you read in the page header (for example `express 4.21.2 @ 1faf228`).

## 5. Verified versus inferred

Separate what the code does (verified by reading or running) from why it was built that way (your inference).

- Verified: "`proto.handle` calls `next()` once per layer until one matches (read in `lib/router/index.js`)."
- Inferred: `<span class="inference">Inference:</span> the stack is an array rather than a tree, probably
  because insertion order is the matching order, which keeps `app.use` predictable.`

Commit messages, issues, and design docs can turn an inference into a cited fact; cite them when you use them.

## 6. Learning journal

Append to `<repo>/.claude/learning-journal.md` (create it if missing; it is the only file you write inside the
repository). Format:

```markdown
## 2026-12-07 · <lesson title>
Lesson: ~/ground-up/lessons/<slug>.html · Commit: <sha>
Covered: <one line per spine section>
| Concept | Rating | Note |
|---|---|---|
| <concept> | learning | taught today, not yet quizzed |
Open questions:
- <question raised by the code that the lesson did not settle>
```

Ratings are `confused`, `learning`, or `confident`. New concepts start at `learning`. After a `quiz me` round,
update the rating per concept: two correct answers from different angles → `confident`; a failed retest →
`confused`. Record the date of each change.

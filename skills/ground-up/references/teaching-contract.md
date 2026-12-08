# The teaching contract (full form)

The reader is a **smart beginner**: zero prior vocabulary, full intelligence. Two duties pull against each other
and both hold:

- **Nothing is used before it is explained.** No term, symbol, library or acronym appears before a plain-words
  definition.
- **Nothing hard is left out.** The lesson ends at real technical depth. When a step is hard, add more steps.
  Never drop the hard part.

Each rule below has a bad and a good example. The examples use topics other than the one you are teaching, so
copy the move, not the content. Rules marked **Fault that taught it** came from a reviewed lesson; see
`FAILURES.md` for the log.

---

## 1. Start from the problem

Open with a concrete situation where the thing is needed and a puzzle the reader cannot yet solve. Definitions
come later, when the reader already wants them.

- **Bad:** "A hash table is a data structure that maps keys to values using a hash function."
- **Good:** "You have 1,000,000 customer records and a phone number. Reading every record to find the match takes
  about a second. The bank wants an answer in a microsecond, a million times faster. Reading less is the only way
  out. But how can you skip records when you don't know where the match is?"

The puzzle must be answerable by the end of the lesson, and the last section must answer it by name.

## 2. Reinvent it

Teach as a sequence of attempts: the most naive approach, exactly where it fails on a concrete case, the smallest
fix, then the next failure. One new idea per step. The real technique should feel like the thing the reader
would have built.

- **Bad:** "TCP uses sequence numbers, acknowledgements, and retransmission timers." (three answers, no questions)
- **Good:** "Attempt 1: send the packets and hope. Packet 3 of 5 is lost; the receiver gets 1, 2, 4, 5 and cannot
  even tell something is missing. Fix: number the packets. Attempt 2: now the receiver sees the gap, but the sender
  still doesn't know. Fix: the receiver replies 'got up to 2'. Attempt 3: what if that reply is lost? …"

Plan the ladder before writing: list each attempt, the concrete input that breaks it, and the fix. If two fixes
arrive in one step, split the step.

## 3. Concrete before abstract, always

Each idea appears first as a tiny example with real numbers worked by hand, then as the general statement. Use
**one running example** for the whole lesson and grow it. Do not switch examples per section; every switch costs
the reader a new setup.

- **Bad:** Section 2 explains compound interest with $100 at 5%; section 4 switches to $2,500 at 7% "for a more
  realistic case".
- **Good:** $100 at 5% throughout. Section 2 works year 1 by hand (100 × 1.05 = 105). Section 4 grows the same
  $100 to 20 years and only then writes \(A = P(1+r)^n\), and the reader checks it against the year-1 number they
  already computed.

Every number shown must come from the ground-truth script (`concept-mode.md`), not from mental arithmetic.

## 4. Define on first use, then use the real word

Wrap each new term in `<dfn data-def="one plain sentence">term</dfn>` in the sentence that introduces it. After
that, use the proper term, because the reader needs the vocabulary to read papers and code afterwards. Avoiding
the real term is as bad as using it undefined.

- **Bad (undefined):** "The resolver then queries the authoritative server." (neither term defined)
- **Bad (avoided):** after defining "resolver", the lesson keeps saying "the helper computer that looks things up".
- **Good:** "Your laptop asks a <dfn data-def="A server that finds the answer to a DNS question on your behalf by
  asking other servers.">resolver</dfn>, a server whose whole job is to chase the answer for you. … The resolver
  now has the address."

The first occurrence of the term anywhere in the page, including figure labels, captions and the puzzle, must be
the `<dfn>`. Only the page title and subtitle are exempt. If the puzzle needs the idea, describe it in plain words
and introduce the term later. Symbols count too: the first time \(w\) appears, say what it is.

Prerequisite vocabulary also counts: "vector", "function", "thread", "HTTP", "callback". If the lesson uses it,
define it in a "Shorthand" block right before its first use (§14) or mark it as assumed.

**The deep sections get no exemption.** "The real thing", "Where the simple picture lies" and "Where next" are where
undefined terms hide. A term in "Where next" gets a one-clause gloss ("Kafka Streams, a library that …"). Config
names, error codes and API names (`session.timeout.ms`, `REBALANCE_IN_PROGRESS`, `onPartitionsRevoked`) are terms
too: say what each is the first time.

> **Fault that taught it (round 1):** all three lessons defined their early vocabulary carefully, then the beginner
> reader found 20–25 undefined terms each, almost all in sections 5, 6 and 9: "second partial slopes", Hw, H⁻¹,
> log, e, "stochastic", "batch" in the perceptron lesson; "producer", "idempotent", "KRaft", "member epoch" in the
> Kafka lesson.

**One word, one meaning.** When the field uses one word for two things (a partition's *leader* broker and a
group's *leader* member), name the collision explicitly the second time, or avoid the second sense.

> **Fault that taught it (round 1):** the Kafka lesson used "leader" for both in one section and lost the reader.

## 5. Explain every symbol

For each formula: name every symbol, give its shape or units, then substitute the running example's numbers and
show the arithmetic. Use the formula slot (`data-formula`) from the template; the linter checks that it holds a
symbols table and a substitution.

- **Bad:** "\(v = d/t\), so the speed follows."
- **Good:**
  - \(v\): speed, metres per second. \(d\): distance, metres. \(t\): time, seconds.
  - Running example: the train covers \(d = 1200\) m in \(t = 80\) s, so \(v = 1200 / 80 = 15\) m/s.

Vectors and matrices get their shape (\(\mathbf{x} \in \mathbb{R}^2\), "a list of 2 numbers"). Sums get written
out for the running example before the \(\sum\) appears.

**Operators are symbols.** log, e and exp, ∇, ᵀ, ⁻¹, a matrix times a vector, min / max / argmin, |·| on a single
number, ‖·‖, Σ, ∂, cos, mod, O(·): each is defined the first time it appears, with a two-number example if it is
new, in the formula's symbols table or in a `<dfn data-def>` whose definition contains the symbol. The linter's
`notation` check enforces this.

> **Fault that taught it (round 1):** the perceptron lesson introduced the Hessian with ᵀ, Hw, "diagonal entry" and
> eigenvalues in two sentences, and used H⁻¹, log, e and cos θ without a word; the beginner reader could reproduce
> the numbers but not say what they meant.

## 6. No skipped steps

These words mark a step that was skipped: **simply, obviously, clearly, it turns out, just, magic, under the
hood, as you know, it can be shown**. Replace each with the step itself. The linter rejects them in body text and
code comments.

- **Bad:** "It can be shown that the average lookup takes constant time."
- **Good:** "With 1,000 buckets and 700 keys, the average bucket holds 700 / 1000 = 0.7 keys, so a lookup checks
  under one key on average, no matter how many keys there are, as long as buckets grow with keys."

If a step really is out of scope, say so explicitly in a trust box:
`<aside class="trust"><b>Taken on trust:</b> … why it is out of scope … where to read the proof.</aside>`
A trust box is honest; a hidden skip is not.

## 7. Analogies come with their breaking point

An analogy may open an idea. It must be followed, inside the same `data-analogy` block, by where it stops being
true. A taught analogy that silently breaks creates confident misunderstanding.

- **Bad:** "Think of RAM as a desk and the disk as a filing cabinet." (end of analogy)
- **Good:** the same sentence, then `<p class="breaks">Where it breaks: a desk keeps your papers when you leave;
  RAM loses everything the moment power is cut, which is why programs must save to disk.</p>`

Do not introduce an analogy outside a `data-analogy` block. Prefer a concrete example over an analogy whenever
the real thing can be shown directly.

## 8. Explain why with a causal chain

"Because X, Y happens, which forces Z" is an explanation. Restating the claim in other words is not.

- **Bad:** "Binary search is fast because it is logarithmic, which makes it efficient."
- **Good:** "Each comparison rules out half of the remaining items. Because halving 1,000,000 twenty times leaves
  one item (2^20 = 1,048,576), twenty comparisons are always enough."

Test: delete the word "because" and see if anything is left that the reader didn't already know.

**Test the cause with a counterfactual.** When the lesson names a cause for a result on the running example
(especially the answer to the puzzle), change only that cause in the truth script and check the result follows;
then find a case where the cause moves and the result does not. If either check fails, the named cause is a
correlate: name the real mechanism, and say what the correlate does explain.

> **Fault that taught it (round 2):** the perceptron lesson answered its own puzzle ("softening one apple costs 11
> extra updates") with "because the margin shrinks and the wedge narrows". The expert reviewer's counterfactual
> showed the jump comes from one update overshooting an edge that never moved; the margin explains only the
> ceiling, and the lesson's own slider has a smaller margin with fewer updates.

## 9. Predict before reveal

At least three times per lesson, ask the reader to predict an outcome before showing it, with the answer hidden
behind a click (`data-predict` with a `<details>`). Pick moments where a plausible wrong answer exists. For each
wrong answer you expect, explain **the specific wrong model that leads there**.

- **Bad:** "Predict: will it work? (Reveal: yes.)"
- **Good:** "Predict: we double the table to 2,000 buckets. Does the average lookup cost halve? (Reveal: it drops
  from 0.7 to 0.35 keys checked, but a lookup still costs one hash plus one bucket visit, so it is not twice as
  fast. If you said 'twice as fast', you were counting only the key checks and forgetting the fixed cost of
  hashing.)"

## 10. Arrive at the real thing

The second half states the full formal version: the actual equations, the algorithm as pseudocode, and a runnable
implementation under about 40 lines with no framework, run once before delivery with its real output shown. Then
the section "Where the simple picture lies": edge cases, limits, and what practitioners do differently.

- **Bad:** the lesson stops at the intuition and says "real systems use more advanced techniques".
- **Good:** the same lesson ends with the exact update rule, a 30-line implementation whose printed output matches
  the numbers in the figures, and three named places where the simple picture is wrong, each with what
  practitioners actually do.

"Where the simple picture lies" names the hard part an expert would check for. Ask: "what would an expert say this
lesson left out?" and put the answer here, taught, not listed.

**Coverage check.** Name the canonical reference for the topic (a textbook chapter, the specification, the design
proposal, the source file) and list its key results. Each one is either taught, or listed in "Where next" with one
line saying what it adds and why it was deferred.

> **Fault that taught it (round 1):** the perceptron expert's "missing" list was all standard textbook material the
> lesson never mentioned: subgradients, why minimising the mistake count is computationally hard, whitening as the
> real fix for a tilted bowl, convergence rates. None needed teaching in full; each needed a line.

**Check the headline against the running example.** Run the lesson's own headline claim ("learning is walking
downhill") on the running example in the truth script. Where it fails on the example, that failure is the first
item in "Where the simple picture lies".

> **Fault that taught it (round 1):** the perceptron lesson said each update is "one downhill step", but its own
> run's total perceptron loss went 0, 10, 2, 3, 4, 0: it rose on three of five updates.

## 11. End with compression and a check

1. A one-paragraph version of the whole idea that uses the real vocabulary.
2. Common misconceptions, each with its correction and the wrong model behind it.
3. Five teach-back questions (explain, not recall), each with a hidden model answer written from the lesson only.
4. Where next: what to learn next and why, as a small map.

- **Bad teach-back:** "What is the time complexity of binary search?" (recall)
- **Good teach-back:** "Your friend sorts a list once and then searches it 10 times. Another friend never sorts
  and scans each time. For a list of 1,000,000, who does less work, and what number decides it?" (explain + apply)

Every teach-back question must be answerable from the page alone. Before delivery, answer each one yourself
using only the page; if you need outside knowledge, the page is missing a step.

At least two of the five combine ideas from two different sections or apply the idea to a case the page never
shows (a different number of members, a changed input, a fourth layer). A question whose answer sits in one
paragraph tests finding, not understanding.

> **Fault that taught it (round 2):** a clean re-read of the Kafka lesson scored 5/5 and still reported that three
> of the five questions were "close to restatements of single passages".

## 12. Claims are exactly as strong as the evidence

Audit every claim before delivery: every sentence with *always, never, no … can, only, exactly, guarantees,
first*; every default, timeout, version, and error name; every named method. For each:

- **State the setting.** A definition or impossibility proved in the lesson's restricted setting (lines through the
  origin, one partition, no bias, Express 4) says so in the same sentence. Check it in the field's general setting
  in the truth script before writing "no … can".
- **Fix the boundary cases once.** Ties, zero, empty input, equality: state the convention once and use it
  everywhere, including the code and the worked examples.
- **Name what a result depends on.** A count that depends on visiting order, a seed, timing, or tie-breaking says
  so ("5 updates in the order A, B, C, D; other orders take 2 or 4").
- **Never conflate a bound with an actual.** "The guarantee grows 4×; the actual run went from 5 to 11 updates."
- **Named methods match their standard definition** (check one source); history and superlatives ("the first …")
  are sourced or softened ("one of the first").

- **Check every guarantee against the running example's actual effect.** A guarantee has a scope ("exactly once"
  covers writes back into Kafka, not a card charge made through an outside service). If the running example's
  effect lies outside that scope, say what does cover it.
- **A result seen in one real run is not a guarantee.** If it depends on timing, batch sizes, or limits
  (`max.poll.records`), say "in this run" and name the race.
- **Error codes and rejections name the check that fires first** in the source, in order (a removed member fails
  the member-id check before the generation check).
- **Previews are claims.** A sentence in "Where next" about what a later topic shows ("the logistic loss is a
  bowl") gets the same audit as the lesson body. *Fault (round 2): the perceptron lesson's preview called the
  logistic loss bowl-shaped; on the lesson's own separable data it has no lowest point.*
- **Words for relationships are technical.** Orthogonal, uncorrelated, independent and unrelated are four different
  claims; write the one the truth script computed (a zero dot product makes two columns orthogonal, not unrelated).
- **Counts of things come from the script, coincidences included.** "Twenty items draw twenty lines" is a count;
  compute how many are distinct (two items can share a line, a key, a partition) before writing it.
- **Summaries keep the body's qualifiers.** A recap card, key-idea box or caption that compresses a sentence keeps
  its "usually", "in this run" and "without a bias".
- **Source claims are checked against the source's contents.** "Chapter 9 covers X" is read off the table of
  contents or index, not recalled.

> **Fault that taught it (round 3):** the regenerated perceptron lesson's numbers all matched an expert's
> recomputation, yet it said Ada's score "tells you nothing" about Ben's (the columns are orthogonal; their
> correlation is +0.11), that twenty films draw twenty lines in weight space (17 are distinct), that a textbook's
> chapter 9 covers hinge loss (it first appears in §12.3), and its recap dropped the body's "usually".

> **Fault that taught it (round 2):** the regenerated Kafka lesson fixed round 1's errors but claimed Kafka
> transactions make an external billing charge exactly-once, presented a timing race from one broker run (600
> duplicates in one poll, when one poll returns at most 500 records) as what the client does, and named
> ILLEGAL_GENERATION for a removed member, which gets UNKNOWN_MEMBER_ID first.

> **Fault that taught it (round 1):** the perceptron lesson called relabelled data "not linearly separable" when a
> line with a bias separates it (true only for lines through the origin); defined sign(0) = −1 and then counted a
> score of 0 as a mistake; said "exactly 5 corrections" when 8 of 24 visiting orders need 2; called a fixed-order
> pass "stochastic"; and called the 1958 perceptron "the first machine that learned from examples".

## 13. Scope discipline

Teach what the puzzle needs. A detail that would bring vocabulary the rest of the lesson never uses is cut, or moved
to "Where next" as one line. Never mention work files the reader cannot see (`truth.py`, `truth.json`); describe
the check in words or show the code.

> **Fault that taught it (round 1):** the Kafka lesson spent a paragraph of section 5 on finding the coordinator
> (`__consumer_offsets`, partition leadership, 32-bit hash wrapping); the beginner reader got lost hardest there,
> and nothing later used it.

---

## Writing style that serves the contract

Sentence-level rules, with before-and-after examples and the lint checks that enforce them, are in
`plain-english.md`. Read it before writing. In short:

- Each new idea is said simply first, in everyday words, then exactly, with its term and formula.
- One idea per sentence: an average under 14 words, at most 8% over 25 (lint fails the page otherwise).
  Paragraphs of 1–4 sentences. Present tense, active voice.
- Headings say what the section shows ("A single number can't separate these points"), not the topic name.
- Numbers keep their units every time.
- One term per concept. Do not alternate synonyms ("weights", "parameters", "coefficients") for one thing;
  if the field uses several names, define them once in one sentence and pick one.

## 14. Voice and rhythm: an article, not a textbook

The contract decides what is on the page; this decides whether anyone reads it. A beginner reads on when each part
opens with something they can see, makes one move, and closes on a sentence they can keep.

- **Open each part with a plain sentence about something the reader can see.** "Start with a task." "Look at
  film 10." Then the picture or the number, then the term. A sentence that only announces ("Here is the first big
  idea.") makes the reader wait; say the idea instead.
- **One idea per paragraph**, about 40–90 words, with the idea's key phrase in `<strong>`. Lint warns over 120.
- **Close each part with a `.key` box**: the part's idea in one to three sentences, in the real vocabulary.
- **Formulas live in `.eq` cards** with a `<small>` line saying what the formula means in words. Inline math stays to
  a symbol or a short product; an arithmetic chain longer than one line goes in a card.
- **Worked arithmetic is short and visible.** One hand-sized case per idea, laid out as an `.eq` chain or a small
  table, not a numbered wall of steps. If a derivation runs past six lines, keep its conclusion in the text and put
  the lines in a `details.deep` expander titled with what it proves.
- **Headings name ideas**, like chapter titles you would want to read: "Every perceptron is a line", "Flip the
  picture: weight space", "The wall: what one line can't do".
- **Interactive figures invite**: a title that says what to do ("Steer the line"), and a "Try this" list where each
  item is an action and what to notice ("Drag the dot into the green wedge: every point turns correct").

Bad (dense, front-loaded, textbook): a section titled "What you need first" that opens "Four small tools carry the
whole lesson", then 600 words of vectors, norms and the triangle inequality before the reader knows why.

Good (the same content, just in time): part 2 builds the perceptron with one worked score; when the sum
`w₁x₁ + w₂x₂` gets tiring, an `<h3>Shorthand: vectors and the dot product</h3>` introduces the dot product in two
paragraphs and one `.eq` card, and part 3 uses it at once to show the decision line.

> **Fault that taught it (owner review, after round 2):** the owner read both perceptron pages and called the
> no-skill page "damn good" and the skill page the one that "can be made better". The skill page was correct and
> deeper, but it read as a dense textbook: 120–180-word paragraphs, inline KaTeX in most sentences, four boxed
> worked examples per section, headings like "4.3 · Break it, fix it", and a first screen of plain text. The no-skill
> page had a hero picture, a route map, named parts, short paragraphs, formula cards, wide lab figures with "Try
> this" lists, and recap cards. Rule §14 and the new template carry that look; every rule above still applies.

# Plain English: how each sentence is written

The reader should understand every sentence the first time they read it. The ideas stay hard. The words and the
sentences do not.

A reader who has to read a sentence twice gets tired, and after a few pages they stop. Readers of recent AI models
report exactly this. The text is correct, but it is dense, full of jargon, and uses ordinary words in odd ways, so
each sentence takes work to decode. Being readable and being short are different things, and readability matters
more. Plain English often takes more words than dense English. That is fine: keep every idea and every step.

**The one rule: technical words for technical things, everyday words for everything else.**

Read this file before writing the lesson. When a part is done, check it against this file before you start the
next part.

## 1. Say it simply, then say it exactly

Every new idea gets two passes, in this order:

1. **The plain pass.** One to three sentences in everyday words, about the running example. A bright
   twelve-year-old could follow them. No new term yet.
2. **The exact pass.** The same idea with its real name (`<dfn>`), its symbols and its formula.

Keep both on the page. The plain pass is the meaning. The exact pass gives that meaning a name and a precise form.

> Plain: Ada's score and Ben's score each get a weight. Multiply each score by its weight and add the two. If the
> total is above zero, the machine says "you will like it".
>
> Exact: this machine is a perceptron. Its vote is z = w · x, and it predicts the sign of z.

**Plain is not looser.** Short sentences tempt you to drop conditions and to invent tidy causes. Both are errors.

- **Keep every condition.** If a claim holds only sometimes, the condition gets its own sentence: "This holds when
  the step is small. With a larger step, the other direction sets the count."
- **The plain pass must be true.** A "because" in the plain pass is a causal claim like any other. Check it against
  the numbers and against the lesson's own rules before you write it.

> **Fault that taught it (expert review, round 4):** the first plain-English lesson was clearer and deeper than
> round 3, but two of its errors came from plain writing itself. It explained a bad update by saying morning 1's
> arrow was "long", although the lesson's own rule says an arrow's length changes no call. And it wrote "the least
> curved direction decides how many steps", which is true only for small steps; the older lesson had stated the
> condition.

"Explain it like I'm five" means "explain it to someone outside the field". It does not mean talking down. The
reader is smart. They just do not know the words yet. Talk to them as "you".

## 2. Sentences

- **One idea per sentence.** When a sentence joins two claims with "and", "so", "while" or a semicolon, split it
  into two sentences.
- **Most sentences are 8 to 20 words, and the length varies.** Mix short and medium sentences. A page of very
  short sentences reads as choppy, and it tires the reader as much as long ones do. Lint checks the page as a
  whole: an average under 14 words, and at most 8% of sentences over 25. The no-skill page the owner liked
  averaged 12.4.
- **Start with who or what acts, then the verb.** "The perceptron adds the two scores." The verb comes within the
  first eight words or so.
- **Use a verb for each action.** "When the weights change", not "upon modification of the weights".
- **Put old information first and new information last.** Start from something the reader already has. End on
  the new thing, where the sentence puts its stress.
- **End the sentence on its fact.** "The step is small, so the loss goes down." Not "The step is small, ensuring
  the loss goes down." A consequence gets its own clause with "so", or its own sentence.
- **A formula gets its own sentence or its own `.eq` card.** A chain of arithmetic goes in an `.eq` card. The
  sentence around it says what the result means in words. A blind reader of the round-4 lesson found sentences
  that carry a formula and then keep going to be the hardest ones left.
- **A second thought gets its own sentence.** Use full stops and commas, not dashes. Brackets are for a unit, a
  symbol's name ("γ (gamma)") or a coordinate, not for an extra idea.

## 3. Words

- **Use the everyday word when it says the same thing.** use, help, show, about, start, before, many. Lint fails
  a page with the worst formal and stock words. When it does, rewrite what the sentence means. Do not swap in
  a different fancy word.
- **Use only real terms.** Never use a label you made up while working ("the replay-path fix", "the wedge
  trick"). If a thing needs a name, give it in a full sentence before first use, or use the field's real term.
- **A technical word is defined once, then used every time.** Define it with `<dfn data-def>` at first use.
  After that, call the thing by that name and no other. A reader who meets "the loss", "the cost", "the error"
  and "the penalty" thinks they are four different things.
- **Ordinary words keep their ordinary meaning.** When a common word has a special meaning in this field
  ("margin", "weight", "loss", "commit", "partition"), define it like a technical word.
- **Say literally what happens.** "The loss goes down." "The line turns." "The step goes past the lowest point."
  Each figure of speech is one more thing the reader has to translate.
- **A picture word is set up once, then reused.** If the lesson calls the loss surface "a bowl", introduce the
  bowl with a figure, then keep calling it a bowl. Do not add a new image in passing. Two images for one thing
  are worse than none.
- **Only people and programs act on purpose.** "The learner needs a small step." Not "the bowl wants a small
  step" or "the data insists".
- **Let the content show what matters.** Do not call an idea elegant, powerful or beautiful. Show what it does.

## 4. Paragraphs and flow

Beginners understand more when the links between sentences are written out. Experts can fill a missing link from
what they know. Beginners cannot, so for them an unwritten link is a missing step.

- **The first sentence says what the paragraph is about**, in plain words.
- **Each sentence shares a word with the one before it**, or links to it with so, but, because, then, for
  example, this means.
- **Repeat the noun instead of "it" or "this"** whenever the reader could pick the wrong thing.
- **Give the reason with "because" or "so".** A claim without its reason is a step taken on trust.
- **Each paragraph adds something new.** Restating the last paragraph in other words only adds length.
- **After closing the gaps, ask the reader to take one step themselves.** A prediction or a "why?" question keeps
  them thinking. The lesson's predictions and teach-back questions do this.
- **End a part on its `.key` box**, said once, in plain words plus the real terms.

## 5. Moves that make text tiring

Readers name these moves when they say AI text is hard work. A study of hand-marked Opus 5 posts found that a
phrase list caught only 6% of them, because they are moves, not words. When a model drops one, it tends to pick
up another. So learn the moves, and use the plain form on the right.

| Move | Example | Plain form |
|---|---|---|
| Announcing importance | "Here's the key insight: the step size matters." | "The step size sets how fast the loss falls." Delete the announcement and reread: nothing is lost. |
| Denying first, then asserting | "The margin isn't a detail; it's the whole story." | "The margin sets the number of updates." Mention a wrong idea only when a beginner would really believe it. |
| A colon before a reveal | "The result: it never settles." | "The steps never settle." Use a colon only before a list or an example. |
| A tacked-on "-ing" ending | "The rule moves the line, making every film right." | "The rule moves the line. Now every film is right." |
| Fragments for effect | "Three updates. Done. Every film right." | "After three updates, every film is right." |
| Lists of three for rhythm | "fast, simple and powerful" | The one property that matters, with its number. List as many items as there are. |
| A one-line paragraph that only restates | "And that changes everything." | Cut it. End the paragraph on its last fact. |
| Talking about the text | "In this section we will explore the margin." | Start with the margin. |
| Bold label, then colon, in running text | "**Why it works:** the steps…" | A normal sentence. |
| Stacked hedges | "this may potentially suggest" | "this suggests", or give the evidence. |

## 6. Before and after

All from the round-3 perceptron lesson, which passed every other check.

**A packed sentence (43 words).**
Before: "The mistake count is a fan of flat terraces radiating from the origin, so its slope is zero almost everywhere;
the perceptron loss is a valley of tilted planes whose floor is the wedge, so its slope points a learner toward
good rules."
After: "The mistake count is made of flat steps. On a flat step the slope is zero, so it gives the learner no
direction. The perceptron loss is made of tilted planes instead. They slope down into the wedge of good rules. So
its slope tells the learner which way to move."

**A definition nested inside itself.**
Before: "The margin γ (gamma) is the widest gap a perfect line can leave: among lines through the origin that get
every film right, take the one whose closest film is farthest away; γ is that distance."
After: "Take a line that gets every film right. Find the film closest to it. That distance is the line's gap. Now
try every such line and keep the one with the biggest gap. That biggest gap is the margin, written γ (gamma)."

**A formula inside a long sentence (49 words).**
Before: "Why the gradient points uphill: for a small step d = (d1, d2), the loss changes by about −6d1 + 8d2 = ∇L · d,
because each slope is the change per unit step along its own weight, and on a tilted plane the two changes add."
After: "Why does the gradient point uphill? Take a small step d. Each slope says how much the loss changes for
each unit you move along its weight. On a tilted plane, the two changes add up." Then an `.eq` card:
change ≈ −6 d₁ + 8 d₂ = ∇L · d.

**Figures of speech in place of the facts.**
Before: "The perceptron jumps a fixed stride of length ‖x‖ chosen by the film, not by the slope, so it can leap
clean over the valley; and it follows one film's tilt, not the whole ground's."
After: "Each perceptron step has length ‖x‖, the length of one film's arrow. The slope does not set the step size,
so a step can go right past the lowest point. Each step also looks at one film only. The slope of the total loss
looks at all twenty."

**A recap that packs seven ideas into one line.**
Before: "A downhill step on one film can raise the total; the perceptron loss is lowest at the useless rule; messy
data never settle; real lines need a bias; smooth losses punish or never bottom out; tilted bowls need whitening;
and one line can't learn 'the critics agree'."
After: seven recap cards, each one full sentence with its reason.

## 7. How it is checked

You cannot judge your own sentences reliably. In one study a strong model judging wordy text agreed with human
readers no better than chance. So the checks are a script and a fresh reader.

- **Lint** (`lint_lesson.mjs`) fails the page on: an average over 14 words per sentence or more than 8% over 25
  (`sentence-length`); more than 6 bracketed asides per 1000 words (`asides`); any dash in prose (`dash`); a
  formal or stock word that has a plain equivalent (`plain-word`); more than one sentence per 1000 words that
  carries a formula plus more (`maths-in-prose`). It warns on each sentence over 30 words, on choppy pages,
  semicolon chains, "not X, it's Y", announced importance and tacked-on "-ing" endings. Fix the warnings too:
  each one marks a sentence a reader will stumble on.
- **The cold reader** lists every sentence it had to read twice, and why (`cold-read.md`). Fix each one, and fix
  the cause everywhere it occurs.
- **Your own pass** comes before both. Read each finished part as if you were saying it aloud to a friend across
  a table. Rewrite any sentence you would not say out loud.

Lint can count words. It cannot tell whether a word is used in an odd sense, whether two names mean one thing, or
whether a paragraph says nothing. The cold reader catches those.

## Sources

- Plain-language standards: ISO 24495-1:2023 (readers can find, understand and use the text, judged by readers,
  not formulas); GOV.UK content design (split sentences over 25 words; explain a specialist term at first use);
  US Federal Plain Language Guidelines (one idea per sentence; the same term every time); Simple English
  Wikipedia ("Simple English is not shorter English"; at most one subordinate clause per sentence).
- Cohesion for beginners: McNamara, Kintsch, Songer & Kintsch 1996 and Ozuru et al. 2005 (explicit links help
  low-knowledge readers); Britton & Gülgöz 1991 (same term for the same thing, old term first: recall rose and
  readers' concept maps matched the experts'); Gilabert et al. 2005 (then prompt the reader to make a link).
- Multimedia learning: Mayer's signaling, coherence, pre-training and personalization principles.
- Model prose: Reinhart et al., PNAS 2025 (instruction-tuned models use 1.5–2× the human rate of nouns made from
  verbs, and 2–5× the rate of "-ing" clauses); Arize 2026 (tics are moves; a phrase list caught 6%); Anthropic's
  prompting guides for Fable 5 and 5.2 (write for a reader with no context; no made-up labels; hard word caps
  make prose choppy).

> **Fault that taught it (owner review, after round 3):** the owner asked for lessons in "nice simple language",
> citing reader reports that recent models write dense, jargon-heavy text that is tiring to decode. Measured
> against the no-skill page the owner liked, the round-3 skill page averaged 15.7 words per sentence against 12.4,
> had 13% of sentences over 25 words against 5%, and packed figures of speech ("fan of flat terraces", "two clamps
> cross", "leap clean over the valley") and nested definitions into single sentences. It had passed every check,
> because no check looked at sentences.

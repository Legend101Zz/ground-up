# Examples

`perceptrons-loss-surfaces.html` is the best finished lesson from testing (round 4, built by `/ground-up
perceptrons and loss surfaces: why geometry drives learning`). Its running example is twenty mornings at a weather
station: pressure drop, humidity rise, then rain or dry. It passed lint and render when it was built. An expert
recomputed every key number and all matched, judged it deeper than the round-3 lesson, and found the hard part
(Novikoff's bound, proved and checked on the real run) taught in full. A blind reader found it clearly easier to
read than round 3.

## What to match

- **The sentences.** About 12 words on average, one idea each. Find the margin part ("The gap between the groups
  sets a ceiling"): it says the idea in plain words first ("picture the rain mornings and the dry mornings as two
  groups"), then builds the exact definition one short sentence at a time. A blind reader read that definition
  once; the older lesson's one-sentence version took three reads.
- **The first screen:** title, italic subtitle, a lead that says what the reader will be able to do, the hero pair
  (the mornings as dots and a line; the loss surface with the learner's path), and the route map of 14 parts.
- **One running example at two scales:** twenty mornings, a few worked by hand, a Tidy / Messy toggle, and an
  hPa / kPa switch that shows units changing the speed of learning.
- **The linked pair** (Part 05): drag in data space or in weight space, or press "Next update", and both move.
- **Depth:** the distance-to-the-line proof, Novikoff's bound with all three inequalities checked on the run, a
  proven floor of 56 updates in kPa, convexity, curvature and the step-size limit, an XOR proof by midpoints, and
  a 40-line program with its real output.

## What is wrong in it (do not copy)

The expert's two errors:

1. Part 11 explains the first update's jump in loss (0 → 121) by morning 1's arrow being "long, 5 units". From the
   blank rule, the new rule is morning 1's arrow, and the lesson's own rule says length changes no call. The
   rule (0.3, −0.4) gets the same 10 mornings wrong.
2. "Shrink any reading ten times and the least possible number of updates grows about a hundred times" is false.
   For humidity ÷ 10, the order 1–20 takes 12 updates, not about 300.

Also loose:
- "Each update jumps straight across the line of the morning it fixes": the jump is at right angles to that
  line, but it need not cross it.
- "The least curved direction decides how many steps" is true only for small steps (η below about 0.066). At
  η = 0.08 the other direction decides. The rule is: the factor closest to ±1 decides.
- The proven floor of 56 updates is a floor; the true minimum lies between 56 and 58. A ceiling of 78 does not
  "match" it.
- Hinge loss plus a penalty finds the widest-gap line only in the hard-margin limit.

Two ideas from the round-3 lesson that this one dropped and should have kept:
- why the perceptron's step size makes no difference when it starts from zero;
- that on messy data the useless rule (0, 0) is the only lowest point of the perceptron loss.

Today's lint fails it on one check added after it was built: 15 sentences carry a formula and then keep going
(`maths-in-prose`, 1.4 per 1000 words, limit 1). Put such a formula in an `.eq` card or its own short sentence.

# Examples

`perceptrons-loss-surfaces.html` is the best finished lesson from testing (round 3, built by `/ground-up
perceptrons and loss surfaces: why geometry drives learning`). It passes lint and render. An expert reviewer
recomputed every number it could and all matched, and judged the hard part present.

## What to match

- **The first screen:** title, italic subtitle, a lead that says what the reader will be able to do, the hero pair
  (the films as dots and a line; the loss landscape with the learner's path), and the route map of 13 named parts.
- **One running example at two scales:** twenty films scored by two critics, with films 1, 10 and 13 worked by
  hand and highlighted in every figure, and a "Messy" variant that flips two films.
- **Figure 4**, the linked pair: drag the arrow in data space or the dot in weight space, or press "Next update",
  and both views move; the Tidy / Messy toggle shows the wedge vanish.
- **Rhythm:** short paragraphs, `Shorthand:` blocks right before a tool is first used, `.eq` cards with a plain
  caption, a "Key idea" box ending each part, "Try this" lists in every lab.
- **Depth:** Novikoff's bound proved with two clamps (Part 07), the staircase mistake count against the perceptron
  loss (Parts 05–06), curvature and the step-size limit (Part 08), a 35-line program with its real output.

## What is wrong in it (do not copy)

The expert's four errors:

1. Part 08 and the recap say Ada's score tells you nothing about Ben's. The two score columns are orthogonal (their
   products sum to 0), not unrelated: their correlation is +0.11.
2. Parts 05–06 say twenty films draw twenty lines in weight space. Only 17 are distinct (films 4 and 12 share one,
   films 7 and 15 share one), so crossing those lines changes the count by 2.
3. Sources say Shalev-Shwartz & Ben-David chapter 9 covers hinge loss; hinge loss first appears in §12.3.
4. The recap says the shallowest wall sets the step count; the body correctly says "usually", and in the page's
   own η = 0.2 case the steepest wall sets it.

Also loose: the convergence guarantee is quoted for a start at (1, 1) though the clean (R/γ)² form assumes a start
at zero; "any learning rate" should be "any fixed positive learning rate"; check-yourself 4's limit "≈ 0.0021" is
2/975 ≈ 0.00205, so 0.0021 diverges; convexity is never named. Labels are under 12px at phone width (390px).

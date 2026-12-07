# Diagrams

A figure is required wherever the idea has spatial, sequential, or structural shape. A figure is load-bearing
when deleting it would make a paragraph harder to follow. If deleting it loses nothing, delete it.

## Choose the visual from the shape of the idea

Classify each idea before drawing it. Most lessons need three to five shapes.

| Shape of the idea | Visual | Pattern below |
|---|---|---|
| Geometry, space, a surface | Interactive 2D plot or contour map, with draggable points or sliders | P3, P5 |
| A quantity that depends on a parameter | Slider wired to a live plot and a live number | P2 |
| A process over time, an algorithm | Stepper: one static figure, next/back buttons, changed state highlighted per step | P1 |
| A system of parts | Box-and-arrow diagram, every arrow labelled with what crosses it | P6 |
| A sequence between actors | Sequence diagram (lifelines, messages top to bottom), stepped | P6 + P1 |
| States and transitions | State machine, each arrow labelled `event / action` | P6 |
| Hierarchy or containment | Tree or nested boxes | P6 |
| Data changing shape | Before/after tables with the actual values, changed cells marked | P7 |

Two views of one thing (data space and parameter space, a timeline and a state table, code and the request it
handles) are **linked**: changing one updates the other (P4).

## Rules

1. **Hand-written inline SVG.** One file, works offline. KaTeX (loaded by the runtime only when the page has TeX)
   is the only external dependency. No chart, graph, or diagram libraries. Dense fields (a loss surface) are painted
   with `GU.heat` into an SVG `<image>` so axes, contours and handles stay in the same SVG.
2. **Caption = the takeaway, as a sentence.** More than eight words, a full claim the figure proves.
   - Bad: `<figcaption>Figure 3. The loss surface.</figcaption>`
   - Good: `<figcaption>Every weight setting on the dark valley floor separates the four points, so learning
     only has to reach the valley, not one exact point.</figcaption>`
3. **The running example's real numbers.** Coordinates, labels and readouts use the same values as the text, read
   from the same `TRUTH` object (see `concept-mode.md`). A figure with made-up numbers next to text with computed
   numbers is a contradiction the reader will find.
4. **At most about nine nodes per diagram.** Bigger systems get an overview figure plus zoomed figures.
5. **Build complex figures over steps** instead of presenting them complete: a stepper whose first step shows two
   parts and whose last step shows all of them.
6. **Every label defined.** Figure labels count for the first-use rule: a term in a figure before its `<dfn>` is
   an undefined term.
7. **Legible size.** Author each SVG with `viewBox="0 0 W H"` where W equals the width it displays at on a
   1280px screen, so one unit is one CSS pixel and `font-size` 13 or more renders at 13px or more. Widths in the
   template: a figure in the text column 640; a wide `.lab` with plot and panel, the plot 560; a wide `.lab.c2`
   with two plots, each 530; a hero mini 280. Never set font-size under 12.
8. **No decoration.** No icons standing in for explanation, no decorative gradients, glows, drop shadows, or 3D
   effects. A colour scale that encodes a value (a heat map with a legend bar) is data, not decoration. Colour
   encodes meaning and is never the only encoding (add a label, dash, or shape). Use the template's tokens
   (`--blue`, `--orange`, `--green`, `--violet`, `--amber`, `--red`, `--heat`) so dark mode follows.
9. **Motion.** Motion only shows change. Respect `prefers-reduced-motion`: transitions off, animations jump to
   their end state. Every animation is controllable (stepper or slider), never an auto-playing loop.
10. **Accessible.** Each `<svg>` has `role="img"` and an `aria-label` that states what it shows. Every draggable
    handle also moves with the arrow keys.
11. **Checkable.** Mark figures that share state with the same `data-link="name"` and draggable handles with
    `data-drag`. The render check drags every handle, clicks every button, moves every slider, and fails a control
    that changes nothing or a linked view that does not follow.
12. **Archify is optional.** If the `archify` skill is installed you may use it for a system-of-parts overview and
    inline the exported SVG. The lesson must not depend on it.
13. **One picture, one figure.** Never add a figure whose static picture repeats an earlier one; make the earlier
    figure interactive, or show a new state. A "Where next" map replaces the list of next topics; it does not sit
    above a list that says the same thing. A readout that repeats another figure's readout is cut.
    *Fault (round 1): the perceptron lesson's fig 3 was fig 1 again with a drag handle; the Kafka lesson's where-next
    map repeated the list below it, and fig 8 repeated fig 7's numbers. Both beginner readers named them deletable.*
14. **Every axis and every encoding is labelled in the figure.** Axes carry symbol and meaning ("w₂, weight on
    softness"); contour lines, shading, dashes and colours have a legend inside the figure; control labels use the
    same symbol as the text (not `d` in the slider and `t_m` in the formula).
    *Fault (round 1): perceptron fig 9's contour lines had no legend and fig 11 had an unlabelled vertical axis; the
    Kafka slider said "B acts at d" while the formula used t_m.*
15. **Clip data to the plot.** Lines and points that leave the plotting area are clipped with a `clipPath`, and an
    arrow or label says where they went ("off the chart: 174.6").
    *Fault (round 1): the diverging gradient-descent path in perceptron fig 8 ran across the axis labels.*

16. **Figure anatomy.** A static figure is `<figure class="fig">`: the picture, a `.legend` row, the caption.
    An interactive figure is a `.lab` card (add `wide` when it has plot and panel side by side): a `.lab-head` whose
    `<h3>` says what to do ("Steer the line", "Run the algorithm"), a `.controls` row for toggles, a `.lab-body` with
    the plot(s) and a `.panel` (sliders, a live `.readout`, buttons, step text), a `.legend`, a `.try` list of two
    to four experiments ("Drag the dot into the green wedge: every point turns correct"), then the caption. The
    runtime adds "Figure N." and the "Interactive · Figure N" tag.
    *Fault (owner review): the skill's figures were bare panels with a "Takeaway" caption; the preferred no-skill
    page framed each as a titled card with a hint, a readout, a legend and "Try this", so the reader knew what to
    touch and what to look for.*
17. **The hero picture.** The first screen shows the lesson's central image, drawn from the running example: two
    small panels joined by a bridge label when the lesson links two views ("one line there is one dot here"), or one
    system overview. It is static or lightly animated, has no controls, and returns at the end, fully labelled,
    in the recap.

## Patterns

The template's runtime (`GU` in `assets/lesson-template.html`) provides `GU.svgPoint`, `GU.drag`,
`GU.stepper`, `GU.fmt`, `GU.calm`, and the clickable code panels. Use them; do not re-implement scaffolding.

### P1. Stepper

One static figure, a list of steps, Back/Next buttons and a live caption. Each step is a full state, not a diff,
so Back works. Highlight what changed this step with the `changed` class.

```html
<figure data-stepper>
  <svg viewBox="0 0 640 260" role="img" aria-label="…"> … elements with ids … </svg>
  <div class="controls">
    <button data-prev>Back</button> <span class="step-count"></span> <button data-next>Next</button>
  </div>
  <p class="step-text" aria-live="polite"></p>
  <figcaption>The takeaway of the whole sequence, as a sentence.</figcaption>
</figure>
<script>
GU.stepper(document.currentScript.previousElementSibling, [
  { text: 'Step 1: …', draw: (svg) => { /* set attributes for this state; add class "changed" to what moved */ } },
  { text: 'Step 2: …', draw: (svg) => { … } },
]);
</script>
```

### P2. Slider → live plot and live number

```html
<figure>
  <svg viewBox="0 0 640 300" role="img" aria-label="…"><path id="curve"/><circle id="dot" r="6"/></svg>
  <label>learning rate <input type="range" id="lr" min="0.01" max="2" step="0.01" value="0.1">
    <output id="lr-out">0.10</output></label>
  <p>After 10 steps the error is <output id="err-out"></output>.</p>
  <figcaption>…</figcaption>
</figure>
```

The handler recomputes from the same functions the truth script uses (ported to JS) and writes both the plot and
the number. Show the default value's numbers in the prose too, so the page reads correctly before any touch.

### P3. Draggable point in an SVG

```js
const svg = document.getElementById('input-space');
GU.drag(svg, document.getElementById('handle-a'), (p) => {   // p is in SVG units
  setState({ ax: toDataX(p.x), ay: toDataY(p.y) });
});
```

`GU.drag` uses pointer capture, sets `touch-action:none`, and moves the handle with arrow keys
(it calls the same callback with the handle's centre shifted by 4 units). Give handles `r="9"` or more and a
visible outline so they look grabbable, and mark them `data-drag`.

### P4. Linked views: one state, many views

Never let two figures keep their own copies of shared numbers. Keep one state object; every control writes to it;
every view redraws from it.

```js
const state = { a: 1.0, b: -0.5 };
const views = [];
function setState(patch) { Object.assign(state, patch); views.forEach((draw) => draw(state)); }
views.push(drawDataSpace, drawParameterSpace, drawReadout);
setState({});   // first draw
```

Both figures get `data-link="model"`. Dragging in one view, moving a slider, or stepping an algorithm all go
through `setState`, so the views cannot disagree. A stepper that runs an algorithm stores each step's state and
calls `setState(steps[i])`.

**When a lesson has a data-space view and a parameter-space view, they form one linked group with three ways in:**
drag in the data view, drag in the parameter view, and a stepper that runs the learning algorithm and moves both.
Put the stepper's buttons inside one of the two linked figures so the render check can see both views follow it.

*Fault (round 1): the perceptron lesson linked its two views by dragging only; its gradient-descent steppers lived in
separate figures, so "stepping gradient descent moves both views" was never true of the linked pair.*

### P5. Contour map of a function of two numbers

Use a filled grid on a `<canvas>` for the background and marching squares for contour lines in SVG on top.

```js
// f(x, y) -> number; returns one SVG path string per level. toPx maps [x, y] to SVG units.
function contours(f, [x0, x1], [y0, y1], levels, toPx, n = 64) {
  const X = (i) => x0 + (x1 - x0) * i / n, Y = (j) => y0 + (y1 - y0) * j / n;
  const z = Array.from({ length: n + 1 }, (_, j) => Array.from({ length: n + 1 }, (_, i) => f(X(i), Y(j))));
  return levels.map((L) => {
    let d = '';
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const c = [z[j][i], z[j][i + 1], z[j + 1][i + 1], z[j + 1][i]];
      const P = [[X(i), Y(j)], [X(i + 1), Y(j)], [X(i + 1), Y(j + 1)], [X(i), Y(j + 1)]];
      const hits = [];
      for (let k = 0; k < 4; k++) {
        const a = c[k], b = c[(k + 1) % 4];
        if ((a < L) !== (b < L)) {
          const t = (L - a) / (b - a), A = P[k], B = P[(k + 1) % 4];
          hits.push(toPx([A[0] + t * (B[0] - A[0]), A[1] + t * (B[1] - A[1])]));
        }
      }
      for (let k = 0; k + 1 < hits.length; k += 2)
        d += `M${hits[k][0].toFixed(1)},${hits[k][1].toFixed(1)}L${hits[k + 1][0].toFixed(1)},${hits[k + 1][1].toFixed(1)}`;
    }
    return d;
  });
}
```

Flat regions (a piecewise-constant function) produce no contour lines inside a plateau; draw plateau boundaries
and label the value on each plateau instead. Put axis labels with symbol and meaning ("w₁, weight on input 1").

### P5b. Heat map under the contours

```html
<svg viewBox="0 0 530 530" role="img" aria-label="…">
  <defs><clipPath id="plot-c"><rect x="40" y="10" width="480" height="480"/></clipPath></defs>
  <image id="loss-heat" x="40" y="10" width="480" height="480"/>
  <g clip-path="url(#plot-c)"><path id="loss-contours" class="contour"/> … points, path, handle … </g>
  … axes and tick labels …
</svg>
```

```js
const drawHeat = () => GU.heat(document.getElementById('loss-heat'), (w1, w2) => loss(w1, w2),
  { x: [-4, 4], y: [-4, 4], lo: 0, hi: TRUTH.lossMax });   // lo maps to the first --heat stop
drawHeat(); GU.onTheme(drawHeat);   // repaint when the theme changes
```

Add a legend bar under the plot (`<span class="heatbar"><i style="background:linear-gradient(90deg, …)"></i></span>`
with "low" and "high" labels and the quantity's name).

### P6. Box-and-arrow, sequence, state machine, tree

- Place nodes on a grid by hand (at most nine). Arrows are straight or one-bend polylines with a `marker-end`.
- **Every arrow carries a label** saying what crosses it: a message name, a data shape, a call
  (`JoinGroup(member_id="")`, `{ path: "/users/7" }`, `calls handle(req, res, next)`). An unlabelled arrow
  means "something happens", which teaches nothing.
- Sequence diagrams: actors across the top, time downward, one message per row, stepped so each Next adds the next
  message and the step text says why it is sent.
- State machines: each transition labelled `event / action`; the current state is highlighted in steppers.
- Leave at least 8 units between a label and any line it does not belong to.

**Clickable code nodes (codebase mode).** Each node is a button that opens a panel with the file path, symbol,
and a short real excerpt:

```html
<g class="node" role="button" tabindex="0" data-panel="panel-router"> <rect …/> <text …>Router</text> </g>
…
<div class="code-panel" id="panel-router" hidden>
  <p><code>lib/router/index.js</code> · <code>proto.handle</code></p>
  <pre><code>… 5–15 real lines, with the elided parts marked … </code></pre>
  <p>What this part does in the traced request, in two sentences.</p>
</div>
```

The template runtime wires every `[data-panel]` node to toggle its panel.

### P7. Before/after tables

Show the actual values, the same rows before and after, and mark changed cells with `class="changed"` plus a
text marker (for example a ▲) so the change is not colour-only.

### P8. The case that works and the case that breaks, in one figure

When an idea has a working case and a failing case (separable and not, tidy and messy data, a stable group and a
rebalance), keep one figure and switch the data with a segmented toggle in its `.controls` row:

```html
<div class="controls"><div class="seg" role="group" aria-label="Data"><button aria-pressed="true">Tidy</button><button>Messy</button></div></div>
<script>GU.seg(fig.querySelector('.seg'), (k) => setState({ data: k ? TRUTH.messy : TRUTH.tidy }));</script>
```

The readout and the "Try this" list say what changes between the two ("Switch to Messy: the green wedge disappears;
the best line gets 2 of 20 wrong").

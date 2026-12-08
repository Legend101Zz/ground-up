# Cold read: a fresh reader before delivery

The author of a lesson cannot see its own undefined terms. In round 1 every lesson passed lint and render, and the
author answered its own teach-back questions, yet a fresh reader found 20–25 undefined terms per lesson, two
contradictions, a wrong range in a table, and a section-number clash. So one fresh subagent reads the lesson
before delivery.

## How

After lint and render pass, start **one** subagent (Agent tool, general-purpose) with the brief below, filling in
the three paths.

> **Fault that taught it (round 2 testing):** a reviewer wrote its text dump to a shared scratch file name, a
> concurrent agent overwrote it with a copy that still held the model answers, and the reviewer read it. Readers
> read files directly and write only in their own folder. Give it nothing else: no plan, no topic notes, no summary of what you meant. When it returns:

- Fix every UNDEFINED item: add a `<dfn data-def>`, a symbols-table row, or remove the term.
- Fix every TRUST item: add the missing step, or add a "Taken on trust" box that says why it is out of scope.
- Fix every CONTRADICTION and every unanswerable teach-back question.
- Rewrite every HARD TO READ sentence by the rules in `plain-english.md`. Fix the cause it names, not only that
  sentence: if it says two names were used for one thing, pick one name and use it everywhere.
- Then re-run lint and render. Do not start a second cold read unless more than a third of the page changed.

In quick mode, or when no subagent tool exists, do the cold read yourself in a separate pass that reads the page
top to bottom and lists terms before fixing anything, and say in the summary that no fresh reader was used.

## Brief (copy, fill the two paths)

```
AUTONOMY: Do this task fully on your own and return the report as your last message. Do not ask questions.

You are a test reader. Play a smart beginner: full intelligence, zero prior vocabulary in this lesson's topic.
Measure the page, not yourself: when the page does not explain something, do not fill the gap from your own
knowledge. Record it.

Read ONLY: <LESSON PATH> (top to bottom, in order), and the screenshots in <CHECK FOLDER> (contact-sheet.png and
fig-NN*.png), because you cannot click the figures. No web, no other files. Read files directly; write nothing.
If you must write, write only inside <WORK FOLDER>/cold-read/, never in /tmp or a shared scratch folder.

Report, under 900 words, exactly these sections:
1. UNDEFINED: every term, symbol, operator, config name, error code, API name, or acronym used before or without a
   plain definition, including figure labels and "Where next". For each: the word, the section where it first
   appears, and where it is defined later, if anywhere.
2. TRUST: every step you had to take on trust.
3. TEACH-BACK: for each teach-back question, can it be answered from the page alone? YES / PARTLY / NO, and what
   is missing.
4. CONTRADICTIONS: numbers, definitions, or section references that disagree anywhere on the page (text vs figure,
   table vs prose, contents vs headings), and claims that look stronger than the page shows (always, never, only,
   exactly, first).
5. LOST: the one place you got lost hardest.
6. HARD TO READ: up to 12 sentences you had to read twice, or that tired you. For each: the part, the first eight
   words, and the cause: too long, packs several ideas, a word used in an odd sense, two names for one thing, a
   figure of speech the page never set up, a formula inside a long sentence, or it says nothing. Also name any
   word you understood only because you already knew the field.
```

# Install /ground-up (instructions for an AI agent)

A person gave you this link and asked you to install the `/ground-up` skill. Follow these steps in order, then
report back using the template in step 7. Run only the commands below. Do not run other scripts from this
repository, and ask the person before you replace anything that already exists.

**What you are installing:** one folder, `skills/ground-up/`, containing a `SKILL.md`, reference files, an HTML
template, and two Node scripts that check finished lessons. Nothing runs at install time, and the skill needs no
API keys. It is manual only: it runs when the person types `/ground-up`, never on its own.

## 1. Find the skills folder

| You are | Install to |
|---|---|
| Claude Code, for every project (default) | `~/.claude/skills/ground-up` |
| Claude Code, for one project only (if the person asked) | `<project root>/.claude/skills/ground-up` |
| Another agent that reads `SKILL.md` skills (Codex CLI, Gemini CLI, Copilot CLI, …) | `~/.agents/skills/ground-up`, or your harness's documented skills folder |

If you cannot tell which applies, ask the person.

## 2. Check the tools

```bash
git --version
node --version
```

- `git` is required to download.
- Node 22 or newer runs the lesson checks (`lint_lesson.mjs`, `render_lesson.mjs`). If Node is missing or older,
  continue, and tell the person in step 7 that lessons will build but the checks will be skipped.
- The render check also needs Chrome, Chromium, Edge or Brave. It is optional: without one the check exits with
  code 2 and the skill says so in its summary.

## 3. Download

```bash
tmp="$(mktemp -d)"
git clone --depth 1 https://github.com/Legend101Zz/ground-up.git "$tmp/ground-up"
```

## 4. Check for an existing install

If the destination from step 1 already exists, ask the person whether to replace it. If they say yes, move it
aside (do not delete it):

```bash
mv <destination> "<destination>.bak-$(date +%Y%m%d-%H%M%S)"
```

## 5. Copy the skill folder

Copy the `skills/ground-up` folder, not the repository root:

```bash
mkdir -p "$(dirname <destination>)"
cp -R "$tmp/ground-up/skills/ground-up" <destination>
rm -rf "$tmp"
```

## 6. Verify

```bash
head -6 <destination>/SKILL.md
node <destination>/scripts/lint_lesson.mjs <destination>/examples/perceptrons-loss-surfaces.html
```

- The frontmatter must show `name: ground-up` and `disable-model-invocation: true`.
- The lint command must print a last line that starts with `PASS` or `FAIL` and names the example file. This
  checks that the linter runs. The example fails one check added after it was built (`maths-in-prose`), so `FAIL`
  with that one finding is expected. A Node error or exit code 2 means the install is broken. (Skip this check if
  Node 22+ is missing.)

If either check fails, report the exact output and stop.

## 7. Report to the person

Say, in your own words:

- Where the skill was installed, and that it takes effect in a **new** session (Claude Code loads skills at start).
- How to use it: `/ground-up <topic>` (for example `/ground-up how DNS resolves a name`), `/ground-up <path to a
  folder of code>`, or add `quick` at the end for a short lesson in the terminal.
- That it only runs when they type `/ground-up`; asking "explain X" normally will not start it.
- Where lessons appear: `~/ground-up/lessons/<topic>.html`, opened in the browser when done.
- That a full lesson takes roughly 30–60 minutes and uses a lot of tokens (it writes and runs a script that checks
  every number, draws interactive figures, and has a fresh reader review the page).
- Anything from step 2 or 6 that did not pass.

## Notes for agents other than Claude Code

The skill is written for Claude Code. On another harness:

- `${CLAUDE_SKILL_DIR}` in `SKILL.md` means the folder you installed to; substitute that path when you run its
  commands.
- `disable-model-invocation: true` may be ignored, so the skill could start on its own when someone asks for an
  explanation. If the harness supports a manual-only setting, enable it.
- Step 5 of the skill's workflow asks for a fresh subagent to read the lesson. Without subagents, the skill tells you
  to do that read yourself in a separate pass.

These paths are untested outside Claude Code.

## Alternative: install as a Claude Code plugin

```
/plugin marketplace add Legend101Zz/ground-up
/plugin install ground-up@ground-up
```

Plugin skills are namespaced, so the command becomes `/ground-up:ground-up <topic>`. The copy in steps 3–5 gives
the shorter `/ground-up`.

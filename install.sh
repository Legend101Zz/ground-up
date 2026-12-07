#!/usr/bin/env bash
# Install the /ground-up skill for Claude Code.
#
#   curl -fsSL https://raw.githubusercontent.com/Legend101Zz/ground-up/main/install.sh | bash
#   bash install.sh [destination]        (from a clone; default destination ~/.claude/skills/ground-up)
#
# An existing install is moved aside to <destination>.bak-<timestamp>, never deleted.
set -euo pipefail

REPO="https://github.com/Legend101Zz/ground-up.git"
DEST="${1:-${GROUND_UP_DEST:-$HOME/.claude/skills/ground-up}}"

# Use the copy next to this script when run from a clone; otherwise fetch the repository.
here="$(cd "$(dirname "${BASH_SOURCE[0]:-.}")" 2>/dev/null && pwd || true)"
tmp=""
cleanup() { if [ -n "$tmp" ]; then rm -rf "$tmp"; fi; }
trap cleanup EXIT
if [ -n "$here" ] && [ -f "$here/skills/ground-up/SKILL.md" ]; then
  src="$here/skills/ground-up"
else
  command -v git >/dev/null 2>&1 || { echo "git is required to download the skill." >&2; exit 1; }
  tmp="$(mktemp -d)"
  git clone --quiet --depth 1 "$REPO" "$tmp/ground-up"
  src="$tmp/ground-up/skills/ground-up"
fi

if [ -e "$DEST" ]; then
  backup="$DEST.bak-$(date +%Y%m%d-%H%M%S)"
  mv "$DEST" "$backup"
  echo "Moved the existing install to $backup"
fi
mkdir -p "$(dirname "$DEST")"
cp -R "$src" "$DEST"
echo "Installed /ground-up to $DEST"

if command -v node >/dev/null 2>&1; then
  major="$(node -p 'process.versions.node.split(".")[0]')"
  if [ "$major" -lt 22 ]; then echo "Note: Node $major found. The lesson checks (lint and render) need Node 22 or newer."; fi
else
  echo "Note: Node.js not found. Lessons still build, but the lint and render checks need Node 22 or newer."
fi
echo "Start a new Claude Code session and type:  /ground-up <topic, or a path to code>"

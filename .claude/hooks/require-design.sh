#!/bin/sh
# Gate src/ edits on feat/* branches: brainstorm and HTML design must exist first.
d=${CLAUDE_PROJECT_DIR:-$(pwd)}
f=$(jq -r '.tool_input.file_path // empty')
case "$f" in "$d"/src/*) ;; *) exit 0 ;; esac
b=$(git -C "$d" branch --show-current)
case "$b" in feat/*) ;; *) exit 0 ;; esac
s=${b#feat/}
[ -f "$d/docs/brainstorm/$s.md" ] || {
  echo "Workflow is brainstorm -> HTML design -> development. Missing docs/brainstorm/$s.md for branch $b. Write it and get the user's sign-off before editing src/." >&2
  exit 2
}
# designs live flat in docs/design/; its index.html names the feature it covers
grep -qF "$s" "$d/docs/design/index.html" 2>/dev/null || {
  echo "Workflow is brainstorm -> HTML design -> development. docs/design/index.html doesn't cover $s (branch $b). Design its screens and states and get the user's sign-off before editing src/." >&2
  exit 2
}

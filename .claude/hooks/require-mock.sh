#!/bin/sh
# Gate src/ edits on feat/* branches: brainstorm and HTML mock must exist first.
d=${CLAUDE_PROJECT_DIR:-$(pwd)}
f=$(jq -r '.tool_input.file_path // empty')
case "$f" in "$d"/src/*) ;; *) exit 0 ;; esac
b=$(git -C "$d" branch --show-current)
case "$b" in feat/*) ;; *) exit 0 ;; esac
s=${b#feat/}
for need in "docs/brainstorm/$s.md" "docs/mocks/$s.html"; do
  [ -f "$d/$need" ] || {
    echo "Workflow is brainstorm -> HTML mock -> development. Missing $need for branch $b. Write it and get the user's sign-off before editing src/." >&2
    exit 2
  }
done

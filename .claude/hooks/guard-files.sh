#!/bin/sh
# Block touching real env files and rewriting migrations that already exist.
in=$(cat)
tool=$(printf '%s' "$in" | jq -r '.tool_name')
f=$(printf '%s' "$in" | jq -r '.tool_input.file_path // empty')
case "$(basename "$f")" in
  .env.example) ;;
  .env | .env.*) echo "Blocked: $f holds secrets. Use .env.example for documenting variables." >&2; exit 2 ;;
esac
case "$f" in
  */migrations/*.sql)
    [ "$tool" != Read ] && [ -f "$f" ] && {
      echo "Blocked: $f is an existing migration. Add a new numbered file in migrations/ instead." >&2; exit 2; }
    ;;
esac
exit 0

#!/bin/sh
# Block shell commands that leak secrets or are hard to undo.
c=$(jq -r '.tool_input.command // empty')
no() { echo "Blocked: $1. Ask the user to run it themselves if it's really intended." >&2; exit 2; }
printf '%s' "$c" | sed 's/\.env\.example//g' | grep -Eq '(^|[^[:alnum:]_])\.env($|[^[:alnum:]_])' && no "command touches .env (secrets)"
printf '%s' "$c" | grep -Eq 'git[[:space:]]+push.*([[:space:]:](main|master)([[:space:]]|$)|--force|[[:space:]]-f([[:space:]]|$))' && no "push to main/master or force push"
printf '%s' "$c" | grep -Eq 'vercel.*--prod' && no "production deploy (releases go through CI)"
printf '%s' "$c" | grep -Eiq 'psql.*(drop|truncate)' && no "destructive SQL"
exit 0

#!/usr/bin/env bash
# Lints the Prisma migrations a branch adds or edits with squawk (live-database safety).
# Includes uncommitted and untracked files. Migrations already on the base branch
# have run in production and are left alone.
#   scripts/lint-migrations.sh [base-ref]   (default: origin/main)
set -euo pipefail
cd "$(dirname "$0")/.."
base="${1:-origin/main}"
pattern='prisma/migrations/*/migration.sql'
files=()
while IFS= read -r file; do files+=("$file"); done < <(
  git diff --name-only --diff-filter=AM --relative --merge-base "$base" -- "$pattern"
  git ls-files --others --exclude-standard -- "$pattern"
)
if [ "${#files[@]}" -eq 0 ]; then
  echo "No new migrations to lint."
  exit 0
fi
exec squawk "${files[@]}"

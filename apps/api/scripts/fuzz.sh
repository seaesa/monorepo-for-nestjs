#!/usr/bin/env bash
# Fuzz the API from its OpenAPI document (config: schemathesis.toml).
# Needs Postgres, Redis and S3 with migrations applied (`pnpm infra:up && pnpm --filter api db:deploy`)
# and a build (`pnpm --filter api build`).
set -euo pipefail
cd "$(dirname "$0")/.."

port=${FUZZ_PORT:-18766}
base="http://127.0.0.1:$port"
email="fuzz-$(date +%s)@example.com"
password="Fuzz-password-123"

PORT=$port REQUIRE_EMAIL_VERIFICATION=false node --env-file-if-exists=.env dist/main.js >/dev/null &
server=$!
trap 'kill "$server"' EXIT

for _ in $(seq 60); do
  if curl -fs "$base/openapi.json" >/dev/null; then break; fi
  sleep 0.5
done

curl -fs -X POST "$base/auth/register" -H 'content-type: application/json' \
  -d "{\"name\":\"Fuzz\",\"email\":\"$email\",\"password\":\"$password\"}" >/dev/null
token=$(curl -fs -X POST "$base/auth/login" -H 'content-type: application/json' \
  -d "{\"email\":\"$email\",\"password\":\"$password\"}" |
  node -e 'process.stdin.on("data", (d) => console.log(JSON.parse(d).tokens.accessToken))')

# Routes that end the session would log the fuzzer out halfway.
uvx schemathesis@4.35.0 run "$base/openapi.json" \
  -H "Authorization: Bearer $token" \
  --exclude-path-regex '^/auth/(logout|logout-all|sessions/\{id\})$' \
  --max-examples "${FUZZ_EXAMPLES:-30}" "$@"

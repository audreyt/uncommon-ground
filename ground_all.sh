#!/usr/bin/env bash
# Boot a token-authed ephemeral remote-dev askit-hono worker, ground every rep (resumably),
# then stop the worker. Self-contained so the worker lives exactly as long as the grounding.
# Optional: set AUDREYT_TRANSCRIPT_TOKEN so batch grounding avoids public rate limits.
# Usage: bash ground_all.sh <askit_repo> <workdir> [port]
set -u
REPO="${1:?askit-hono repo path}"
WD="${2:?run workdir}"
PORT="${3:-8788}"
HERE="$(cd "$(dirname "$0")" && pwd)"

cd "$REPO" || { echo "no repo $REPO"; exit 1; }
npx wrangler dev --remote --port "$PORT" >/tmp/ground_wrangler_"$PORT".log 2>&1 &
WPID=$!
trap 'kill "$WPID" 2>/dev/null' EXIT

# wait for boot (connection-refused retries, no foreground sleep)
curl -sS --retry 60 --retry-connrefused --retry-delay 2 -m 60 \
  "http://localhost:$PORT/au/status" >/dev/null 2>&1 || { echo "worker never booted"; exit 1; }
echo "worker up on :$PORT"

ASKIT_BASE="http://localhost:$PORT" python3 "$HERE/ground.py" "$WD/reps.json" "$WD/grounded.json"
echo "ground_all done"

#!/usr/bin/env bash
# Proves LAWS.bend, makes gen/kernel.mjs from receipt.bend and tries it.
# You need this only if you change receipt.bend or LAWS.bend. It needs Bend 2 (https://bend-lang.com) and node.
set -euo pipefail
cd "$(dirname "$0")"
bend=$(command -v bend || echo "$HOME/.bend/bin/bend")
work=$(mktemp -d "${TMPDIR:-/tmp}/receipt.XXXXXX"); trap 'rm -rf "${work:?}"' EXIT
export BEND_NO_TELEMETRY=1

for law in $(awk '/^law / {sub(/:$/, "", $2); print $2}' LAWS.bend); do
  grep -q "^def L\.$law(" PROOF.bend || { echo "$law has no proof"; exit 1; }
done
"$bend" PROOF.bend --verdict > "$work/proof" 2>&1 || true
grep -q "ALL PROOFS CHECK" "$work/proof" || { head -40 "$work/proof"; exit 1; }

mkdir "$work/gen"
"$bend" receipt.bend -o "$work/gen/kernel.mjs"
shasum -a 256 receipt.bend LAWS.bend PROOF.bend > "$work/gen/SHA256SUMS"
cp receipt.mjs receipt.check.mjs "$work/" && node "$work/receipt.check.mjs"
rm -rf gen && cp -R "$work/gen" gen
echo "$(grep -c '^law ' LAWS.bend) laws proved"

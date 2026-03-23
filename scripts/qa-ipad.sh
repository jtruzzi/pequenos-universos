#!/usr/bin/env bash
set -euo pipefail

SESSION="${SESSION:-ipad-qa}"
URL="${1:-http://127.0.0.1:4173}"
OUTDIR="${2:-dogfood-output/ipad-browser}"

mkdir -p "$OUTDIR"

agent-browser --session "$SESSION" open "$URL"
agent-browser --session "$SESSION" set viewport 1080 810
agent-browser --session "$SESSION" wait 1000
agent-browser --session "$SESSION" screenshot "$OUTDIR/home-ipad.png"

echo "iPad QA session ready:"
echo "  session: $SESSION"
echo "  url: $URL"
echo "  screenshot: $OUTDIR/home-ipad.png"

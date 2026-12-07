#!/usr/bin/env bash
set -u
ROOT="${1:-.}"
ROOT="$(cd "$ROOT" 2>/dev/null && pwd)" || { echo "Project not found"; exit 1; }
echo "PROJECT: $ROOT"
git -C "$ROOT" branch --show-current 2>/dev/null | sed 's/^/BRANCH: /' || echo "BRANCH: unavailable"
git -C "$ROOT" status --short 2>/dev/null | sed 's/^/CHANGED: /' || true
git -C "$ROOT" rev-list --left-right --count "$(git -C "$ROOT" branch --show-current 2>/dev/null)...@{upstream}" 2>/dev/null | awk '{print "AHEAD: "$1" BEHIND: "$2}' || echo "UPSTREAM: unavailable"
echo "PORTS:"
for port in 3000 4173 5173 5188 8080; do
  if lsof -nP -iTCP:"$port" -sTCP:LISTEN >/dev/null 2>&1; then echo "- $port: listening"; fi
done

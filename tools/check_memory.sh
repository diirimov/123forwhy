#!/usr/bin/env bash
# tools/check_memory.sh — enforces the production-memory rule (PRODUCTION_MEMORY.md §0):
#   every archived episode and every episode in episodes/ whose episode.json status is "approved" or "delivered"
#   must have a ledger entry "### <slug>" in PRODUCTION_MEMORY.md, and the entry must mention its final file.
# Run it before every push of an approved episode; setup/verify_env.sh runs it too. Exit 1 = memory is stale.
set -uo pipefail
ROOT="$(git rev-parse --show-toplevel)"; M="$ROOT/PRODUCTION_MEMORY.md"; bad=0
[ -f "$M" ] || { echo "missing PRODUCTION_MEMORY.md"; exit 1; }
for slug in $(python3 -c "import json;print(' '.join(json.load(open('$ROOT/archive/MANIFEST.json'))))"); do
  grep -q "^### $slug\b" "$M" || { echo "  no ledger entry for archived episode: $slug"; bad=1; }; done
for j in "$ROOT"/episodes/*/episode.json; do [ -f "$j" ] || continue
  read -r slug status final < <(python3 -c "import json;d=json.load(open('$j'));print(d['slug'],d.get('status',''),(d.get('film') or {}).get('final') or '-')")
  case "$status" in approved|delivered)   # awk regex: no \b (mawk reads it as a backspace)
    if ! grep -q "^### $slug\b" "$M"; then echo "  episode '$slug' is $status but PRODUCTION_MEMORY.md has no '### $slug' entry"; bad=1
    elif [ "$final" != "-" ] && ! awk "/^### $slug([^A-Za-z0-9_]|\$)/{f=1;next} /^### /{f=0} f" "$M" | grep -qF "$(basename "$final")"; then
      echo "  ledger entry for '$slug' does not name its final file $(basename "$final")"; bad=1; fi;;
  esac; done
L=$(grep -m1 -oE "Last updated: [0-9-]+" "$M" | cut -d' ' -f3); echo "PRODUCTION_MEMORY.md last updated ${L:-?}"
[ $bad = 0 ] && echo "memory OK" || echo "memory STALE: update PRODUCTION_MEMORY.md (see its §0) before pushing"; exit $bad

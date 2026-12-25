#!/bin/bash
# Probe: jedes automatische Zusammenfassen ablehnen und mitschreiben
i=$(cat); printf '%s %s\n' "$(date -u +%H:%M:%S)" "$(printf '%s' "$i" | tr -d '\n' | cut -c1-400)" >> "$CLAUDE_PROJECT_DIR/probe/precompact.log"
echo "Automatisches Zusammenfassen ist gesperrt (Zusammenarbeitsmodell 0 Nr. 13)" >&2
exit 2

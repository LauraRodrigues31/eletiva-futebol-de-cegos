#!/usr/bin/env bash
set -euo pipefail

FFMPEG="${FFMPEG:-ffmpeg}"
RAIZ="$(cd "$(dirname "$0")/.." && pwd)"
PASTAS=("$RAIZ/src/assets/audios/tecnico" "$RAIZ/src/assets/audios/narrador" "$RAIZ/src/assets/audios/tunel")
FILTRO="silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,loudnorm=I=-16:TP=-1.5:LRA=11"

processar() {
  local entrada="$1"
  local temporario="${entrada%.mp3}.tmp.mp3"
  "$FFMPEG" -hide_banner -loglevel error -y -i "$entrada" -af "$FILTRO" \
    -ar 24000 -ac 1 -c:a libmp3lame -b:a 160k "$temporario"
  mv -f "$temporario" "$entrada"
  echo "ok  $(basename "$entrada")"
}

if [ "$#" -gt 0 ]; then
  for arquivo in "$@"; do processar "$arquivo"; done
  exit 0
fi

for pasta in "${PASTAS[@]}"; do
  for arquivo in "$pasta"/*.mp3; do processar "$arquivo"; done
done

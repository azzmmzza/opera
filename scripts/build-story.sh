#!/usr/bin/env bash
# Build the scroll-scrubbed frame sequences for the landing story from the Flow clips.
#
#   scripts/build-story.sh
#
# Source: $RAW/sN_<hash>_1080p.mp4 (Flow Frames clips, 1080p upscales; Flow project
# "tangofor-life", keyframes and prompts in $RAW/../../manifest.md).
# Output (generated) under assets/story/:
#   seq/sN/lg/f_001.webp ...  1440px wide, for wide screens
#   seq/sN/sm/f_001.webp ...  960px wide, for phones (drawn through a panning crop window)
#   manifest.json             frames per clip + content hash for cache-busting
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
RAW="${RAW:-/mnt/noi/@Digital_Content/tangofor-life/story/clips}"
OUT="$ROOT/assets/story"
FPS=10
CLIPS="2 3 4 6"        # s2 (trio → Luna walks in) .. s4, then s6 = the bow (cross-faded in; s1/s5 unused: AI extras)
TRIM_4=1.5             # s4: stop at 1.5 s (15 frames) — from frame 17 people walk on with flowers (AI extras)

mkdir -p "$OUT/seq"
frames() { # <src> <dir> <width> <quality> [seconds]
  mkdir -p "$2"; rm -f "$2"/*.webp
  ffmpeg -v error -y ${5:+-t $5} -i "$1" -an -vf "fps=$FPS,scale=$3:-2:flags=lanczos" \
    -c:v libwebp -quality "$4" -compression_level 6 "$2/f_%03d.webp"
}
build() { # <n>
  local n=$1 src v count
  src=$(ls "$RAW"/s${n}_*_1080p.mp4 | head -1)
  local trim; trim=$(eval echo "\${TRIM_$n:-}")
  frames "$src" "$OUT/seq/s$n/lg" 1440 60 "$trim"
  frames "$src" "$OUT/seq/s$n/sm" 960 58 "$trim"
  count=$(ls "$OUT/seq/s$n/lg" | wc -l)
  v=$(cat "$OUT/seq/s$n"/*/*.webp | md5sum | cut -c1-8)
  printf '"s%s":{"v":"%s","frames":%d,"src":"%s"}' "$n" "$v" "$count" "$(basename "$src")" > "$tmp/$n"
  echo "s$n <- $(basename "$src") ($count frames)"
}
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
export -f build frames; export RAW OUT FPS tmp TRIM_4
printf '%s\n' $CLIPS | xargs -P 5 -I{} bash -euo pipefail -c 'build {}'
echo "{$(cat "$tmp"/[2-6] | sed 's/}"/},"/g')}" > "$OUT/manifest.json"
# poster for first paint / no-JS: first frame of the first clip
cp "$OUT/seq/s${CLIPS%% *}/lg/f_001.webp" "$OUT/poster.webp"
du -sh "$OUT/seq"/*/* | sed 's|'"$OUT"'/seq/||'

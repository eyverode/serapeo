#!/bin/bash
# Genera .github/banner-{es,en}.png (APNG). Necesita ffmpeg y la skill `videos`.
cd "$(dirname "$0")/../.." || exit 1
uno() {
  m=.github/_banner-$1.mov
  node ${VIDEOS:-~/.claude/skills/videos}/render.mjs docs/fuente/banner.html $m --size 1280x400 --fps 25 --alfa --lang $1 || exit 1
  ffmpeg -nostdin -v error -y -i $m -filter_complex "fps=20,mpdecimate=hi=1:lo=1:frac=0,split[a][b];[a]palettegen=stats_mode=full:reserve_transparent=1[p];[b][p]paletteuse=dither=bayer:bayer_scale=4" -fps_mode vfr -plays 0 -pred mixed -f apng .github/banner-$1.png
  rm -f $m
}
for l in es en; do uno $l & done; wait

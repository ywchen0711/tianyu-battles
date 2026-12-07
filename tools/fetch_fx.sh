#!/bin/sh
# Download finished effect images (candidate 0) for every job in tools/fx_jobs.txt into raw/fx/<name>_<i>.png
# (all candidates, so a better one can be picked). Run from the repo root.
mkdir -p raw/fx
while read -r name job; do
  [ -f "raw/fx/${name}_0.png" ] && continue
  ok=0
  for i in 0 1 2 3; do
    code=$(curl -sSL -o "raw/fx/${name}_$i.png" -w '%{http_code}' "https://api.pixellab.ai/mcp/images/$job/download?index=$i")
    if [ "$code" = 200 ]; then ok=1; else rm -f "raw/fx/${name}_$i.png"; fi
  done
  [ $ok = 1 ] && echo "got $name" || echo "pending $name"
done < tools/fx_jobs.txt

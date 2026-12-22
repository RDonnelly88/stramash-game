#!/usr/bin/env bash
# Rebuilds public/ from the saved data. No network.
# Fails if any wall has more than one answer.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p work
cp data/*.json data/*.csv work/
for f in data/raw/*.xz; do xz -dc "$f" > "work/$(basename "$f" .xz)"; done
cd work
python3 ../pipeline/build3.py > build3.log
python3 ../pipeline/setboards.py
python3 ../pipeline/sitegen.py
cp players3.json boards.json ../data/

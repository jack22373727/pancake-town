#!/usr/bin/env bash
# Full build of one episode (repo root): render frames -> audio -> 1.3x final video at videos/<ep>.mp4
# Usage: bash tools/make_video.sh ep02 [workers]
set -euo pipefail
EP=$1; WK=${2:-4}; W=work/$EP
export NODE_PATH="$(npm root -g)"
[ -d node_modules/three ] || npm ci --silent
rm -rf "$W/frames"
pids=(); for ((i=0;i<WK;i++)); do SHARD=$i/$WK PORT=$((8765+i)) node engine/render.mjs "$EP" full 1 & pids+=($!); done
for p in "${pids[@]}"; do wait "$p"; done
EP=$EP python3 "episodes/$EP/audio.py"
ffmpeg -nostdin -y -v error -framerate 30 -i "$W/frames/f%05d.jpg" -i "$W/soundtrack.wav" -map 0:v -map 1:a \
  -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest "$W/normal_speed.mp4"
mkdir -p videos
ffmpeg -nostdin -y -v error -i "$W/normal_speed.mp4" -filter_complex "[0:v]setpts=PTS/1.3,fps=30[v];[0:a]atempo=1.3[a]" \
  -map "[v]" -map "[a]" -c:v libx264 -crf 20 -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 192k "videos/$EP.mp4"
ffprobe -v error -show_entries format=duration:format=size -of compact "videos/$EP.mp4"

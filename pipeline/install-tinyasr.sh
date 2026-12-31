#!/usr/bin/env bash
# Pinned native runtime; no hosted speech API. Linux / GitHub Actions.
set -euo pipefail
py=${1:-python3}
output=${2:-out/tinyasr-audit}
readarray -t config < <("$py" -c 'import json; m=json.load(open("pipeline/hf-models.json"))["tinyasr"]; print(m["runtimeRepo"]); print(m["runtimeRevision"])')
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
git init -q "$tmp"
git -C "$tmp" fetch -q --depth 1 "${config[0]}" "${config[1]}"
git -C "$tmp" checkout -q FETCH_HEAD
test "$(git -C "$tmp" rev-parse HEAD)" = "${config[1]}"
cargo build --manifest-path "$tmp/Cargo.toml" --release --features c-api
mkdir -p "$(dirname "$output")"
cc -O2 -I "$tmp/include" pipeline/tinyasr_audit.c "$tmp/target/release/libtinyasr.a" -lm -ldl -lpthread -o "$output"
